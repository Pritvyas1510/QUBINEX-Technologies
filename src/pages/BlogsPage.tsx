import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { BLOG_ARTICLES } from '../data/siteData';

export function BlogsPage() {
  const featuredArticle = BLOG_ARTICLES[0];
  const gridArticles = BLOG_ARTICLES.slice(1);
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);

  const activeArticle = BLOG_ARTICLES.find((a) => a.id === activeArticleId) ?? null;

  return (
    <>
      <section className="py-16 lg:py-20 bg-light-surface">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col gap-5 max-w-4xl">
            <span
              role="status"
              className="self-start inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-md"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                article
              </span>
              <span>Engineering Journal &amp; Updates</span>
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Technical Insights &amp; Company News
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Architecture deep-dives, application security practices, and engineering updates from QUBINEX Technologies&apos; delivery teams.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Article */}
      <section className="py-12 bg-light-surface-container-low border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() => setActiveArticleId(featuredArticle.id)}
              className="w-full text-left rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-sm hover:border-light-primary transition-colors cursor-pointer"
            >
              <SafeImage
                src={featuredArticle.image ?? ''}
                alt={featuredArticle.imageAlt ?? featuredArticle.title}
                className="w-full h-72 object-cover rounded-md"
                fallbackLabel="Software Engineering Architecture"
                fallbackIcon="article"
              />
            </button>
          </div>
          <div className="lg:col-span-6 flex flex-col items-start gap-4">
            <span className="font-mono text-mono-md text-light-primary">
              {featuredArticle.date} · {featuredArticle.category}
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {featuredArticle.title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {featuredArticle.summary}
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                By {featuredArticle.author} · {featuredArticle.readTime}
              </span>
              <button
                type="button"
                onClick={() => setActiveArticleId(featuredArticle.id)}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Read Article
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Article Grid */}
      <section className="py-16 bg-light-surface">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {gridArticles.map((article) => (
            <article
              key={article.id}
              onClick={() => setActiveArticleId(article.id)}
              className="h-full flex flex-col justify-between gap-4 p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary transition-colors cursor-pointer"
            >
              <div className="flex flex-col gap-3">
                <span className="font-mono text-mono-md text-light-primary">
                  {article.date} · {article.category}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">{article.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {article.summary}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {article.author} · {article.readTime}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveArticleId(article.id);
                  }}
                  className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
                >
                  Read
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60"
          onClick={() => setActiveArticleId(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-mono-md text-light-primary">
                  {activeArticle.date} · {activeArticle.category}
                </span>
                <h2
                  id="article-modal-title"
                  className="font-headline text-headline-md text-light-on-surface text-balance"
                >
                  {activeArticle.title}
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  By {activeArticle.author} · {activeArticle.readTime}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setActiveArticleId(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {activeArticle.image && (
              <SafeImage
                src={activeArticle.image}
                alt={activeArticle.imageAlt ?? activeArticle.title}
                className="w-full h-56 object-cover rounded-md"
                fallbackLabel={activeArticle.title}
                fallbackIcon="article"
              />
            )}

            <div className="flex flex-col gap-4 pt-2 border-t border-light-outline-variant">
              {activeArticle.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
