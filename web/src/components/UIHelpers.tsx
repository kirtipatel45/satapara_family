import React from 'react';
import { SearchX, ChevronLeft, ChevronRight } from 'lucide-react';

export const SkeletonCard: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="card-heritage p-5 animate-pulse space-y-4">
        <div className="h-44 rounded-xl bg-cream-200 dark:bg-white/10" />
        <div className="h-4 w-2/3 rounded bg-cream-200 dark:bg-white/10" />
        <div className="h-3 w-full rounded bg-cream-200 dark:bg-white/10" />
        <div className="h-3 w-1/2 rounded bg-cream-200 dark:bg-white/10" />
      </div>
    ))}
  </div>
);

export const EmptyState: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({
  title,
  subtitle,
  action,
}) => (
  <div className="card-heritage p-12 text-center flex flex-col items-center justify-center gap-3">
    <div className="h-14 w-14 rounded-2xl bg-maroon-50 dark:bg-white/10 flex items-center justify-center text-maroon-600 dark:text-gold-300">
      <SearchX className="h-7 w-7" />
    </div>
    <h3 className="font-display text-xl font-semibold text-maroon-800 dark:text-cream-50">{title}</h3>
    {subtitle && <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] max-w-md">{subtitle}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const PageBanner: React.FC<{ title: string; subtitle?: string; badge?: string; right?: React.ReactNode }> = ({
  title,
  subtitle,
  badge,
  right,
}) => (
  <section className="relative overflow-hidden bg-gradient-to-br from-maroon-800 via-maroon-700 to-forest-700 text-cream-50">
    <div className="absolute inset-0 heritage-pattern opacity-40" />
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div className="max-w-2xl">
        {badge && (
          <span className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 border border-gold-300/40 px-3.5 py-1 text-xs font-semibold text-gold-200 mb-3">
            {badge}
          </span>
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-3 text-cream-200/90 text-sm sm:text-base leading-relaxed">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
    <div className="h-1 bg-gradient-to-r from-gold-600 via-gold-300 to-gold-600" />
  </section>
);

export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}> = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="btn-outline px-3 py-2 disabled:opacity-40"
        aria-label="Previous"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="px-4 py-2 text-sm font-semibold text-maroon-700 dark:text-gold-200">
        {page} / {totalPages}
      </span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="btn-outline px-3 py-2 disabled:opacity-40"
        aria-label="Next"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};
