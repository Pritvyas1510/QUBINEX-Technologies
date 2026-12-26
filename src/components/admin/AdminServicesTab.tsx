import { useState, type FormEvent } from 'react';
import { adminCreateService, adminUpdateService } from '../../lib/api';
import type { ServiceCategory, ServiceItem } from '../../types';
import { ICON_OPTIONS, type PendingDelete } from './types';

interface AdminServicesTabProps {
  token: string;
  services: ServiceItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminServicesTab({
  token,
  services,
  onReload,
  onToast,
  onError,
  onRequestDelete,
}: AdminServicesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('software');
  const [stack, setStack] = useState('');
  const [timeline, setTimeline] = useState('');
  const [icon, setIcon] = useState('code_blocks');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('software');
    setStack('');
    setTimeline('');
    setIcon('code_blocks');
    setDescription('');
  };

  const startEdit = (service: ServiceItem) => {
    setEditingId(service.id);
    setTitle(service.title);
    setCategory(service.category);
    setStack(service.stack);
    setTimeline(service.timeline);
    setIcon(service.icon || 'code_blocks');
    setDescription(service.description);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const payload = {
        title: title.trim(),
        category,
        stack: stack.trim(),
        timeline: timeline.trim(),
        icon,
        description: description.trim(),
      };
      if (editingId) {
        await adminUpdateService(token, editingId, payload);
        onToast('Service updated.');
      } else {
        await adminCreateService(token, payload);
        onToast('Service published to Services page.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onError(err, editingId ? 'Failed to update service.' : 'Failed to create service.');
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
            {editingId ? 'Edit Service' : 'Add Service'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Publish only real services QUBINEX Technologies currently offers.
          </p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Service Title *</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Custom Web Application Engineering"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Category *</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ServiceCategory)}
              className="rounded bg-light-surface-container-lowest text-body-md"
            >
              <option value="software">Software</option>
              <option value="cloud">Cloud &amp; DevOps</option>
              <option value="security">Security</option>
              <option value="data">AI &amp; Data</option>
            </select>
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
            <span className="font-label text-label-md">Tech Stack</span>
            <input
              type="text"
              value={stack}
              onChange={(e) => setStack(e.target.value)}
              placeholder="React · Node.js · MongoDB"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Typical Timeline</span>
            <input
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              placeholder="4–8 Weeks"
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
            placeholder="Describe deliverables and engineering approach..."
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 py-2.5 px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            {editingId ? 'Save Changes' : 'Publish Service'}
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
          Published Services ({services.length})
        </h2>
        {services.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No services added yet. Add your real service offerings here to display them on Home, Services, and Quote forms.
          </div>
        ) : (
          services.map((service) => (
            <article
              key={service.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className="material-symbols-outlined text-headline-sm text-light-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  {service.icon || 'code_blocks'}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-mono text-body-sm text-light-primary">
                    {service.category}
                    {service.timeline ? ` · ${service.timeline}` : ''}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {service.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {service.description}
                  </p>
                  {service.stack && (
                    <span className="font-mono text-body-sm text-light-on-surface-variant">
                      {service.stack}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(service)}
                  className="px-4 py-2 rounded border border-light-primary/40 text-light-primary hover:bg-light-primary/10 font-label text-label-sm cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({
                      kind: 'service',
                      id: service.id,
                      label: service.title,
                      title: 'Remove Service?',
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
