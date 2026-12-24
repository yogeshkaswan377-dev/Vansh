import { useState } from "react";
import { Link } from "react-router-dom";

type MemberKey = "chacha" | "dada" | "mausi" | "bhabhi";

const RISHTA_DATA: Record<
  MemberKey,
  {
    code: string;
    name: string;
    label: string;
    path: string;
    desc: string;
    address: string;
    mobileDesc: string;
  }
> = {
  chacha: {
    code: "01 · F → B (YOUNGER)",
    name: "Rajesh Sharma — Chacha ji",
    label: "Chacha ji",
    path: "Path: F → B (1974 vs 1978)",
    desc: "Aapke Papa ke chhote bhai",
    address: 'Aap "Chacha ji" bula sakte hain',
    mobileDesc:
      'Aapke Papa ke chhote bhai — Aap "Chacha ji" bula sakte hain.',
  },
  dada: {
    code: "02 · F → F (DECEASED)",
    name: "Harishchandra — Late Dada ji",
    label: "Late Dada ji",
    path: "Path: F → F (1942 — 2018)",
    desc: "Aapke Papa ke pita ji",
    address: 'Aap "Dada ji" kehte hain',
    mobileDesc: 'Aapke Papa ke pita ji — Aap "Dada ji" kehte hain.',
  },
  mausi: {
    code: "03 · M → Z (MATERNAL)",
    name: "Sunita Verma — Mausi ji",
    label: "Mausi ji",
    path: "Path: M → Z (Maternal)",
    desc: "Aapki Maa ki behen",
    address: 'Aap "Mausi ji" bula sakte hain',
    mobileDesc: 'Aapki Maa ki behen — Aap "Mausi ji" bula sakte hain.',
  },
  bhabhi: {
    code: "04 · B → W (IN-LAW)",
    name: "Meera Sharma — Bhabhi ji",
    label: "Bhabhi ji",
    path: "Path: B → W (Elder)",
    desc: "Aapke bade bhai ki patni",
    address: 'Aap "Bhabhi ji" bula sakte hain',
    mobileDesc: 'Aapke bade bhai ki patni — Aap "Bhabhi ji" bula sakte hain.',
  },
};

const ORDER: MemberKey[] = ["chacha", "dada", "mausi", "bhabhi"];

export default function Landing() {
  const [selected, setSelected] = useState<MemberKey>("chacha");
  const [menuOpen, setMenuOpen] = useState(false);
  const active = RISHTA_DATA[selected];

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-light-surface font-body text-light-on-surface">
      {/* Corner floral bloom */}
      <img
        src="/images/floral-bloom.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 h-52 w-40 select-none object-cover opacity-65 mix-blend-multiply lg:h-96 lg:w-72 lg:opacity-75"
      />

      {/* Header */}
      <header className="relative z-10 w-full border-b border-light-outline-variant bg-light-surface/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md lg:gap-gutter-lg lg:px-page-margin">
          <Link to="/" className="flex items-baseline gap-gutter-xs lg:gap-gutter-sm">
            <span className="font-headline text-headline-md text-light-primary">
              वंश
            </span>
            <span className="font-label text-label-sm uppercase text-light-on-surface lg:text-label-lg">
              Vansh
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-gutter-xl lg:flex"
          >
            <a
              href="#rishta-preview"
              className="font-label text-label-sm uppercase text-light-on-surface-variant transition-colors hover:text-light-primary"
            >
              Rishta Engine
            </a>
            <a
              href="#pillars"
              className="font-label text-label-sm uppercase text-light-on-surface-variant transition-colors hover:text-light-primary"
            >
              How It Works
            </a>
            <Link
              to="/login"
              className="font-label text-label-sm uppercase text-light-on-surface transition-colors hover:text-light-primary"
            >
              Sign In
            </Link>
            <Link to="/signup" className="vansh-btn-primary !py-gutter-sm !text-label-sm">
              Start Family Tree
            </Link>
          </nav>

          {/* Mobile nav controls */}
          <div className="flex items-center gap-gutter-sm lg:hidden">
            <Link
              to="/login"
              className="px-gutter-sm py-gutter-xs font-label text-label-sm uppercase text-light-on-surface"
            >
              Sign In
            </Link>
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex h-10 w-10 items-center justify-center border border-light-outline-variant bg-transparent text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md">
                {menuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-gutter-sm border-t border-light-outline-variant bg-light-surface px-gutter-lg pb-gutter-md pt-gutter-sm lg:hidden"
          >
            <a
              href="#rishta-preview"
              onClick={() => setMenuOpen(false)}
              className="py-gutter-xs font-label text-label-sm uppercase text-light-on-surface-variant"
            >
              Rishta Engine
            </a>
            <a
              href="#pillars"
              onClick={() => setMenuOpen(false)}
              className="py-gutter-xs font-label text-label-sm uppercase text-light-on-surface-variant"
            >
              How It Works
            </a>
            <Link
              to="/signup"
              onClick={() => setMenuOpen(false)}
              className="py-gutter-xs font-label text-label-sm uppercase text-light-primary"
            >
              Start Your Tree
            </Link>
          </nav>
        )}
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-xl px-gutter-lg py-gutter-xl lg:gap-section lg:px-page-margin lg:py-section">
        {/* Hero */}
        <section className="flex max-w-3xl flex-col items-start gap-gutter-md text-left lg:mx-auto lg:items-center lg:gap-gutter-sm lg:text-center">
          <span className="font-label text-label-sm uppercase text-light-primary">
            Indian Family Archive · 100% Free Forever
          </span>
          <h1 className="font-display text-display-lg-mobile italic text-light-on-surface text-balance lg:text-display-lg">
            Har peedhi, ek kahani
          </h1>
          <p className="max-w-prose font-body text-body-md text-light-on-surface-variant text-pretty lg:text-body-lg">
            Map every branch of your Indian family and let Vansh calculate the
            exact Hindi rishta from your own perspective — from Tau ji and Mausi
            to Bhanja and Jeth.
          </p>

          {/* Mobile CTAs */}
          <div className="flex w-full flex-col gap-gutter-sm pt-gutter-xs lg:hidden">
            <Link to="/signup" className="vansh-btn-primary w-full">
              Start Family Tree
            </Link>
            <Link to="/login" className="vansh-btn-outline w-full !py-gutter-md !text-label-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary">
                account_circle
              </span>
              Continue with Google
            </Link>
          </div>
        </section>

        {/* Mobile banyan vignette */}
        <section className="flex flex-col items-center gap-gutter-md border-t border-light-outline-variant pt-gutter-lg lg:hidden">
          <img
            src="/images/banyan-tree.png"
            alt="Watercolor illustration of an Indian banyan family tree"
            className="h-64 w-64 object-contain mix-blend-multiply"
          />
        </section>

        {/* 4:8 Interactive section */}
        <section
          id="rishta-preview"
          className="grid grid-cols-1 items-start gap-gutter-xl border-t border-light-outline-variant pt-gutter-lg lg:grid-cols-12 lg:pt-gutter-xl"
        >
          {/* Left 4 columns */}
          <div className="order-2 flex flex-col gap-gutter-md lg:order-1 lg:col-span-4 lg:gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
              <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                Interactive Preview
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-light-on-surface lg:font-title lg:text-title-lg">
                Select a family member to see their rishta to Aarav
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Only three edges are stored — Father, Mother, and Spouse. Every
                Hindi relationship is computed live.
              </p>
            </div>

            {/* Desktop CTAs */}
            <div className="hidden flex-wrap items-center gap-gutter-md lg:flex">
              <Link to="/signup" className="vansh-btn-primary">
                Create Your Tree
              </Link>
              <Link to="/login" className="vansh-btn-outline !py-gutter-md !text-label-sm">
                <span className="material-symbols-outlined text-title-md text-light-primary">
                  account_circle
                </span>
                Google Sign In
              </Link>
            </div>

            {/* Mobile live card (above list on mobile) */}
            <article className="border border-light-primary bg-light-surface-container-low p-gutter-md lg:hidden">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                <span className="font-label text-label-sm uppercase text-light-primary">
                  From: Aarav
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {active.path.replace("Path: ", "")}
                </span>
              </div>
              <h3 className="mt-2 font-display text-headline-md italic text-light-on-surface">
                {active.label}
              </h3>
              <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
                {active.mobileDesc}
              </p>
            </article>

            {/* Member list */}
            <div
              className="flex flex-col gap-gutter-sm pt-gutter-xs lg:pt-gutter-sm"
              role="listbox"
              aria-label="Sample family members"
            >
              {ORDER.map((key) => {
                const item = RISHTA_DATA[key];
                const isActive = selected === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelected(key)}
                    className={`flex items-center justify-between gap-gutter-md border p-gutter-md text-left transition-colors duration-state-change ${isActive
                        ? "border-light-primary bg-light-surface-container-low"
                        : "border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low"
                      }`}
                  >
                    <span className="flex min-w-0 flex-col gap-gutter-xs">
                      <span
                        className={`hidden font-mono text-mono-sm tabular-nums lg:block ${isActive
                            ? "text-light-primary"
                            : "text-light-on-surface-variant"
                          }`}
                      >
                        {item.code}
                      </span>
                      <span className="truncate font-title text-title-md text-light-on-surface">
                        {item.name}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant lg:hidden">
                        {item.path.replace("Path: ", "")}
                      </span>
                    </span>
                    <span
                      className={`material-symbols-outlined hidden text-title-md lg:inline ${isActive
                          ? "text-light-primary"
                          : "text-light-on-surface-variant"
                        }`}
                    >
                      arrow_forward
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 8 columns */}
          <div className="order-1 flex flex-col gap-gutter-lg lg:order-2 lg:col-span-8 lg:border-l lg:border-light-outline-variant lg:pl-gutter-xl">
            {/* Desktop stage */}
            <div className="hidden border border-light-outline-variant bg-light-surface-container-low p-gutter-lg md:grid-cols-12 md:items-center md:gap-gutter-lg lg:grid">
              <div className="flex justify-center md:col-span-7">
                <img
                  src="/images/banyan-tree.png"
                  alt="Watercolor illustration of an Indian banyan family tree"
                  className="aspect-square w-full max-w-sm object-contain mix-blend-multiply"
                />
              </div>

              <article className="flex flex-col gap-gutter-md border border-light-outline bg-light-surface p-gutter-lg md:col-span-5">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
                  <span className="font-label text-label-sm uppercase text-light-primary">
                    Perspective: Aarav
                  </span>
                  <span className="font-mono text-mono-sm text-light-tertiary">
                    HIGH CONFIDENCE
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {active.path}
                  </span>
                  <h3 className="font-display text-headline-lg italic text-light-on-surface">
                    {active.label}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {active.desc}
                  </p>
                </div>

                <div className="flex items-center gap-gutter-sm border-t border-light-outline-variant pt-gutter-sm">
                  <span className="material-symbols-outlined text-title-md text-light-primary">
                    record_voice_over
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">
                    {active.address}
                  </span>
                </div>
              </article>
            </div>

            {/* Pillars */}
            <div
              id="pillars"
              className="grid grid-cols-1 gap-gutter-lg border-t border-light-outline-variant pt-gutter-lg md:grid-cols-3"
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-primary">
                  I · RELATION ENGINE
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  80+ Hindi Rishtas
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Resolves Tau vs Chacha and Jeth vs Devar using birth dates,
                  with respectful fallbacks when dates are unknown.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-primary">
                  II · PRIVACY FIRST
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Link-Only Invites
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Trees stay private by default. Invite cousins or elders with
                  expiring viewer or editor links.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-primary">
                  III · BUILT TO LAST
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  100% Free Edition
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  No subscriptions, no ads, and instant PNG export so your
                  family chronicle stays yours forever.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-gutter-sm px-gutter-lg py-gutter-lg sm:flex-row sm:items-center lg:px-page-margin">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Vansh — Har peedhi, ek kahani. Built for Indian families.
          </p>
          <div className="flex items-center gap-gutter-lg">
            <Link
              to="/login"
              className="font-label text-label-sm uppercase text-light-on-surface hover:text-light-primary"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="font-label text-label-sm uppercase text-light-primary hover:text-light-primary-container"
            >
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}