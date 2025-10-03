// src/app/home/[id]/page.js
export async function generateStaticParams() {
  return [];
}

// Use localhost by default to match other frontend usages
const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000';

async function getBeritaDetail(slug) {
  try {
    if (!slug) return null;
    const url = `${BACKEND}/api/articles/${encodeURIComponent(slug)}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      console.error('getBeritaDetail non-ok', res.status, 'url:', url);
      return null;
    }
    const json = await res.json();
    return json?.data ?? null;
  } catch (err) {
    console.error('getBeritaDetail fetch failed:', err);
    return null;
  }
}

function safeRender(value) {
  if (value == null) return '-';
  if (typeof value === 'string' || typeof value === 'number') return value;
  if (Array.isArray(value)) {
    return value
      .map(v => (typeof v === 'object' ? (v.name ?? v.title ?? JSON.stringify(v)) : String(v)))
      .join(', ');
  }
  if (typeof value === 'object') return value.name ?? value.title ?? JSON.stringify(value);
  return String(value);
}

export default async function BeritaDetailPage(props) {
  // ✅ Next.js App Router (Next 13.4+) params adalah Promise → harus di-await
  const { id } = await props.params;
  const slug = id;

  const berita = await getBeritaDetail(slug);

  if (!berita) {
    return (
      <div className="p-8 text-center text-red-500">
        Berita tidak ditemukan atau backend tidak bisa diakses.
        <div className="mt-2 text-sm text-gray-300">
          Coba buka API:{' '}
          <a
            className="underline hover:text-blue-500 transition-colors"
            href={`${BACKEND}/api/articles/${encodeURIComponent(slug)}`}
            target="_blank"
            rel="noreferrer"
          >
            {`${BACKEND}/api/articles/${encodeURIComponent(slug)}`}
          </a>
        </div>
      </div>
    );
  }

  const imgUrl = berita.image ? `${BACKEND}/uploads/${encodeURIComponent(berita.image)}` : null;

  return (
    <div className="min-h-screen bg-white text-black p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-lg p-6 shadow">
        {imgUrl ? (
          <div className="mb-4">
            <a
              href={imgUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-700 hover:text-blue-500 transition-colors break-all"
            >
              {imgUrl}
            </a>
          </div>
        ) : (
          <div className="mb-4 text-sm text-red-500">No image specified</div>
        )}

        <div className="w-full h-64 bg-gray-100 rounded overflow-hidden mb-6">
          {imgUrl ? (
            <img src={imgUrl} alt={berita.title} className="object-cover w-full h-full" style={{ display: 'block' }} />
          ) : (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-600">No image</div>
          )}
        </div>

        <h1 className="text-3xl font-semibold text-gray-900 mb-2">{berita.title}</h1>
        <p className="text-sm text-gray-600 mb-4">
          {berita.date} &nbsp; Penulis: {safeRender(berita.author)} &nbsp; Kategori: {safeRender(berita.category)}
        </p>
        <div className="prose text-black" dangerouslySetInnerHTML={{ __html: berita.content || berita.summary || '' }} />
      </div>
    </div>
  );
}
