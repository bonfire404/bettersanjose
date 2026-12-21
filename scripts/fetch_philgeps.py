#!/usr/bin/env python3
"""
Automated PhilGEPS Procurement Snapshot Fetcher for San Jose de Buenavista, Antique.
Queries the public Hugging Face Parquet dataset remotely via DuckDB (httpfs) so the
492 MB national dataset is never downloaded into the repository.
Saves only verified San Jose de Buenavista, Antique records to:
  src/data/transparency/philgeps-san-jose.json
"""

import json
import os
import sys
from datetime import datetime, timezone

import duckdb

PARQUET_URL = (
    "https://huggingface.co/datasets/bettergovph/philgeps-data/resolve/main/philgeps.parquet"
)
OUTPUT_PATH = os.path.abspath(
    os.path.join(
        os.path.dirname(__file__),
        "..",
        "src",
        "data",
        "transparency",
        "philgeps-san-jose.json",
    )
)


def main() -> None:
    print("Querying Hugging Face PhilGEPS dataset via DuckDB (httpfs)...")
    con = duckdb.connect()
    con.execute("INSTALL httpfs; LOAD httpfs;")

    query = f"""
        SELECT
            CAST(id AS VARCHAR) AS id,
            COALESCE(reference_id, '') AS reference_id,
            COALESCE(contract_no, '') AS contract_no,
            COALESCE(award_title, '') AS award_title,
            COALESCE(notice_title, '') AS notice_title,
            COALESCE(awardee_name, '') AS awardee_name,
            COALESCE(organization_name, '') AS organization_name,
            COALESCE(area_of_delivery, '') AS area_of_delivery,
            COALESCE(business_category, '') AS business_category,
            COALESCE(CAST(contract_amount AS DOUBLE), 0.0) AS contract_amount,
            CASE
                WHEN award_date IS NOT NULL THEN strftime(award_date, '%Y-%m-%d')
                ELSE ''
            END AS award_date,
            COALESCE(award_status, '') AS award_status
        FROM read_parquet('{PARQUET_URL}')
        WHERE upper(COALESCE(organization_name, '')) LIKE '%SAN JOSE%'
          AND (
              upper(COALESCE(organization_name, '')) LIKE '%ANTIQUE%'
              OR upper(COALESCE(organization_name, '')) LIKE '%BUENAVISTA%'
          )
        ORDER BY award_date DESC NULLS LAST, contract_amount DESC NULLS LAST
    """

    rows = con.execute(query).fetchall()
    cols = [d[0] for d in con.description]

    if not rows:
        print(
            "Warning: Query returned 0 rows. Preserving existing snapshot.",
            file=sys.stderr,
        )
        sys.exit(1)

    items = [dict(zip(cols, row)) for row in rows]
    total_amount = round(sum(float(item["contract_amount"] or 0.0) for item in items), 2)
    snapshot = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "https://huggingface.co/datasets/bettergovph/philgeps-data",
        "count": len(items),
        "totalAmount": total_amount,
        "items": items,
    }

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(snapshot, f, indent=2, ensure_ascii=False)

    print(
        f"Saved {len(items)} San Jose de Buenavista PhilGEPS contracts "
        f"(total PHP {total_amount:,.2f}) to {OUTPUT_PATH}"
    )


if __name__ == "__main__":
    main()
