import { useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  createMediaAsset,
  deleteMediaAsset,
  updateMediaAsset,
  uploadBrandAssetToSupabase,
  validateUploadFile,
} from '../../lib/supabase';
import type { MediaAsset, MediaCategory } from '../../types/aevora';

interface AdminMediaManagerProps {
  mediaType: 'image' | 'video';
  assets: MediaAsset[];
  onRefresh: () => Promise<void>;
}

const CATEGORIES: MediaCategory[] = [
  'Institucional',
  'Serviços',
  'AEVORA Jobs',
  'Publicidade',
  'Eventos',
  'Portefólio',
];

export function AdminMediaManager({
  mediaType,
  assets,
  onRefresh,
}: AdminMediaManagerProps) {
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MediaCategory>('Institucional');
  const [displayOrder, setDisplayOrder] = useState<number>(0);
  const [isPublished, setIsPublished] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = assets
    .filter((a) => a.type === mediaType)
    .filter((a) => (filterCategory === 'Todas' ? true : a.category === filterCategory))
    .sort((a, b) => a.display_order - b.display_order);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateUploadFile(file, mediaType);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Formato ou tamanho inválido.');
      setSelectedFile(null);
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
  };

  const handleCreate = async () => {
    if (!selectedFile || !title.trim()) {
      setErrorMsg('Indique um título e selecione um ficheiro válido.');
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    setFeedback(null);

    const res = await createMediaAsset({
      file: selectedFile,
      type: mediaType,
      category,
      title,
      description,
      display_order: displayOrder,
      is_published: isPublished,
    });

    setUploading(false);

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setTitle('');
    setDescription('');
    setSelectedFile(null);
    setFeedback('Conteúdo carregado e registado com sucesso.');
    await onRefresh();
  };

  const handleReplaceFile = async (asset: MediaAsset, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateUploadFile(file, mediaType);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Ficheiro inválido.');
      return;
    }

    setErrorMsg(null);
    const uploadRes = await uploadBrandAssetToSupabase(
      file,
      mediaType === 'video' ? 'videos' : 'photos'
    );
    if (!uploadRes.publicUrl || !uploadRes.filePath) {
      setErrorMsg(uploadRes.error || 'Erro ao substituir ficheiro.');
      return;
    }

    await updateMediaAsset(asset.id, {
      file_path: uploadRes.filePath,
      public_url: uploadRes.publicUrl,
      mime_type: file.type,
      file_size: file.size,
    });
    setFeedback(`Ficheiro "${asset.title}" substituído.`);
    await onRefresh();
  };

  const handleTogglePublish = async (asset: MediaAsset) => {
    await updateMediaAsset(asset.id, { is_published: !asset.is_published });
    await onRefresh();
  };

  const handleReorder = async (asset: MediaAsset, delta: number) => {
    await updateMediaAsset(asset.id, { display_order: Math.max(0, asset.display_order + delta) });
    await onRefresh();
  };

  const handleDelete = async (asset: MediaAsset) => {
    await deleteMediaAsset(asset);
    setFeedback(`"${asset.title}" eliminado.`);
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#06142E]">
          {mediaType === 'image' ? 'Galeria de Imagens' : 'Biblioteca de Vídeos'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Carregue, organize por categoria, publique ou substitua conteúdos multimédia apresentados automaticamente no website.
        </p>
      </div>

      {/* Upload Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <h3 className="font-display text-base font-bold text-[#06142E] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#A87E26]" />
          <span>{mediaType === 'image' ? 'Carregar nova fotografia' : 'Carregar novo vídeo'}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Título</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              placeholder="Título descritivo"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MediaCategory)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Ordem</label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#06142E] mb-1">Descrição</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            placeholder="Breve contexto institucional"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>
                {selectedFile
                  ? selectedFile.name
                  : mediaType === 'image'
                    ? 'Escolher imagem (JPG, PNG, WebP, SVG)'
                    : 'Escolher vídeo (MP4, WebM, MOV)'}
              </span>
              <input
                type="file"
                accept={mediaType === 'image' ? 'image/*' : 'video/mp4,video/webm,video/quicktime'}
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Publicar imediatamente no website</span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            disabled={uploading}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] disabled:opacity-50 rounded-md"
          >
            {uploading ? 'A carregar...' : 'Guardar na biblioteca'}
          </button>
        </div>

        {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}
        {feedback && <p className="text-xs text-emerald-700 font-medium">{feedback}</p>}
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap items-center gap-2">
        {['Todas', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              filterCategory === cat
                ? 'bg-[#06142E] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          {mediaType === 'image' ? (
            <ImageIcon className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          ) : (
            <Film className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          )}
          Nenhum item encontrado nesta categoria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((asset) => (
            <div key={asset.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between">
              <div>
                <div className="bg-slate-900 flex items-center justify-center min-h-[180px] max-h-[320px] p-2 overflow-hidden">
                  {asset.type === 'image' ? (
                    <img
                      src={asset.public_url}
                      alt={asset.title}
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-[300px] w-auto h-auto object-contain"
                    />
                  ) : (
                    <video
                      src={asset.public_url}
                      controls
                      preload="metadata"
                      className="max-w-full max-h-[300px] w-auto h-auto object-contain"
                    />
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#A87E26]">{asset.category}</span>
                    <span className="tabular-nums">Ordem: {asset.display_order}</span>
                  </div>

                  <input
                    type="text"
                    defaultValue={asset.title}
                    onBlur={(e) => {
                      if (e.target.value.trim() && e.target.value !== asset.title) {
                        updateMediaAsset(asset.id, { title: e.target.value }).then(onRefresh);
                      }
                    }}
                    className="w-full font-display font-bold text-sm text-[#06142E] border-b border-transparent focus:border-slate-300 focus:outline-none py-0.5"
                  />

                  <textarea
                    rows={2}
                    defaultValue={asset.description}
                    onBlur={(e) => {
                      if (e.target.value !== asset.description) {
                        updateMediaAsset(asset.id, { description: e.target.value }).then(onRefresh);
                      }
                    }}
                    className="w-full text-xs text-slate-600 border border-slate-200 rounded p-2"
                  />
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(asset)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded font-semibold ${
                      asset.is_published
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {asset.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{asset.is_published ? 'Publicado' : 'Oculto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReorder(asset, -1)}
                    className="p-1.5 border border-slate-200 rounded bg-white hover:bg-slate-100"
                    title="Subir ordem"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReorder(asset, 1)}
                    className="p-1.5 border border-slate-200 rounded bg-white hover:bg-slate-100"
                    title="Descer ordem"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1 text-slate-700 hover:text-[#06142E] cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Substituir</span>
                    <input
                      type="file"
                      accept={mediaType === 'image' ? 'image/*' : 'video/mp4,video/webm,video/quicktime'}
                      className="sr-only"
                      onChange={(e) => handleReplaceFile(asset, e)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="inline-flex items-center gap-1 text-red-700 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
