import { useParams } from 'react-router-dom';

import { Briefcase, GraduationCap as GraduationCapIcon, Users as UsersIcon } from '@phosphor-icons/react';

import { BarangayHeader } from '@/components/government/BarangayHeader';
import {
  OfficialCard,
  PunongBarangayCard,
} from '@/components/government/OfficialCard';
import { SEO } from '@/components/layout/SEO';
import {
  Breadcrumb,
  BreadcrumbHome,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/navigation/Breadcrumb';

import { toTitleCase } from '@/lib/stringUtils';

import barangaysData from '@/data/directory/barangays.json';

function PendingRosterNotice({
  label,
  barangayName,
}: {
  label: string;
  barangayName: string;
}) {
  const subject = encodeURIComponent(
    `BetterSJ Barangay Roster Update: ${barangayName} (${label})`
  );

  return (
    <div className='border-kapwa-border-weak bg-kapwa-bg-surface-raised rounded-xl border border-dashed px-4 py-3 text-xs text-kapwa-text-support sm:text-sm'>
      <span>{label} roster is currently being updated and verified. </span>
      <a
        href={`mailto:bonfire@base69.studio?subject=${subject}`}
        className='text-kapwa-text-brand font-medium underline underline-offset-2 hover:text-kapwa-text-brand-bold'
      >
        Submit verified names
      </a>
    </div>
  );
}

export default function BarangayDetail() {
  const { barangay: slug } = useParams();
  const barangay = barangaysData.find(b => b.slug === slug);

  if (!barangay)
    return <div className='p-20 text-center'>Barangay not found</div>;

  const displayName = toTitleCase(
    barangay.barangay_name.replace('BARANGAY ', '')
  );

  const punongBarangay = barangay.officials?.find(o =>
    o.role.includes('Punong Barangay')
  );
  const kagawads =
    barangay.officials?.filter(
      o => o.role.includes('SB Member') || o.role.includes('Kagawad')
    ) || [];
  const skOfficials =
    barangay.officials?.filter(
      o => o.role.includes('SK') || o.role.includes('Kabataan')
    ) || [];
  const secretary = barangay.officials?.find(o => o.role.includes('Secretary'));
  const treasurer = barangay.officials?.find(o => o.role.includes('Treasurer'));

  return (
    <div className='animate-in fade-in space-y-6 pb-20 duration-500'>
      <SEO
        title={`Barangay ${displayName}, San Jose de Buenavista`}
        description={`Official profile, address, Punong Barangay, Sangguniang Barangay (Kagawads), and Sangguniang Kabataan (SK) roster for Barangay ${displayName} in San Jose de Buenavista, Antique.`}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Barangays', url: '/government/barangays' },
          {
            name: displayName,
            url: `/government/barangays/${barangay.slug}`,
          },
        ]}
      />
      {/* Skip Link for Accessibility */}
      <a
        href='#main-content'
        className='focus:bg-kapwa-bg-surface focus:text-kapwa-text-strong focus:ring-kapwa-border-focus sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:ring-2'
      >
        Skip to main content
      </a>

      {/* --- BREADCRUMBS --- */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbHome href='/' />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href='/government/barangays'>
              Barangays
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{displayName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* --- COMPACT IDENTITY HEADER --- */}
      <BarangayHeader barangay={barangay} />

      {/* --- OFFICIALS SECTION (Unified) --- */}
      <main id='main-content' className='space-y-6'>
        {/* Section Header */}
        <div className='border-kapwa-border-weak flex items-center gap-2 border-b pb-3'>
          <UsersIcon
            aria-hidden='true'
            className='text-kapwa-text-disabled h-4 w-4'
          />
          <h2
            id='officials-heading'
            className='kapwa-heading-md text-kapwa-text-strong'
          >
            Barangay Officials
          </h2>
        </div>

        {/* Punong Barangay */}
        <div className='space-y-2' role='group' aria-label='Chief Executive'>
          <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
            Chief Executive (Punong Barangay)
          </p>
          {punongBarangay ? (
            <PunongBarangayCard official={punongBarangay} />
          ) : (
            <PendingRosterNotice
              label='Punong Barangay'
              barangayName={displayName}
            />
          )}
        </div>

        {/* Sangguniang Barangay */}
        <div
          className='space-y-2'
          role='group'
          aria-label='Sangguniang Barangay'
        >
          <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
            Sangguniang Barangay (Kagawads)
          </p>
          {kagawads.length > 0 ? (
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {kagawads.map(kagawad => (
                <OfficialCard
                  key={`${kagawad.role}-${kagawad.name}`}
                  official={kagawad}
                  role={
                    kagawad.role.includes('Kagawad')
                      ? kagawad.role
                      : 'Barangay Kagawad'
                  }
                  icon={UsersIcon}
                />
              ))}
            </div>
          ) : (
            <PendingRosterNotice
              label='Sangguniang Barangay (Kagawads)'
              barangayName={displayName}
            />
          )}
        </div>

        {/* Sangguniang Kabataan (SK) */}
        <div
          className='space-y-2'
          role='group'
          aria-label='Sangguniang Kabataan'
        >
          <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
            Sangguniang Kabataan (SK)
          </p>
          {skOfficials.length > 0 ? (
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {skOfficials.map(sk => (
                <OfficialCard
                  key={`${sk.role}-${sk.name}`}
                  official={sk}
                  role={sk.role.replace(/^SK\s+/, 'SK ')}
                  icon={GraduationCapIcon}
                />
              ))}
            </div>
          ) : (
            <PendingRosterNotice
              label='Sangguniang Kabataan (SK Chairperson & Kagawads)'
              barangayName={displayName}
            />
          )}
        </div>

        {/* Barangay Administration */}
        <div
          className='space-y-2'
          role='group'
          aria-label='Barangay Administration'
        >
          <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
            Barangay Administration (Secretary &amp; Treasurer)
          </p>
          {secretary || treasurer ? (
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
              {secretary && (
                <OfficialCard
                  official={secretary}
                  role='Barangay Secretary'
                  icon={Briefcase}
                />
              )}
              {treasurer && (
                <OfficialCard
                  official={treasurer}
                  role='Barangay Treasurer'
                  icon={Briefcase}
                />
              )}
            </div>
          ) : (
            <PendingRosterNotice
              label='Barangay Secretary & Treasurer'
              barangayName={displayName}
            />
          )}
        </div>
      </main>
    </div>
  );
}
