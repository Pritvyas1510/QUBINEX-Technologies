import { useMemo, useState } from 'react';
import { adminUpdateApplicationStatus, isSafeLink } from '../../lib/api';
import type { ApplicationItem, ApplicationStatus } from '../../types';
import { downloadCsv } from '../../utils/exportCsv';
import { SafeImage } from '../SafeImage';
import { formatDate, type PendingDelete } from './types';

interface AdminApplicationsTabProps {
  token: string;
  applications: ApplicationItem[];
  onStatusUpdated: (id: string, status: ApplicationStatus) => void;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminApplicationsTab({
  token,
  applications,
  onStatusUpdated,
  onToast,
  onError,
  onRequestDelete,
}: AdminApplicationsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.fullName.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        app.phone.toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: ApplicationStatus) => {
    try {
      await adminUpdateApplicationStatus(token, id, nextStatus);
      onStatusUpdated(id, nextStatus);
      onToast('Application status updated.');
    } catch (err) {
      onError(err, 'Failed to update status.');
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      'qubinex-career-applications.csv',
      [
        'Full Name',
        'Role',
        'Email',
        'Phone',
        'Status',
        'LinkedIn',
        'Portfolio',
        'Resume',
        'Submitted At',
      ],
      filteredApplications.map((app) => [
        app.fullName,
        app.jobTitle,
        app.email,
        app.phone,
        app.status,
        app.linkedinUrl,
        app.portfolioUrl,
        app.resumeName,
        app.createdAt,
      ])
    );
    onToast(`Exported ${filteredApplications.length} application(s) to CSV.`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Career Applications ({filteredApplications.length}/{applications.length})
        </h2>
        {applications.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate or role..."
              aria-label="Search applications"
              className="rounded-lg bg-light-surface-container-lowest text-body-sm py-1.5 px-3 w-52"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)}
              aria-label="Filter applications by status"
              className="rounded-lg bg-light-surface-container-lowest font-label text-label-sm py-1.5 px-2.5"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="reviewing">Reviewing</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary text-light-on-surface hover:text-light-primary font-label text-label-sm cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Export CSV</span>
            </button>
          </div>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="p-10 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface-variant text-center">
          No applications received yet. Applications submitted with OTP-verified emails appear here with resume, photo, links, and digital signature.
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="p-10 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface-variant text-center">
          No applications match your search or status filter.
        </div>
      ) : (
        filteredApplications.map((app) => (
          <article
            key={app.id}
            className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                {app.photoUrl && isSafeLink(app.photoUrl) ? (
                  <SafeImage
                    src={app.photoUrl}
                    alt={app.fullName}
                    className="w-16 h-16 rounded-md object-cover border border-light-outline-variant shrink-0"
                    fallbackIcon="person"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                      person
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {app.fullName}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-success/10 text-success font-label text-[11px]">
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        verified
                      </span>
                      OTP Verified
                    </span>
                  </div>
                  <span className="font-label text-label-md text-light-primary">
                    {app.jobTitle}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {app.email} · {app.phone} · {formatDate(app.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={`mailto:${encodeURIComponent(app.email)}?subject=${encodeURIComponent(`Regarding your ${app.jobTitle} application — QUBINEX Technologies`)}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-primary/35 text-light-primary hover:bg-light-primary/10 font-label text-label-sm transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    mail
                  </span>
                  <span>Reply</span>
                </a>
                <select
                  aria-label={`Application status for ${app.fullName}`}
                  value={app.status}
                  onChange={(e) =>
                    handleStatusChange(app.id, e.target.value as ApplicationStatus)
                  }
                  className="rounded bg-light-surface-container-low font-label text-label-sm py-1.5 px-3"
                >
                  <option value="new">New</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Rejected</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({
                      kind: 'application',
                      id: app.id,
                      label: `${app.fullName} — ${app.jobTitle}`,
                      title: 'Delete Career Application?',
                    })
                  }
                  className="px-3 py-1.5 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/50 font-label text-label-sm cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>

            {app.coverNote && (
              <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low p-3 rounded">
                {app.coverNote}
              </p>
            )}

            <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                {isSafeLink(app.linkedinUrl) && (
                  <a
                    href={app.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    LinkedIn Profile
                  </a>
                )}
                {app.portfolioUrl && isSafeLink(app.portfolioUrl) && (
                  <a
                    href={app.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Portfolio Link
                  </a>
                )}
                {isSafeLink(app.resumeUrl) && (
                  <a
                    href={app.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Download Resume ({app.resumeName})
                  </a>
                )}
              </div>

              {app.signatureUrl && isSafeLink(app.signatureUrl) && (
                <div className="flex items-center gap-3">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Digital Signature:
                  </span>
                  <SafeImage
                    src={app.signatureUrl}
                    alt={`${app.fullName} signature`}
                    className="h-10 max-w-40 object-contain rounded border border-light-outline-variant bg-white px-2"
                  />
                </div>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  );
}
