import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AdminHeader } from '../components/admin/AdminHeader';
import {
  AdminLoginView,
  type ActiveSessionConflict,
} from '../components/admin/AdminLoginView';
import type { AdminCounts, AdminTab, PendingDelete } from '../components/admin/types';
import { ConfirmModal } from '../components/ConfirmModal';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Loader } from '../components/Loader';
import {
  adminDeleteApplication,
  adminDeleteContact,
  adminDeleteJob,
  adminDeleteProduct,
  adminDeleteProject,
  adminDeleteQuote,
  adminDeleteService,
  adminDeleteSolution,
  adminDeleteTechnology,
  adminFetchApplications,
  adminFetchContacts,
  adminFetchQuotes,
  adminRetryDatabase,
  ApiError,
  fetchAdminOverview,
  fetchAuthStatus,
  fetchCurrentAdmin,
  fetchJobs,
  fetchProducts,
  fetchProjects,
  fetchServices,
  fetchSolutions,
  fetchTechnologies,
  loginAdmin,
  logoutAdmin,
  refreshAdminToken,
  setupAdminAccount,
} from '../lib/api';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearSession, setSession } from '../store/slices/authSlice';
import { invalidateCatalog } from '../store/slices/catalogSlice';
import { addToast } from '../store/slices/toastSlice';
import type {
  ApplicationItem,
  ApplicationStatus,
  ContactItem,
  JobItem,
  NavigateFn,
  ProductItem,
  ProjectItem,
  QuoteItem,
  ServiceItem,
  SolutionItem,
  SystemStatus,
  TechnologyItem,
} from '../types';

// Lazy-load every Admin tab module so initial admin bundle stays fast and lightweight
const AdminOverviewTab = lazy(() =>
  import('../components/admin/AdminOverviewTab').then((m) => ({ default: m.AdminOverviewTab }))
);
const AdminProductsTab = lazy(() =>
  import('../components/admin/AdminProductsTab').then((m) => ({ default: m.AdminProductsTab }))
);
const AdminServicesTab = lazy(() =>
  import('../components/admin/AdminServicesTab').then((m) => ({ default: m.AdminServicesTab }))
);
const AdminSolutionsTab = lazy(() =>
  import('../components/admin/AdminSolutionsTab').then((m) => ({ default: m.AdminSolutionsTab }))
);
const AdminTechnologiesTab = lazy(() =>
  import('../components/admin/AdminTechnologiesTab').then((m) => ({
    default: m.AdminTechnologiesTab,
  }))
);
const AdminCareersTab = lazy(() =>
  import('../components/admin/AdminCareersTab').then((m) => ({ default: m.AdminCareersTab }))
);
const AdminPortfolioTab = lazy(() =>
  import('../components/admin/AdminPortfolioTab').then((m) => ({ default: m.AdminPortfolioTab }))
);
const AdminApplicationsTab = lazy(() =>
  import('../components/admin/AdminApplicationsTab').then((m) => ({
    default: m.AdminApplicationsTab,
  }))
);
const AdminLeadsTab = lazy(() =>
  import('../components/admin/AdminLeadsTab').then((m) => ({ default: m.AdminLeadsTab }))
);

interface AdminPageProps {
  onNavigate: NavigateFn;
}

const EMPTY_COUNTS: AdminCounts = {
  jobs: 0,
  projects: 0,
  products: 0,
  services: 0,
  solutions: 0,
  technologies: 0,
  applications: 0,
  contacts: 0,
  quotes: 0,
};

export function AdminPage({ onNavigate }: AdminPageProps) {
  const dispatch = useAppDispatch();
  const {
    authenticated,
    email: adminEmail,
    deviceLabel,
    expiresAt,
    sessionExpiredNotice,
    sessionExpiredReason,
  } = useAppSelector((state) => state.auth);

  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [activeConflict, setActiveConflict] = useState<ActiveSessionConflict | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [solutions, setSolutions] = useState<SolutionItem[]>([]);
  const [technologies, setTechnologies] = useState<TechnologyItem[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [counts, setCounts] = useState<AdminCounts>(EMPTY_COUNTS);
  const [loadingData, setLoadingData] = useState(false);
  const [databaseIssue, setDatabaseIssue] = useState('');
  const [retryingDb, setRetryingDb] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = useCallback(
    (msg: string) => {
      dispatch(addToast({ type: 'success', message: msg }));
    },
    [dispatch]
  );

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && err.status === 401) {
        dispatch(clearSession({ expired: true, reason: err.message }));
        return;
      }
      dispatch(
        addToast({
          type: 'error',
          title: 'Request Failed',
          message: err instanceof Error ? err.message : fallback,
        })
      );
    },
    [dispatch]
  );

  // Restore cookie-backed session on page load / refresh and check setup state
  useEffect(() => {
    let mounted = true;
    async function bootstrapAuth() {
      try {
        const [sysStatus, existingSession] = await Promise.all([
          fetchAuthStatus(),
          fetchCurrentAdmin().catch(() => null),
        ]);
        if (!mounted) return;
        setStatus(sysStatus);
        if (existingSession?.authenticated) {
          dispatch(
            setSession({
              email: existingSession.email,
              deviceLabel: existingSession.deviceLabel,
              expiresAt: existingSession.expiresAt,
            })
          );
        }
      } catch {
        if (mounted) setAuthError('Unable to reach server authentication endpoint.');
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }
    void bootstrapAuth();
    return () => {
      mounted = false;
    };
  }, [dispatch]);

  // Enforce single-device exclusivity live: check active cookie session every 20s and on tab focus
  useEffect(() => {
    if (!authenticated) return;
    const verifyActiveSession = () => {
      fetchCurrentAdmin().catch(() => {
        // 401 interceptor automatically clears Redux session and shows toast
      });
    };
    const interval = window.setInterval(verifyActiveSession, 20_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        verifyActiveSession();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authenticated]);

  const loadDashboardData = useCallback(async () => {
    if (!authenticated) return;
    setLoadingData(true);
    try {
      const [
        overview,
        jobList,
        projList,
        prodList,
        svcList,
        solList,
        techList,
        appList,
        contactList,
        quoteList,
      ] = await Promise.all([
        fetchAdminOverview(''),
        fetchJobs(),
        fetchProjects(),
        fetchProducts(),
        fetchServices(),
        fetchSolutions(),
        fetchTechnologies(),
        adminFetchApplications(''),
        adminFetchContacts(''),
        adminFetchQuotes(''),
      ]);
      setCounts(overview.counts);
      setDatabaseIssue(overview.databaseIssue ?? '');
      setStatus((prev) =>
        prev
          ? { ...prev, database: overview.database, media: overview.media }
          : {
              database: overview.database,
              media: overview.media,
              setupRequired: false,
              envConfigured: false,
            }
      );
      setJobs(jobList);
      setProjects(projList);
      setProducts(prodList);
      setServices(svcList);
      setSolutions(solList);
      setTechnologies(techList);
      setApplications(appList);
      setContacts(contactList);
      setQuotes(quoteList);
      dispatch(invalidateCatalog());
    } catch (err) {
      handleApiError(err, 'Failed to load admin data.');
    } finally {
      setLoadingData(false);
    }
  }, [authenticated, handleApiError, dispatch]);

  useEffect(() => {
    if (authenticated) {
      void loadDashboardData();
    }
  }, [authenticated, loadDashboardData]);

  const handleAuthSubmit = async (
    emailInput: string,
    passwordInput: string,
    forceTakeover = false
  ): Promise<boolean> => {
    setAuthError('');
    setActiveConflict(null);
    setAuthSubmitting(true);
    try {
      const session = status?.setupRequired
        ? await setupAdminAccount(emailInput, passwordInput)
        : await loginAdmin(emailInput, passwordInput, forceTakeover);
      dispatch(
        setSession({
          email: session.email,
          deviceLabel: session.deviceLabel,
          expiresAt: session.expiresAt,
        })
      );
      setStatus((prev) => (prev ? { ...prev, setupRequired: false } : prev));
      dispatch(
        addToast({
          type: 'success',
          title: forceTakeover ? 'Device Session Transferred' : 'Signed In',
          message: `Welcome back, ${session.email}.`,
        })
      );
      return true;
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.code === 'ACTIVE_SESSION_EXISTS') {
        const activeDevice =
          typeof err.data?.activeDevice === 'string' ? err.data.activeDevice : 'another device';
        const activeSince =
          typeof err.data?.activeSince === 'number' ? err.data.activeSince : undefined;
        setActiveConflict({ deviceLabel: activeDevice, activeSince });
        dispatch(
          addToast({
            type: 'warning',
            title: 'Already Signed In Elsewhere',
            message: `Active session detected on ${activeDevice}.`,
          })
        );
        return false;
      }
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setAuthError(msg);
      dispatch(addToast({ type: 'error', title: 'Sign In Failed', message: msg }));
      return false;
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRefreshSession = useCallback(async (): Promise<boolean> => {
    if (!authenticated) return false;
    try {
      const renewed = await refreshAdminToken('');
      dispatch(
        setSession({
          email: renewed.email,
          deviceLabel: renewed.deviceLabel,
          expiresAt: renewed.expiresAt,
        })
      );
      showToast('Session cookie rotated and extended.');
      return true;
    } catch (err) {
      handleApiError(err, 'Could not renew session.');
      return false;
    }
  }, [authenticated, dispatch, showToast, handleApiError]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutAdmin('');
    } catch {
      // Clear client state cleanly even if session already expired
    }
    dispatch(clearSession(undefined));
    setActiveConflict(null);
    dispatch(
      addToast({
        type: 'info',
        title: 'Signed Out',
        message: 'Your admin session cookie and active device lock were cleared.',
      })
    );
  }, [dispatch]);

  const handleRetryDatabase = async () => {
    if (!authenticated) return;
    setRetryingDb(true);
    try {
      const result = await adminRetryDatabase('');
      setDatabaseIssue(result.databaseIssue ?? '');
      if (result.connected) {
        showToast('Connected to MongoDB Atlas.');
        await loadDashboardData();
      } else {
        dispatch(
          addToast({
            type: 'warning',
            title: 'Database Unreachable',
            message: result.databaseIssue || 'MongoDB Atlas is still unreachable.',
          })
        );
      }
    } catch (err) {
      handleApiError(err, 'Unable to retry MongoDB connection.');
    } finally {
      setRetryingDb(false);
    }
  };

  const handleApplicationStatusUpdated = (id: string, nextStatus: ApplicationStatus) => {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
  };

  const executeConfirmedDelete = async () => {
    if (!authenticated || !pendingDelete) return;
    setDeleting(true);
    try {
      switch (pendingDelete.kind) {
        case 'job':
          await adminDeleteJob('', pendingDelete.id);
          showToast('Job posting removed.');
          break;
        case 'project':
          await adminDeleteProject('', pendingDelete.id);
          showToast('Portfolio project removed from website.');
          break;
        case 'product':
          await adminDeleteProduct('', pendingDelete.id);
          showToast('Product removed from website.');
          break;
        case 'service':
          await adminDeleteService('', pendingDelete.id);
          showToast('Service removed from website.');
          break;
        case 'solution':
          await adminDeleteSolution('', pendingDelete.id);
          showToast('Solution removed from website.');
          break;
        case 'technology':
          await adminDeleteTechnology('', pendingDelete.id);
          showToast('Technology removed from Tech Stack.');
          break;
        case 'application':
          await adminDeleteApplication('', pendingDelete.id);
          showToast('Application deleted.');
          break;
        case 'contact':
          await adminDeleteContact('', pendingDelete.id);
          showToast('Inquiry deleted.');
          break;
        case 'quote':
          await adminDeleteQuote('', pendingDelete.id);
          showToast('Quotation request deleted.');
          break;
      }
      setPendingDelete(null);
      await loadDashboardData();
    } catch (err) {
      handleApiError(err, 'Unable to complete removal.');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading) {
    return <Loader fullScreen={false} message="Checking admin session" />;
  }

  if (!authenticated) {
    return (
      <AdminLoginView
        isSetup={Boolean(status?.setupRequired)}
        sessionExpiredNotice={sessionExpiredNotice}
        sessionExpiredReason={sessionExpiredReason}
        activeSessionConflict={activeConflict}
        submitting={authSubmitting}
        error={authError}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; count?: number; icon: string }> = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'products', label: 'Products', count: counts.products, icon: 'inventory_2' },
    { id: 'services', label: 'Services', count: counts.services, icon: 'design_services' },
    { id: 'solutions', label: 'Solutions', count: counts.solutions, icon: 'layers' },
    { id: 'technologies', label: 'Tech Stack', count: counts.technologies, icon: 'memory' },
    { id: 'careers', label: 'Careers', count: counts.jobs, icon: 'work' },
    { id: 'portfolio', label: 'Portfolio', count: counts.projects, icon: 'folder_special' },
    { id: 'applications', label: 'Applications', count: counts.applications, icon: 'badge' },
    { id: 'leads', label: 'Leads', count: counts.quotes + counts.contacts, icon: 'inbox' },
  ];

  return (
    <section className="py-8 lg:py-12 bg-light-surface min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-7">
        <AdminHeader
          adminEmail={adminEmail}
          deviceLabel={deviceLabel}
          expiresAt={expiresAt}
          onRefreshData={() => {
            void loadDashboardData();
          }}
          onRefreshSession={handleRefreshSession}
          onNavigate={onNavigate}
          onLogout={handleLogout}
        />

        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex flex-wrap gap-2 p-2 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ${
                  active
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[11px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {status?.database === 'memory' && databaseIssue && (
          <div className="p-4 rounded-xl bg-light-error-container/40 border border-light-error/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-body text-body-sm text-light-on-surface">{databaseIssue}</p>
            <button
              type="button"
              disabled={retryingDb}
              onClick={handleRetryDatabase}
              className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container disabled:opacity-60 cursor-pointer shrink-0"
            >
              {retryingDb ? 'Reconnecting...' : 'Retry Database'}
            </button>
          </div>
        )}

        {loadingData && (
          <div className="py-2 text-center font-body text-body-sm text-light-on-surface-variant">
            Syncing records...
          </div>
        )}

        <ErrorBoundary>
          <Suspense fallback={<Loader fullScreen={false} message="Loading admin section" />}>
            {activeTab === 'overview' && (
              <AdminOverviewTab
                counts={counts}
                applications={applications}
                quotes={quotes}
                contacts={contacts}
                onSelectTab={setActiveTab}
              />
            )}
            {activeTab === 'products' && (
              <AdminProductsTab
                token=""
                products={products}
                onReload={loadDashboardData}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
              />
            )}
            {activeTab === 'services' && (
              <AdminServicesTab
                token=""
                services={services}
                onReload={loadDashboardData}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
              />
            )}
            {activeTab === 'solutions' && (
              <AdminSolutionsTab
                token=""
                solutions={solutions}
                onReload={loadDashboardData}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
              />
            )}
            {activeTab === 'technologies' && (
              <AdminTechnologiesTab
                token=""
                technologies={technologies}
                onReload={loadDashboardData}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
                onNavigate={onNavigate}
              />
            )}
            {activeTab === 'careers' && (
              <AdminCareersTab
                token=""
                jobs={jobs}
                onReload={loadDashboardData}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
              />
            )}
            {activeTab === 'portfolio' && (
              <AdminPortfolioTab
                token=""
                projects={projects}
                onReload={loadDashboardData}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
              />
            )}
            {activeTab === 'applications' && (
              <AdminApplicationsTab
                token=""
                applications={applications}
                onStatusUpdated={handleApplicationStatusUpdated}
                onToast={showToast}
                onError={handleApiError}
                onRequestDelete={setPendingDelete}
              />
            )}
            {activeTab === 'leads' && (
              <AdminLeadsTab
                quotes={quotes}
                contacts={contacts}
                onToast={showToast}
                onRequestDelete={setPendingDelete}
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </div>

      {pendingDelete && (
        <ConfirmModal
          title={pendingDelete.title}
          message={`Are you sure you want to permanently remove "${pendingDelete.label}"? This action cannot be undone.`}
          confirmLabel="Yes, Remove"
          cancelLabel="Cancel"
          busy={deleting}
          onConfirm={executeConfirmedDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  );
}
