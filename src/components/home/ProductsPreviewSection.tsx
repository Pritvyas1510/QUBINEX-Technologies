import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';
import { isSafeLink } from '../../lib/api';

import type {
  NavigateFn,
  ProductItem,
} from '../../types';

// =====================================================
// PRODUCT STATUS CONFIGURATION
// =====================================================

const PRODUCT_STATUS_BADGES: Record<
  string,
  {
    label: string;
    className: string;
    dotClass: string;
  }
> = {
  live: {
    label: 'Live',

    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200',

    dotClass: 'bg-emerald-500',
  },

  'in-progress': {
    label: 'Work in Progress',

    className:
      'bg-amber-50 text-amber-700 border-amber-200',

    dotClass: 'bg-amber-500',
  },

  planned: {
    label: 'Planned',

    className:
      'bg-blue-50 text-blue-700 border-blue-200',

    dotClass: 'bg-blue-500',
  },
};

// =====================================================
// COMPONENT PROPS
// =====================================================

interface ProductsPreviewSectionProps {
  products: ProductItem[];
  onNavigate: NavigateFn;
}

// =====================================================
// PRODUCTS PREVIEW COMPONENT
// =====================================================

export function ProductsPreviewSection({
  products,
  onNavigate,
}: ProductsPreviewSectionProps) {
  return (
    <section className="py-12 lg:py-16 bg-light-surface-container-low border-y border-light-outline-variant">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">

        {/* Section Header */}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">

          <div
            data-gsap="reveal"
            className="flex flex-col gap-2 max-w-2xl"
          >

            <span className="font-mono text-xs font-medium tracking-wide text-light-primary">
              Products &amp; Builds
            </span>

            <h2 className="font-display text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight text-light-on-surface text-balance">
              GitHub Projects &amp; Works in Progress
            </h2>

            <p className="font-body text-sm sm:text-base leading-relaxed text-light-on-surface-variant">
              Explore our open-source builds,
              active prototypes, and live
              software products.
            </p>

          </div>

          {/* Explore Products Button */}

          <button
            type="button"

            onClick={() =>
              onNavigate('products')
            }

            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-surface-container-lowest text-light-primary border border-light-outline-variant text-sm font-semibold hover:border-light-primary hover:bg-light-primary/5 transition-colors cursor-pointer shrink-0"
          >
            <span>
              Explore Products
            </span>

            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>

          </button>

        </div>

        {/* Empty Products State */}

        {products.length === 0 ? (

          <div
            data-gsap="reveal"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
          >

            {/* Workspace Image */}

            <div className="lg:col-span-6">

              <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-2 shadow-sm">

                <div className="aspect-video overflow-hidden rounded-lg">

                  <SafeImage
                    src={ASSETS.officeCulture}

                    alt="QUBINEX Technologies software development workspace"

                    className="w-full h-full object-cover"

                    fallbackLabel="QUBINEX Technologies"

                    fallbackIcon="code"
                  />

                </div>

              </div>

            </div>

            {/* Empty State Information */}

            <div className="lg:col-span-6 flex flex-col items-start gap-3">

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium">

                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />

                Products &amp; Builds

              </span>

              <h3 className="font-headline text-lg sm:text-xl font-semibold text-light-on-surface leading-snug">
                Real GitHub Builds Will Appear Here
              </h3>

              <p className="font-body text-sm leading-relaxed text-light-on-surface-variant max-w-lg">
                Explore our repositories, software
                prototypes, and product builds as
                they become available.
              </p>

              <button
                type="button"

                onClick={() =>
                  onNavigate('projects')
                }

                className="inline-flex items-center gap-2 mt-1 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >

                Check Portfolio

                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>

              </button>

            </div>

          </div>

        ) : (

          /* Published Product Cards */

          <div
            data-gsap-group
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
          >

            {products.slice(0, 3).map((product) => {

              const status =
                PRODUCT_STATUS_BADGES[
                  product.status
                ] ?? {
                  label: 'Status unavailable',

                  className:
                    'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant',

                  dotClass: 'bg-slate-400',
                };

              const hasRepo =
                Boolean(product.repoUrl) &&
                isSafeLink(product.repoUrl);

              const hasLive =
                Boolean(product.liveUrl) &&
                isSafeLink(product.liveUrl);

              return (
                <article
                  key={product.id}
                  data-gsap="reveal"

                  className="group h-full flex flex-col overflow-hidden rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:shadow-md hover:border-light-primary/40 transition-all duration-200"
                >

                  {/* Product Cover */}

                  {product.imageUrl &&
                    isSafeLink(product.imageUrl) && (

                    <div className="p-3 pb-0">

                      <div className="relative w-full aspect-[3/2] overflow-hidden rounded-lg bg-white border border-light-outline-variant/60">

                        <SafeImage
                          src={product.imageUrl}

                          alt={product.name}

                          className="block w-full h-full object-contain"

                          fallbackLabel={
                            product.name
                          }

                          fallbackIcon="inventory_2"
                        />

                      </div>

                    </div>

                  )}

                  {/* Product Details */}

                  <div className="p-4 sm:p-5 flex flex-col flex-1 gap-3">

                    {/* Category and Status */}

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <span className="font-mono text-[11px] font-medium leading-relaxed text-light-primary">
                        {product.category}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-medium whitespace-nowrap ${status.className}`}
                      >

                        <span
                          className={`w-1.5 h-1.5 rounded-full ${status.dotClass}`}
                        />

                        {status.label}

                      </span>

                    </div>

                    {/* Product Name */}

                    <h3 className="font-title text-base sm:text-lg font-semibold leading-snug text-light-on-surface">
                      {product.name}
                    </h3>

                    {/* Product Description */}

                    <p className="font-body text-sm leading-relaxed text-light-on-surface-variant line-clamp-3">
                      {product.description}
                    </p>
                  </div>

                </article>
              );
            })}

          </div>

        )}

      </div>

    </section>
  );
}