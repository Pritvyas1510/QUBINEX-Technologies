import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import { ASSETS } from '../data/siteData';
import { submitQuote } from '../lib/api';

import {
  useAppDispatch,
  useAppSelector,
} from '../store/hooks';

import {
  loadServicesThunk,
} from '../store/slices/catalogSlice';

import { addToast } from '../store/slices/toastSlice';
import type { NavPrefill } from '../types';

import {
  QUOTE_COUNTRIES,
  QUOTE_CURRENCIES,
} from '../../shared/quoteCountries';

interface QuotePageProps {
  prefill?: NavPrefill;
}

const DEFAULT_SERVICE_CATEGORIES = [
  'Custom Software Engineering',
  'Full-Stack Web Applications',
  'Mobile App Development',
  'SaaS Product Development',
  'UI/UX Design & Frontend',
  'API & Backend Integration',
  'AI & Workflow Automation',
  'QA Testing & App Security',
  'Deployment & Maintenance',
  'Other / General Inquiry',
];

// Suggested inquiry budgets.
// These are not exchange-rate conversions
// or binding quotation prices.

const BUDGET_LIMITS: Record<string, number[]> = {
  INR: [
    25000,
    50000,
    100000,
    250000,
    500000,
    1000000,
  ],

  USD: [
    10000,
    25000,
    50000,
    150000,
  ],

  GBP: [
    5000,
    10000,
    25000,
    50000,
    100000,
  ],

  EUR: [
    5000,
    10000,
    25000,
    50000,
    100000,
  ],

  AED: [
    10000,
    25000,
    50000,
    100000,
    250000,
  ],

  CAD: [
    10000,
    25000,
    50000,
    100000,
  ],

  AUD: [
    10000,
    25000,
    50000,
    100000,
  ],

  SGD: [
    5000,
    10000,
    25000,
    50000,
    100000,
  ],

  JPY: [
    500000,
    1000000,
    2500000,
    5000000,
    10000000,
  ],
};

const CUSTOM_BUDGET = '__custom__';
const UNDECIDED_BUDGET = '__undecided__';

const TIMELINES = [
  'Immediate (Within 2 weeks)',
  '1–3 Months',
  '3–6 Months',
  'Flexible / Planning Phase',
];

const INPUT_CLASS =
  'w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/10';

const LABEL_CLASS =
  'font-label text-[13px] font-medium text-light-on-surface';

const currencyNames =
  new Intl.DisplayNames(
    ['en'],
    {
      type: 'currency',
    }
  );

// =====================================================
// CURRENCY HELPERS
// =====================================================

function money(
  amount: number,
  currency: string
) {
  return new Intl.NumberFormat(
    currency === 'INR'
      ? 'en-IN'
      : 'en-US',

    {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 0,
    }
  ).format(amount);
}

function budgetOptions(currency: string) {
  const limits =
    BUDGET_LIMITS[currency] || [];

  if (!limits.length) {
    return [];
  }

  return [
    `Under ${money(limits[0], currency)}`,

    ...limits.slice(1).map(
      (next, index) =>
        `${money(
          limits[index],
          currency
        )} – ${money(next, currency)}`
    ),

    `${money(
      limits[limits.length - 1],
      currency
    )}+`,
  ];
}

function budgetStep(currency: string) {
  const digits =
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
    })
      .resolvedOptions()
      .maximumFractionDigits ?? 2;

  return 10 ** -digits;
}

// =====================================================
// QUOTATION PAGE
// =====================================================

export function QuotePage({
  prefill,
}: QuotePageProps) {
  const dispatch = useAppDispatch();

  const submittingRef = useRef(false);

  const liveServices = useAppSelector(
    (state) => state.catalog.services
  );

  const [name, setName] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [category, setCategory] =
    useState(
      prefill?.service?.trim() ||
        DEFAULT_SERVICE_CATEGORIES[0]
    );

  const [countryCode, setCountryCode] =
    useState('IN');

  const [currency, setCurrency] =
    useState('INR');

  const [budget, setBudget] =
    useState(UNDECIDED_BUDGET);

  const [customBudget, setCustomBudget] =
    useState('');

  const [timeline, setTimeline] =
    useState(TIMELINES[1]);

  const [requirements, setRequirements] =
    useState(prefill?.notes ?? '');

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState('');

  const selectedCountry =
    QUOTE_COUNTRIES.find(
      (item) => item.code === countryCode
    );

  const availableCurrencies =
    Array.from(
      new Set([
        ...(selectedCountry?.currencies ?? []),
        ...QUOTE_CURRENCIES,
      ])
    ).filter((item) =>
      QUOTE_CURRENCIES.includes(item)
    );

  const availableBudgets =
    budgetOptions(currency);

  // Load live services from MongoDB.

  useEffect(() => {
    void dispatch(loadServicesThunk());
  }, [dispatch]);

  const serviceOptions = useMemo(() => {
    return Array.from(
      new Set([
        ...liveServices
          .map((item) => item.title.trim())
          .filter(Boolean),

        ...DEFAULT_SERVICE_CATEGORIES,

        category,

        prefill?.service?.trim() || '',
      ].filter(Boolean))
    );
  }, [
    liveServices,
    category,
    prefill?.service,
  ]);

  useEffect(() => {
    if (prefill?.service?.trim()) {
      setCategory(
        prefill.service.trim()
      );
    }

    if (prefill?.notes) {
      setRequirements(prefill.notes);
    }
  }, [
    prefill?.service,
    prefill?.notes,
  ]);

  // ===================================================
  // COUNTRY & CURRENCY MANAGEMENT
  // ===================================================

  function changeCurrency(
    nextCurrency: string
  ) {
    setCurrency(nextCurrency);

    // Avoid assigning an assumed client budget.
    setBudget(UNDECIDED_BUDGET);
    setCustomBudget('');
  }

  function changeCountry(
    nextCountry: string
  ) {
    setCountryCode(nextCountry);

    const country =
      QUOTE_COUNTRIES.find(
        (item) => item.code === nextCountry
      );

    const nextCurrency =
      country?.currencies.find(
        (item) =>
          QUOTE_CURRENCIES.includes(item)
      ) || 'USD';

    changeCurrency(nextCurrency);
  }

  // ===================================================
  // SUBMIT QUOTATION
  // ===================================================

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (submittingRef.current) return;

    setError('');

    if (
      !name.trim() ||
      !email.trim() ||
      !category.trim() ||
      !requirements.trim() ||
      !selectedCountry ||
      !QUOTE_CURRENCIES.includes(currency)
    ) {
      setError(
        'Please complete all required quotation fields.'
      );

      return;
    }

    const customValue =
      Number(customBudget);

    if (
      budget === CUSTOM_BUDGET &&
      (
        !customBudget.trim() ||
        !Number.isFinite(customValue) ||
        customValue <= 0 ||
        customValue > 1e12
      )
    ) {
      setError(
        'Enter a valid positive budget amount or select Budget not decided.'
      );

      return;
    }

    const budgetRange =
      budget === CUSTOM_BUDGET
        ? money(customValue, currency)

        : budget === UNDECIDED_BUDGET
        ? `Budget not decided (${currency})`

        : budget;

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const result = await submitQuote({
        name: name.trim(),

        email:
          email.trim().toLowerCase(),

        serviceCategory:
          category.trim(),

        countryCode,
        currency,
        budgetRange,
        timeline,

        requirements:
          requirements.trim(),
      });

      dispatch(
        addToast({
          type: 'success',
          title: 'Quotation Requested',

          message: result.emailSent
            ? 'Your quotation request has been received. Check your email for confirmation.'
            : 'Your quotation request has been saved. The confirmation email could not be sent.',
        })
      );

      setName('');
      setEmail('');

      setCategory(
        DEFAULT_SERVICE_CATEGORIES[0]
      );

      setBudget(UNDECIDED_BUDGET);
      setCustomBudget('');
      setTimeline(TIMELINES[1]);
      setRequirements('');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to submit quotation request.';

      setError(message);

      dispatch(
        addToast({
          type: 'error',
          title: 'Submission Failed',
          message,
        })
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // ===================================================
  // QUOTATION PAGE UI
  // ===================================================

  return (
    <section className="relative overflow-hidden py-12 lg:py-16 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid">

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 w-96 h-96 rounded-full bg-brand-cyan/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

        {/* Quotation Introduction */}

        <div className="lg:col-span-5 flex flex-col items-start gap-5">

          <div className="flex items-center gap-2 font-label text-sm font-medium text-light-primary">

            <img
              src={ASSETS.qMark}
              alt=""
              className="w-5 h-5 object-contain"
            />

            QUBINEX Technologies

          </div>

          <h1 className="font-display text-[34px] md:text-[42px] font-bold leading-tight text-brand-navy">

            Plan Your Project.{' '}

            <span className="bg-gradient-to-r from-light-primary to-brand-cyan bg-clip-text text-transparent">

              Get a Tailored Proposal.

            </span>

          </h1>

          <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">

            Tell us about your software requirements,
            expected timeline, and estimated budget.
            Our team will review your project and
            discuss a suitable solution.

          </p>

          {/* Quotation Process */}

          <div className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">

            <h2 className="font-title text-base font-semibold text-brand-navy">
              What Happens Next?
            </h2>

            {[
              {
                icon: 'assignment',
                title: 'Requirement Review',
                description:
                  'We review your project goals and functional requirements.',
              },
              {
                icon: 'architecture',
                title: 'Solution Planning',
                description:
                  'We discuss suitable technologies, features and delivery approaches.',
              },
              {
                icon: 'request_quote',
                title: 'Project Estimation',
                description:
                  'We discuss the estimated scope, cost and timeline.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3"
              >

                <div className="w-9 h-9 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">

                  <span
                    className="material-symbols-outlined text-[19px]"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>

                </div>

                <div className="flex flex-col gap-1">

                  <h3 className="font-label text-[13px] font-semibold text-brand-navy">
                    {item.title}
                  </h3>

                  <p className="font-body text-xs leading-relaxed text-light-on-surface-variant">
                    {item.description}
                  </p>

                </div>
              </div>
            ))}

          </div>

          {/* Pricing Notice */}

          <div className="inline-flex items-start gap-2 text-xs text-light-on-surface-variant">

            <span
              className="material-symbols-outlined text-[17px] text-light-primary shrink-0"
              aria-hidden="true"
            >
              info
            </span>

            <span className="leading-relaxed">

              Budget ranges are indicative preferences,
              not final project prices. Final quotations
              depend on the agreed requirements.

            </span>

          </div>

        </div>

        {/* Quotation Form */}

        <div className="lg:col-span-7">

          <form
            id="quote-form"
            onSubmit={handleSubmit}
            className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-7 shadow-sm flex flex-col gap-5"
          >

            <header className="flex items-center gap-3 pb-4 border-b border-light-outline-variant">

              <div className="w-11 h-11 rounded-xl bg-light-primary/10 text-light-primary flex items-center justify-center">

                <span
                  className="material-symbols-outlined text-[23px]"
                  aria-hidden="true"
                >
                  request_quote
                </span>

              </div>

              <div>

                <h2 className="font-title text-xl font-semibold text-brand-navy">
                  Project Quotation
                </h2>

                <p className="font-body text-xs text-light-on-surface-variant">
                  Share your project details.
                </p>

              </div>
            </header>

            <fieldset
              disabled={submitting}
              className="min-w-0 flex flex-col gap-4"
            >

              {/* Personal Information */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Full Name *
                  </span>

                  <input
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    placeholder="Your full name"
                    className={INPUT_CLASS}
                  />

                </label>

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Email Address *
                  </span>

                  <input
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    placeholder="you@example.com"
                    className={INPUT_CLASS}
                  />

                </label>

              </div>

              {/* Project Information */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Service Interest *
                  </span>

                  <select
                    required
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value)
                    }
                    className={INPUT_CLASS}
                  >

                    {serviceOptions.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}

                  </select>

                </label>

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Project Timeline *
                  </span>

                  <select
                    required
                    value={timeline}
                    onChange={(e) =>
                      setTimeline(e.target.value)
                    }
                    className={INPUT_CLASS}
                  >

                    {TIMELINES.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}

                  </select>

                </label>

              </div>

              {/* Country & Currency */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Country / Region *
                  </span>

                  <select
                    required
                    value={countryCode}
                    onChange={(e) =>
                      changeCountry(e.target.value)
                    }
                    className={INPUT_CLASS}
                  >

                    {QUOTE_COUNTRIES.map(
                      (country) => (
                        <option
                          key={country.code}
                          value={country.code}
                        >
                          {country.name}
                        </option>
                      )
                    )}

                  </select>

                </label>

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Preferred Currency *
                  </span>

                  <select
                    required
                    value={currency}
                    onChange={(e) =>
                      changeCurrency(e.target.value)
                    }
                    className={INPUT_CLASS}
                  >

                    {availableCurrencies.map(
                      (item) => (
                        <option
                          key={item}
                          value={item}
                        >
                          {item} — {currencyNames.of(item)}
                        </option>
                      )
                    )}

                  </select>

                </label>

              </div>

              {/* Project Budget */}

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Estimated Budget ({currency})
                </span>

                <select
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setCustomBudget('');
                  }}
                  className={INPUT_CLASS}
                >

                  <option value={UNDECIDED_BUDGET}>
                    Budget not decided
                  </option>

                  {availableBudgets.map((range) => (
                    <option
                      key={range}
                      value={range}
                    >
                      {range}
                    </option>
                  ))}

                  <option value={CUSTOM_BUDGET}>
                    Enter custom budget
                  </option>

                </select>

              </label>

              {budget === CUSTOM_BUDGET && (
                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Custom Budget ({currency}) *
                  </span>

                  <input
                    required
                    type="number"
                    min={budgetStep(currency)}
                    max={1e12}
                    step={budgetStep(currency)}
                    inputMode="decimal"
                    value={customBudget}
                    onChange={(e) =>
                      setCustomBudget(e.target.value)
                    }
                    placeholder="Enter your estimated budget"
                    className={INPUT_CLASS}
                  />

                </label>
              )}

              {/* Project Requirements */}

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Project Requirements *
                </span>

                <textarea
                  rows={5}
                  required
                  maxLength={4000}
                  value={requirements}
                  onChange={(e) =>
                    setRequirements(e.target.value)
                  }
                  placeholder="Describe your project idea, key features, target users, and expected goals..."
                  className={`${INPUT_CLASS} resize-y`}
                />

                <span className="self-end text-[11px] text-light-on-surface-variant">
                  {requirements.length}/4000
                </span>

              </label>

            </fieldset>

            {/* Validation Message */}

            {error && (
              <p
                role="alert"
                className="p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm"
              >
                {error}
              </p>
            )}

            {/* Submit Button */}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >

              <span
                className={`material-symbols-outlined text-[19px] ${
                  submitting
                    ? 'motion-safe:animate-spin'
                    : ''
                }`}
                aria-hidden="true"
              >
                {submitting
                  ? 'progress_activity'
                  : 'request_quote'}
              </span>

              {submitting
                ? 'Submitting Request...'
                : 'Submit Quotation Request'}

            </button>

          </form>
        </div>
      </div>
    </section>
  );
}