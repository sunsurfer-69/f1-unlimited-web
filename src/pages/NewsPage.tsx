import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function NewsPage() {
  const [newsList, setNewsList] = useState<any[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('id');

  useEffect(() => {
    supabase
      .from('news')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setNewsList(data);
      });
  }, []);

  const selectedArticle = newsList.find((n) => n.id === selectedId);

  if (selectedArticle) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <button
          onClick={() => setSearchParams({})}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a noticias
        </button>
        {selectedArticle.cover_url && (
          <img
            src={selectedArticle.cover_url}
            alt={selectedArticle.title}
            className="mb-6 h-72 w-full rounded-xl object-cover border border-[#232836]"
          />
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-white">
          {selectedArticle.title}
        </h1>
        <p className="mt-2 text-xs text-gray-400">
          Publicado el {new Date(selectedArticle.created_at).toLocaleDateString('es-ES')}
        </p>
        <div className="mt-6 whitespace-pre-line text-gray-200 leading-relaxed space-y-4">
          {selectedArticle.content}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-black uppercase italic border-b border-[#232836] pb-4">
        Noticias y <span className="text-[#E10600]">Crónicas</span>
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {newsList.map((item) => (
          <article
            key={item.id}
            onClick={() => setSearchParams({ id: item.id })}
            className="cursor-pointer overflow-hidden rounded-xl border border-[#232836] bg-[#151821] hover:border-[#E10600] transition"
          >
            {item.cover_url && (
              <img src={item.cover_url} alt={item.title} className="h-48 w-full object-cover" />
            )}
            <div className="p-5">
              <h2 className="font-display text-xl font-bold text-white">{item.title}</h2>
              <p className="mt-2 text-sm text-gray-400 line-clamp-3">{item.summary}</p>
            </div>
          </article>
        ))}
        {newsList.length === 0 && (
          <p className="text-gray-400">No hay noticias publicadas todavía.</p>
        )}
      </div>
    </div>
  );
}