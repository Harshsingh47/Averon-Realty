'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';
import {
  fetchAdminAgents,
  fetchAdminAuditLogs,
  fetchAdminBuyerLeads,
  fetchAdminCategories,
  fetchAdminContent,
  fetchAdminEnquiries,
  fetchAdminNotifications,
  fetchAdminOverview,
  fetchAdminProperties,
  fetchAdminSellerLeads,
  fetchAdminSiteVisits,
  fetchAdminSubmissions,
  fetchAdminTeam,
  fetchAdminTransactions,
} from '@/lib/api';
import AdminOverviewTab from '@/components/admin/AdminOverviewTab';
import AdminPropertiesTab from '@/components/admin/AdminPropertiesTab';
import AdminSubmissionsTab from '@/components/admin/AdminSubmissionsTab';
import AdminCrmTab from '@/components/admin/AdminCrmTab';
import AdminAgentsTab from '@/components/admin/AdminAgentsTab';
import AdminVisitsTransactionsTab from '@/components/admin/AdminVisitsTransactionsTab';
import AdminSettingsAuditTab from '@/components/admin/AdminSettingsAuditTab';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'submissions', label: 'Submissions Queue' },
  { id: 'properties', label: 'Properties' },
  { id: 'buyers', label: 'Buyer CRM' },
  { id: 'sellers', label: 'Seller CRM' },
  { id: 'agents', label: 'Agents & Brokers' },
  { id: 'visits', label: 'Site Visits' },
  { id: 'transactions', label: 'Transactions & Commissions' },
  { id: 'content', label: 'Website & Enquiries' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'audit', label: 'Team & Audit Logs' },
];

export default function AdminDashboardShell() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [data, setData] = useState({
    overview: null,
    categories: [],
    properties: [],
    submissions: [],
    buyerLeads: [],
    sellerLeads: [],
    team: [],
    agents: [],
    visits: [],
    transactions: [],
    enquiries: [],
    contentItems: [],
    notifications: [],
    auditLogs: [],
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [
        overview,
        categoriesRes,
        propertiesRes,
        submissionsRes,
        buyersRes,
        sellersRes,
        teamRes,
        agentsRes,
        visitsRes,
        txnsRes,
        enquiriesRes,
        contentRes,
        notificationsRes,
        auditRes,
      ] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminCategories(),
        fetchAdminProperties(),
        fetchAdminSubmissions(),
        fetchAdminBuyerLeads(),
        fetchAdminSellerLeads(),
        fetchAdminTeam(),
        fetchAdminAgents(),
        fetchAdminSiteVisits(),
        fetchAdminTransactions(),
        fetchAdminEnquiries(),
        fetchAdminContent(),
        fetchAdminNotifications(60),
        fetchAdminAuditLogs(60),
      ]);

      setData({
        overview,
        categories: categoriesRes.items || [],
        properties: propertiesRes.items || [],
        submissions: submissionsRes.items || [],
        buyerLeads: buyersRes.items || [],
        sellerLeads: sellersRes.items || [],
        team: teamRes.items || [],
        agents: agentsRes.items || [],
        visits: visitsRes.items || [],
        transactions: txnsRes.items || [],
        enquiries: enquiriesRes.items || [],
        contentItems: contentRes.items || [],
        notifications: notificationsRes.items || [],
        auditLogs: auditRes.items || [],
      });
    } catch (err) {
      setError(err.message || 'Failed to load admin console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      router.replace(getDashboardPathForRole(user.role));
      return;
    }
    void (async () => {
      await loadAll();
    })();
  }, [authLoading, user, router, loadAll]);

  if (authLoading || !user || user.role !== 'ADMIN') {
    return (
      <div className="py-5 text-center bg-averon-ivory">
        <Loader2 size={24} className="text-averon-green" />
      </div>
    );
  }

  return (
    <div className="bg-averon-ivory">
      <section className="bg-averon-atelier py-4 border-bottom border-averon-gold">
        <div className="container-fluid px-3 px-lg-5 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span className="averon-eyebrow averon-eyebrow-light d-inline-flex align-items-center gap-1">
              <ShieldCheck size={13} /> AVERON Business Management Platform
            </span>
            <h1 className="h2 font-serif text-white mb-0">Admin Operations Console</h1>
          </div>

          <button
            type="button"
            className="btn btn-averon-outline-light btn-sm d-inline-flex align-items-center gap-2"
            onClick={() => {
              setNotice('');
              loadAll();
            }}
          >
            <RefreshCw size={14} />
            <span>Refresh Data</span>
          </button>
        </div>
      </section>

      <section className="py-4 py-md-5">
        <div className="container-fluid px-3 px-lg-5">

        {/* Tab Strip */}
        <div className="d-flex flex-wrap gap-2 mb-4">
          {ADMIN_TABS.map((t) => {
            const badge =
              t.id === 'submissions' && data.overview?.metrics?.pendingSubmissions
                ? data.overview.metrics.pendingSubmissions
                : null;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setError('');
                  setNotice('');
                  setTab(t.id);
                }}
                className={`btn btn-sm ${
                  tab === t.id ? 'btn-averon-primary' : 'btn-white bg-white border border-averon text-dark'
                }`}
              >
                {t.label}
                {badge !== null && <span className="badge bg-warning text-dark ms-2">{badge}</span>}
              </button>
            );
          })}
        </div>

        {error && <div className="alert alert-danger small mb-4">{error}</div>}
        {notice && <div className="alert alert-success small mb-4">{notice}</div>}

        {loading && !data.overview ? (
          <div className="bg-white border border-averon rounded-3 p-5 text-center">
            <Loader2 size={24} className="text-averon-green" />
          </div>
        ) : (
          <>
            {tab === 'overview' && <AdminOverviewTab overview={data.overview} onNavigate={setTab} />}
            {tab === 'submissions' && (
              <AdminSubmissionsTab
                submissions={data.submissions}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {tab === 'properties' && (
              <AdminPropertiesTab
                properties={data.properties}
                categories={data.categories}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {tab === 'buyers' && (
              <AdminCrmTab
                mode="buyer"
                leads={data.buyerLeads}
                team={data.team}
                properties={data.properties}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {tab === 'sellers' && (
              <AdminCrmTab
                mode="seller"
                leads={data.sellerLeads}
                team={data.team}
                properties={data.properties}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {tab === 'agents' && (
              <AdminAgentsTab
                agents={data.agents}
                properties={data.properties}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {tab === 'visits' && (
              <AdminVisitsTransactionsTab
                mode="visits"
                visits={data.visits}
                transactions={data.transactions}
                buyerLeads={data.buyerLeads}
                sellerLeads={data.sellerLeads}
                properties={data.properties}
                team={data.team}
                agents={data.agents}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {tab === 'transactions' && (
              <AdminVisitsTransactionsTab
                mode="transactions"
                visits={data.visits}
                transactions={data.transactions}
                buyerLeads={data.buyerLeads}
                sellerLeads={data.sellerLeads}
                properties={data.properties}
                team={data.team}
                agents={data.agents}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
            {(tab === 'content' || tab === 'audit' || tab === 'notifications') && (
              <AdminSettingsAuditTab
                mode={tab}
                contentItems={data.contentItems}
                enquiries={data.enquiries}
                team={data.team}
                notifications={data.notifications}
                auditLogs={data.auditLogs}
                onReload={loadAll}
                onNotify={setNotice}
                onError={setError}
              />
            )}
          </>
        )}
        </div>
      </section>
    </div>
  );
}
