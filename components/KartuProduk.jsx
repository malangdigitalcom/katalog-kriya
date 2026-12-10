"use client";
import Link from "next/link";
import Foto from "./Foto";
import { rupiah } from "../lib/format";
import { labelPenggunaan, hemat } from "../lib/produk";

export default function KartuProduk({ p, favorit, onFavorit, onTambah, banding = false, onBanding }) {
  const pakai = labelPenggunaan(p.penggunaan);
  const persen = hemat(p);
  return (
    <article className="group panel flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative">
        <Link href={`/produk/${p.id}`} aria-label={`Lihat ${p.nama}`}>
          <Foto src={p.foto_url} alt={p.nama} className="aspect-square w-full transition-transform duration-500 group-hover:scale-105" />
        </Link>
        {p.badge && (
          <span className="absolute left-2 top-2 rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white sm:left-3 sm:top-3 sm:px-2 sm:py-1 sm:text-xs">
            {p.badge}
          </span>
        )}
        <button
          onClick={() => onFavorit(p.id)}
          aria-pressed={favorit}
          aria-label={favorit ? "Hapus dari favorit" : "Simpan ke favorit"}
          className="absolute right-2 top-2 grid size-8 cursor-pointer place-items-center rounded-full bg-white/90 text-base shadow sm:right-3 sm:top-3 sm:size-9 sm:text-lg"
        >
          <span className={favorit ? "text-red-600" : "text-stone-400"}>{favorit ? "♥" : "♡"}</span>
        </button>
        {p.kategori && (
          <span className="absolute bottom-2 left-2 max-w-[55%] truncate rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold sm:bottom-3 sm:left-3 sm:px-2 sm:py-1 sm:text-xs">
            {p.kategori}
          </span>
        )}
        {pakai && (
          <span className="absolute bottom-2 right-2 hidden max-w-[42%] truncate rounded-md bg-teak/85 px-1.5 py-0.5 text-[10px] font-semibold text-white sm:bottom-3 sm:right-3 sm:block sm:px-2 sm:py-1 sm:text-xs">
            {pakai}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3 sm:gap-3 sm:p-4">
        <div className="space-y-1.5">
          <Link href={`/produk/${p.id}`} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand sm:text-base">
            {p.nama}
          </Link>
          {onBanding && (
            <label className="flex w-fit cursor-pointer items-center gap-1.5 text-xs text-redam">
              <input type="checkbox" checked={banding} onChange={() => onBanding(p.id)} className="size-3.5 sm:size-4" />
              <span>Bandingkan</span>
            </label>
          )}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="leading-tight">
            {persen > 0 && (
              <span className="block text-[11px] text-redam sm:text-xs">
                <s>{rupiah(p.harga_coret)}</s> <b className="text-brand">−{persen}%</b>
              </span>
            )}
            <span className="font-display text-base font-bold text-brand sm:text-lg">{rupiah(p.harga)}</span>
          </div>
          <button
            onClick={() => onTambah(p.id)}
            disabled={(p.stok ?? 1) <= 0}
            className="btn-garis w-full px-2.5 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-3 sm:text-sm"
          >
            {(p.stok ?? 1) <= 0 ? "Habis" : "+ Keranjang"}
          </button>
        </div>
      </div>
    </article>
  );
}
