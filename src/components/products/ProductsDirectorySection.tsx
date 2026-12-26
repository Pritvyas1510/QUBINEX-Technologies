import { Loader } from '../Loader';
import { SafeImage } from '../SafeImage';
import { isSafeLink } from '../../lib/api';
import type { NavigateFn, ProductItem, ProductStatus } from '../../types';

export type ProductStatusFilter = 'all' | ProductStatus;

const STATUS_FILTERS: Array<{ id: ProductStatusFilter; label: string }> = [
  { id: 'all', label: 'All Builds' },
  { id: 'live', label: 'Live' },
  { id: 'in-progress', label: 'Work in Progress' },
  { id: 'planned', label: 'Planned' },
];

const STATUS_LABEL: Record<ProductStatus, { label: string; textClass: string }> = {
  live: { label: 'Live', textClass: 'text-success' },
  'in-progress': { label: 'Work in Progress', textClass: 'text-light-primary' },
  planned: { label: 'Planned', textClass: 'text-light-on-surface-variant' },
};

interface ProductsDirectorySectionProps {
  products: ProductItem[];
  filter: ProductStatusFilter;
  loading: boolean;
  fetchedAt?: number | null;
  onChangeFilter: (next: ProductStatusFilter) => void;
  onNavigate: NavigateFn;
}

export function ProductsDirectorySection({
  products,
  filter,
  loading,
  fetchedAt,
  onChangeFilter,
  onNavigate,
}: ProductsDirectorySectionProps) {
  const visible = products.filter((p) => filter === 'all' || p.status === filter);

  return (
    <section className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            Product Directory ({visible.length})
          </h2>

          <div
            role="tablist"
            aria-label="Filter products by status"
            className="inline-flex flex-wrap gap-2 p-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
          >
            {STATUS_FILTERS.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onChangeFilter(tab.id)}
                  className={`px-4 py-2 rounded-md font-label text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading && !fetchedAt ? (
          <Loader fullScreen={false} message="Loading products" />
        ) : visible.length === 0 ? (
          <div
            data-gsap="reveal"
            className="p-12 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-4"
          >
            <span className="material-symbols-outlined text-display-md text-light-primary" aria-hidden="true">
              construction
            </span>
            <h3 className="font-title text-title-lg text-light-on-surface">
              {products.length === 0
                ? 'Work in Progress — Products Coming Soon'
                : 'No builds match this status yet'}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
              We only list genuine products and active GitHub repositories. Check back soon or reach out to collaborate on a custom build.
            </p>
            <button
              type="button"
              onClick={() =>
                onNavigate('contact', {
                  prefill: {
                    topic: 'Product / GitHub Collaboration',
                    notes: 'Interested in learning more about upcoming QUBINEX products.',
                  },
                })
              }
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Ask About Upcoming Builds
            </button>
          </div>
        ) : (
          <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {visible.map((product) => {
              const statusInfo = STATUS_LABEL[product.status] ?? STATUS_LABEL['in-progress'];
              return (
                <article
                  key={product.id}
                  data-gsap="reveal"
                  className="h-full flex flex-col justify-between gap-5 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex flex-col gap-3">
                    {product.imageUrl && isSafeLink(product.imageUrl) && (
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-44 object-cover rounded-lg border border-light-outline-variant"
                        fallbackLabel={product.name}
                      />
                    )}
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-light-primary">{product.category}</span>
                      <span className="text-light-outline" aria-hidden="true">
                        ·
                      </span>
                      <span className={`font-label font-medium ${statusInfo.textClass}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {product.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant text-pretty leading-relaxed">
                      {product.description}
                    </p>
                    {product.techStack && (
                      <span className="font-mono text-body-sm text-light-on-surface-variant">
                        {product.techStack}
                      </span>
                    )}
                  </div>

                  <footer className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center gap-4">
                    {product.repoUrl && isSafeLink(product.repoUrl) && (
                      <a
                        href={product.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline"
                      >
                        <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                          code
                        </span>
                        <span>GitHub Repo</span>
                      </a>
                    )}
                    {product.liveUrl && isSafeLink(product.liveUrl) && (
                      <a
                        href={product.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-navy hover:text-light-primary hover:underline"
                      >
                        <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                          open_in_new
                        </span>
                        <span>Live Preview</span>
                      </a>
                    )}
                    {!product.repoUrl && !product.liveUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('contact', {
                            prefill: {
                              topic: 'Product / GitHub Collaboration',
                              notes: `Requesting updates on ${product.name}.`,
                            },
                          })
                        }
                        className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                      >
                        Request Updates
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
