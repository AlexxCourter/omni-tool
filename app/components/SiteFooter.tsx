import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="w-full border-t border-white/10 px-6 py-5 text-sm text-center text-[var(--muted)]">
      <nav aria-label="Site information" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
        <Link className="transition-colors hover:text-[var(--accent)]" href="/terms-of-use">
          Terms of Use
        </Link>
        <Link className="transition-colors hover:text-[var(--accent)]" href="/privacy-policy">
          Privacy Policy
        </Link>
        <Link className="transition-colors hover:text-[var(--accent)]" href="/about-us">
          About Us
        </Link>
        <Link className="transition-colors hover:text-[var(--accent)]" href="/contact">
          Contact
        </Link>
      </nav>
    </footer>
  );
}
