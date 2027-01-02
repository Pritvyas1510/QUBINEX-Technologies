import type {
  fetchAdminOverview,
} from '../../lib/api';

import {
  formatDate,
  type AdminCounts,
  type AdminTab,
} from './types';

// =====================================================
// OPTIMIZED RECENT ACTIVITY TYPE
// =====================================================

type Recent = Awaited<
  ReturnType<typeof fetchAdminOverview>
>['recent'];

// =====================================================
// COMPONENT PROPS
// =====================================================

interface AdminOverviewTabProps {
  counts: AdminCounts;

  applications: Recent['applications'];

  quotes: Recent['quotes'];

  contacts: Recent['contacts'];

  onSelectTab: (tab: AdminTab) => void;
}

// =====================================================
// ADMIN OVERVIEW COMPONENT
// =====================================================

export function AdminOverviewTab({
  counts,
  applications,
  quotes,
  contacts,
  onSelectTab,
}: AdminOverviewTabProps) {
  return (
    <div className="flex flex-col gap-7">

      {/* Dashboard Statistics */}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Products & WIP',
            value: counts.products,
            tab: 'products' as AdminTab,
            icon: 'inventory_2',
            accent: 'from-[#0040a1] to-[#00b4d8]',
          },

          {
            label: 'Services',
            value: counts.services,
            tab: 'services' as AdminTab,
            icon: 'design_services',
            accent: 'from-[#061438] to-[#1b5cd4]',
          },

          {
            label: 'Solutions',
            value: counts.solutions,
            tab: 'solutions' as AdminTab,
            icon: 'layers',
            accent: 'from-[#0284c7] to-[#22d3ee]',
          },

          {
            label: 'Tech Stack',
            value: counts.technologies,
            tab: 'technologies' as AdminTab,
            icon: 'memory',
            accent: 'from-[#0f766e] to-[#2dd4bf]',
          },

          {
            label: 'Active Jobs',
            value: counts.jobs,
            tab: 'careers' as AdminTab,
            icon: 'work',
            accent: 'from-[#4338ca] to-[#6366f1]',
          },

          {
            label: 'Portfolio',
            value: counts.projects,
            tab: 'portfolio' as AdminTab,
            icon: 'folder_special',
            accent: 'from-[#1d4ed8] to-[#398bf8]',
          },

          {
            label: 'Applications',
            value: counts.applications,
            tab: 'applications' as AdminTab,
            icon: 'badge',
            accent: 'from-[#0f172a] to-[#0284c7]',
          },

          {
            label: 'Quote Requests',
            value: counts.quotes,
            tab: 'leads' as AdminTab,
            icon: 'request_quote',
            accent: 'from-[#0369a1] to-[#14b8a6]',
          },

          {
            label: 'Inquiries',
            value: counts.contacts,
            tab: 'leads' as AdminTab,
            icon: 'mail',
            accent: 'from-[#334155] to-[#0040a1]',
          },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"

            onClick={() =>
              onSelectTab(stat.tab)
            }

            className="group relative overflow-hidden text-left rounded-xl bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/60 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col"
          >
            <div
              className={`h-1 w-full bg-gradient-to-r ${stat.accent}`}
            />

            <div className="p-5 flex items-start justify-between gap-3 w-full">

              <div className="flex flex-col gap-1">

                <span className="font-headline text-display-sm text-light-on-surface tabular-nums leading-none">
                  {stat.value}
                </span>

                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {stat.label}
                </span>

              </div>

              <div className="w-9 h-9 rounded-lg bg-light-surface-container-low text-light-primary group-hover:bg-light-primary group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-title-lg"
                  aria-hidden="true"
                >
                  {stat.icon}
                </span>
              </div>

            </div>
          </button>
        ))}
      </div>

      {/* Quick Actions and Recent Inbox Activity */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Quick Actions */}

        <div className="lg:col-span-5 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4">

          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Quick Actions
            </h2>

            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Jump straight to publishing or updating live site content.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

            {[
              {
                label: 'Manage Products',
                icon: 'inventory_2',
                tab: 'products' as AdminTab,
                primary: true,
              },

              {
                label: 'Manage Services',
                icon: 'design_services',
                tab: 'services' as AdminTab,
              },

              {
                label: 'Manage Solutions',
                icon: 'layers',
                tab: 'solutions' as AdminTab,
              },

              {
                label: 'Manage Tech Stack',
                icon: 'memory',
                tab: 'technologies' as AdminTab,
              },

              {
                label: 'Post Career Job',
                icon: 'work',
                tab: 'careers' as AdminTab,
              },

              {
                label: 'Manage Portfolio',
                icon: 'folder_special',
                tab: 'portfolio' as AdminTab,
              },
            ].map((action) => (
              <button
                key={action.label}
                type="button"

                onClick={() =>
                  onSelectTab(action.tab)
                }

                className={`inline-flex items-center gap-2.5 px-4 py-3 rounded-lg font-label text-label-md transition-all cursor-pointer ${
                  action.primary
                    ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm'
                    : 'border border-light-outline-variant bg-light-surface-container-low/70 text-light-on-surface hover:border-light-primary hover:text-light-primary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {action.icon}
                </span>

                <span>
                  {action.label}
                </span>

              </button>
            ))}

          </div>
        </div>

        {/* Recent Inbox Activity */}

        <div className="lg:col-span-7 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4">

          <div className="flex items-center justify-between gap-4">

            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Recent Inbox Activity
              </h2>

              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Latest applications, quotation requests, and inquiries.
              </p>
            </div>

            <button
              type="button"

              onClick={() =>
                onSelectTab('leads')
              }

              className="font-label text-label-sm text-light-primary hover:underline cursor-pointer shrink-0"
            >
              Open Leads
            </button>

          </div>

          {/* Empty Inbox State */}

          {applications.length === 0 &&
          quotes.length === 0 &&
          contacts.length === 0 ? (

            <div className="p-8 rounded-lg bg-light-surface-container-low border border-light-outline-variant/70 text-center font-body text-body-sm text-light-on-surface-variant">
              Your inbox is all caught up. New career applications, quote requests, and inquiries will show up here automatically.
            </div>

          ) : (

            <div className="flex flex-col gap-2.5">

              {/* Latest Applications */}

              {applications
                .slice(0, 2)
                .map((app) => (
                  <button
                    key={`app-${app.id}`}
                    type="button"

                    onClick={() =>
                      onSelectTab('applications')
                    }

                    className="w-full text-left p-3.5 rounded-lg bg-light-surface-container-low/70 border border-light-outline-variant/70 hover:border-light-primary/60 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">

                      <span
                        className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        badge
                      </span>

                      <div className="min-w-0">

                        <p className="font-title text-title-sm text-light-on-surface truncate">
                          {app.fullName} — {app.jobTitle}
                        </p>

                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          Application · {formatDate(app.createdAt)}
                        </p>

                      </div>

                    </div>

                    <span className="font-mono text-body-sm text-light-primary shrink-0 capitalize">
                      {app.status}
                    </span>

                  </button>
                ))}

              {/* Latest Quotation Requests */}

              {quotes
                .slice(0, 2)
                .map((q) => (
                  <button
                    key={`quote-${q.id}`}
                    type="button"

                    onClick={() =>
                      onSelectTab('leads')
                    }

                    className="w-full text-left p-3.5 rounded-lg bg-light-surface-container-low/70 border border-light-outline-variant/70 hover:border-light-primary/60 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">

                      <span
                        className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        request_quote
                      </span>

                      <div className="min-w-0">

                        <p className="font-title text-title-sm text-light-on-surface truncate">
                          {q.name} — {q.serviceCategory}
                        </p>

                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          Quote · {formatDate(q.createdAt)}
                        </p>

                      </div>

                    </div>

                    <span className="font-mono text-body-sm text-light-on-surface-variant shrink-0">
                      {q.currency
                        ? `${q.currency} `
                        : ''}
                      {q.budgetRange}
                    </span>

                  </button>
                ))}

              {/* Latest Contact Inquiries */}

              {contacts
                .slice(0, 2)
                .map((c) => (
                  <button
                    key={`contact-${c.id}`}
                    type="button"

                    onClick={() =>
                      onSelectTab('leads')
                    }

                    className="w-full text-left p-3.5 rounded-lg bg-light-surface-container-low/70 border border-light-outline-variant/70 hover:border-light-primary/60 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">

                      <span
                        className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        mail
                      </span>

                      <div className="min-w-0">

                        <p className="font-title text-title-sm text-light-on-surface truncate">
                          {c.name} — {c.topic}
                        </p>

                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          Inquiry · {formatDate(c.createdAt)}
                        </p>

                      </div>

                    </div>
                  </button>
                ))}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}