import { useEffect, useState, type FormEvent } from 'react';
import { ASSETS } from '../../data/siteData';
import { submitContact } from '../../lib/api';
import { useAppDispatch } from '../../store/hooks';
import { addToast } from '../../store/slices/toastSlice';
import type { ServiceItem } from '../../types';

const BASE_SERVICE_INTERESTS: string[] = [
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

export function ConsultationSection({ services, selectedService }: ConsultationSectionProps) {
  const dispatch = useAppDispatch();

  const serviceInterestOptions = Array.from(
    new Set([...services.map((s) => s.title.trim()).filter(Boolean), ...BASE_SERVICE_INTERESTS])
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(selectedService || serviceInterestOptions[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedService) {
      setService(selectedService);
    }
  }, [selectedService]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const interestLabel = service || serviceInterestOptions[0];
    const trimmedNotes = notes.trim();
    const message = trimmedNotes
      ? `[Interest: ${interestLabel}] ${trimmedNotes}`
      : `[Interest: ${interestLabel}] Requested a project consultation.`;
    try {
      const res = await submitContact({
        name: fullName,
        email,
        company: '',
        topic: interestLabel,
        message,
      });
      dispatch(
        addToast({
          type: 'success',
          title: 'Consultation Requested',
          message: res.emailSent
            ? 'Our software team received your request and sent a confirmation email.'
            : 'Consultation request saved, but the confirmation email could not be sent. Our team will follow up.',
        })
      );
      setFullName('');
      setEmail('');
      setService(serviceInterestOptions[0]);
      setNotes('');
    } catch (err) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Submission Failed',
          message: err instanceof Error ? err.message : 'Unable to submit consultation request.',
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div
          data-gsap="reveal"
          className="relative overflow-hidden rounded-2xl bg-brand-navy text-light-on-primary p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
        >
          <div
            data-gsap="orb"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-brand-cyan/20 blur-3xl"
          />
          <div className="relative lg:col-span-6 flex flex-col gap-5">
            <div className="inline-flex self-start rounded-xl bg-white px-4 py-2 shadow-sm">
              <img
                src={ASSETS.logoWordmark}
                alt="QUBINEX Technologies"
                className="h-9 w-auto max-w-[210px] object-contain"
              />
            </div>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-primary text-balance">
              Ready to Build Your Next Software Product?
            </h2>
            <p className="font-body text-body-lg text-light-on-primary-container max-w-prose text-pretty">
              Share your idea, product roadmap, or technical challenge and our engineers will connect with you shortly.
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-brand-cyan" aria-hidden="true">
                  mail
                </span>
                <a
                  href="mailto:qubinextechnologies@gmail.com"
                  className="font-body text-body-md text-light-on-primary hover:underline"
                >
                  qubinextechnologies@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-brand-cyan" aria-hidden="true">
                  public
                </span>
                <span className="font-body text-body-md text-light-on-primary">
                  Global Remote &amp; Dedicated Software Delivery
                </span>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <form
              id="consultation-form"
              onSubmit={handleSubmit}
              className="rounded-xl bg-light-surface-container-lowest text-light-on-surface p-6 lg:p-8 flex flex-col gap-5 shadow-lg"
            >
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Request a Project Consultation
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                  <input
                    type="text"
                    name="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Work Email</span>
                  <input
                    type="email"
                    name="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Primary Service Interest
                </span>
                <select
                  name="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                >
                  {serviceInterestOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Project Summary
                </span>
                <textarea
                  name="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about your software goals, target users, or timeline..."
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
              >
                {submitting ? 'Sending Request...' : 'Request Consultation'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
