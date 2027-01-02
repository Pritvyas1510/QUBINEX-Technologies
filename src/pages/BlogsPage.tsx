import {
  useEffect,
  useRef,
  useState,
} from 'react';

import { createPortal } from 'react-dom';

import { SafeImage } from '../components/SafeImage';
import { BLOG_ARTICLES } from '../data/siteData';

type BlogArticle = (typeof BLOG_ARTICLES)[number];

// =====================================================
// ARTICLE IMAGE
// =====================================================

function ArticleImage({
  article,
  featured = false,
}: {
  article: BlogArticle;
  featured?: boolean;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden bg-light-surface-container-low ${
        featured
          ? 'aspect-[16/10] rounded-xl'
          : 'aspect-video rounded-lg'
      }`}
    >
      {article.image ? (
        <SafeImage
          src={article.image}
          alt={article.imageAlt ?? article.title}
          className="block w-full h-full object-cover object-center"
          fallbackLabel={article.title}
          fallbackIcon="article"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
          <span
            className="material-symbols-outlined text-[48px] text-light-primary/60"
            aria-hidden="true"
          >
            article
          </span>
        </div>
      )}
    </div>
  );
}
// =====================================================
// BLOG CATEGORY BADGE
// =====================================================

function CategoryBadge({
  category,
}: {
  category: string;
}) {
  return (
    <span className="inline-flex self-start items-center px-2.5 py-1 rounded-md bg-light-primary/10 text-light-primary font-label text-[11px] font-semibold">
      {category}
    </span>
  );
}

// =====================================================
// ARTICLE CARD
// =====================================================

function ArticleCard({
  article,
  onRead,
}: {
  article: BlogArticle;
  onRead: (id: string) => void;
}) {
  return (
    <article className="group relative h-full flex flex-col rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm hover:shadow-md hover:border-light-primary/40 hover:-translate-y-1 transition-all duration-300">

      {/* Brand Accent */}

      <div className="h-1 w-full bg-gradient-to-r from-light-primary to-brand-cyan" />

      <div className="flex flex-col flex-1 gap-4 p-5 lg:p-6">

        {/* Category & Date */}

        <div className="flex flex-wrap items-center justify-between gap-2">

          <CategoryBadge
            category={article.category}
          />

          <span className="font-body text-[11px] text-light-on-surface-variant">
            {article.date}
          </span>

        </div>

        {/* Article Title */}

        <h3 className="font-title text-[17px] md:text-[18px] font-semibold leading-snug text-brand-navy group-hover:text-light-primary transition-colors">
          {article.title}
        </h3>

        {/* Article Summary */}

        <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant line-clamp-3">
          {article.summary}
        </p>

        {/* Article Footer */}

        <footer className="mt-auto pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3">

          <div className="inline-flex items-center gap-1.5">

            <span
              className="material-symbols-outlined text-[16px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              schedule
            </span>

            <span className="font-body text-xs text-light-on-surface-variant">
              {article.readTime}
            </span>

          </div>

          <button
            type="button"
            onClick={() => onRead(article.id)}
            aria-label={`Read ${article.title}`}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-light-primary/5 text-light-primary font-label text-xs font-semibold hover:bg-light-primary hover:text-light-on-primary transition-all duration-200 cursor-pointer"
          >
            Read Article

            <span
              className="material-symbols-outlined text-[17px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>

        </footer>
      </div>
    </article>
  );
}
// =====================================================
// ARTICLE READER MODAL
// =====================================================

function ArticleReader({
  article,
  onClose,
}: {
  article: BlogArticle;
  onClose: () => void;
}) {
  const modalRef =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement as HTMLElement | null;

    document.body.style.overflow = 'hidden';

    modalRef.current?.focus();

    return () => {
      document.body.style.overflow =
        previousOverflow;

      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key !== 'Tab') {
        return;
      }

      const modal = modalRef.current;

      if (!modal) return;

      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], [tabindex="0"]'
        )
      );

      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      if (
        e.shiftKey &&
        (
          document.activeElement === first ||
          document.activeElement === modal ||
          !modal.contains(document.activeElement)
        )
      ) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (
          document.activeElement === last ||
          !modal.contains(document.activeElement)
        )
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [onClose]);

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-brand-navy/65 backdrop-blur-sm"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl outline-none"
      >

        {/* Sticky Modal Header */}

        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-light-surface-container-lowest border-b border-light-outline-variant">

          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[20px] text-light-primary"
              aria-hidden="true"
            >
              auto_stories
            </span>

            <span className="font-label text-sm font-semibold text-brand-navy">
              QUBINEX Insights
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>

        </header>

        <article className="p-5 sm:p-8 flex flex-col gap-5">

          {/* Article Information */}

          <div className="flex flex-wrap items-center gap-3">
            <CategoryBadge
              category={article.category}
            />

            <span className="font-body text-xs text-light-on-surface-variant">
              {article.date}
            </span>
          </div>

          <h2
            id="article-modal-title"
            className="font-display text-[25px] sm:text-[32px] font-bold leading-tight text-brand-navy text-balance"
          >
            {article.title}
          </h2>

          <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">
            {article.summary}
          </p>

          {/* Author & Reading Time */}

          <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-light-outline-variant">

            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-full bg-light-primary/10 text-light-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[19px]"
                  aria-hidden="true"
                >
                  person
                </span>
              </span>

              <span className="font-label text-xs font-medium text-light-on-surface">
                {article.author}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                schedule
              </span>

              {article.readTime}
            </span>

          </div>

        

          {/* Article Body */}

          <div className="flex flex-col gap-4 py-2">
            {article.paragraphs.map(
              (paragraph, index) => (
                <p
                  key={index}
                  className="font-body text-[15px] leading-[1.9] text-light-on-surface-variant whitespace-pre-line"
                >
                  {paragraph}
                </p>
              )
            )}
          </div>

          {/* Footer */}

          <footer className="pt-5 border-t border-light-outline-variant flex items-center justify-between gap-3">

            <span className="font-label text-xs text-light-primary">
              QUBINEX Technologies
            </span>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-light-outline-variant text-light-primary font-label text-xs font-semibold hover:bg-light-primary/5 hover:border-light-primary transition-colors cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[17px]"
                aria-hidden="true"
              >
                arrow_back
              </span>

              Back to Articles
            </button>

          </footer>
        </article>
      </div>
    </div>,
    document.body
  );
}

// =====================================================
// MAIN BLOG PAGE
// =====================================================

export function BlogsPage() {
  const [activeArticleId, setActiveArticleId] =
    useState<string | null>(null);

  const [category, setCategory] =
    useState('all');

  const [query, setQuery] =
    useState('');

  const featuredArticle =
    BLOG_ARTICLES[0];

  const activeArticle =
    BLOG_ARTICLES.find(
      (article) => article.id === activeArticleId
    ) ?? null;

  // Dynamic category list

  const categories = Array.from(
    new Set(
      BLOG_ARTICLES.map(
        (article) => article.category
      )
    )
  );

  const normalizedQuery =
    query.trim().toLowerCase();

  const isFiltering =
    category !== 'all' ||
    normalizedQuery.length > 0;

  // Search and category filters

  const filteredArticles =
    BLOG_ARTICLES.filter((article) => {
      const matchesCategory =
        category === 'all' ||
        article.category === category;

      const searchableText = [
        article.title,
        article.summary,
        article.author,
        article.category,
      ]
        .join(' ')
        .toLowerCase();

      const matchesQuery =
        searchableText.includes(normalizedQuery);

      return (
        matchesCategory &&
        matchesQuery
      );
    });

  // Avoid duplicating featured article

  const visibleArticles = isFiltering
    ? filteredArticles
    : filteredArticles.filter(
        (article) =>
          article.id !== featuredArticle?.id
      );

  const openArticle = (id: string) => {
    setActiveArticleId(id);
  };

  const resetFilters = () => {
    setCategory('all');
    setQuery('');
  };

  return (
    <>

      {/* =================================================
          BLOG HERO SECTION
          ================================================= */}

      <section className="relative overflow-hidden py-12 lg:py-16 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid border-b border-light-outline-variant">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-12 w-96 h-96 rounded-full bg-brand-cyan/15 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-light-primary/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">

          <div className="flex flex-col items-start gap-4 max-w-3xl">

            <span className="inline-flex items-center gap-2 font-label text-sm font-medium text-light-primary">
              <span
                className="material-symbols-outlined text-[19px]"
                aria-hidden="true"
              >
                auto_stories
              </span>

              QUBINEX Technologies · Blog
            </span>

            <h1 className="font-display text-[34px] sm:text-[42px] lg:text-[48px] font-bold leading-tight tracking-tight text-brand-navy">
              Insights, Ideas &{' '}

              <span className="bg-gradient-to-r from-light-primary to-brand-cyan bg-clip-text text-transparent">
                Innovation
              </span>
            </h1>

            <p className="font-body text-[15px] md:text-base leading-relaxed text-light-on-surface-variant max-w-2xl">
              Explore practical technology insights,
              software development practices, emerging
              innovations, and company updates from
              QUBINEX Technologies.
            </p>

          </div>
        </div>
      </section>

      {/* =================================================
          FEATURED ARTICLE
          ================================================= */}

      {!isFiltering && featuredArticle && (
        <section className="py-10 lg:py-14 bg-light-surface">

          <div className="max-w-7xl mx-auto px-6 lg:px-8">

            <div className="overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">

              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">

                {/* Featured Image */}

                <div className="lg:col-span-6 p-3 sm:p-4">

                  <ArticleImage
                    article={featuredArticle}
                    featured
                  />

                </div>

                {/* Featured Content */}

                <div className="lg:col-span-6 flex flex-col items-start gap-4 px-6 pb-7 lg:p-8">

                  <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold uppercase tracking-wider text-light-primary">
                    <span
                      className="material-symbols-outlined text-[17px]"
                      aria-hidden="true"
                    >
                      star
                    </span>

                    Featured Article
                  </span>

                  <div className="flex flex-wrap items-center gap-3">

                    <CategoryBadge
                      category={featuredArticle.category}
                    />

                    <span className="text-xs text-light-on-surface-variant">
                      {featuredArticle.date}
                    </span>

                  </div>

                  <h2 className="font-title text-[24px] lg:text-[28px] font-bold leading-tight text-brand-navy text-balance">
                    {featuredArticle.title}
                  </h2>

                  <p className="font-body text-[14px] leading-relaxed text-light-on-surface-variant">
                    {featuredArticle.summary}
                  </p>

                  {/* Author Information */}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-light-on-surface-variant">

                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="material-symbols-outlined text-[17px]"
                        aria-hidden="true"
                      >
                        person
                      </span>

                      {featuredArticle.author}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="material-symbols-outlined text-[17px]"
                        aria-hidden="true"
                      >
                        schedule
                      </span>

                      {featuredArticle.readTime}
                    </span>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openArticle(featuredArticle.id)
                    }
                    className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    Read Full Article

                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </button>

                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =================================================
          BLOG DIRECTORY
          ================================================= */}

      <section className="pb-14 lg:pb-20 bg-light-surface">

        {/* Sticky Filter Navigation */}

        <div className="sticky top-[81px] z-30 bg-light-surface/95 backdrop-blur-md border-y border-light-outline-variant">

          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-col gap-4">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

              <h2 className="font-title text-[14px] md:text-[18px] font-semibold text-brand-navy tabular-nums">
                {isFiltering
                  ? 'Search Results'
                  : 'Latest Articles'}

                {' '}({isFiltering
                  ? filteredArticles.length
                  : visibleArticles.length})
              </h2>

              {/* Article Search */}

              <div className="relative w-full md:w-72">

                <span
                  className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[19px] text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>

                <input
                  type="search"
                  value={query}
                  onChange={(e) =>
                    setQuery(e.target.value)
                  }
                  aria-label="Search blog articles"
                  placeholder="Search articles..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/10"
                />

              </div>
            </div>

            {/* Category Filters */}

            <div
              role="group"
              aria-label="Filter articles by category"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >

              <button
                type="button"
                aria-pressed={category === 'all'}
                onClick={() => setCategory('all')}
                className={`px-4 py-2 rounded-lg font-label text-xs font-medium whitespace-nowrap border shrink-0 cursor-pointer transition-colors ${
                  category === 'all'
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary'
                }`}
              >
                All Articles
              </button>

              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className={`px-4 py-2 rounded-lg font-label text-xs font-medium whitespace-nowrap border shrink-0 cursor-pointer transition-colors ${
                    category === item
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary'
                  }`}
                >
                  {item}
                </button>
              ))}

            </div>
          </div>
        </div>

        {/* =================================================
            ARTICLES GRID
            ================================================= */}

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">

          {visibleArticles.length > 0 ? (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">

              {visibleArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onRead={openArticle}
                />
              ))}

            </div>

          ) : (
            <div className="py-14 px-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest flex flex-col items-center text-center gap-3">

              <div className="w-14 h-14 rounded-xl bg-light-primary/10 text-light-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[30px]"
                  aria-hidden="true"
                >
                  {isFiltering
                    ? 'search_off'
                    : 'article'}
                </span>
              </div>

              <h3 className="font-title text-lg font-semibold text-brand-navy">
                {isFiltering
                  ? 'No matching articles found'
                  : featuredArticle
                  ? 'More articles coming soon'
                  : 'Articles coming soon'}
              </h3>

              <p className="font-body text-sm text-light-on-surface-variant max-w-md">
                {isFiltering
                  ? 'Try a different keyword or select another category.'
                  : 'Check back for new technology insights and company updates.'}
              </p>

              {isFiltering && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-xs cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[17px]"
                    aria-hidden="true"
                  >
                    restart_alt
                  </span>

                  Reset Filters
                </button>
              )}

            </div>
          )}

        </div>
      </section>

      {/* =================================================
          ARTICLE READER
          ================================================= */}

      {activeArticle && (
        <ArticleReader
          key={activeArticle.id}
          article={activeArticle}
          onClose={() =>
            setActiveArticleId(null)
          }
        />
      )}

    </>
  );
}