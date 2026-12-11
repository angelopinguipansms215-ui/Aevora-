import { useState } from 'react';
import { Film, Image as ImageIcon } from 'lucide-react';
import type { MediaAsset, MediaCategory } from '../types/aevora';

interface MediaShowcaseSectionProps {
  assets: MediaAsset[];
}

const MEDIA_CATEGORIES: ('Todas' | MediaCategory)[] = [
  'Todas',
  'Institucional',
  'Serviços',
  'AEVORA Jobs',
  'Publicidade',
  'Eventos',
  'Portefólio',
];

export function MediaShowcaseSection({ assets }: MediaShowcaseSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | MediaCategory>('Todas');

  if (!assets || assets.length === 0) {
    return null;
  }

  const availableCategories = MEDIA_CATEGORIES.filter(
    (cat) => cat === 'Todas' || assets.some((a) => a.category === cat)
  );

  const filtered =
    selectedCategory === 'Todas'
      ? assets
      : assets.filter((a) => a.category === selectedCategory);

  return (
    <section
      id="galeria-aevora"
      className="py-20 lg:py-24 bg-white text-slate-900 border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
              Portefólio & Multimédia
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E]">
              Destaques institucionais, eventos e soluções.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar galeria por categoria">
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#06142E] text-white'
                      : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col"
            >
              <div className="bg-[#06142E] flex items-center justify-center overflow-hidden p-2">
                {item.type === 'video' ? (
                  <video
                    src={item.public_url}
                    controls
                    playsInline
                    className="w-full h-auto max-h-[460px] object-contain rounded"
                  />
                ) : (
                  <img
                    src={item.public_url}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto max-h-[460px] object-contain rounded"
                  />
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#A87E26]">
                    <span>{item.category}</span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      {item.type === 'video' ? (
                        <Film className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{item.type === 'video' ? 'Vídeo' : 'Imagem'}</span>
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#06142E]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
