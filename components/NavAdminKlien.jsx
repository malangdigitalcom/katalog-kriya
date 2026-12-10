"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU_ADMIN = [
  { href: "/admin", label: "Produk" },
  { href: "/admin/kategori", label: "Kategori" },
  { href: "/admin/ruangan", label: "Ruangan & tanda" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
  { href: "/admin/ulasan", label: "Ulasan" },
  { href: "/admin/akun", label: "Akun" },
  { href: "/admin/log", label: "Log" },
  { href: "/admin/password", label: "Ganti password" },
];

function cekAktif(pathname, href) {
  if (href === "/admin") return pathname === "/admin" || pathname.startsWith("/admin/produk");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavAdminKlien({ aksiKeluar }) {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    setBuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buka]);

  const aktifItem = MENU_ADMIN.find((m) => cekAktif(pathname, m.href)) ?? MENU_ADMIN[0];

  return (
    <header className="sticky top-0 z-30 border-b border-garis bg-white">
      <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-3 px-4 py-2 text-sm font-medium sm:px-5">
        {/* Desktop nav */}
        <nav aria-label="Menu admin" className="hidden flex-wrap items-center gap-x-5 gap-y-1 lg:flex">
          {MENU_ADMIN.map((m) => {
            const aktif = cekAktif(pathname, m.href);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={aktif ? "page" : undefined}
                className={`transition-colors hover:text-brand ${aktif ? "font-semibold text-brand" : ""}`}
              >
                {m.label}
              </Link>
            );
          })}
          <Link href="/" className="text-redam transition-colors hover:text-brand">
            Lihat toko
          </Link>
        </nav>

        <div className="hidden lg:block">
          <form action={aksiKeluar}>
            <button type="submit" className="btn-garis px-3 py-1.5">
              Keluar
            </button>
          </form>
        </div>

        {/* Mobile / tablet bar + hamburger */}
        <div className="flex w-full items-center justify-between gap-2 lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <span className="rounded bg-teak px-2 py-0.5 font-display text-xs font-bold text-kuningan">
              Admin
            </span>
            <span className="truncate font-semibold text-tinta">{aktifItem.label}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link href="/" className="btn-garis px-2.5 py-1.5 text-xs">
              Toko
            </Link>
            <button
              type="button"
              onClick={() => setBuka((v) => !v)}
              aria-label={buka ? "Tutup menu admin" : "Buka menu admin"}
              aria-expanded={buka}
              aria-controls="menu-admin-kriya-mobile"
              className="btn-garis gap-2 px-2.5 py-1.5 text-xs"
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
              <span>{buka ? "Tutup" : "Menu"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Drawer mobile admin */}
      <div
        id="menu-admin-kriya-mobile"
        aria-hidden={!buka}
        inert={!buka}
        className={`grid transition-[grid-template-rows] duration-250 ease-out motion-reduce:transition-none lg:hidden ${
          buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <nav aria-label="Menu admin seluler" className="mx-auto max-w-5xl border-t border-garis bg-white px-4 py-2 sm:px-5">
            <div className="grid gap-1 sm:grid-cols-2">
              {MENU_ADMIN.map((m) => {
                const aktif = cekAktif(pathname, m.href);
                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    onClick={() => setBuka(false)}
                    aria-current={aktif ? "page" : undefined}
                    className={`flex min-h-10 items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                      aktif ? "bg-stone-100 font-semibold text-brand" : "text-tinta hover:bg-stone-100"
                    }`}
                  >
                    <span>{m.label}</span>
                    <span aria-hidden="true" className="text-redam">→</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-garis pt-2.5 pb-1">
              <Link href="/" onClick={() => setBuka(false)} className="text-xs font-medium text-redam hover:text-brand">
                Lihat toko publik →
              </Link>
              <form action={aksiKeluar}>
                <button type="submit" className="btn-bahaya px-3 py-1.5 text-xs">
                  Keluar
                </button>
              </form>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
