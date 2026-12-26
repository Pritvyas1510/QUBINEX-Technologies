import { useState, type FormEvent } from 'react';
import { adminCreateSolution, adminUpdateSolution } from '../../lib/api';
import type { SolutionItem } from '../../types';
import { ICON_OPTIONS, type PendingDelete } from './types';

interface AdminSolutionsTabProps {
  token: string;
  solutions: SolutionItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminSolutionsTab({
  token,
  solutions,
  onReload,
  onToast,
  onError,
  onRequestDelete,
}: AdminSolutionsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [industry, setIndustry] = useState('');
  const [compliance, setCompliance] = useState('');
  const [highlight, setHighlight] = useState('');
  const [icon, setIcon] = useState('layers');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setIndustry('');
    setCompliance('');
    setHighlight('');
    setIcon('layers');
    setDescription('');
  };

  const startEdit = (solution: SolutionItem) => {
    setEditingId(solution.id);
    setTitle(solution.title);
    setIndustry(solution.industry);
    setCompliance(solution.compliance);
    setHighlight(solution.highlight);
    setIcon(solution.icon || 'layers');
    setDescription(solution.description);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const payload = {
        title: title.trim(),
        industry: industry.trim(),
        compliance: compliance.trim(),
        highlight: highlight.trim(),
        icon,
        description: description.trim(),
      };
      if (editingId) {
        await adminUpdateSolution(token, editingId, payload);
        onToast('Solution updated.');
      } else {
        await adminCreateSolution(token, payload);
        onToast('Solution published to Solutions page.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onError(err, editingId ? 'Failed to update solution.' : 'Failed to create solution.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4"
      >
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {editingId ? 'Edit Solution' : 'Add Solution'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Publish industry solutions once ready to share publicly.
          </p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Solution Title *</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter solution title"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Industry *</span>
            <input
              type="text"
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Startups / E-Commerce / SaaS"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Icon</span>
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="rounded bg-light-surface-container-lowest text-body-md"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Compliance / Standard</span>
            <input
              type="text"
              value={compliance}
              onChange={(e) => setCompliance(e.target.value)}
              placeholder="Optional"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Key Highlight</span>
            <input
              type="text"
              value={highlight}
              onChange={(e) => setHighlight(e.target.value)}
              placeholder="Optional short highlight"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Description *</span>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the problem solved and architecture delivered..."
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 py-2.5 px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            {editingId ? 'Save Changes' : 'Publish Solution'}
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
          Published Solutions ({solutions.length})
        </h2>
        {solutions.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No solutions published yet. Add real domain solutions here whenever ready.
          </div>
        ) : (
          solutions.map((solution) => (
            <article
              key={solution.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className="material-symbols-outlined text-headline-sm text-light-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  {solution.icon || 'layers'}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-mono text-body-sm text-light-primary">
                    {solution.industry}
                    {solution.compliance ? ` · ${solution.compliance}` : ''}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {solution.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {solution.description}
                  </p>
                  {solution.highlight && (
                    <span className="font-label text-label-sm text-light-primary">
                      {solution.highlight}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(solution)}
                  className="px-4 py-2 rounded border border-light-primary/40 text-light-primary hover:bg-light-primary/10 font-label text-label-sm cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({
                      kind: 'solution',
                      id: solution.id,
                      label: solution.title,
                      title: 'Remove Solution?',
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
