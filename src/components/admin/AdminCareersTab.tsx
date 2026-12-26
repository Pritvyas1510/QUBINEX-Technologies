import { useState, type FormEvent } from 'react';
import { adminCreateJob, adminUpdateJob } from '../../lib/api';
import type { JobDept, JobItem } from '../../types';
import type { PendingDelete } from './types';

interface AdminCareersTabProps {
  token: string;
  jobs: JobItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminCareersTab({
  token,
  jobs,
  onReload,
  onToast,
  onError,
  onRequestDelete,
}: AdminCareersTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<JobDept>('engineering');
  const [employmentType, setEmploymentType] = useState('Full-Time');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [requirements, setRequirements] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDepartment('engineering');
    setEmploymentType('Full-Time');
    setLocation('');
    setSummary('');
    setRequirements('');
  };

  const startEdit = (job: JobItem) => {
    setEditingId(job.id);
    setTitle(job.title);
    setDepartment(job.department);
    setEmploymentType(job.employmentType);
    setLocation(job.location);
    setSummary(job.summary);
    setRequirements(job.requirements);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const payload = {
        title: title.trim(),
        department,
        employmentType: employmentType.trim() || 'Full-Time',
        location: location.trim(),
        summary: summary.trim(),
        requirements: requirements.trim(),
      };
      if (editingId) {
        await adminUpdateJob(token, editingId, payload);
        onToast('Job posting updated.');
      } else {
        await adminCreateJob(token, payload);
        onToast('Job posting published to Careers page.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onError(err, editingId ? 'Failed to update job.' : 'Failed to create job.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4"
      >
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          {editingId ? 'Edit Career Job' : 'Post New Career Job'}
        </h2>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Job Title *</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Senior Kubernetes Engineer"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Department *</span>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as JobDept)}
              className="rounded bg-light-surface-container-lowest text-body-md"
            >
              <option value="cloud">Cloud &amp; SRE</option>
              <option value="engineering">Engineering</option>
              <option value="security">Security</option>
              <option value="internship">Internships</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Employment Type *</span>
            <input
              type="text"
              required
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              placeholder="Full-Time"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Location &amp; Practice *</span>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Remote or Austin, TX · Cloud Practice"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Role Summary</span>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief overview shown in the listing and application modal..."
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Key Requirements</span>
          <textarea
            rows={2}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="e.g. 5+ years AWS, Terraform, Go..."
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 py-2.5 px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            {editingId ? 'Save Changes' : 'Publish Job Posting'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="py-2.5 px-4 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-7 flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Active Openings ({jobs.length})
        </h2>
        {jobs.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No open positions published yet.
          </div>
        ) : (
          jobs.map((job) => (
            <article
              key={job.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-mono text-body-sm text-light-primary">
                  {job.department} · {job.employmentType}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">{job.title}</h3>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {job.location}
                </span>
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(job)}
                  className="px-4 py-2 rounded border border-light-primary/40 text-light-primary hover:bg-light-primary/10 font-label text-label-sm cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({
                      kind: 'job',
                      id: job.id,
                      label: job.title,
                      title: 'Remove Job Posting?',
                    })
                  }
                  className="px-4 py-2 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/50 font-label text-label-sm cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
