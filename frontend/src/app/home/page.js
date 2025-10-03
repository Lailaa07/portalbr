
"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomeBerita() {
  const [beritaList, setBeritaList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBerita() {
      try {
        const res = await fetch("http://localhost:5000/api/berita?user_id=pub_6485538c4c0d43d3ad83c92e18a86351");
        if (!res.ok) {
          setBeritaList([]);
        } else {
          const data = await res.json();
          setBeritaList(data.berita || []);
        }
      } catch (err) {
        setBeritaList([]);
      } finally {
        setLoading(false);
      }
    }
    fetchBerita();
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
  <header className="bg-cyan-600 shadow sticky top-0 z-30 border-b border-cyan-700">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Image src="/globe.svg" alt="Portal" width={32} height={32} className="w-8 h-8" />
            <span className="text-2xl font-bold text-[var(--accent)] tracking-tight text-white">SMKN 8 JEMBER</span>
          </div>
          <nav className="hidden md:flex gap-6 bg-cyan-600 px-6 py-2 rounded-lg text-white font-semibold">
            <Link href="/home" className="hover:bg-cyan-700 hover:text-white px-3 py-1 rounded transition">BERANDA</Link>
            <Link href="/home" className="hover:bg-cyan-700 hover:text-white px-3 py-1 rounded transition">JURUSAN</Link>
            <Link href="/home" className="hover:bg-cyan-700 hover:text-white px-3 py-1 rounded transition">CARI BERITA</Link>
            <Link
              href="/login"
              className="bg-white text-cyan-700 px-4 py-2 rounded hover:bg-cyan-700 hover:text-white transition text-base"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>
  <main className="flex-1 max-w-6xl w-full mx-auto py-8 px-4 text-black">
        <h2 className="text-2xl font-bold text-[var(--accent)] mb-6">Berita Terbaru</h2>
        {loading ? (
          <div className="text-center text-[var(--muted)]">Loading...</div>
        ) : beritaList.length === 0 ? (
          <div className="text-center text-[var(--muted)]">Tidak ada berita tersedia.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {beritaList.map((berita, i) => (
              <Link
                key={berita.id}
                href={`/home/${berita.slug}`}
                className="group block bg-[var(--card)] rounded-xl shadow hover:shadow-lg transition overflow-hidden border border-[var(--border)]"
              >
                <div className="h-48 w-full relative">
                  <Image src={berita.image ? `http://localhost:5000/uploads/${berita.image}` : "/file.svg"} alt={berita.title} fill className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-[var(--muted)]">{berita.date || '-'}</span>
                  </div>
                  <h3 className="font-bold text-lg text-[var(--accent)] mb-2 line-clamp-2 group-hover:text-white">{berita.title}</h3>
                  <p className="text-black text-sm mb-4 line-clamp-3 flex-1">{berita.summary || berita.content}</p>
                  <span className="text-xs text-[var(--accent)] font-semibold group-hover:underline mt-auto">Baca Selengkapnya &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
  <footer className="bg-cyan-600 border-t border-cyan-700 text-center py-4 text-sm text-white mt-8">
        &copy; 2025 Portal Berita. All rights reserved.
      </footer>
    </div>
  );
}