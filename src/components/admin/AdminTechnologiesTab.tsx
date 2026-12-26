import { useMemo, useState, type FormEvent } from 'react';
import { getTechMonogram, TECH_CATEGORIES } from '../../data/techCategories';
import { adminCreateTechnology, adminUpdateTechnology } from '../../lib/api';
import type { NavigateFn, TechnologyCategory, TechnologyItem } from '../../types';
import type { PendingDelete } from './types';

interface AdminTechnologiesTabProps {
  token: string;
  technologies: TechnologyItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
  onNavigate: NavigateFn;
}

export function AdminTechnologiesTab({
  token,
  technologies,
  onReload,
  onToast,
  onError,
  onRequestDelete,
  onNavigate,
}: AdminTechnologiesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TechnologyCategory>('frontend');
  const [description, setDescription] = useState('');

  const groupedTechnologies = useMemo(() => {
    return TECH_CATEGORIES.map((cat) => ({
      category: cat,
      items: technologies.filter((t) => t.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [technologies]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('frontend');
    setDescription('');
  };

  const startEdit = (tech: TechnologyItem) => {
    setEditingId(tech.id);
    setName(tech.name);
    setCategory(tech.category);
    setDescription(tech.description);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (editingId) {
        await adminUpdateTechnology(token, editingId, {
          name: name.trim(),
          category,
          description: description.trim(),
        });
        onToast('Technology updated.');
      } else {
        const added = await adminCreateTechnology(token, {
          name: name.trim(),
          category,
          description: description.trim(),
        });
        onToast(
          added.length > 1
            ? `Added ${added.length} technologies to Tech Stack.`
            : 'Technology added to Tech Stack.'
        );
      }
      resetForm();
      await onReload();
    } catch (err) {
      onError(err, editingId ? 'Failed to update technology.' : 'Failed to add technology.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4 lg:sticky lg:top-24"
      >
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {editingId ? 'Edit Technology' : 'Add Technology'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {editingId
              ? 'Update the name, domain category, or description for this tool.'
              : 'Add only the real tools QUBINEX Technologies uses. Enter one name or several separated by commas.'}
          </p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">
            {editingId ? 'Technology Name *' : 'Technology Name(s) *'}
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={editingId ? 'e.g. React' : 'e.g. React, TypeScript, Tailwind CSS'}
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Domain Category *</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TechnologyCategory)}
            className="rounded bg-light-surface-container-lowest text-body-md"
          >
            {TECH_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Short Note (optional)</span>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="How we use it in production"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 py-2.5 px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            {editingId ? 'Save Changes' : 'Add to Tech Stack'}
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

      <div className="lg:col-span-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Live Tech Stack Preview ({technologies.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('technologies')}
            className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
          >
            View Client Page
          </button>
        </div>

        {technologies.length === 0 ? (
          <div className="p-10 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No technologies added yet. The public Technology Stack page shows a clean empty state until you add your real stack here.
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {groupedTechnologies.map(({ category: cat, items }) => (
              <article
                key={cat.id}
                className="overflow-hidden rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm transition-all duration-300 hover:shadow-md"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${cat.accentBar}`} />
                <div className="p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${cat.iconBg} ${cat.iconText}`}
                      >
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                          {cat.icon}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-title text-title-lg text-light-on-surface">
                          {cat.label}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {cat.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded border font-mono text-body-sm tabular-nums shrink-0 ${cat.badgeClass}`}
                    >
                      {items.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((tech) => (
                      <div
                        key={tech.id}
                        className={`p-3.5 rounded-lg border transition-all duration-200 flex items-start justify-between gap-3 ${
                          editingId === tech.id
                            ? 'bg-light-primary/5 border-light-primary shadow-sm'
                            : 'bg-light-surface-container-low/80 border-light-outline-variant/70 hover:bg-light-surface-container-lowest hover:border-light-primary/50 hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-md font-mono text-label-sm font-bold flex items-center justify-center shrink-0 border ${cat.badgeClass}`}
                            aria-hidden="true"
                          >
                            {getTechMonogram(tech.name)}
                          </div>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="font-title text-title-sm text-light-on-surface leading-snug break-words">
                              {tech.name}
                            </span>
                            {tech.description && (
                              <span className="font-body text-body-sm text-light-on-surface-variant leading-snug">
                                {tech.description}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(tech)}
                            aria-label={`Edit ${tech.name}`}
                            className="px-2.5 py-1 rounded border border-light-primary/35 text-light-primary hover:bg-light-primary/10 font-label text-label-sm cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRequestDelete({
                                kind: 'technology',
                                id: tech.id,
                                label: tech.name,
                                title: 'Remove Technology?',
                              })
                            }
                            aria-label={`Remove ${tech.name}`}
                            className="px-2.5 py-1 rounded border border-light-error/35 text-light-error hover:bg-light-error-container/50 font-label text-label-sm cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
