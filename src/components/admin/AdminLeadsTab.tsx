import { useMemo, useState } from 'react';

import type {
  ContactItem,
  InquiryType,
  QuoteItem,
} from '../../types';

import {
  downloadCsv,
} from '../../utils/exportCsv';

import {
  formatDate,
  type PendingDelete,
} from './types';

// =====================================================
// TYPES
// =====================================================

interface AdminLeadsTabProps {
  quotes: QuoteItem[];
  contacts: ContactItem[];
  onToast: (msg: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

type LeadFilter =
  | 'all'
  | 'contact'
  | 'consultation'
  | 'quote';

// =====================================================
// INQUIRY HELPERS
// =====================================================

function getInquiryType(
  item: ContactItem
): InquiryType {
  if (
    item.inquiryType === 'contact' ||
    item.inquiryType === 'consultation'
  ) {
    return item.inquiryType;
  }

  // Backward compatibility for historical records.
  if (
    item.topic?.trim() &&
    !item.company?.trim() &&
    item.message?.trim().startsWith(
      `[Interest: ${item.topic.trim()}]`
    )
  ) {
    return 'consultation';
  }

  return 'contact';
}

function matchesSearch(
  values: unknown[],
  query: string
): boolean {
  if (!query) return true;

  return values.some((value) =>
    String(value ?? '')
      .toLowerCase()
      .includes(query)
  );
}

const EXPORT_BUTTON =
  'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant text-light-primary font-label text-xs hover:bg-light-primary/5 hover:border-light-primary transition-colors cursor-pointer';

const REPLY_BUTTON =
  'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-light-primary/30 text-light-primary font-label text-[11px] hover:bg-light-primary/10 transition-colors';

const DELETE_BUTTON =
  'px-2 py-1.5 font-label text-[11px] text-light-error hover:underline cursor-pointer';

// =====================================================
// EMPTY STATE
// =====================================================

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="p-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-center flex flex-col items-center gap-2">

      <span
        className="material-symbols-outlined text-[28px] text-light-primary/60"
        aria-hidden="true"
      >
        inbox
      </span>

      <p className="font-body text-sm text-light-on-surface-variant">
        {message}
      </p>

    </div>
  );
}

// =====================================================
// SECTION HEADER
// =====================================================

function SectionHeader({
  title,
  total,
  visible,
  onExport,
}: {
  title: string;
  total: number;
  visible: number;
  onExport: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">

      <h2 className="font-title text-[16px] font-semibold text-brand-navy">

        {title} ({visible}/{total})

      </h2>

      {visible > 0 && (
        <button
          type="button"
          onClick={onExport}
          className={EXPORT_BUTTON}
        >

          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            download
          </span>

          CSV

        </button>
      )}

    </div>
  );
}

// =====================================================
// CONTACT & CONSULTATION CARD
// =====================================================

function InquiryCard({
  item,
  onRequestDelete,
}: {
  item: ContactItem;
  onRequestDelete: (target: PendingDelete) => void;
}) {
  const inquiryType =
    getInquiryType(item);

  const isConsultation =
    inquiryType === 'consultation';

  const isInferred =
    item.inquiryTypeInferred ||
    !item.inquiryType;

  const inquiryLabel =
    isConsultation
      ? 'Consultation'
      : 'Contact Inquiry';

  return (
    <article className="min-w-0 p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-3 shadow-sm hover:border-light-primary/30 transition-colors">

      {/* Inquiry Type */}

      <div className="flex flex-wrap items-center justify-between gap-2">

        <span
          className={`inline-flex self-start px-2 py-1 rounded-md font-label text-[10px] font-semibold ${
            isConsultation
              ? 'bg-cyan-50 text-cyan-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          {inquiryLabel}
        </span>

        <span className="font-body text-[11px] text-light-on-surface-variant">
          {formatDate(item.createdAt)}
        </span>

      </div>

      {/* Client Information */}

      <div className="flex flex-col gap-1 min-w-0">

        <h3 className="font-title text-[15px] font-semibold text-brand-navy break-words">

          {item.name}

        </h3>

        <span className="font-body text-xs text-light-on-surface-variant break-all">

          {item.email}

        </span>

        {item.company && (

          <span className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant break-words">

            <span
              className="material-symbols-outlined text-[15px]"
              aria-hidden="true"
            >
              business
            </span>

            {item.company}

          </span>

        )}

      </div>

      {/* Inquiry Details */}

      <div className="p-3 rounded-lg bg-light-surface-container-low flex flex-col gap-2">

        <span className="font-label text-xs font-semibold text-light-primary break-words">
          {item.topic}
        </span>

        <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant whitespace-pre-wrap break-words">
          {item.message}
        </p>

      </div>

      {/* Historical Classification */}

      {isInferred && (
        <span className="inline-flex items-center gap-1 text-[10px] text-amber-700">

          <span
            className="material-symbols-outlined text-[14px]"
            aria-hidden="true"
          >
            history
          </span>

          Legacy record — category inferred

        </span>
      )}

      {/* Card Actions */}

      <footer className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">

        <a
          href={`mailto:${encodeURIComponent(
            item.email
          )}?subject=${encodeURIComponent(
            `${
              isConsultation
                ? 'Your project consultation'
                : 'Re: Your inquiry'
            }: ${item.topic} — QUBINEX Technologies`
          )}`}
          className={REPLY_BUTTON}
        >

          <span
            className="material-symbols-outlined text-[14px]"
            aria-hidden="true"
          >
            mail
          </span>

          Reply

        </a>

        <button
          type="button"
          onClick={() =>
            onRequestDelete({
              // Both inquiry types use
              // the existing contact API.
              kind: 'contact',

              id: item.id,

              label:
                `${item.name} (${item.topic})`,

              title: isConsultation
                ? 'Delete Consultation Request?'
                : 'Delete Contact Inquiry?',
            })
          }
          className={DELETE_BUTTON}
        >

          Delete

        </button>

      </footer>
    </article>
  );
}

// =====================================================
// QUOTATION CARD
// =====================================================

function QuoteCard({
  item,
  onRequestDelete,
}: {
  item: QuoteItem;
  onRequestDelete: (target: PendingDelete) => void;
}) {
  return (
    <article className="min-w-0 p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-3 shadow-sm hover:border-light-primary/30 transition-colors">

      {/* Quote Type */}

      <div className="flex flex-wrap items-center justify-between gap-2">

        <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 font-label text-[10px] font-semibold">
          Quotation Request
        </span>

        <span className="font-body text-[11px] text-light-on-surface-variant">
          {formatDate(item.createdAt)}
        </span>

      </div>

      {/* Client Information */}

      <div className="flex flex-col gap-1">

        <h3 className="font-title text-[15px] font-semibold text-brand-navy break-words">
          {item.name}
        </h3>

        <span className="font-body text-xs text-light-on-surface-variant break-all">
          {item.email}
        </span>

      </div>

      {/* Quotation Details */}

      <div className="p-3 rounded-lg bg-light-surface-container-low flex flex-col gap-3">

        <span className="font-label text-xs font-semibold text-light-primary break-words">
          {item.serviceCategory}
        </span>

        <div className="grid grid-cols-2 gap-3">

          <div className="flex flex-col gap-1">

            <span className="text-[10px] uppercase tracking-wide text-light-on-surface-variant">
              Country
            </span>

            <span className="font-body text-xs font-medium text-brand-navy break-words">
              {item.country || 'Not specified'}
            </span>

          </div>

          <div className="flex flex-col gap-1">

            <span className="text-[10px] uppercase tracking-wide text-light-on-surface-variant">
              Currency
            </span>

            <span className="font-body text-xs font-medium text-brand-navy">
              {item.currency || 'Not specified'}
            </span>

          </div>

          <div className="flex flex-col gap-1">

            <span className="text-[10px] uppercase tracking-wide text-light-on-surface-variant">
              Budget
            </span>

            <span className="font-body text-xs font-semibold text-emerald-700 break-words">
              {item.budgetRange}
            </span>

          </div>

          <div className="flex flex-col gap-1">

            <span className="text-[10px] uppercase tracking-wide text-light-on-surface-variant">
              Timeline
            </span>

            <span className="font-body text-xs font-medium text-brand-navy break-words">
              {item.timeline}
            </span>

          </div>

        </div>

        <p className="pt-2 border-t border-light-outline-variant font-body text-[13px] leading-relaxed text-light-on-surface-variant whitespace-pre-wrap break-words">
          {item.requirements}
        </p>

      </div>

      {/* Quotation Actions */}

      <footer className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">

        <a
          href={`mailto:${encodeURIComponent(
            item.email
          )}?subject=${encodeURIComponent(
            `Your quotation request for ${item.serviceCategory} — QUBINEX Technologies`
          )}`}
          className={REPLY_BUTTON}
        >

          <span
            className="material-symbols-outlined text-[14px]"
            aria-hidden="true"
          >
            mail
          </span>

          Reply

        </a>

        <button
          type="button"
          onClick={() =>
            onRequestDelete({
              kind: 'quote',

              id: item.id,

              label:
                `${item.name} (${item.serviceCategory})`,

              title:
                'Delete Quotation Request?',
            })
          }
          className={DELETE_BUTTON}
        >

          Delete

        </button>

      </footer>
    </article>
  );
}

// =====================================================
// MAIN ADMIN LEADS TAB
// =====================================================

export function AdminLeadsTab({
  quotes,
  contacts,
  onToast,
  onRequestDelete,
}: AdminLeadsTabProps) {
  const [filter, setFilter] =
    useState<LeadFilter>('all');

  const [searchQuery, setSearchQuery] =
    useState('');

  const query =
    searchQuery.trim().toLowerCase();

  // ===================================================
  // SEPARATE CONTACT & CONSULTATION RECORDS
  // ===================================================

  const contactInquiries = useMemo(() => {
    return contacts.filter(
      (item) =>
        getInquiryType(item) === 'contact'
    );
  }, [contacts]);

  const consultations = useMemo(() => {
    return contacts.filter(
      (item) =>
        getInquiryType(item) === 'consultation'
    );
  }, [contacts]);

  // ===================================================
  // SEARCH FILTERS
  // ===================================================

  const filteredContacts = useMemo(() => {
    return contactInquiries.filter(
      (item) =>
        matchesSearch(
          [
            item.name,
            item.email,
            item.company,
            item.topic,
            item.message,
          ],
          query
        )
    );
  }, [contactInquiries, query]);

  const filteredConsultations = useMemo(() => {
    return consultations.filter(
      (item) =>
        matchesSearch(
          [
            item.name,
            item.email,
            item.company,
            item.topic,
            item.message,
          ],
          query
        )
    );
  }, [consultations, query]);

  const filteredQuotes = useMemo(() => {
    return quotes.filter(
      (item) =>
        matchesSearch(
          [
            item.name,
            item.email,
            item.serviceCategory,
            item.country,
            item.currency,
            item.budgetRange,
            item.timeline,
            item.requirements,
          ],
          query
        )
    );
  }, [quotes, query]);

  const filters: Array<{
    id: LeadFilter;
    label: string;
    count: number;
    icon: string;
  }> = [
    {
      id: 'all',
      label: 'All Leads',
      count: contacts.length + quotes.length,
      icon: 'inbox',
    },
    {
      id: 'contact',
      label: 'Contact Inquiries',
      count: contactInquiries.length,
      icon: 'mail',
    },
    {
      id: 'consultation',
      label: 'Consultations',
      count: consultations.length,
      icon: 'forum',
    },
    {
      id: 'quote',
      label: 'Quotation Requests',
      count: quotes.length,
      icon: 'request_quote',
    },
  ];

  // ===================================================
  // CSV EXPORT
  // ===================================================

  const handleExportInquiries = (
    type: InquiryType
  ) => {
    const records =
      type === 'consultation'
        ? filteredConsultations
        : filteredContacts;

    const filename =
      type === 'consultation'
        ? 'qubinex-consultations.csv'
        : 'qubinex-contact-inquiries.csv';

    downloadCsv(
      filename,

      [
        'Inquiry Type',
        'Classification',
        'Name',
        'Email',
        'Company',
        'Topic',
        'Message',
        'Submitted At',
      ],

      records.map((item) => [
        getInquiryType(item),

        item.inquiryTypeInferred ||
        !item.inquiryType
          ? 'Inferred'
          : 'Explicit',

        item.name,
        item.email,
        item.company,
        item.topic,
        item.message,
        item.createdAt,
      ])
    );

    onToast(
      `Exported ${records.length} ${
        type === 'consultation'
          ? 'consultation'
          : 'contact'
      } record(s).`
    );
  };

  const handleExportQuotes = () => {
    downloadCsv(
      'qubinex-quotations.csv',

      [
        'Name',
        'Email',
        'Service',
        'Country',
        'Currency',
        'Budget',
        'Timeline',
        'Requirements',
        'Submitted At',
      ],

      filteredQuotes.map((item) => [
        item.name,
        item.email,
        item.serviceCategory,
        item.country || 'Not specified',
        item.currency || 'Not specified',
        item.budgetRange,
        item.timeline,
        item.requirements,
        item.createdAt,
      ])
    );

    onToast(
      `Exported ${filteredQuotes.length} quotation request(s).`
    );
  };

  // ===================================================
  // ADMIN LEADS UI
  // ===================================================

  return (
    <div className="flex flex-col gap-6">

      {/* Lead Category Cards */}

      <div
        role="group"
        aria-label="Filter business leads"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >

        {filters.map((item) => {
          const selected =
            filter === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                setFilter(item.id)
              }
              className={`p-4 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                selected
                  ? 'bg-light-primary/5 border-light-primary shadow-sm'
                  : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-primary/40'
              }`}
            >

              <div className="flex flex-col gap-1 min-w-0">

                <span className="font-headline text-2xl font-bold text-brand-navy tabular-nums">
                  {item.count}
                </span>

                <span className="font-label text-xs text-light-on-surface-variant">
                  {item.label}
                </span>

              </div>

              <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                selected
                  ? 'bg-light-primary text-white'
                  : 'bg-light-primary/10 text-light-primary'
              }`}>

                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>

              </span>

            </button>
          );
        })}

      </div>

      {/* Search Bar */}

      <div className="relative flex items-center gap-3 p-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">

        <span
          className="material-symbols-outlined text-[20px] text-light-on-surface-variant"
          aria-hidden="true"
        >
          search
        </span>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) =>
            setSearchQuery(e.target.value)
          }
          aria-label="Search business leads"
          placeholder="Search by name, email, service or keyword..."
          className="flex-1 min-w-0 rounded-lg bg-light-surface-container-low text-sm px-3 py-2"
        />

        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="font-label text-xs text-light-primary hover:underline cursor-pointer"
          >
            Clear
          </button>
        )}

      </div>

      {/* All Three Lead Sections */}

      <div className={`grid grid-cols-1 gap-5 items-start ${
        filter === 'all'
          ? 'lg:grid-cols-2 xl:grid-cols-3'
          : ''
      }`}>

        {/* Contact Inquiries */}

        {(filter === 'all' ||
          filter === 'contact') && (
          <section className="min-w-0 flex flex-col gap-3">

            <SectionHeader
              title="Contact Inquiries"
              total={contactInquiries.length}
              visible={filteredContacts.length}
              onExport={() =>
                handleExportInquiries('contact')
              }
            />

            {filteredContacts.length === 0 ? (

              <EmptyState
                message={
                  query
                    ? 'No matching contact inquiries.'
                    : 'No contact inquiries received yet.'
                }
              />

            ) : (
              <div className={`grid grid-cols-1 gap-3 ${
                filter === 'contact'
                  ? 'md:grid-cols-2'
                  : ''
              }`}>

                {filteredContacts.map((item) => (
                  <InquiryCard
                    key={item.id}
                    item={item}
                    onRequestDelete={onRequestDelete}
                  />
                ))}

              </div>
            )}

          </section>
        )}

        {/* Project Consultations */}

        {(filter === 'all' ||
          filter === 'consultation') && (
          <section className="min-w-0 flex flex-col gap-3">

            <SectionHeader
              title="Project Consultations"
              total={consultations.length}
              visible={filteredConsultations.length}
              onExport={() =>
                handleExportInquiries('consultation')
              }
            />

            {filteredConsultations.length === 0 ? (

              <EmptyState
                message={
                  query
                    ? 'No matching consultations.'
                    : 'No consultation requests received yet.'
                }
              />

            ) : (
              <div className={`grid grid-cols-1 gap-3 ${
                filter === 'consultation'
                  ? 'md:grid-cols-2'
                  : ''
              }`}>

                {filteredConsultations.map((item) => (
                  <InquiryCard
                    key={item.id}
                    item={item}
                    onRequestDelete={onRequestDelete}
                  />
                ))}

              </div>
            )}

          </section>
        )}

        {/* Quotation Requests */}

        {(filter === 'all' ||
          filter === 'quote') && (
          <section className="min-w-0 flex flex-col gap-3">

            <SectionHeader
              title="Quotation Requests"
              total={quotes.length}
              visible={filteredQuotes.length}
              onExport={handleExportQuotes}
            />

            {filteredQuotes.length === 0 ? (

              <EmptyState
                message={
                  query
                    ? 'No matching quotation requests.'
                    : 'No quotation requests received yet.'
                }
              />

            ) : (
              <div className={`grid grid-cols-1 gap-3 ${
                filter === 'quote'
                  ? 'md:grid-cols-2'
                  : ''
              }`}>

                {filteredQuotes.map((item) => (
                  <QuoteCard
                    key={item.id}
                    item={item}
                    onRequestDelete={onRequestDelete}
                  />
                ))}

              </div>
            )}

          </section>
        )}

      </div>
    </div>
  );
}