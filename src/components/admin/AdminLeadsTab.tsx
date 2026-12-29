import { useMemo, useState } from 'react';
import type { ContactItem, QuoteItem } from '../../types';
import { downloadCsv } from '../../utils/exportCsv';
import { formatDate, type PendingDelete } from './types';

interface AdminLeadsTabProps {
  quotes: QuoteItem[];
  contacts: ContactItem[];
  onToast: (msg: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminLeadsTab({
  quotes,
  contacts,
  onToast,
  onRequestDelete,
}: AdminLeadsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.serviceCategory.toLowerCase().includes(q) ||
        (item.country || '').toLowerCase().includes(q) ||
        (item.currency || '').toLowerCase().includes(q) ||
        item.budgetRange.toLowerCase().includes(q) ||
        item.requirements.toLowerCase().includes(q)
    );
  }, [quotes, searchQuery]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
    );
  }, [contacts, searchQuery]);

  const handleExportQuotes = () => {
    downloadCsv(
      'qubinex-quotes.csv',
      ['Name', 'Email', 'Service', 'Country / Region', 'Currency', 'Budget', 'Timeline', 'Requirements', 'Submitted At'],
      filteredQuotes.map((q) => [
        q.name,
        q.email,
        q.serviceCategory,
        q.country || 'Not specified',
        q.currency || 'Not specified',
        q.budgetRange,
        q.timeline,
        q.requirements,
        q.createdAt,
      ])
    );
    onToast(`Exported ${filteredQuotes.length} quotation request(s) to CSV.`);
  };

  const handleExportContacts = () => {
    downloadCsv(
      'qubinex-inquiries.csv',
      ['Name', 'Email', 'Company', 'Topic', 'Message', 'Submitted At'],
      filteredContacts.map((c) => [
        c.name,
        c.email,
        c.company,
        c.topic,
        c.message,
        c.createdAt,
      ])
    );
    onToast(`Exported ${filteredContacts.length} contact inquiry(ies) to CSV.`);
  };

  return (
    <div className="flex flex-col gap-5">
      {(quotes.length > 0 || contacts.length > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search quotes & inquiries by name, email, service, or keyword..."
            aria-label="Search leads"
            className="flex-1 rounded-lg bg-light-surface-container-low text-body-sm py-2 px-3"
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {quotes.length > 0 && (
              <button
                type="button"
                onClick={handleExportQuotes}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant hover:border-light-primary text-light-on-surface hover:text-light-primary font-label text-label-sm cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Quotes</span>
              </button>
            )}
            {contacts.length > 0 && (
              <button
                type="button"
                onClick={handleExportContacts}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant hover:border-light-primary text-light-on-surface hover:text-light-primary font-label text-label-sm cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Inquiries</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Quotation Requests ({filteredQuotes.length}/{quotes.length})
          </h2>
          {quotes.length === 0 ? (
            <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
              No quotation requests submitted yet.
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
              No quotation requests match your search.
            </div>
          ) : (
            filteredQuotes.map((q) => (
              <article
                key={q.id}
                className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-title text-title-lg text-light-on-surface">{q.name}</h3>
                    <span className="font-body text-body-sm text-light-on-surface-variant break-all">
                      {q.email} · {formatDate(q.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`mailto:${encodeURIComponent(q.email)}?subject=${encodeURIComponent(`Your quotation request for ${q.serviceCategory} — QUBINEX Technologies`)}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary/35 text-light-primary hover:bg-light-primary/10 font-label text-label-sm"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        mail
                      </span>
                      <span>Reply</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestDelete({
                          kind: 'quote',
                          id: q.id,
                          label: `${q.name} (${q.serviceCategory})`,
                          title: 'Delete Quotation Request?',
                        })
                      }
                      className="font-label text-label-sm text-light-error hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <span className="font-mono text-body-sm text-light-primary">
                  {q.serviceCategory} · {q.country ? `${q.country} · ` : ''}{q.currency ? `${q.currency} ` : ''}{q.budgetRange} · {q.timeline}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {q.requirements}
                </p>
              </article>
            ))
          )}
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Contact Inquiries ({filteredContacts.length}/{contacts.length})
          </h2>
          {contacts.length === 0 ? (
            <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
              No contact inquiries submitted yet.
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
              No contact inquiries match your search.
            </div>
          ) : (
            filteredContacts.map((c) => (
              <article
                key={c.id}
                className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-title text-title-lg text-light-on-surface">{c.name}</h3>
                    <span className="font-body text-body-sm text-light-on-surface-variant break-all">
                      {c.email}
                      {c.company ? ` · ${c.company}` : ''} · {formatDate(c.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent(`Re: ${c.topic} — QUBINEX Technologies`)}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary/35 text-light-primary hover:bg-light-primary/10 font-label text-label-sm"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        mail
                      </span>
                      <span>Reply</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestDelete({
                          kind: 'contact',
                          id: c.id,
                          label: `${c.name} (${c.topic})`,
                          title: 'Delete Contact Inquiry?',
                        })
                      }
                      className="font-label text-label-sm text-light-error hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <span className="font-mono text-body-sm text-light-primary">{c.topic}</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {c.message}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
