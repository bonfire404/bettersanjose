import { Suspense, lazy } from 'react';

import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
} from 'react-router-dom';

import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';

import { DevelopmentBanner } from '@/components/layout/DevelopmentBanner';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SEO } from '@/components/layout/SEO';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { BackToTop } from '@/components/ui/BackToTop';
import { PageLoadingState } from '@/components/ui/Skeletons';
import Ticker from '@/components/ui/Ticker';

// Keep Home eager for instant initial paint (LCP)
import Home from '@/pages/Home';

// Lazy-loaded Routes for fast initial load & smooth main-thread responsiveness
const ContactUs = lazy(() => import('@/pages/ContactUs'));
const Discord = lazy(() => import('@/pages/Discord'));
const Ideas = lazy(() => import('@/pages/Ideas'));
const JoinUs = lazy(() => import('@/pages/JoinUs'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const SearchPage = lazy(() => import('@/pages/Search'));
const TermsOfService = lazy(() => import('@/pages/TermsOfService'));
const AboutPage = lazy(() => import('@/pages/about'));
const AccessibilityPage = lazy(() => import('@/pages/accessibility'));
const SitemapPage = lazy(() => import('@/pages/sitemap'));

// Data Pages
const ForexPage = lazy(() => import('@/pages/data/forex'));
const WeatherPage = lazy(() => import('@/pages/data/weather'));

// Services
const ServicesLayout = lazy(() => import('@/pages/services/layout'));
const Services = lazy(() => import('@/pages/services'));
const ServiceDetail = lazy(() => import('@/pages/services/[service]'));

// Government Directory Modules
const GovernmentRootLayout = lazy(() => import('@/pages/government/layout'));
const ElectedOfficialsLayout = lazy(
  () => import('@/pages/government/elected-officials/layout')
);
const ElectedOfficialsIndex = lazy(
  () => import('@/pages/government/elected-officials')
);
const MunicipalCommitteesPage = lazy(
  () => import('@/pages/government/elected-officials/municipal-committees')
);
const DepartmentsLayout = lazy(
  () => import('@/pages/government/departments/layout')
);
const DepartmentsIndex = lazy(() => import('@/pages/government/departments'));
const DepartmentDetail = lazy(
  () => import('@/pages/government/departments/[department]')
);
const BarangaysLayout = lazy(
  () => import('@/pages/government/barangays/layout')
);
const BarangaysIndex = lazy(() => import('@/pages/government/barangays'));
const BarangayDetail = lazy(
  () => import('@/pages/government/barangays/[barangay]')
);
const ReferenceImplementationPage = lazy(
  () => import('@/pages/government/reference-implementation')
);

// Statistics
const StatisticsLayout = lazy(() => import('@/pages/statistics/layout'));
const PopulationPage = lazy(() => import('@/pages/statistics/PopulationPage'));
const MunicipalIncomePage = lazy(
  () => import('@/pages/statistics/MunicipalIncomePage')
);
const CompetitivenessPage = lazy(
  () => import('@/pages/statistics/CompetitivenessPage')
);

// OpenLGU Legislation
const OpenLGULayout = lazy(() => import('@/pages/openlgu/layout'));
const LegislationIndex = lazy(() => import('@/pages/openlgu/index'));
const OfficialsIndex = lazy(() => import('@/pages/openlgu/officials'));
const TermsIndex = lazy(() => import('@/pages/openlgu/terms'));
const LegacyDocumentRedirect = lazy(
  () => import('@/pages/openlgu/LegacyDocumentRedirect')
);
const LegislationDetail = lazy(() => import('@/pages/openlgu/[document]'));
const SessionDetail = lazy(() => import('@/pages/openlgu/[session]'));
const PersonDetail = lazy(() => import('@/pages/openlgu/[person]'));
const TermDetail = lazy(() => import('@/pages/openlgu/[term]'));

// Transparency
const TransparencyLayout = lazy(() => import('@/pages/transparency/layout'));
const TransparencyIndex = lazy(() => import('@/pages/transparency/index'));
const FinancialPage = lazy(() => import('@/pages/transparency/financial'));
const ProcurementPage = lazy(() => import('@/pages/transparency/procurement'));
const InfrastructurePage = lazy(
  () => import('@/pages/transparency/infrastructure')
);
const InfrastructureDetail = lazy(
  () => import('@/pages/transparency/infrastructure/[project]')
);

// Admin Routes
const AdminLayout = lazy(() => import('@/pages/admin/layout'));
const AdminDashboard = lazy(() => import('@/pages/admin/index'));
const AdminDocuments = lazy(() => import('@/pages/admin/Documents'));
const AdminErrorLog = lazy(() => import('@/pages/admin/ErrorLog'));
const AdminAuditLog = lazy(() => import('@/pages/admin/AuditLog'));
const AdminReviewQueue = lazy(() => import('@/pages/admin/ReviewQueue'));
const AdminReconcile = lazy(() => import('@/pages/admin/Reconcile'));
const DeletionQueue = lazy(
  () => import('@/pages/admin/components/DeletionQueue')
);
const PersonMergeTool = lazy(
  () => import('@/pages/admin/components/PersonMergeTool')
);

function RouteLoadingFallback() {
  return <PageLoadingState message='Loading page' />;
}

function App() {
  return (
    <Router>
      <NuqsAdapter>
        <AppContent />
      </NuqsAdapter>
    </Router>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className='flex min-h-screen flex-col overflow-x-clip bg-kapwa-bg-surface'>
      <SEO />
      {!isAdminRoute && <DevelopmentBanner />}
      {!isAdminRoute && <Navbar />}
      {!isAdminRoute && <Ticker />}
      <ScrollToTop />

      <Suspense fallback={<RouteLoadingFallback />}>
        <div
          key={location.pathname}
          className='animate-page-enter flex grow flex-col'
        >
          <Routes>
          {/* Standard Global Pages */}
          <Route path='/' element={<Home />} />
          <Route path='/about' element={<AboutPage />} />
          <Route path='/contact' element={<ContactUs />} />
          <Route path='/accessibility' element={<AccessibilityPage />} />
          <Route path='/search' element={<SearchPage />} />
          <Route path='/ideas' element={<Ideas />} />
          <Route path='/join-us' element={<JoinUs />} />
          <Route path='/terms-of-service' element={<TermsOfService />} />
          <Route path='/sitemap' element={<SitemapPage />} />
          <Route path='/discord' element={<Discord />} />

          {/* Data Utilities */}
          <Route path='/data/weather' element={<WeatherPage />} />
          <Route path='/data/forex' element={<ForexPage />} />

          {/* Services Module (Detail nested in Layout for Sidebar persistence) */}
          <Route path='/services' element={<ServicesLayout />}>
            <Route index element={<Services />} />
            <Route path=':service' element={<ServiceDetail />} />
          </Route>

          {/* Government Directory Hub */}
          <Route path='/government' element={<GovernmentRootLayout />}>
            <Route index element={<Navigate to='elected-officials' replace />} />

            {/* 1. Elected Officials */}
            <Route
              path='elected-officials'
              element={<ElectedOfficialsLayout />}
            >
              <Route index element={<ElectedOfficialsIndex />} />
              <Route path='committees' element={<MunicipalCommitteesPage />} />
            </Route>

            {/* 2. Municipal Departments */}
            <Route path='departments' element={<DepartmentsLayout />}>
              <Route index element={<DepartmentsIndex />} />
              <Route path=':department' element={<DepartmentDetail />} />
            </Route>

            {/* 3. Barangay Directory */}
            <Route path='barangays' element={<BarangaysLayout />}>
              <Route index element={<BarangaysIndex />} />
              <Route path=':barangay' element={<BarangayDetail />} />
            </Route>

            {/* 4. Reference Implementation */}
            <Route
              path='reference-implementation'
              element={<ReferenceImplementationPage />}
            />
          </Route>

          {/* Statistics Dashboard */}
          <Route path='statistics' element={<StatisticsLayout />}>
            <Route index element={<PopulationPage />} />
            <Route path='population' element={<PopulationPage />} />
            <Route path='municipal-income' element={<MunicipalIncomePage />} />
            <Route path='competitiveness' element={<CompetitivenessPage />} />
          </Route>

          {/* OpenLGU Portal */}
          <Route path='openlgu' element={<OpenLGULayout />}>
            <Route index element={<LegislationIndex />} />
            <Route path='officials' element={<OfficialsIndex />} />
            <Route path='terms' element={<TermsIndex />} />
            {/* Legacy redirect for backward compatibility */}
            <Route path=':type/:document' element={<LegacyDocumentRedirect />} />
            {/* New unified document route */}
            <Route path='documents/:document' element={<LegislationDetail />} />
            <Route path='session/:sessionId' element={<SessionDetail />} />
            <Route path='person/:personId' element={<PersonDetail />} />
            <Route path='term/:termId' element={<TermDetail />} />
          </Route>

          {/* Transparency Portal */}
          <Route path='/transparency' element={<TransparencyLayout />}>
            <Route index element={<TransparencyIndex />} />
            <Route path='financial' element={<FinancialPage />} />
            <Route path='procurement' element={<ProcurementPage />} />
            <Route path='/transparency/infrastructure'>
              <Route index element={<InfrastructurePage />} />
              <Route path=':contractId' element={<InfrastructureDetail />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route path='/admin' element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path='documents' element={<AdminDocuments />} />
            <Route path='persons/merge' element={<PersonMergeTool />} />
            <Route path='persons/deletion-queue' element={<DeletionQueue />} />
            <Route path='errors' element={<AdminErrorLog />} />
            <Route path='audit-logs' element={<AdminAuditLog />} />
            <Route path='review-queue' element={<AdminReviewQueue />} />
            <Route path='reconcile' element={<AdminReconcile />} />
          </Route>

          {/* Catch-all 404 */}
          <Route path='*' element={<NotFound />} />
        </Routes>
        </div>
      </Suspense>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <BackToTop />}
    </div>
  );
}

export default App;
