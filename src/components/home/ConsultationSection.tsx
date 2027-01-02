import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import { ASSETS } from '../../data/siteData';
import { submitContact } from '../../lib/api';
import { useAppDispatch } from '../../store/hooks';
import { addToast } from '../../store/slices/toastSlice';
import type { ServiceItem } from '../../types';

const BASE_SERVICE_INTERESTS = [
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

interface ConsultationSectionProps {
  services: ServiceItem[];
  selectedService?: string;
}

const INPUT_CLASS =
  'w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/10';

const LABEL_CLASS =
  'font-label text-[13px] font-medium text-light-on-surface';

export function ConsultationSection({
  services,
  selectedService,
}: ConsultationSectionProps) {
  const dispatch = useAppDispatch();

  const submittingRef = useRef(false);

  const [fullName, setFullName] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [company, setCompany] =
    useState('');

  const [service, setService] = useState(
    selectedService?.trim() ||
      BASE_SERVICE_INTERESTS[0]
  );

  const [notes, setNotes] =
    useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState('');

  const serviceInterestOptions =
    Array.from(
      new Set([
        ...services.map((item) =>
          item.title.trim()
        ),

        ...BASE_SERVICE_INTERESTS,

        service,

        selectedService?.trim() || '',
      ].filter(Boolean))
    );

  useEffect(() => {
    if (selectedService?.trim()) {
      setService(selectedService.trim());
    }
  }, [selectedService]);

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (submittingRef.current) return;

    setError('');

    if (
      !fullName.trim() ||
      !email.trim() ||
      !service.trim()
    ) {
      setError(
        'Please complete all required fields.'
      );

      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const result = await submitContact({
        inquiryType: 'consultation',

        name: fullName.trim(),

        email:
          email.trim().toLowerCase(),

        company:
          company.trim(),

        topic: service.trim(),

        message:
          notes.trim() ||
          'Requested a project consultation.',
      });

      dispatch(
        addToast({
          type: 'success',
          title: 'Consultation Requested',

          message: result.emailSent
            ? 'Your consultation request has been received. Check your email for confirmation.'
            : 'Your consultation request has been saved. The confirmation email could not be sent.',
        })
      );

      setFullName('');
      setEmail('');
      setCompany('');
      setService(
        BASE_SERVICE_INTERESTS[0]
      );
      setNotes('');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to request consultation.';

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

  return (
    <section
      id="contact"
      className="py-12 lg:py-16 bg-light-surface"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        <div className="relative overflow-hidden rounded-2xl bg-brand-navy p-6 md:p-9 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-9 items-center">

          {/* Background Glow */}

          <div
            data-gsap="orb"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 w-96 h-96 rounded-full bg-brand-cyan/20 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-20 w-80 h-80 rounded-full bg-blue-500/15 blur-3xl"
          />

          {/* Consultation Content */}

          <div
            data-gsap="reveal"
            className="relative lg:col-span-6 flex flex-col items-start gap-5"
          >

            <div className="inline-flex rounded-lg bg-white px-3 py-2">

              <img
                src={ASSETS.logoWordmark}
                alt="QUBINEX Technologies"
                className="h-9 w-auto max-w-[210px] object-contain"
              />

            </div>

            <h2 className="font-display text-[30px] md:text-[36px] lg:text-[40px] font-bold leading-tight text-white text-balance">

              Have an Idea?{' '}

              <span className="text-brand-cyan">
                Let's Build It Together.
              </span>

            </h2>

            <p className="font-body text-[15px] leading-relaxed text-white/70 max-w-xl">
              Discuss your business requirements,
              software idea, or digital transformation
              goals with QUBINEX Technologies.
            </p>

            <div className="flex flex-col gap-3 pt-1">

              {[
                {
                  icon: 'forum',
                  label: 'Discuss Your Requirements',
                },
                {
                  icon: 'lightbulb',
                  label: 'Explore Suitable Solutions',
                },
                {
                  icon: 'route',
                  label: 'Plan Your Next Steps',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3"
                >
                  <span className="w-8 h-8 rounded-lg bg-white/10 text-brand-cyan flex items-center justify-center">

                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>

                  </span>

                  <span className="font-body text-sm text-white/90">
                    {item.label}
                  </span>
                </div>
              ))}

            </div>

            <a
              href="mailto:qubinextechnologies@gmail.com"
              className="inline-flex items-center gap-2 pt-3 font-body text-[13px] text-white/80 hover:text-white break-all"
            >

              <span
                className="material-symbols-outlined text-[18px] text-brand-cyan"
                aria-hidden="true"
              >
                mail
              </span>

              qubinextechnologies@gmail.com

            </a>

          </div>

          {/* Consultation Form */}

          <div className="relative lg:col-span-6">

            <form
              id="consultation-form"
              onSubmit={handleSubmit}
              className="rounded-xl bg-light-surface-container-lowest text-light-on-surface p-5 sm:p-7 flex flex-col gap-4 shadow-xl"
            >

              <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">

                <h3 className="font-title text-[19px] md:text-[21px] font-semibold text-brand-navy">
                  Request a Project Consultation
                </h3>

                <p className="font-body text-xs text-light-on-surface-variant">
                  Share your requirements to start a discussion.
                </p>

              </div>

              <fieldset
                disabled={submitting}
                className="min-w-0 flex flex-col gap-4"
              >

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <label className="flex flex-col gap-1.5">

                    <span className={LABEL_CLASS}>
                      Full Name *
                    </span>

                    <input
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) =>
                        setFullName(e.target.value)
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

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Company / Organization
                  </span>

                  <input
                    type="text"
                    maxLength={160}
                    autoComplete="organization"
                    value={company}
                    onChange={(e) =>
                      setCompany(e.target.value)
                    }
                    placeholder="Optional"
                    className={INPUT_CLASS}
                  />

                </label>

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Service Interest *
                  </span>

                  <select
                    required
                    value={service}
                    onChange={(e) =>
                      setService(e.target.value)
                    }
                    className={INPUT_CLASS}
                  >

                    {serviceInterestOptions.map(
                      (option) => (
                        <option
                          key={option}
                          value={option}
                        >
                          {option}
                        </option>
                      )
                    )}

                  </select>

                </label>

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Project Summary
                  </span>

                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={notes}
                    onChange={(e) =>
                      setNotes(e.target.value)
                    }
                    placeholder="Describe your idea, requirements, or business challenge..."
                    className={`${INPUT_CLASS} resize-y`}
                  />

                </label>

              </fieldset>

              {error && (
                <p
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >

                {submitting
                  ? 'Sending Request...'
                  : 'Request Consultation'}

                <span
                  className={`material-symbols-outlined text-[18px] ${
                    submitting
                      ? 'motion-safe:animate-spin'
                      : ''
                  }`}
                  aria-hidden="true"
                >
                  {submitting
                    ? 'progress_activity'
                    : 'arrow_forward'}
                </span>

              </button>

            </form>
          </div>
        </div>
      </div>
    </section>
  );
}