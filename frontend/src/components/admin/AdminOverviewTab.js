'use client';

import { CalendarClock, Flame, IndianRupee, TrendingUp } from 'lucide-react';
import { formatIndianCurrency } from '@/lib/formatters';

export default function AdminOverviewTab({ overview, onNavigate }) {
  if (!overview) return null;
  const { metrics, monthlyStats, upcomingVisits } = overview;

  const kpiCards = [
    { label: 'Total Properties', value: metrics.totalProperties, tab: 'properties' },
    { label: 'Published Properties', value: metrics.publishedProperties, tab: 'properties' },
    { label: 'Pending Submissions', value: metrics.pendingSubmissions, tab: 'submissions' },
    { label: 'Approved Listings', value: metrics.approvedListings, tab: 'submissions' },
    { label: 'Rejected Listings', value: metrics.rejectedListings, tab: 'submissions' },
    { label: 'Buyer Enquiries', value: metrics.buyerEnquiries, tab: 'buyers' },
    { label: 'Seller Enquiries', value: metrics.sellerEnquiries, tab: 'sellers' },
    { label: 'Hot Leads', value: metrics.hotLeads, tab: 'buyers', icon: Flame },
    { label: 'Upcoming Site Visits', value: metrics.upcomingSiteVisits, tab: 'visits', icon: CalendarClock },
    { label: 'Closed Transactions', value: metrics.closedTransactions, tab: 'transactions' },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      <div className="row g-3">
        {kpiCards.map((kpi) => (
          <div key={kpi.label} className="col-6 col-md-4 col-xl-2">
            <button
              type="button"
              onClick={() => onNavigate(kpi.tab)}
              className="w-100 text-start bg-white border border-averon rounded-3 p-3 shadow-sm h-100"
            >
              <div className="small text-averon-muted mb-1">{kpi.label}</div>
              <div className="fs-3 font-serif fw-bold text-averon-green">{kpi.value}</div>
            </button>
          </div>
        ))}
      </div>

      {/* Commission Summary + Monthly Stats */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="bg-averon-green text-light rounded-3 p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="averon-eyebrow averon-eyebrow-light mb-0">Brokerage &amp; Commission Ledger</span>
              <IndianRupee size={18} className="text-averon-gold" />
            </div>
            <div className="row g-3">
              <div className="col-sm-4">
                <div className="small text-light text-opacity-75">Total Agreed</div>
                <div className="h4 font-serif text-white mb-0">
                  {formatIndianCurrency(metrics.totalAgreedCommission)}
                </div>
              </div>
              <div className="col-sm-4">
                <div className="small text-light text-opacity-75">Received</div>
                <div className="h4 font-serif text-averon-gold mb-0">
                  {formatIndianCurrency(metrics.totalCommissionReceived)}
                </div>
              </div>
              <div className="col-sm-4">
                <div className="small text-light text-opacity-75">Outstanding</div>
                <div className="h4 font-serif text-white mb-0">
                  {formatIndianCurrency(metrics.totalCommissionOutstanding)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="bg-white border border-averon rounded-3 p-4 shadow-sm h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="averon-eyebrow mb-0">Monthly Activity ({monthlyStats?.monthLabel})</span>
              <TrendingUp size={18} className="text-averon-green" />
            </div>
            <div className="row g-3">
              <div className="col-4">
                <div className="small text-averon-muted">Buyer Enquiries</div>
                <div className="h4 font-serif text-averon-green mb-0">{monthlyStats?.newBuyerEnquiries ?? 0}</div>
              </div>
              <div className="col-4">
                <div className="small text-averon-muted">Submissions</div>
                <div className="h4 font-serif text-averon-green mb-0">{monthlyStats?.newSubmissions ?? 0}</div>
              </div>
              <div className="col-4">
                <div className="small text-averon-muted">Transactions</div>
                <div className="h4 font-serif text-averon-green mb-0">{monthlyStats?.transactionsCreated ?? 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Site Visits */}
      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 font-serif text-averon-green mb-0">Upcoming Site Visits</h2>
          <button
            type="button"
            className="btn btn-averon-outline btn-sm"
            onClick={() => onNavigate('visits')}
          >
            Manage All Visits
          </button>
        </div>

        {!upcomingVisits || upcomingVisits.length === 0 ? (
          <p className="small text-averon-muted mb-0">No upcoming site visits scheduled.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead className="small text-averon-muted">
                <tr>
                  <th>Visit ID</th>
                  <th>Date &amp; Time</th>
                  <th>Buyer</th>
                  <th>Property</th>
                  <th>Representative</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="small">
                {upcomingVisits.map((v) => (
                  <tr key={v.id}>
                    <td className="font-monospace">{v.visitCode}</td>
                    <td>{v.scheduledDate} · {v.scheduledTime}</td>
                    <td>{v.buyerName} ({v.buyerPhone})</td>
                    <td>{v.propertyCode} — {v.city}</td>
                    <td>{v.assignedRep}</td>
                    <td><span className="badge bg-info text-dark">{v.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
