import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import { ASSETS } from '../data/siteData';
import { submitContact } from '../lib/api';
import { useAppDispatch } from '../store/hooks';
import { addToast } from '../store/slices/toastSlice';
import type { NavPrefill } from '../types';

interface ContactPageProps {
  prefill?: NavPrefill;
}

const TOPICS = [
  'General Inquiry',
  'Custom Software Development',
  'Web & Mobile App Inquiry',
  'Product / GitHub Collaboration',
  'Partnerships & Alliances',
  'Technical Support',
];

const INPUT_CLASS =
  'w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/10';

const LABEL_CLASS =
  'font-label text-[13px] font-medium text-light-on-surface';

export function ContactPage({
  prefill,
}: ContactPageProps) {
  const dispatch = useAppDispatch();

  const submittingRef = useRef(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');

  const [topic, setTopic] = useState(
    prefill?.topic?.trim() || TOPICS[0]
  );

  const [message, setMessage] = useState(
    prefill?.notes ?? ''
  );

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState('');

  const topicOptions = Array.from(
    new Set([
      ...TOPICS,
      topic,
      ...(prefill?.topic
        ? [prefill.topic.trim()]
        : []),
    ].filter(Boolean))
  );

  useEffect(() => {
    if (prefill?.topic?.trim()) {
      setTopic(prefill.topic.trim());
    }

    if (prefill?.notes) {
      setMessage(prefill.notes);
    }
  }, [prefill?.topic, prefill?.notes]);

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (submittingRef.current) return;

    setError('');

    if (
      !name.trim() ||
      !email.trim() ||
      !topic.trim() ||
      !message.trim()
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
        inquiryType: 'contact',

        name: name.trim(),
        email: email.trim().toLowerCase(),
        company: company.trim(),
        topic: topic.trim(),
        message: message.trim(),
      });

      dispatch(
        addToast({
          type: 'success',
          title: 'Inquiry Received',
          message: result.emailSent
            ? 'Your inquiry has been received. Please check your email for confirmation.'
            : 'Your inquiry has been saved. The confirmation email could not be sent.',
        })
      );

      setName('');
      setEmail('');
      setCompany('');
      setTopic(TOPICS[0]);
      setMessage('');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to submit your inquiry.';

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
    <section className="relative overflow-hidden py-12 lg:py-16 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid">

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full bg-brand-cyan/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

        {/* Contact Information */}

        <div className="lg:col-span-5 flex flex-col gap-5">

          <div className="inline-flex items-center gap-2 text-sm font-medium text-light-primary">
            <img
              src={ASSETS.qMark}
              alt=""
              className="w-5 h-5 object-contain"
            />

            QUBINEX Technologies
          </div>

          <h1 className="font-display text-[34px] md:text-[42px] font-bold leading-tight text-brand-navy">
            Let's Start a{' '}

            <span className="bg-gradient-to-r from-light-primary to-brand-cyan bg-clip-text text-transparent">
              Conversation.
            </span>
          </h1>

          <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">
            Have a question, a business opportunity,
            or an idea worth exploring? Connect with
            QUBINEX Technologies and let us understand
            how we can help.
          </p>

          <div className="flex flex-col gap-3 pt-2">

            {/* Email */}

            <div className="flex items-center gap-3 p-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">

              <span className="w-10 h-10 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">

                <span
                  className="material-symbols-outlined text-[21px]"
                  aria-hidden="true"
                >
                  mail
                </span>

              </span>

              <div className="flex flex-col gap-1 min-w-0">

                <span className="font-label text-xs font-semibold text-brand-navy">
                  Email Address
                </span>

                <a
                  href="mailto:qubinextechnologies@gmail.com"
                  className="font-body text-[13px] text-light-on-surface-variant hover:text-light-primary break-all"
                >
                  qubinextechnologies@gmail.com
                </a>

              </div>

            </div>

            {/* Location */}

            <div className="flex items-center gap-3 p-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">

              <span className="w-10 h-10 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0">

                <span
                  className="material-symbols-outlined text-[21px]"
                  aria-hidden="true"
                >
                  location_on
                </span>

              </span>

              <div className="flex flex-col gap-1">

                <span className="font-label text-xs font-semibold text-brand-navy">
                  Based In
                </span>

                <span className="font-body text-[13px] text-light-on-surface-variant">
                  Ahmedabad, Gujarat, India
                </span>

              </div>
            </div>

            {/* Global Services */}

            <div className="flex items-center gap-3 p-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">

              <span className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">

                <span
                  className="material-symbols-outlined text-[21px]"
                  aria-hidden="true"
                >
                  public
                </span>

              </span>

              <div className="flex flex-col gap-1">

                <span className="font-label text-xs font-semibold text-brand-navy">
                  Global Collaboration
                </span>

                <span className="font-body text-[13px] leading-relaxed text-light-on-surface-variant">
                  Remote-first services for domestic
                  and international clients.
                </span>

              </div>
            </div>

          </div>
        </div>

        {/* Contact Form */}

        <div className="lg:col-span-7">

          <form
            id="contact-form"
            onSubmit={handleSubmit}
            className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-7 shadow-sm flex flex-col gap-5"
          >

            <div className="flex items-center gap-3 pb-4 border-b border-light-outline-variant">

              <div className="w-11 h-11 rounded-xl bg-light-primary/10 text-light-primary flex items-center justify-center">

                <span
                  className="material-symbols-outlined text-[23px]"
                  aria-hidden="true"
                >
                  send
                </span>

              </div>

              <div>

                <h2 className="font-title text-xl font-semibold text-brand-navy">
                  Send Us a Message
                </h2>

                <p className="font-body text-xs text-light-on-surface-variant">
                  Tell us how we can assist you.
                </p>

              </div>
            </div>

            <fieldset
              disabled={submitting}
              className="min-w-0 flex flex-col gap-4"
            >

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
                    placeholder="Enter your full name"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <label className="flex flex-col gap-1.5">
                  <span className={LABEL_CLASS}>
                    Company / Organization
                  </span>

                  <input
                    type="text"
                    autoComplete="organization"
                    maxLength={160}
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
                    Inquiry Topic *
                  </span>

                  <select
                    required
                    value={topic}
                    onChange={(e) =>
                      setTopic(e.target.value)
                    }
                    className={INPUT_CLASS}
                  >

                    {topicOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}

                  </select>
                </label>

              </div>

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Your Message *
                </span>

                <textarea
                  rows={5}
                  required
                  maxLength={3000}
                  value={message}
                  onChange={(e) =>
                    setMessage(e.target.value)
                  }
                  placeholder="Tell us about your inquiry, requirements, or questions..."
                  className={`${INPUT_CLASS} resize-y`}
                />

                <span className="self-end text-[11px] text-light-on-surface-variant">
                  {message.length}/3000
                </span>

              </label>

            </fieldset>

            {error && (
              <p
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
                  : 'send'}
              </span>

              {submitting
                ? 'Sending Inquiry...'
                : 'Send Inquiry'}

            </button>

          </form>
        </div>
      </div>
    </section>
  );
}