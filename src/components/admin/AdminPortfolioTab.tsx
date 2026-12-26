import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  adminCreateProject,
  adminUpdateProject,
  adminUploadProjectImage,
  isSafeLink,
} from '../../lib/api';
import type { ProjectCategory, ProjectItem } from '../../types';
import { SafeImage } from '../SafeImage';
import type { PendingDelete } from './types';

interface AdminPortfolioTabProps {
  token: string;
  projects: ProjectItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminPortfolioTab({
  token,
  projects,
  onReload,
  onToast,
  onError,
  onRequestDelete,
}: AdminPortfolioTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [kicker, setKicker] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('cloud');
  const [duration, setDuration] = useState('');
  const [outcome, setOutcome] = useState('');
  const [stack, setStack] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setKicker('');
    setCategory('cloud');
    setDuration('');
    setOutcome('');
    setStack('');
    setDescription('');
    setImageUrl('');
  };

  const startEdit = (project: ProjectItem) => {
    setEditingId(project.id);
    setTitle(project.title);
    setKicker(project.kicker);
    setCategory(project.category);
    setDuration(project.duration);
    setOutcome(project.outcome);
    setStack(project.stack);
    setDescription(project.description);
    setImageUrl(project.imageUrl);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await adminUploadProjectImage(token, file);
      setImageUrl(uploaded.url);
      onToast('Cover image uploaded.');
    } catch (err) {
      onError(err, 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const payload = {
        title: title.trim(),
        kicker: kicker.trim(),
        category,
        duration: duration.trim(),
        outcome: outcome.trim(),
        stack: stack.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
      };
      if (editingId) {
        await adminUpdateProject(token, editingId, payload);
        onToast('Portfolio project updated.');
      } else {
        await adminCreateProject(token, payload);
        onToast('Portfolio project added.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onError(err, editingId ? 'Failed to update project.' : 'Failed to add project.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4"
      >
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          {editingId ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
        </h2>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Project Title *</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter project title"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Industry · Practice *</span>
            <input
              type="text"
              required
              value={kicker}
              onChange={(e) => setKicker(e.target.value)}
              placeholder="FinTech · AI & Data"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Filter Category *</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              className="rounded bg-light-surface-container-lowest text-body-md"
            >
              <option value="cloud">Cloud &amp; DevOps</option>
              <option value="software">Software</option>
              <option value="security">Security &amp; AI</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Timeline *</span>
            <input
              type="text"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="10 Weeks"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Verified Outcome *</span>
            <input
              type="text"
              required
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              placeholder="45% fewer false alerts"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Tech Stack</span>
          <input
            type="text"
            value={stack}
            onChange={(e) => setStack(e.target.value)}
            placeholder="AWS · Go · Kafka · PostgreSQL"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Description *</span>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the architecture and delivered impact..."
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md">Cover Image</span>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-dashed border-light-outline bg-light-surface-container-low/60 hover:border-light-primary cursor-pointer font-label text-label-sm">
            <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
              cloud_upload
            </span>
            <span>{uploading ? 'Uploading...' : 'Upload Project Image'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
          {imageUrl && (
            <SafeImage
              src={imageUrl}
              alt="Uploaded project preview"
              className="w-full h-32 object-cover rounded border border-light-outline-variant"
              fallbackLabel="Preview"
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="flex-1 py-2.5 px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
          >
            {editingId ? 'Save Changes' : 'Add Portfolio Project'}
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
          Published Portfolio ({projects.length})
        </h2>
        {projects.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No portfolio projects published yet.
          </div>
        ) : (
          projects.map((project) => (
            <article
              key={project.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                {project.imageUrl && isSafeLink(project.imageUrl) && (
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-20 h-16 object-cover rounded shrink-0 border border-light-outline-variant"
                  />
                )}
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-mono text-body-sm text-light-primary">
                    {project.kicker} · {project.duration}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {project.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {project.outcome}
                  </p>
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(project)}
                  className="px-4 py-2 rounded border border-light-primary/40 text-light-primary hover:bg-light-primary/10 font-label text-label-sm cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({
                      kind: 'project',
                      id: project.id,
                      label: project.title,
                      title: 'Remove Portfolio Project?',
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
