import Link from 'next/link';
import { ArrowLeft, Mail } from 'lucide-react';

interface LegalPageLayoutProps {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Array<{ id: string; label: string }>;
  children: React.ReactNode;
}

export function LegalPageLayout({ eyebrow, title, intro, sections, children }: LegalPageLayoutProps) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(219,247,237,0.72),transparent_28%),#f8fcfa] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#06392f] transition hover:text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to STWIS
        </Link>

        <header className="relative mt-7 overflow-hidden rounded-[2rem] bg-[#06392f] px-6 py-10 text-white shadow-[0_24px_70px_-34px_rgba(6,57,47,0.72)] sm:px-10 sm:py-12 lg:px-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-36 h-96 w-96 rounded-full border-[38px] border-emerald-300/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-44 right-24 h-96 w-[34rem] rounded-[50%] border-[38px] border-emerald-200/10 rotate-[-12deg]" />
          <div className="relative max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-200">{eyebrow}</p>
            <h1 className="mt-3 text-4xl font-black tracking-[-0.04em] sm:text-5xl">{title}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-emerald-50/85 sm:text-base sm:leading-8">{intro}</p>
            <p className="mt-6 text-xs font-semibold text-emerald-200">Effective 1 December 2026</p>
          </div>
        </header>

        <div className="mt-7 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          <aside className="lg:sticky lg:top-24">
            <nav aria-label={`${title} sections`} className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.5)] backdrop-blur">
              <ul className="space-y-1">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="block rounded-xl px-3 py-2 text-xs font-semibold leading-5 text-slate-600 transition hover:bg-emerald-50 hover:text-[#06392f]">
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <article className="min-w-0 rounded-[2rem] border border-slate-200/80 bg-white px-6 py-8 shadow-[0_22px_60px_-36px_rgba(15,23,42,0.45)] sm:px-10 sm:py-11 lg:px-12">
            <div className="legal-content">
              {children}
            </div>
          </article>
        </div>

        <div className="mt-6 rounded-3xl border border-emerald-100 bg-emerald-50/80 p-5 shadow-[0_18px_45px_-34px_rgba(6,57,47,0.35)] sm:p-6">
          <p className="font-bold text-[#06392f]">Questions about this document?</p>
          <a href="mailto:support@stwis.com" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#06392f] transition hover:text-emerald-700 hover:underline">
            <Mail className="h-4 w-4" /> support@stwis.com
          </a>
        </div>
      </div>
    </main>
  );
}
