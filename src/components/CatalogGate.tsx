import type { ReactNode } from 'react';
import type { CatalogViewState } from '../store/slices/catalogSlice.ts';

interface CatalogGateProps {
  state: CatalogViewState;
  title: string;
  onRetry: () => void;
  id?: string;
  children: ReactNode;
}

export function CatalogGate({
  state,
  title,
  onRetry,
  id,
  children,
}: CatalogGateProps) {
  if (state === 'ready') return <>{children}</>;

  return (
    <section id={id} className="py-12 lg:py-16 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-6">
        <h2 className="font-headline text-headline-lg text-light-on-surface">
          {title}
        </h2>
        {state === 'loading' ? (
          <div role="status" aria-busy="true">
            <p className="mb-4 font-body text-body-sm text-light-on-surface-variant">
              Loading {title.toLowerCase()}…
            </p>
            <div aria-hidden="true" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="p-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest space-y-4 motion-safe:animate-pulse"
                >
                  <div className="w-12 h-12 rounded-lg bg-light-primary/10" />
                  <div className="h-5 w-2/3 rounded bg-light-outline-variant/70" />
                  <div className="h-3 w-full rounded bg-light-outline-variant/50" />
                  <div className="h-3 w-4/5 rounded bg-light-outline-variant/50" />
                  <div className="h-3 w-1/2 rounded bg-light-outline-variant/50" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div role="alert" className="p-6 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-light-on-surface">
              We couldn't load {title.toLowerCase()} right now.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span className="material-symbols-outlined" aria-hidden="true">refresh</span>
              Try Again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
