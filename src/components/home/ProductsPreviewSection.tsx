import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';
import { isSafeLink } from '../../lib/api';
import type { NavigateFn, ProductItem } from '../../types';

const PRODUCT_STATUS_BADGES: Record<string, string> = {
  live: 'Live',
  'in-progress': 'Work in Progress',
  planned: 'Planned',
};

interface ProductsPreviewSectionProps {
  products: ProductItem[];
  onNavigate: NavigateFn;
}

export function ProductsPreviewSection({ products, onNavigate }: ProductsPreviewSectionProps) {
  return (
    <section className="py-16 lg:py-24 bg-light-surface-container-low border-y border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div data-gsap="reveal" className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-mono-md text-light-primary">Products &amp; Builds</span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              GitHub Projects &amp; Works in Progress
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Explore our real open-source builds, active prototypes, and shipped software products.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-md hover:border-light-primary transition-colors cursor-pointer shrink-0"
          >
            <span>Explore Products</span>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        {products.length === 0 ? (
          <div
            data-gsap="reveal"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-6">
              <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-sm">
                <SafeImage
                  src={ASSETS.officeCulture}
                  alt="QUBINEX Technologies software development workspace"
                  className="w-full h-72 object-cover rounded-lg"
                  fallbackLabel="QUBINEX Technologies"
                  fallbackIcon="code"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col items-start gap-4">
              <span className="px-3 py-1 rounded-full bg-light-primary/10 text-light-primary font-label text-label-sm">
                Work in Progress
              </span>
              <h3 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Real GitHub Builds Will Appear Here
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                We don’t display placeholder SaaS products. Real repositories, live previews, and active software builds publish directly from our admin panel.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="px-5 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-md hover:border-light-primary cursor-pointer"
              >
                Check Portfolio
              </button>
            </div>
          </div>
        ) : (
          <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {products.slice(0, 3).map((product) => (
              <article
                key={product.id}
                data-gsap="reveal"
                className="h-full flex flex-col justify-between gap-4 p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:shadow-md hover:border-light-primary/50 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  {product.imageUrl && isSafeLink(product.imageUrl) && (
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-40 object-cover rounded-lg border border-light-outline-variant"
                      fallbackLabel={product.name}
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-body-sm text-light-primary">
                      {product.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface font-label text-[11px]">
                      {PRODUCT_STATUS_BADGES[product.status] ?? 'In Progress'}
                    </span>
                  </div>
                  <h3 className="font-title text-title-lg text-light-on-surface">{product.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                    {product.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant flex items-center gap-4">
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
                      className="font-label text-label-sm text-brand-navy hover:text-light-primary hover:underline"
                    >
                      Live Preview
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
