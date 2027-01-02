import { Loader } from '../Loader';
import { SafeImage } from '../SafeImage';
import { isSafeLink } from '../../lib/api';

import type {
  NavigateFn,
  ProductItem,
  ProductStatus,
} from '../../types';

export type ProductStatusFilter = 'all' | ProductStatus;

const STATUS_FILTERS: Array<{
  id: ProductStatusFilter;
  label: string;
}> = [
  { id: 'all', label: 'All Builds' },
  { id: 'live', label: 'Live' },
  { id: 'in-progress', label: 'Work in Progress' },
  { id: 'planned', label: 'Planned' },
];

const STATUS_LABEL: Record<
  ProductStatus,
  {
    label: string;
    textClass: string;
    background: string;
    border: string;
    dot: string;
  }
> = {
  live: {
    label: 'Live',
    textClass: 'text-emerald-700',
    background: 'bg-emerald-50',
    border: 'border-emerald-100',
    dot: 'bg-emerald-500',
  },

  'in-progress': {
    label: 'Work in Progress',
    textClass: 'text-blue-700',
    background: 'bg-blue-50',
    border: 'border-blue-100',
    dot: 'bg-blue-500',
  },

  planned: {
    label: 'Planned',
    textClass: 'text-amber-700',
    background: 'bg-amber-50',
    border: 'border-amber-100',
    dot: 'bg-amber-500',
  },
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
  const visible = products.filter(
    product =>
      filter === 'all' ||
      product.status === filter
  );

  const initialLoading =
    loading && fetchedAt == null;

  const catalogUnavailable =
    !loading &&
    fetchedAt === null &&
    products.length === 0;

  return (
    <section className="py-10 lg:py-14 bg-light-surface">

      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-7">

        {/* Sticky Directory Header & Filters */}
        <div
          className="
            sticky top-[81px] z-30
            flex flex-col md:flex-row
            md:items-center justify-between
            gap-4 lg:gap-6
            py-3
            bg-light-surface
          "
        >

          {/* Product Count */}
          <h2 className="
            font-headline
            text-headline-sm
            text-light-on-surface
            tabular-nums
          ">
            Product Directory

            {!initialLoading && !catalogUnavailable && (
              <> ({visible.length})</>
            )}
          </h2>

          {/* Original Filter Design */}
          <div
            role="group"
            aria-label="Filter products by status"
            className="
              inline-flex flex-wrap
              gap-2 p-1.5
              rounded-lg
              bg-light-surface-container-low
              border border-light-outline-variant
            "
          >
            {STATUS_FILTERS.map(tab => {
              const selected = filter === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onChangeFilter(tab.id)
                  }
                  className={`
                    px-4 py-2
                    rounded-md
                    font-label text-label-md
                    whitespace-nowrap shrink-0
                    transition-colors
                    cursor-pointer
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-light-primary
                    ${
                      selected
                        ? 'bg-light-primary text-light-on-primary shadow-xs'
                        : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest'
                    }
                  `}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

        </div>

        {/* Loading State */}
        {initialLoading ? (
          <Loader
            fullScreen={false}
            message="Loading products"
          />

        ) : visible.length === 0 ? (

          /* Empty State */
          <div
            data-gsap="reveal"
            className="
              flex flex-col items-center
              text-center gap-4
              p-8 lg:p-12
              rounded-2xl
              border border-light-outline-variant
              bg-light-surface-container-lowest
            "
          >

            {/* Empty State Icon */}
            <div className="
              w-14 h-14
              flex items-center justify-center
              rounded-xl
              bg-blue-50
              text-light-primary
            ">
              <span
                className="material-symbols-outlined text-[28px]"
                aria-hidden="true"
              >
                {catalogUnavailable
                  ? 'cloud_off'
                  : 'construction'}
              </span>
            </div>

            <h3 className="
              font-title
              text-[18px]
              font-semibold
              text-brand-navy
            ">
              {catalogUnavailable
                ? 'Products Currently Unavailable'
                : products.length === 0
                  ? 'New Products Coming Soon'
                  : 'No Products Match This Status'}
            </h3>

            <p className="
              font-body text-[13px]
              leading-relaxed
              text-light-on-surface-variant
              max-w-md
            ">
              Connect with our team to explore upcoming
              products, ongoing development, and
              collaboration opportunities.
            </p>

            <div className="flex flex-wrap justify-center gap-3">

              {filter !== 'all' && products.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeFilter('all')
                  }
                  className="
                    px-4 py-2.5
                    rounded-lg
                    border border-light-outline-variant
                    font-label text-[12px]
                    font-semibold
                    text-light-primary
                    hover:border-light-primary
                    transition-colors
                    cursor-pointer
                  "
                >
                  View All Products
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onNavigate('contact', {
                    prefill: {
                      topic:
                        'Product / GitHub Collaboration',
                      notes:
                        'Interested in learning more about upcoming QUBINEX products.',
                    },
                  })
                }
                className="
                  px-4 py-2.5
                  rounded-lg
                  bg-light-primary
                  text-white
                  font-label text-[12px]
                  font-semibold
                  hover:bg-brand-navy
                  transition-colors
                  cursor-pointer
                "
              >
                Ask About Upcoming Builds
              </button>

            </div>

          </div>

        ) : (

          /* Products Grid */
          <div
            data-gsap-group
            className="
              grid grid-cols-1
              md:grid-cols-2
              lg:grid-cols-3
              gap-5
              items-stretch
            "
          >

            {visible.map(product => {
              const statusInfo =
                STATUS_LABEL[product.status] ??
                STATUS_LABEL['in-progress'];

              const repoUrl =
                product.repoUrl &&
                isSafeLink(product.repoUrl)
                  ? product.repoUrl
                  : undefined;

              const liveUrl =
                product.liveUrl &&
                isSafeLink(product.liveUrl)
                  ? product.liveUrl
                  : undefined;

              const imageUrl =
                product.imageUrl &&
                isSafeLink(product.imageUrl)
                  ? product.imageUrl
                  : undefined;

              return (
                <article
                  key={product.id}
                  data-gsap="reveal"
                  className="
                    group relative
                    min-w-0 h-full
                    flex flex-col
                    overflow-hidden
                    rounded-xl
                    border border-slate-200
                    bg-white
                    shadow-sm
                    hover:border-blue-200
                    hover:shadow-lg
                    hover:-translate-y-1
                    transition-all duration-300
                  "
                >

                  {/* Product Cover Image */}
                  <div className="
                    relative w-full
                    aspect-[3/2]
                    overflow-hidden
                    bg-slate-50
                    border-b border-slate-100
                  ">

                    {imageUrl ? (
                      <SafeImage
                        src={imageUrl}
                        alt={product.name}
                        fallbackLabel={product.name}
                        className="
                          w-full h-full
                          object-contain
                          p-4
                        "
                      />
                    ) : (
                      <div className="
                        w-full h-full
                        flex flex-col items-center
                        justify-center gap-3
                        bg-gradient-to-br
                        from-blue-50
                        via-white
                        to-cyan-50
                      ">

                        <div className="
                          w-14 h-14
                          flex items-center
                          justify-center
                          rounded-xl
                          bg-white
                          border border-blue-100
                          text-light-primary
                          shadow-sm
                        ">
                          <span
                            className="material-symbols-outlined text-[28px]"
                            aria-hidden="true"
                          >
                            deployed_code
                          </span>
                        </div>

                        <span className="
                          px-4
                          font-title text-[13px]
                          font-medium
                          text-brand-navy
                          text-center
                        ">
                          {product.name}
                        </span>

                      </div>
                    )}

                  </div>

                  {/* Product Content */}
                  <div className="
                    flex flex-col flex-1
                    p-5 gap-3.5
                  ">

                    {/* Product Category & Status */}
                    <div className="
                      flex flex-wrap
                      items-center justify-between
                      gap-2
                    ">

                      {product.category && (
                        <span className="
                          font-label
                          text-[11px]
                          font-medium
                          text-light-primary
                          break-words
                        ">
                          {product.category}
                        </span>
                      )}

                      {/* Product Status Badge */}
                      <span
                        className={`
                          inline-flex items-center
                          gap-1.5
                          px-2.5 py-1
                          rounded-full border
                          font-label
                          text-[10px]
                          font-semibold
                          whitespace-nowrap
                          ${statusInfo.background}
                          ${statusInfo.border}
                          ${statusInfo.textClass}
                        `}
                      >
                        <span
                          aria-hidden="true"
                          className={`
                            w-1.5 h-1.5
                            shrink-0 rounded-full
                            ${statusInfo.dot}
                          `}
                        />

                        {statusInfo.label}

                      </span>

                    </div>

                    {/* Product Name */}
                    <h3 className="
                      font-title
                      text-[16px] lg:text-[17px]
                      font-semibold
                      leading-snug
                      tracking-tight
                      text-brand-navy
                      group-hover:text-light-primary
                      transition-colors duration-200
                    ">
                      {product.name}
                    </h3>

                    {/* Product Description */}
                    <p className="
                      font-body
                      text-[13px]
                      leading-relaxed
                      text-slate-600
                      text-pretty
                      break-words
                    ">
                      {product.description}
                    </p>

                    {/* Technology Stack */}
                    {product.techStack && (
                      <div className="
                        flex items-start gap-2
                        p-3
                        rounded-lg
                        bg-slate-50
                        border border-slate-100
                      ">

                        <span
                          className="
                            material-symbols-outlined
                            text-[17px]
                            text-light-primary
                            shrink-0
                          "
                          aria-hidden="true"
                        >
                          layers
                        </span>

                        <div className="flex flex-col gap-1 min-w-0">

                          <span className="
                            font-label
                            text-[10px]
                            font-semibold
                            uppercase
                            tracking-wide
                            text-slate-500
                          ">
                            Tech Stack
                          </span>

                          <p className="
                            font-body
                            text-[12px]
                            font-medium
                            leading-relaxed
                            text-slate-700
                            break-words
                          ">
                            {product.techStack}
                          </p>

                        </div>

                      </div>
                    )}

                    {/* Product Actions */}
                    <footer className="
                      mt-auto pt-3
                      border-t border-slate-100
                      flex flex-wrap items-center
                      gap-2
                    ">

                      {/* GitHub Repository */}
                      {repoUrl && (
                        <a
                          href={repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="
                            flex-1 min-w-fit
                            inline-flex items-center justify-center
                            gap-1.5
                            px-3 py-2.5
                            rounded-lg
                            border border-slate-200
                            bg-white
                            text-brand-navy
                            font-label
                            text-[12px]
                            font-semibold
                            whitespace-nowrap
                            hover:bg-slate-50
                            hover:border-slate-400
                            transition-all duration-200
                          "
                        >
                          <span
                            className="material-symbols-outlined text-[17px]"
                            aria-hidden="true"
                          >
                            code
                          </span>

                          <span>GitHub Repo</span>
                        </a>
                      )}

                      {/* Live Preview */}
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="
                            flex-1 min-w-fit
                            inline-flex items-center justify-center
                            gap-1.5
                            px-3 py-2.5
                            rounded-lg
                            bg-light-primary
                            text-white
                            font-label
                            text-[12px]
                            font-semibold
                            whitespace-nowrap
                            shadow-sm
                            hover:bg-brand-navy
                            hover:shadow-md
                            transition-all duration-200
                          "
                        >
                          <span>Live Preview</span>

                          <span
                            className="material-symbols-outlined text-[17px]"
                            aria-hidden="true"
                          >
                            arrow_outward
                          </span>
                        </a>
                      )}

                      {/* Request Product Updates */}
                      {!repoUrl && !liveUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate('contact', {
                              prefill: {
                                topic:
                                  'Product / GitHub Collaboration',
                                notes:
                                  `Requesting updates on ${product.name}.`,
                              },
                            })
                          }
                          className="
                            group/button w-full
                            flex items-center justify-between
                            gap-2
                            px-4 py-2.5
                            rounded-lg
                            border border-light-primary/20
                            bg-blue-50
                            text-light-primary
                            font-label
                            text-[12px]
                            font-semibold
                            hover:bg-light-primary
                            hover:text-white
                            transition-all duration-200
                            cursor-pointer
                          "
                        >
                          <span>Request Updates</span>

                          <span
                            className="
                              material-symbols-outlined
                              text-[17px]
                              group-hover/button:translate-x-0.5
                              transition-transform
                            "
                            aria-hidden="true"
                          >
                            arrow_forward
                          </span>
                        </button>
                      )}

                    </footer>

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