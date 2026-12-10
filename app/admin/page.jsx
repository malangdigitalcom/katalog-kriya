import Link from "next/link";
import NavAdmin from "../../components/NavAdmin";
import Foto from "../../components/Foto";
import { TombolHapus } from "../../components/FormAdmin";
import { dbSesi } from "../../lib/supabase/sesi";
import { rupiah } from "../../lib/format";
import { labelPenggunaan } from "../../lib/produk";
import { hapusProduk, ubahAktif } from "./actions";

export const dynamic = "force-dynamic";
const PER = 10; // produk per halaman di admin

export default async function Admin({ searchParams }) {
  const sp = await searchParams;
  // Buang karakter yang bermakna khusus di filter PostgREST agar pencarian tidak bisa dipakai menyisipkan filter lain.
  const q = String(sp?.q ?? "").replace(/[,()%*\\:"']/g, " ").trim().slice(0, 60);
  const hal = Math.max(1, Number.parseInt(sp?.hal, 10) || 1);

  const sb = await dbSesi();
  // Ringkasan memakai semua produk (kolom ringan saja); daftar memakai pencarian + paginasi (US-33).
  const { data: semua } = await sb.from("produk").select("id, nama, harga, stok, kategori, aktif");
  // US-41: klik WhatsApp 30 hari terakhir, dihitung per produk.
  const sejak = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data: klik } = await sb.from("klik_wa").select("produk_id").gte("created_at", sejak).limit(10000);
  let kueri = sb.from("produk").select("*", { count: "exact" }).order("created_at", { ascending: false });
  if (q) kueri = kueri.or(`nama.ilike.%${q}%,kategori.ilike.%${q}%`);
  const { data, error, count } = await kueri.range((hal - 1) * PER, hal * PER - 1);
  const { count: nRuang } = await sb.from("ruangan").select("*", { count: "exact", head: true });
  const { count: nUlasan } = await sb.from("ulasan").select("*", { count: "exact", head: true }).eq("status", "menunggu");
  const { count: nTanda } = await sb.from("tanda").select("*", { count: "exact", head: true });

  const l = semua || [];
  const st = (p) => p.stok ?? 0;
  const aktifCount = l.filter((p) => p.aktif !== false).length;
  const habisCount = l.filter((p) => st(p) === 0).length;
  const menipisCount = l.filter((p) => st(p) > 0 && st(p) <= 5).length;
  const katCount = new Set(l.map((p) => p.kategori).filter(Boolean)).size;
  const nilaiStok = rupiah(l.reduce((a, p) => a + p.harga * st(p), 0));
  const totalKlik = (klik || []).length;

  const ringkas = [
    { label: "Total produk", nilai: l.length, ket: `${aktifCount} tampil di toko` },
    { label: "Total stok", nilai: l.reduce((a, p) => a + st(p), 0), ket: "Unit tersedia" },
    {
      label: "Perlu restok",
      nilai: habisCount + menipisCount,
      ket: `${habisCount} habis · ${menipisCount} menipis`,
      peringatan: habisCount + menipisCount > 0,
    },
    { label: "Nilai stok", nilai: nilaiStok, ket: "Estimasi persediaan" },
    { label: "Kategori", nilai: katCount, ket: "Kelola kategori", href: "/admin/kategori" },
    { label: "Ruangan & tanda", nilai: `${nRuang ?? 0} / ${nTanda ?? 0}`, ket: "Atur display (+)", href: "/admin/ruangan" },
    {
      label: "Ulasan menunggu",
      nilai: nUlasan ?? 0,
      ket: (nUlasan ?? 0) > 0 ? "Perlu moderasi" : "Semua termoderasi",
      href: "/admin/ulasan",
      peringatan: (nUlasan ?? 0) > 0,
    },
    { label: "Klik WA (30 hari)", nilai: totalKlik, ket: "Ketertarikan pembeli" },
  ];

  const hitung = {};
  (klik || []).forEach((k) => { hitung[k.produk_id] = (hitung[k.produk_id] || 0) + 1; });
  const terlaris = l.map((p) => [p.nama, hitung[p.id] || 0]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const jmlHal = Math.max(1, Math.ceil((count ?? 0) / PER));
  const tautan = (n) => `/admin?${new URLSearchParams({ ...(q ? { q } : {}), hal: String(n) })}`;
  const daftar = data || [];

  return (
    <>
      <NavAdmin />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-5 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-brand">Dasbor pengelola</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Ringkasan toko</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/admin/ekspor" className="btn-garis px-3 py-2 text-xs sm:text-sm">Ekspor CSV</a>
            <Link href="/admin/impor" className="btn-garis px-3 py-2 text-xs sm:text-sm">Impor CSV</Link>
            <Link href="/admin/produk/baru" className="btn-brand px-3.5 py-2 text-xs sm:text-sm">+ Tambah produk</Link>
          </div>
        </div>

        {/* 8 kartu KPI rapi (2x4 di mobile, 4x2 di desktop) */}
        <section aria-label="Statistik toko" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {ringkas.map((r) => {
            const isi = (
              <>
                <p className="text-xs font-medium text-redam">{r.label}</p>
                <p className={`mt-1 truncate font-display text-lg font-bold sm:text-xl ${r.peringatan ? "text-brand" : "text-tinta"}`}>
                  {r.nilai}
                </p>
                <p className="mt-0.5 text-[11px] text-redam">{r.ket}</p>
              </>
            );
            return r.href ? (
              <Link key={r.label} href={r.href} className="panel p-3.5 transition-colors hover:bg-stone-100 sm:p-4">
                {isi}
              </Link>
            ) : (
              <div key={r.label} className="panel p-3.5 sm:p-4">
                {isi}
              </div>
            );
          })}
        </section>

        <section className="panel mt-5 p-4 sm:p-5" aria-labelledby="judul-terlaris">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="judul-terlaris" className="font-display text-lg font-bold sm:text-xl">Produk terlaris</h2>
            <span className="text-xs text-redam">Klik WhatsApp 30 hari terakhir: {totalKlik}</span>
          </div>
          {terlaris.length === 0 ? (
            <p className="mt-2.5 text-sm text-redam">Belum ada klik. Angka muncul setelah pengunjung menekan “Pesan via WhatsApp” di halaman produk.</p>
          ) : (
            <ol className="mt-3 divide-y divide-garis text-sm">
              {terlaris.map(([nama, n], i) => (
                <li key={nama} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                  <span className="min-w-0 truncate">
                    <span className="mr-2 font-display font-bold text-brand">{i + 1}.</span>
                    {nama}
                  </span>
                  <b className="shrink-0 text-xs font-semibold text-tinta sm:text-sm">{n} klik</b>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-label="Daftar produk" className="mt-8 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold sm:text-2xl">Daftar produk</h2>
            <p className="text-xs text-redam">Menampilkan {daftar.length} dari {count ?? 0} produk</p>
          </div>

          <form action="/admin" method="get" role="search" className="flex flex-wrap gap-2 sm:flex-nowrap">
            <input name="q" defaultValue={q} placeholder="Cari nama atau kategori produk..." aria-label="Cari produk" maxLength={60} className="input min-w-0 flex-1" />
            <button className="btn-garis px-4 py-2">Cari</button>
            {q && <Link href="/admin" className="btn-garis px-4 py-2">Reset</Link>}
          </form>

          {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800">Produk gagal dimuat. Muat ulang halaman.</p>}

          <ul className="panel divide-y divide-garis">
            {daftar.length === 0 && !error && (
              <li className="p-8 text-center text-sm text-redam">
                {q ? `Tidak ada produk untuk “${q}”.` : "Belum ada produk. Klik “+ Tambah produk”."}
              </li>
            )}
            {daftar.map((p) => {
              const pakai = labelPenggunaan(p.penggunaan);
              const stokTipis = (p.stok ?? 0) <= 5;
              return (
                <li key={p.id} className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <Foto src={p.foto_url} alt={p.nama} className="size-14 shrink-0 rounded-lg sm:size-16" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate font-semibold text-tinta">{p.nama}</p>
                        {p.aktif === false && (
                          <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[11px] font-bold text-redam">Nonaktif</span>
                        )}
                        {p.badge && (
                          <span className="rounded bg-brand px-1.5 py-0.5 text-[11px] font-bold text-white">{p.badge}</span>
                        )}
                      </div>
                      <p className="text-xs text-redam sm:text-sm">
                        {p.kategori || "Tanpa kategori"}
                        {pakai ? ` · ${pakai}` : ""}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm">
                        <span className="font-display font-bold text-brand">{rupiah(p.harga)}</span>
                        <span className={stokTipis ? "font-semibold text-red-700" : "text-redam"}>
                          Stok: {p.stok ?? "–"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-garis pt-2.5 sm:shrink-0 sm:border-t-0 sm:pt-0">
                    <form action={ubahAktif}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="aktif" value={p.aktif === false ? "true" : "false"} />
                      <button className="btn-garis px-3 py-1.5 text-xs sm:text-sm">
                        {p.aktif === false ? "Aktifkan" : "Nonaktifkan"}
                      </button>
                    </form>
                    <Link href={`/admin/produk/${p.id}/ubah`} className="btn-garis px-3 py-1.5 text-xs sm:text-sm">
                      Ubah
                    </Link>
                    <TombolHapus aksi={hapusProduk} id={p.id} nama={p.nama} />
                  </div>
                </li>
              );
            })}
          </ul>

          {jmlHal > 1 && (
            <nav aria-label="Halaman produk admin" className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs sm:text-sm">
              {hal > 1 && <Link href={tautan(hal - 1)} className="btn-garis px-3 py-1.5">← Sebelumnya</Link>}
              <span className="px-2 text-redam">Halaman {Math.min(hal, jmlHal)} dari {jmlHal} · {count} produk</span>
              {hal < jmlHal && <Link href={tautan(hal + 1)} className="btn-garis px-3 py-1.5">Berikutnya →</Link>}
            </nav>
          )}
        </section>
      </main>
    </>
  );
}
