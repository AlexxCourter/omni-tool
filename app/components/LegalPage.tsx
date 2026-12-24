import type { ReactNode } from "react";
import Link from "next/link";

export default function LegalPage({
  title,
  children,
  showLastUpdated = true,
}: {
  title: string;
  children: ReactNode;
  showLastUpdated?: boolean;
}) {
  return (
    <main className="flex-1 px-6 py-10 sm:py-14">
      <article className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-white/[0.03] p-6 text-[var(--foreground)] sm:p-10">
        <Link
          href="/"
          className="mb-6 inline-block text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          &larr; Back to Omni-Tool
        </Link>
        <h1 className="mb-2 text-3xl font-bold text-[var(--accent)]">{title}</h1>
        {showLastUpdated && (
          <p className="mb-8 text-sm text-[var(--muted)]">Last updated: December 21, 2026</p>
        )}
        <div className="space-y-7 leading-7">{children}</div>
      </article>
    </main>
  );
}
