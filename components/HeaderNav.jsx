"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TombolTema from "./TombolTema";

const MENU = [
  { href: "/#display", label: "Display" },
  { href: "/#simulasi", label: "Simulasi" },
  { href: "/#katalog", label: "Katalog" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/#kontak", label: "Kontak" },
];

export default function HeaderNav({ nama }) {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const tutup = () => setBuka(false);

  useEffect(() => {
    setBuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buka]);

  return (
    <>
      {buka && (
        <div
          onClick={tutup}
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
        />
      )}

      <header className="sticky top-0 z-30 border-b border-garis bg-kertas/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
          <Link href="/" onClick={tutup} className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teak font-display text-sm font-bold text-kuningan">
              K&amp;K
            </span>
            <span className="truncate font-display text-lg font-bold text-tinta">{nama}</span>
          </Link>

          {/* Navigasi desktop */}
          <nav aria-label="Menu utama" className="hidden items-center gap-6 text-sm font-medium text-redam md:flex">
            {MENU.map((m) => (
              <a key={m.href} href={m.href} className="whitespace-nowrap transition-colors hover:text-tinta">
                {m.label}
              </a>
            ))}
            <TombolTema />
          </nav>

          {/* Bar mobile: pengubah tema + hamburger menu */}
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <TombolTema />
            <button
              type="button"
              onClick={() => setBuka((v) => !v)}
              aria-label={buka ? "Tutup menu" : "Buka menu"}
              aria-expanded={buka}
              aria-controls="menu-utama-mobile"
              className="grid size-9 cursor-pointer place-items-center rounded-lg border border-garis text-tinta transition-colors hover:bg-stone-100"
            >
              <span className="relative block h-3.5 w-4" aria-hidden="true">
                <span
                  className={`absolute left-0 h-0.5 w-4 rounded bg-current transition-all duration-200 motion-reduce:transition-none ${
                    buka ? "top-1.5 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute top-1.5 left-0 h-0.5 w-4 rounded bg-current transition-opacity duration-150 motion-reduce:transition-none ${
                    buka ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`absolute left-0 h-0.5 w-4 rounded bg-current transition-all duration-200 motion-reduce:transition-none ${
                    buka ? "top-1.5 -rotate-45" : "top-3"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Drawer hamburger mobile */}
        <div
          id="menu-utama-mobile"
          aria-hidden={!buka}
          inert={!buka}
          className={`grid transition-[grid-template-rows] duration-250 ease-out motion-reduce:transition-none md:hidden ${
            buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <nav
              aria-label="Menu seluler"
              className="mx-auto max-w-6xl border-t border-garis bg-kertas px-4 py-2 sm:px-5"
            >
              {MENU.map((m) => (
                <a
                  key={m.href}
                  href={m.href}
                  onClick={tutup}
                  className="flex min-h-11 items-center justify-between border-b border-garis text-sm font-medium text-tinta transition-colors last:border-b-0 hover:text-brand"
                >
                  <span>{m.label}</span>
                  <span aria-hidden="true" className="text-redam">→</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
