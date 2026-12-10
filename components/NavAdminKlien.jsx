"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TombolTema from "./TombolTema";

const GRUP_ADMIN = [
  {
    judul: "Katalog & Display",
    items: [
      { href: "/admin", label: "Ringkasan & Produk" },
      { href: "/admin/kategori", label: "Kategori" },
      { href: "/admin/ruangan", label: "Ruangan & tanda" },
      { href: "/admin/ulasan", label: "Ulasan" },
      { href: "/admin/impor", label: "Impor CSV" },
    ],
  },
  {
    judul: "Toko & Akses",
    items: [
      { href: "/admin/pengaturan", label: "Pengaturan" },
      { href: "/admin/akun", label: "Akun" },
      { href: "/admin/log", label: "Log" },
      { href: "/admin/password", label: "Ganti password" },
    ],
  },
];

const MENU_ADMIN = GRUP_ADMIN.flatMap((g) => g.items);

const MENU_DESKTOP = [
  { href: "/admin", label: "Produk" },
  { href: "/admin/kategori", label: "Kategori" },
  { href: "/admin/ruangan", label: "Ruangan" },
  { href: "/admin/ulasan", label: "Ulasan" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
  { href: "/admin/akun", label: "Akun" },
  { href: "/admin/log", label: "Log" },
  { href: "/admin/password", label: "Password" },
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
    <>
      {buka && (
        <div
          onClick={() => setBuka(false)}
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
        />
      )}

      <header className="sticky top-0 z-30 border-b border-garis bg-white">
        <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-3 px-4 py-2 text-sm font-medium sm:px-5">
          {/* Desktop nav */}
          <nav aria-label="Menu admin" className="hidden flex-wrap items-center gap-x-4 gap-y-1 lg:flex">
            <Link href="/admin" className="mr-1 rounded bg-teak px-2 py-0.5 font-display text-xs font-bold text-kuningan">
              Admin
            </Link>
            {MENU_DESKTOP.map((m) => {
              const aktif = cekAktif(pathname, m.href);
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  aria-current={aktif ? "page" : undefined}
                  className={`whitespace-nowrap rounded-md px-1.5 py-1 transition-colors hover:text-brand ${
                    aktif ? "bg-stone-100 font-semibold text-brand" : ""
                  }`}
                >
                  {m.label}
                </Link>
              );
            })}
            <Link href="/" className="whitespace-nowrap text-redam transition-colors hover:text-brand">
              Lihat toko
            </Link>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <TombolTema />
            <form action={aksiKeluar}>
              <button type="submit" className="btn-garis px-3 py-1.5">
                Keluar
              </button>
            </form>
          </div>

          {/* Mobile / tablet bar + hamburger */}
          <div className="flex w-full items-center justify-between gap-2 lg:hidden">
            <div className="flex min-w-0 items-center gap-2">
              <Link href="/admin" className="shrink-0 rounded bg-teak px-2 py-0.5 font-display text-xs font-bold text-kuningan">
                Admin
              </Link>
              <span className="truncate font-semibold text-tinta">{aktifItem.label}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {pathname !== "/admin/produk/baru" && (
                <Link href="/admin/produk/baru" className="btn-brand px-2.5 py-1.5 text-xs">
                  + Produk
                </Link>
              )}
              <TombolTema />
              <button
                type="button"
                onClick={() => setBuka((v) => !v)}
                aria-label={buka ? "Tutup menu admin" : "Buka menu admin"}
                aria-expanded={buka}
                aria-controls="menu-admin-kriya-mobile"
                className="btn-garis gap-1.5 px-2.5 py-1.5 text-xs"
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
            <nav aria-label="Menu admin seluler" className="mx-auto max-w-5xl space-y-3 border-t border-garis bg-white px-4 py-3 sm:px-5">
              {GRUP_ADMIN.map((grup) => (
                <div key={grup.judul}>
                  <p className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wider text-redam">
                    {grup.judul}
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {grup.items.map((m) => {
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
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-garis pt-2.5">
                <Link href="/" onClick={() => setBuka(false)} className="text-xs font-medium text-brand hover:underline">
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
    </>
  );
}
