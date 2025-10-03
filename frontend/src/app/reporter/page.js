"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function ReporterPage() {
  const [reporters, setReporters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", avatar: null });
  const fileInputRef = useRef();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [editId, setEditId] = useState(null);
  const router = useRouter();

  const fetchReporters = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/users?role=reporter");
      if (!res.ok) throw new Error("Gagal mengambil data reporter");
      const data = await res.json();
      setReporters(data.data || []);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // auth check
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (!token) {
        router.replace("/login");
        return;
      }
    }
    fetchReporters();
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setError("");
    try {
      const token = localStorage.getItem('token');
      // Backend createUser expects JSON body with name, email, password, role
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: 'reporter'
      };

      let res;
      if (editId) {
        // For update, backend also expects fields in body (no avatar handling here)
        res = await fetch(`http://localhost:5000/api/users/${editId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Gagal mengubah reporter');
      } else {
        res = await fetch('http://localhost:5000/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || 'Gagal menambah reporter');
        }
      }

      setShowForm(false);
      setForm({ name: "", email: "", password: "", avatar: null });
      setEditId(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await fetchReporters();
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus reporter ini?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error('Gagal menghapus reporter');
      await fetchReporters();
    } catch (err) {
      alert(err.message || String(err));
    }
  };

  return (
    <div className={`min-h-screen bg-[var(--background)] flex flex-col relative ${showForm ? 'overflow-hidden' : ''}`}>
      <header className="bg-[var(--primary)] text-[var(--accent)] py-4 flex items-center justify-between shadow pl-6 pr-6">
        <span className="font-bold text-2xl">Manajemen Reporter</span>
        <div className="flex gap-2">
          <button className="bg-[var(--accent)] text-white px-4 py-2 rounded hover:bg-blue-800 transition" onClick={() => router.push('/home')}>Kembali ke Beranda</button>
          <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-800 transition" onClick={() => { localStorage.removeItem('token'); router.replace('/login'); }}>Logout</button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full ml-8 py-8 px-4 transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-[var(--accent)]">Daftar Reporter</h2>
          <button className="bg-[var(--accent)] text-white px-4 py-2 rounded hover:bg-blue-800 transition" onClick={() => { setShowForm(true); setEditId(null); setForm({ name: '', email: '', password: '', avatar: null }); }}>
            + Tambah Reporter
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 flex items-center justify-center z-50 transition-all duration-500 ease-in-out bg-black/30 backdrop-blur-sm">
            <div className="relative w-full max-w-sm flex justify-center items-start">
              <div className="bg-[var(--card)] rounded shadow-lg p-6 w-full mt-10 border border-[var(--border)] relative z-10 max-w-sm">
                <button className="absolute top-2 right-2 text-[var(--muted)] hover:text-white" onClick={() => setShowForm(false)}>&times;</button>
                <h3 className="text-lg font-bold mb-4 text-[var(--accent)]">{editId ? 'Edit Reporter' : 'Tambah Reporter'}</h3>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="block mb-1 font-medium text-[var(--foreground)]">Nama</label>
                    <input type="text" required className="w-full border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] rounded px-3 py-2" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="mb-3">
                    <label className="block mb-1 font-medium text-[var(--foreground)]">Email</label>
                    <input type="email" required className="w-full border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] rounded px-3 py-2" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div className="mb-3">
                    <label className="block mb-1 font-medium text-[var(--foreground)]">Password {editId ? '(kosongkan jika tidak ingin mengganti)' : ''}</label>
                    <input type="password" className="w-full border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] rounded px-3 py-2" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                  </div>
                  <div className="mb-3">
                    <label className="block mb-1 font-medium text-[var(--foreground)]">Avatar (opsional)</label>
                    <input type="file" accept="image/*" ref={fileInputRef} className="w-full" onChange={e => setForm(f => ({ ...f, avatar: e.target.files[0] }))} />
                    {form.avatar && typeof form.avatar === 'object' && <div className="mt-2 text-xs text-[var(--muted)]">{form.avatar.name}</div>}
                  </div>
                  <button type="submit" className="bg-[var(--accent)] text-white px-4 py-2 rounded w-full">{submitLoading ? 'Menyimpan...' : 'Simpan'}</button>
                  {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
                </form>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center text-[var(--muted)]">Loading...</div>
        ) : error ? (
          <div className="text-center text-red-500">{error}</div>
        ) : reporters.length === 0 ? (
          <div className="text-center text-[var(--muted)]">Tidak ada reporter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-[var(--card)] rounded shadow">
              <thead>
                <tr className="bg-[var(--primary)]">
                  <th className="py-2 px-3 text-left">Nama</th>
                  <th className="py-2 px-3 text-left">Email</th>
                  <th className="py-2 px-3 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {reporters.map(rep => (
                  <tr key={rep.id} className="border-b border-[var(--border)] hover:bg-[var(--secondary]">
                    <td className="py-2 px-3 font-semibold">
                      {rep.avatar && (
                        <Image src={`http://localhost:5000/uploads/${rep.avatar}`} alt={rep.name} width={48} height={48} className="object-cover rounded mb-2" />
                      )}
                      <div>{rep.name}</div>
                    </td>
                    <td className="py-2 px-3 text-sm">{rep.email}</td>
                    <td className="py-2 px-3 text-left">
                      <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded mr-2 text-xs" onClick={() => { setEditId(rep.id); setForm({ name: rep.name || '', email: rep.email || '', password: '', avatar: rep.avatar || null }); setShowForm(true); }}>Edit</button>
                      <button className="bg-red-700 hover:bg-red-800 text-white px-2 py-1 rounded text-xs" onClick={() => handleDelete(rep.id)}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>

      <footer className="bg-[var(--primary)] text-[var(--muted)] text-center py-2 text-sm mt-8">&copy; 2025 Portal Berita</footer>
    </div>
  );
}
