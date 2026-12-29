import { useEffect, useState, type FormEvent } from 'react';
import { submitContact } from '../lib/api';
import { useAppDispatch } from '../store/hooks';
import { addToast } from '../store/slices/toastSlice';
import type { NavPrefill } from '../types';

interface ContactPageProps {
  prefill?: NavPrefill;
}

const TOPICS = [
  'Custom Software Development',
  'Web & Mobile App Inquiry',
  'Product / GitHub Collaboration',
  'Partnerships & Alliances',
  'General Inquiry',
];

export function ContactPage({ prefill }: ContactPageProps) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [topic, setTopic] = useState(prefill?.topic ?? TOPICS[0]);
  const [message, setMessage] = useState(prefill?.notes ?? '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (prefill?.topic && TOPICS.includes(prefill.topic)) {
      setTopic(prefill.topic);
    }
    if (prefill?.notes) {
      setMessage(prefill.notes);
    }
  }, [prefill]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await submitContact({ name, email, company, topic, message });
      dispatch(
        addToast({
          type: 'success',
          title: 'Inquiry Sent',
          message: res.emailSent
            ? 'Our software team received your message and sent a confirmation email.'
            : 'Inquiry saved, but the confirmation email could not be sent. Our team will follow up.',
        })
      );
      setName('');
      setEmail('');
      setCompany('');
      setTopic(TOPICS[0]);
      setMessage('');
    } catch (err) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Could Not Send Inquiry',
          message: err instanceof Error ? err.message : 'Unable to send inquiry.',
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
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Contact QUBINEX Technologies
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Reach our software engineering team directly for new product builds, API integrations, partnerships, or support inquiries.
          </p>

          <div className="flex flex-col gap-4 pt-2">
            <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-start gap-4">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                mail
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Email Us Directly
                </span>
                <a
                  href="mailto:qubinextechnologies@gmail.com"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors break-all"
                >
                  qubinextechnologies@gmail.com
                </a>
              </div>
            </div>

            <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-start gap-4">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                public
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Delivery Model
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Remote-first software engineering with global client collaboration
                </span>
              </div>
            </div>

            <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-start gap-4">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                schedule
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Response Window
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Typically within 1 business day
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            id="contact-form"
            onSubmit={handleSubmit}
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-5 shadow-sm"
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">Send an Inquiry</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Full Name</span>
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
                <span className="font-label text-label-md text-light-on-surface">Company</span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Your organization"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Inquiry Topic</span>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                >
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Message</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your software project, timeline, or question..."
                className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              {submitting ? 'Sending Inquiry...' : 'Send Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
