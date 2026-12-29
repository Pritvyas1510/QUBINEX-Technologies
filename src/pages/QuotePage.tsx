import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { submitQuote } from '../lib/api';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadServicesThunk } from '../store/slices/catalogSlice';
import { addToast } from '../store/slices/toastSlice';
import type { NavPrefill } from '../types';
import { QUOTE_COUNTRIES, QUOTE_CURRENCIES } from '../../shared/quoteCountries';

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

// Suggested inquiry budgets, not currency conversions or binding price quotes.
const BUDGET_LIMITS: Record<string, number[]> = {
  INR: [25000, 50000, 100000, 250000, 500000, 1000000],
  USD: [10000, 25000, 50000, 150000],
  GBP: [5000, 10000, 25000, 50000, 100000],
  EUR: [5000, 10000, 25000, 50000, 100000],
  AED: [10000, 25000, 50000, 100000, 250000],
  CAD: [10000, 25000, 50000, 100000],
  AUD: [10000, 25000, 50000, 100000],
  SGD: [5000, 10000, 25000, 50000, 100000],
  JPY: [500000, 1000000, 2500000, 5000000, 10000000],
};

const CUSTOM_BUDGET = '__custom__';
const UNDECIDED_BUDGET = '__undecided__';

const currencyNames = new Intl.DisplayNames(['en'], { type: 'currency' });

function money(amount: number, currency: string) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
  }).format(amount);
}

function budgetOptions(currency: string) {
  const limits = BUDGET_LIMITS[currency] || [];
  if (!limits.length) return [];
  return [
    `Under ${money(limits[0], currency)}`,
    ...limits.slice(1).map((next, index) =>
      `${money(limits[index], currency)} – ${money(next, currency)}`
    ),
    `${money(limits[limits.length - 1], currency)}+`,
  ];
}

function defaultBudget(currency: string) {
  return budgetOptions(currency)[1] || CUSTOM_BUDGET;
}

function budgetStep(currency: string): number {
  const digits = new Intl.NumberFormat('en', { style: 'currency', currency })
    .resolvedOptions().maximumFractionDigits ?? 2;
  return 10 ** -digits;
}

const TIMELINES = [
  'Immediate (Within 2 weeks)',
  '1–3 Months',
  '3–6 Months',
  'Flexible / Planning Phase',
];

export function QuotePage({ prefill }: QuotePageProps) {
  const dispatch = useAppDispatch();
  const liveServices = useAppSelector((state) => state.catalog.services);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(prefill?.service ?? DEFAULT_SERVICE_CATEGORIES[0]);
  const [countryCode, setCountryCode] = useState('IN');
  const [currency, setCurrency] = useState('INR');
  const [budget, setBudget] = useState(defaultBudget('INR'));
  const [customBudget, setCustomBudget] = useState('');
  const selectedCountry = QUOTE_COUNTRIES.find((country) => country.code === countryCode);
  const availableCurrencies = [...new Set([
    ...(selectedCountry?.currencies ?? []),
    'INR', 'USD', 'EUR', 'GBP',
    ...QUOTE_CURRENCIES,
  ])];
  const availableBudgets = budgetOptions(currency);

  function changeCurrency(nextCurrency: string) {
    setCurrency(nextCurrency);
    setBudget(defaultBudget(nextCurrency));
    setCustomBudget('');
  }

  function changeCountry(nextCountry: string) {
    setCountryCode(nextCountry);
    const country = QUOTE_COUNTRIES.find((item) => item.code === nextCountry);
    if (country) changeCurrency(country.currencies[0]);
  }
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [requirements, setRequirements] = useState(prefill?.notes ?? '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void dispatch(loadServicesThunk());
  }, [dispatch]);

  const serviceOptions = useMemo(() => {
    const names = [
      ...liveServices.map((s) => s.title.trim()).filter(Boolean),
      ...(prefill?.service ? [prefill.service.trim()] : []),
      ...DEFAULT_SERVICE_CATEGORIES,
    ];
    return Array.from(new Set(names));
  }, [liveServices, prefill?.service]);

  useEffect(() => {
    if (prefill?.service) {
      setCategory(prefill.service);
    }
    if (prefill?.notes) {
      setRequirements(prefill.notes);
    }
  }, [prefill]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCountry) return;
    const customValue = Number(customBudget);
    if (budget === CUSTOM_BUDGET &&
        (!customBudget || !Number.isFinite(customValue) || customValue <= 0 || customValue > 1e12)) {
      dispatch(addToast({ type: 'error', title: 'Invalid Budget', message: 'Enter a valid positive budget amount or choose Budget not decided.' }));
      return;
    }
    const budgetRange = budget === CUSTOM_BUDGET
      ? money(customValue, currency)
      : budget === UNDECIDED_BUDGET
        ? `Budget not decided (${currency})`
        : budget;
    setSubmitting(true);
    try {
      const res = await submitQuote({
        name,
        email,
        serviceCategory: category,
        countryCode,
        currency,
        budgetRange,
        timeline,
        requirements,
      });
      dispatch(
        addToast({
          type: 'success',
          title: 'Quotation Requested',
          message: res.emailSent
            ? 'Your project request was received and a confirmation email was sent.'
            : 'Quotation request saved, but the confirmation email could not be sent. Our team will follow up.',
        })
      );
      setName('');
      setEmail('');
      setCategory(serviceOptions[0]);
      setBudget(defaultBudget(currency));
      setCustomBudget('');
      setTimeline(TIMELINES[1]);
      setRequirements('');
    } catch (err) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Submission Failed',
          message: err instanceof Error ? err.message : 'Unable to submit quote request.',
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <span
            role="status"
            className="self-start inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-md"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              request_quote
            </span>
            <span>Tailored Software Proposal</span>
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Request a Project Quotation
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Outline your software scope, target timeline, and budget range. Our engineering team will respond with clear technical recommendations and milestones.
          </p>

          <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">What You Receive</h2>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-light-primary shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Recommended software architecture &amp; technology stack
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-light-primary shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Feature breakdown &amp; sprint delivery roadmap
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-light-primary shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Clear fixed-scope or dedicated developer estimate
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            id="quote-form"
            onSubmit={handleSubmit}
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-6 shadow-sm"
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">Project Requirements</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Your Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Work Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Service Interest</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                >
                  {serviceOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Target Launch Timeline</span>
                <select
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                >
                  {TIMELINES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Country / Region</span>
                <select
                  required
                  value={countryCode}
                  onChange={(e) => changeCountry(e.target.value)}
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                >
                  {QUOTE_COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>{country.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => changeCurrency(e.target.value)}
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                >
                  {availableCurrencies.map((item) => (
                    <option key={item} value={item}>{item} — {currencyNames.of(item)}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Estimated Budget ({currency})</span>
              <select
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  setCustomBudget('');
                }}
                className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
              >
                {availableBudgets.map((range) => (
                  <option key={range} value={range}>{range}</option>
                ))}
                <option value={CUSTOM_BUDGET}>Enter custom budget</option>
                <option value={UNDECIDED_BUDGET}>Budget not decided</option>
              </select>
            </label>

            {budget === CUSTOM_BUDGET && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Custom budget amount ({currency})</span>
                <input
                  required
                  type="number"
                  min={budgetStep(currency)}
                  max={1e12}
                  step={budgetStep(currency)}
                  inputMode="decimal"
                  value={customBudget}
                  onChange={(e) => setCustomBudget(e.target.value)}
                  placeholder="Enter your budget amount"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Software Requirements &amp; Goals
              </span>
              <textarea
                rows={4}
                required
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Describe key features, platforms (web/mobile), integrations, or target launch dates..."
                className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Quotation Request'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
