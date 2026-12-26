import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  adminCreateProduct,
  adminUpdateProduct,
  adminUploadProjectImage,
  isSafeLink,
} from '../../lib/api';
import type { ProductItem, ProductStatus } from '../../types';
import { SafeImage } from '../SafeImage';
import { PRODUCT_STATUS_LABELS, type PendingDelete } from './types';

interface AdminProductsTabProps {
  token: string;
  products: ProductItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

export function AdminProductsTab({
  token,
  products,
  onReload,
  onToast,
  onError,
  onRequestDelete,
}: AdminProductsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [status, setStatus] = useState<ProductStatus>('in-progress');
  const [category, setCategory] = useState('');
  const [techStack, setTechStack] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');

  const filteredProducts = products.filter((product) => {
    if (statusFilter !== 'all' && product.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      product.name.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q) ||
      product.techStack.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q)
    );
  });

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setStatus('in-progress');
    setCategory('');
    setTechStack('');
    setRepoUrl('');
    setLiveUrl('');
    setDescription('');
    setImageUrl('');
  };

  const startEdit = (product: ProductItem) => {
    setEditingId(product.id);
    setName(product.name);
    setStatus(product.status);
    setCategory(product.category);
    setTechStack(product.techStack);
    setRepoUrl(product.repoUrl);
    setLiveUrl(product.liveUrl);
    setDescription(product.description);
    setImageUrl(product.imageUrl);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await adminUploadProjectImage(token, file);
      setImageUrl(uploaded.url);
      onToast('Product cover uploaded.');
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
        name: name.trim(),
        status,
        category: category.trim(),
        techStack: techStack.trim(),
        repoUrl: repoUrl.trim(),
        liveUrl: liveUrl.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
      };
      if (editingId) {
        await adminUpdateProduct(token, editingId, payload);
        onToast('Product updated.');
      } else {
        await adminCreateProduct(token, payload);
        onToast('Product published to Products page.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onError(err, editingId ? 'Failed to update product.' : 'Failed to create product.');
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
            {editingId ? 'Edit Product / Build' : 'Add Product / GitHub Build'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Showcase live software, open-source GitHub repositories, or builds in progress.
          </p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Product Name *</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter product or repo name"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Status *</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
              className="rounded bg-light-surface-container-lowest text-body-md"
            >
              <option value="in-progress">Work in Progress</option>
              <option value="live">Live</option>
              <option value="planned">Planned</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Category</span>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Open Source / Web App"
              className="rounded bg-light-surface-container-lowest text-body-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Tech Stack</span>
          <input
            type="text"
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            placeholder="React · TypeScript · Node.js · MongoDB"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">GitHub Repository URL</span>
          <input
            type="url"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repository"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Live Demo URL (optional)</span>
          <input
            type="url"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://your-product.example.com"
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
            placeholder="What does this build solve and what stage is it currently in?"
            className="rounded bg-light-surface-container-lowest text-body-md"
          />
        </label>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md">Cover Image (optional)</span>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-dashed border-light-outline bg-light-surface-container-low/60 hover:border-light-primary cursor-pointer font-label text-label-sm">
            <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
              cloud_upload
            </span>
            <span>{uploading ? 'Uploading...' : 'Upload Product Cover'}</span>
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
              alt="Uploaded product preview"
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
            {editingId ? 'Save Changes' : 'Publish Product'}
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Published Products &amp; Builds ({filteredProducts.length}/{products.length})
          </h2>
          {products.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="rounded-lg bg-light-surface-container-lowest text-body-sm py-1.5 px-3 w-44"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductStatus)}
                aria-label="Filter products by status"
                className="rounded-lg bg-light-surface-container-lowest font-label text-label-sm py-1.5 px-2.5"
              >
                <option value="all">All Statuses</option>
                <option value="live">Live</option>
                <option value="in-progress">In Progress</option>
                <option value="planned">Planned</option>
              </select>
            </div>
          )}
        </div>
        {products.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No products published yet. The public Products page shows a clean work-in-progress notice until you add your GitHub repositories or builds here.
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant text-center">
            No products match your search or status filter.
          </div>
        ) : (
          filteredProducts.map((product) => (
            <article
              key={product.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                {product.imageUrl && isSafeLink(product.imageUrl) && (
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-20 h-16 object-cover rounded shrink-0 border border-light-outline-variant"
                  />
                )}
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-mono text-body-sm text-light-primary">
                    {PRODUCT_STATUS_LABELS[product.status]}
                    {product.category ? ` · ${product.category}` : ''}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {product.name}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {product.description}
                  </p>
                  {product.techStack && (
                    <span className="font-mono text-body-sm text-light-on-surface-variant">
                      {product.techStack}
                    </span>
                  )}
                  <div className="flex flex-wrap gap-3 pt-1">
                    {product.repoUrl && isSafeLink(product.repoUrl) && (
                      <a
                        href={product.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        GitHub Repo
                      </a>
                    )}
                    {product.liveUrl && isSafeLink(product.liveUrl) && (
                      <a
                        href={product.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        Live Link
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(product)}
                  className="px-4 py-2 rounded border border-light-primary/40 text-light-primary hover:bg-light-primary/10 font-label text-label-sm cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({
                      kind: 'product',
                      id: product.id,
                      label: product.name,
                      title: 'Remove Product?',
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
