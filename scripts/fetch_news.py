#!/usr/bin/env python3
"""
Official LGU & Multi-Outlet 24-Hour Web News Fetcher for San Jose, Antique.
Crawls and aggregates news & official LGU announcements from the Official San Jose de Buenavista LGU Facebook Page
(https://www.facebook.com/sanjosedbantique), Philippine Information Agency (PIA), PNA, Brigada News, and news outlets.
Runs automatically every 6 hours via GitHub Actions.
Uses standard library modules only.
"""

import email.utils
import hashlib
import html
import json
import os
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, Gecko) Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

CRAWLER_HEADERS = {
    "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/*,*/*;q=0.8",
}

DEFAULT_IMAGES = {
    "governance": "/logos/sj_municipal.jpg",
    "default": "/logos/sj_municipal.jpg",
}

NEWS_IMAGES_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "images", "news")
)

MAX_IMAGE_BYTES = 3 * 1024 * 1024  # 3 MB safety cap
MIN_IMAGE_BYTES = 2048  # Skip 1x1 tracking pixels / tiny icons

BAD_IMAGE_PATTERNS = (
    "googleusercontent.com",
    "news.google.com",
    "gstatic.com",
    "static.xx.fbcdn.net/rsrc.php",
    "cropped-images-",
    "favicon",
    "sprite",
    "1x1",
    "blank.gif",
    "spacer.gif",
    "data:image",
)

DIRECT_RSS_FEEDS = [
    ("https://dailyguardian.com.ph/feed/", "Daily Guardian"),
    ("https://www.brigadanews.ph/feed/", "Brigada News"),
    ("https://newsinfo.inquirer.net/feed", "Philippine Daily Inquirer"),
    ("https://mb.com.ph/rss/news", "Manila Bulletin"),
]

IGNORE_TITLE_PATTERNS = [
    r"^about\b", r"^posts\b", r"^category\b", r"^bnfm\b", r"^privacy policy\b", r"^contact us\b",
    r"antique shop", r"antique store", r"antique mall", r"antique finds", r"lufkin", r"texas", r"california", r"florida"
]

NON_PHILIPPINE_LOCATIONS = [
    "texas", "lufkin", "california", "florida", "ohio", "michigan", "pennsylvania",
    "tacloban", "occidental mindoro", "oriental mindoro", "nueva ecija", "del monte",
    "camarines", "batangas", "dinagat", "surigao", "zamboanga", "davao", "bulacan", "tarlac"
]

def strip_promo_and_hashtags(text: str) -> str:
    if not text:
        return ""
    # Remove trailing " - Facebook" / " Facebook" artifacts
    cleaned = re.sub(r"\s*[-–—|]?\s*Facebook\s*$", "", text, flags=re.I)
    # Remove hashtags
    cleaned = re.sub(r"#[\w\u00C0-\u024F\U0001D400-\U0001D7FF-]+", "", cleaned)
    # Remove fancy mathematical-alphanumeric promo blocks ("𝑭𝒐𝒓 𝒎𝒐𝒓𝒆 𝒖𝒑𝒅𝒂𝒕𝒆𝒔...")
    cleaned = re.sub(r"[\U0001D400-\U0001D7FF]+", " ", cleaned)
    # Collapse dangling comma/space separators left behind after stripping promo text
    cleaned = re.sub(r"(?:\s*,\s*)+", ", ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" ,.|-–—")
    return cleaned

def split_title_and_summary(raw_title: str, raw_summary: str) -> tuple[str, str]:
    clean_title = strip_promo_and_hashtags(raw_title)
    clean_summary = strip_promo_and_hashtags(raw_summary)

    # Check if RSS summary is just a copy of the title (common for Google News Facebook items)
    norm_t = re.sub(r"\W+", "", clean_title.lower())
    norm_s = re.sub(r"\W+", "", clean_summary.lower())
    is_duplicate = (
        not clean_summary
        or norm_s == norm_t
        or norm_s.startswith(norm_t[:45])
        or norm_t.startswith(norm_s[:45])
    )

    if is_duplicate:
        source_text = clean_title if len(clean_title) >= len(clean_summary) else clean_summary
        # Split into first sentence/clause as headline, rest as description
        m = re.match(r"^(.{20,180}?[.!?|])(?:\s*[^\w\s]+)*\s+(.+)$", source_text)
        if m:
            return m.group(1).strip(" ,.|-–—"), m.group(2).strip(" ,")
        # No sentence break: keep full readable title and omit duplicate summary
        return source_text, ""

    return clean_title, clean_summary

def clean_html(text: str) -> str:
    if not text:
        return ""
    clean = re.sub(r"<[^>]+>", " ", text)
    clean = urllib.parse.unquote(clean)
    clean = re.sub(r"&[a-zA-Z0-9#]+;", " ", clean)
    clean = re.sub(r"\s+", " ", clean).strip()
    return clean

def is_junk_title(title: str) -> bool:
    title_lower = title.lower()
    for pattern in IGNORE_TITLE_PATTERNS:
        if re.search(pattern, title_lower):
            return True
    return len(title.split()) < 3

def is_philippines_antique(title: str, summary: str) -> bool:
    text = f"{title} {summary}".lower()
    for loc in NON_PHILIPPINE_LOCATIONS:
        if loc in text:
            return False

    has_antique = "antique" in text or "buenavista" in text or "visayas" in text or "sanjosedbantique" in text
    has_philippines = (
        "philippines" in text or "pna" in text or "pia" in text or "lgu" in text or
        "san jose" in text or "panay" in text or "brigada" in text or "pbbm" in text or
        "facebook" in text or "official" in text
    )
    return has_antique and has_philippines

def parse_pub_date(pub_date_str: str) -> tuple[datetime, int]:
    try:
        dt = email.utils.parsedate_to_datetime(pub_date_str)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        else:
            dt = dt.astimezone(timezone.utc)
        return dt, int(dt.timestamp())
    except Exception:
        now = datetime.now(timezone.utc)
        return now, int(now.timestamp())

def make_news_id(link: str) -> str:
    digest = hashlib.sha1(link.encode("utf-8")).hexdigest()[:12]
    return f"news-{digest}"

def is_usable_image_url(url: str) -> bool:
    if not url:
        return False
    lower = url.strip().lower()
    if not (lower.startswith("https://") or lower.startswith("http://")):
        return False
    for bad in BAD_IMAGE_PATTERNS:
        if bad in lower:
            return False
    return True

def extract_rss_image(item: ET.Element, raw_desc: str) -> str:
    # Check media:content, media:thumbnail, and enclosure regardless of namespace prefix
    for child in item.iter():
        tag = child.tag.lower()
        if tag.endswith("}content") or tag.endswith("}thumbnail"):
            url = (child.attrib.get("url") or "").strip()
            if is_usable_image_url(url):
                return url
        elif tag == "enclosure":
            enc_type = (child.attrib.get("type") or "").lower()
            url = (child.attrib.get("url") or "").strip()
            if ("image" in enc_type or re.search(r"\.(jpe?g|png|webp)(\?|$)", url, re.I)) and is_usable_image_url(url):
                return url

    # Check inline <img> in description or content:encoded
    content_html = raw_desc or ""
    for child in item:
        if child.tag.lower().endswith("}encoded") and child.text:
            content_html += "\n" + child.text

    for match in re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', content_html, re.I):
        candidate = html.unescape(match.strip())
        if is_usable_image_url(candidate):
            return candidate
    return ""

def decode_google_news_url(gn_url: str) -> str:
    if "news.google.com" not in gn_url:
        return gn_url
    try:
        parsed = urllib.parse.urlparse(gn_url)
        parts = [p for p in parsed.path.split("/") if p]
        if not parts:
            return gn_url
        article_id = parts[-1]
        page_url = f"https://news.google.com/articles/{article_id}"
        req = urllib.request.Request(page_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=8) as r:
            page_html = r.read().decode("utf-8", errors="ignore")

        ts_m = re.search(r'data-n-a-ts=["\']([^"\']+)["\']', page_html)
        sg_m = re.search(r'data-n-a-sg=["\']([^"\']+)["\']', page_html)
        if not ts_m or not sg_m:
            return gn_url

        ts, sg = ts_m.group(1), sg_m.group(1)
        payload = [
            [
                [
                    "Fbv4je",
                    f'["garturlreq",[["X","X",["X","X"],null,null,1,1,"US:en",null,1,null,null,null,null,null,0,1],"X","X",1,[1,1,1],1,1,null,0,0,null,0],"{article_id}",{ts},"{sg}"]',
                ]
            ]
        ]
        data = urllib.parse.urlencode({"f.req": json.dumps(payload)}).encode("utf-8")
        req2 = urllib.request.Request(
            "https://news.google.com/_/DotsSplashUi/data/batchexecute",
            data=data,
            headers={
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
                "User-Agent": HEADERS["User-Agent"],
            },
            method="POST",
        )
        with urllib.request.urlopen(req2, timeout=8) as r2:
            resp = r2.read().decode("utf-8", errors="ignore")
        m = re.search(r'garturlres\\",\\"(https?://[^\\"]+)', resp)
        if m:
            return m.group(1).replace("\\u003d", "=").replace("\\u0026", "&")
    except Exception as exc:
        print(f"Warning: Failed to decode Google News URL: {exc}")
    return gn_url

def extract_og_image(article_url: str) -> str:
    if not article_url or "news.google.com" in article_url:
        return ""
    is_facebook = "facebook.com" in article_url.lower()
    req_headers = CRAWLER_HEADERS if is_facebook else HEADERS
    try:
        req = urllib.request.Request(article_url, headers=req_headers)
        with urllib.request.urlopen(req, timeout=8) as r:
            body = r.read(250000).decode("utf-8", errors="ignore")

        patterns = [
            r'<meta[^>]+property=["\']og:image(?::secure_url)?["\'][^>]+content=["\']([^"\']+)["\']',
            r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image(?::secure_url)?["\']',
            r'<meta[^>]+name=["\']twitter:image(?::src)?["\'][^>]+content=["\']([^"\']+)["\']',
            r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image(?::src)?["\']',
        ]
        for pattern in patterns:
            for match in re.findall(pattern, body, re.I):
                candidate = html.unescape(match.strip())
                if is_usable_image_url(candidate):
                    return candidate
    except Exception as exc:
        print(f"Warning: Failed to extract og:image from {article_url}: {exc}")
    return ""

def needs_local_cache(image_url: str) -> bool:
    lower = image_url.lower()
    return "lookaside.fbsbx.com" in lower or "fbcdn.net" in lower

def download_thumbnail(image_url: str, news_id: str) -> str:
    try:
        req_headers = CRAWLER_HEADERS if needs_local_cache(image_url) else HEADERS
        req = urllib.request.Request(image_url, headers=req_headers)
        with urllib.request.urlopen(req, timeout=10) as r:
            content_type = (r.headers.get("Content-Type") or "").lower()
            if not content_type.startswith("image/"):
                print(f"Warning: Skipping non-image Content-Type '{content_type}' for {news_id}")
                return ""
            data = r.read(MAX_IMAGE_BYTES + 1)
            if len(data) < MIN_IMAGE_BYTES or len(data) > MAX_IMAGE_BYTES:
                print(f"Warning: Skipping image of size {len(data)} bytes for {news_id}")
                return ""

        ext = ".jpg"
        if "png" in content_type:
            ext = ".png"
        elif "webp" in content_type:
            ext = ".webp"

        os.makedirs(NEWS_IMAGES_DIR, exist_ok=True)
        filename = f"{news_id}{ext}"
        dest = os.path.join(NEWS_IMAGES_DIR, filename)
        with open(dest, "wb") as f:
            f.write(data)
        return f"/images/news/{filename}"
    except Exception as exc:
        print(f"Warning: Failed to download thumbnail for {news_id}: {exc}")
        return ""

def resolve_thumbnail(item_data: dict) -> str:
    news_id = item_data["id"]
    rss_image = item_data.pop("_rss_image", "")

    # 1. Decode Google News wrapper URLs so users also get the real article link & og:image
    decoded_url = decode_google_news_url(item_data["url"])
    if decoded_url and decoded_url != item_data["url"]:
        item_data["url"] = decoded_url
        item_data["sourceUrl"] = decoded_url

    # 2. Prefer RSS media/enclosure/img thumbnail; otherwise scrape og:image/twitter:image
    candidate = rss_image if is_usable_image_url(rss_image) else extract_og_image(item_data["url"])
    if not candidate:
        return DEFAULT_IMAGES["default"]

    # 3. Cache Facebook/crawler-only or expiring CDN images locally so browsers render them reliably
    if needs_local_cache(candidate):
        cached = download_thumbnail(candidate, news_id)
        return cached if cached else DEFAULT_IMAGES["default"]

    return candidate

def cleanup_stale_thumbnails(final_news: list) -> None:
    if not os.path.isdir(NEWS_IMAGES_DIR):
        return
    keep_files = set()
    for item in final_news:
        img = item.get("imageUrl", "")
        if img.startswith("/images/news/"):
            keep_files.add(os.path.basename(img))
    for fname in os.listdir(NEWS_IMAGES_DIR):
        if fname not in keep_files:
            try:
                os.remove(os.path.join(NEWS_IMAGES_DIR, fname))
            except OSError:
                pass

def fetch_rss_feed(feed_url: str, fallback_source: str) -> list:
    items = []
    try:
        req = urllib.request.Request(feed_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()

        root = ET.fromstring(xml_data)
        channel = root.find("channel")
        if channel is None:
            return items

        for item in channel.findall("item"):
            title_elem = item.find("title")
            link_elem = item.find("link")
            desc_elem = item.find("description")
            pub_elem = item.find("pubDate")
            source_elem = item.find("source")

            raw_desc = desc_elem.text if desc_elem is not None and desc_elem.text else ""
            raw_title = clean_html(title_elem.text if title_elem is not None and title_elem.text else "")
            link = link_elem.text.strip() if link_elem is not None and link_elem.text else ""
            summary = clean_html(raw_desc)
            pub_date_str = pub_elem.text.strip() if pub_elem is not None and pub_elem.text else ""

            if not raw_title or not link or is_junk_title(raw_title):
                continue

            source_name = fallback_source
            if source_elem is not None and source_elem.text:
                source_name = source_elem.text.strip()
            elif " - " in raw_title:
                parts = raw_title.rsplit(" - ", 1)
                raw_title = parts[0].strip()
                source_name = parts[1].strip()

            if "facebook.com/sanjosedbantique" in link.lower() or "sanjosedbantique" in raw_title.lower():
                source_name = "LGU San Jose (Official FB)"

            title, clean_summary = split_title_and_summary(raw_title, summary)
            if not title:
                continue

            if not is_philippines_antique(title, clean_summary or summary):
                continue

            pub_dt, timestamp = parse_pub_date(pub_date_str)
            rss_image = extract_rss_image(item, raw_desc)

            items.append({
                "id": make_news_id(link),
                "title": title,
                "summary": clean_summary,
                "excerpt": clean_summary,
                "content": clean_summary if clean_summary else title,
                "url": link,
                "sourceUrl": link,
                "publishedAt": pub_dt.isoformat(),
                "date": pub_dt.isoformat(),
                "timestamp": timestamp,
                "source": source_name,
                "category": "san-jose-official",
                "municipality": "San Jose",
                "imageUrl": DEFAULT_IMAGES["default"],
                "_rss_image": rss_image,
            })
    except Exception as exc:
        print(f"Warning: Failed to fetch RSS feed {feed_url}: {exc}")
    return items

def fetch_wp_api(api_url: str, source_name: str) -> list:
    items = []
    try:
        req = urllib.request.Request(
            api_url,
            headers={**HEADERS, "Accept": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            posts = json.loads(response.read().decode("utf-8", errors="ignore"))
        if not isinstance(posts, list):
            return items

        for post in posts:
            raw_title = clean_html(post.get("title", {}).get("rendered", ""))
            raw_excerpt = clean_html(post.get("excerpt", {}).get("rendered", ""))
            link = (post.get("link") or "").strip()
            if not raw_title or not link or is_junk_title(raw_title):
                continue

            title, clean_summary = split_title_and_summary(raw_title, raw_excerpt)
            if not title or not is_philippines_antique(title, clean_summary or raw_excerpt):
                continue

            date_str = post.get("date_gmt") or post.get("date") or ""
            try:
                pub_dt = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
                if pub_dt.tzinfo is None:
                    pub_dt = pub_dt.replace(tzinfo=timezone.utc)
                else:
                    pub_dt = pub_dt.astimezone(timezone.utc)
                timestamp = int(pub_dt.timestamp())
            except Exception:
                pub_dt = datetime.now(timezone.utc)
                timestamp = int(pub_dt.timestamp())

            thumb = ""
            embedded_media = post.get("_embedded", {}).get("wp:featuredmedia", [])
            if isinstance(embedded_media, list) and embedded_media:
                candidate = (embedded_media[0].get("source_url") or "").strip()
                if is_usable_image_url(candidate):
                    thumb = candidate

            items.append({
                "id": make_news_id(link),
                "title": title,
                "summary": clean_summary,
                "excerpt": clean_summary,
                "content": clean_summary if clean_summary else title,
                "url": link,
                "sourceUrl": link,
                "publishedAt": pub_dt.isoformat(),
                "date": pub_dt.isoformat(),
                "timestamp": timestamp,
                "source": source_name,
                "category": "san-jose-official",
                "municipality": "San Jose",
                "imageUrl": DEFAULT_IMAGES["default"],
                "_rss_image": thumb,
            })
    except Exception as exc:
        print(f"Warning: Failed to fetch WP API {api_url}: {exc}")
    return items

def main():
    print("Starting Official San Jose LGU Facebook & Multi-Outlet News Crawler...")
    all_news = []

    # Direct WordPress REST API (Brigada News Philippines — real S3 thumbnails, zero rate limits)
    wp_queries = [
        ("https://www.brigadanews.ph/wp-json/wp/v2/posts?search=San%20Jose%20Antique&per_page=10&_embed", "Brigada News"),
        ("https://www.brigadanews.ph/wp-json/wp/v2/posts?search=Antique&per_page=10&_embed", "Brigada News"),
    ]
    for wp_url, src_name in wp_queries:
        all_news.extend(fetch_wp_api(wp_url, src_name))

    # Direct Western Visayas & national RSS feeds (richer thumbnails & direct URLs)
    for feed_url, fallback_src in DIRECT_RSS_FEEDS:
        all_news.extend(fetch_rss_feed(feed_url, fallback_src))

    # Queries including Official Facebook Page & Official Announcement Indexing
    queries = [
        ('site:facebook.com/sanjosedbantique', "LGU San Jose (Official FB)"),
        ('site:facebook.com "San Jose de Buenavista" Antique', "LGU San Jose (Official FB)"),
        ('site:brigadanews.ph Antique when:1d', "Brigada News Antique"),
        ('site:brigadanews.ph "San Jose" when:1d', "Brigada News Antique"),
        ('"San Jose" Antique news Philippines when:1d', "Web News"),
        ('"Antique province" news Philippines when:1d', "Regional News"),
        ('site:pia.gov.ph Antique when:2d', "PIA Antique"),
        ('site:pna.gov.ph Antique when:2d', "PNA Antique"),
        ('site:facebook.com/sanjosedbantique when:7d', "LGU San Jose (Official FB)"),
    ]

    for q_str, fallback_src in queries:
        encoded_query = urllib.parse.quote(q_str)
        gn_url = f"https://news.google.com/rss/search?q={encoded_query}&hl=en-PH&gl=PH&ceid=PH:en"
        items = fetch_rss_feed(gn_url, fallback_src)
        all_news.extend(items)

    seen_urls = set()
    seen_titles = set()
    unique_news = []
    now_utc = datetime.now(timezone.utc)

    for item in all_news:
        norm_title = item["title"].lower()
        if item["url"] not in seen_urls and norm_title not in seen_titles:
            seen_urls.add(item["url"])
            seen_titles.add(norm_title)

            pub_dt = datetime.fromisoformat(item["publishedAt"])
            age_hours = (now_utc - pub_dt).total_seconds() / 3600
            item["age_hours"] = round(age_hours, 1)

            if age_hours <= 72.0:  # Strictly fresh news within the last 3 days (72 hours)
                unique_news.append(item)

    # Sort strictly newest first
    unique_news.sort(key=lambda x: x["timestamp"], reverse=True)

    strictly_24h = [item for item in unique_news if item["age_hours"] <= 24.0]
    final_news = unique_news[:6]

    output_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "src", "data", "news.json")
    )
    existing_by_id = {}
    if os.path.isfile(output_path):
        try:
            with open(output_path, "r", encoding="utf-8") as ef:
                for prev in json.load(ef):
                    if isinstance(prev, dict) and prev.get("id"):
                        existing_by_id[prev["id"]] = prev
        except Exception:
            pass

    # Resolve real thumbnails only for the final selected items (fast & polite)
    real_thumb_count = 0
    for item in final_news:
        thumb = resolve_thumbnail(item)
        if thumb == DEFAULT_IMAGES["default"] and item["id"] in existing_by_id:
            prev = existing_by_id[item["id"]]
            prev_img = prev.get("imageUrl", "")
            prev_img_valid = bool(prev_img and prev_img != DEFAULT_IMAGES["default"])
            if prev_img_valid and prev_img.startswith("/images/news/"):
                prev_img_valid = os.path.isfile(
                    os.path.join(NEWS_IMAGES_DIR, os.path.basename(prev_img))
                )
            if prev_img_valid:
                thumb = prev_img
            if "news.google.com" in item["url"] and "news.google.com" not in prev.get("url", ""):
                item["url"] = prev["url"]
                item["sourceUrl"] = prev.get("sourceUrl", prev["url"])
        item["imageUrl"] = thumb
        if thumb != DEFAULT_IMAGES["default"]:
            real_thumb_count += 1

    cleanup_stale_thumbnails(final_news)

    print(f"Total San Jose LGU & Philippine Antique articles fetched: {len(unique_news)}")
    print(f"Articles strictly within 24 hours: {len(strictly_24h)}")
    print(f"Resolved real thumbnails: {real_thumb_count}/{len(final_news)}")

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(final_news, f, indent=2, ensure_ascii=False)

    print(f"Successfully saved {len(final_news)} fresh San Jose LGU & news items to {output_path}")

if __name__ == "__main__":
    main()
