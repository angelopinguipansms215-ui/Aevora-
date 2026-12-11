import { useState, type ChangeEvent } from 'react';
import { Calendar, Plus, Trash2, Upload } from 'lucide-react';
import {
  deleteCampaign,
  uploadBrandAssetToSupabase,
  upsertCampaign,
} from '../../lib/supabase';
import type {
  CampaignEventStats,
  CampaignItem,
  CampaignPlacement,
} from '../../types/aevora';

interface AdminCampaignManagerProps {
  mode: 'banners' | 'campaigns';
  campaigns: CampaignItem[];
  eventStats: Record<string, CampaignEventStats>;
  onRefresh: () => Promise<void>;
}

const PLACEMENT_LABELS: Record<CampaignPlacement, string> = {
  hero: 'Página inicial',
  services: 'Secção de serviços',
  aevora_jobs: 'AEVORA Jobs',
  diagnostic: 'Secção de diagnóstico comercial',
  promotional: 'Banners promocionais',
};

export function AdminCampaignManager({
  mode,
  campaigns,
  eventStats,
  onRefresh,
}: AdminCampaignManagerProps) {
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Saber mais');
  const [targetUrl, setTargetUrl] = useState('#contactos');
  const [placement, setPlacement] = useState<CampaignPlacement>('promotional');
  const [startsAt, setStartsAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [endsAt, setEndsAt] = useState(() =>
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleUploadMedia = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    const res = await uploadBrandAssetToSupabase(
      file,
      mediaType === 'video' ? 'videos' : 'banners'
    );
    setUploading(false);
    if (!res.publicUrl) {
      setErrorMsg(res.error || 'Erro ao carregar ficheiro da campanha.');
      return;
    }
    setMediaUrl(res.publicUrl);
  };

  const handleSave = async () => {
    if (!title.trim() || !mediaUrl.trim()) {
      setErrorMsg('Preencha o título e carregue ou indique o endereço da imagem/vídeo.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await upsertCampaign({
      id: editingId,
      title,
      description,
      media_type: mediaType,
      media_url: mediaUrl,
      cta_label: ctaLabel,
      target_url: targetUrl,
      placement,
      starts_at: new Date(startsAt).toISOString(),
      ends_at: new Date(endsAt).toISOString(),
      is_active: isActive,
    });

    setSaving(false);

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setEditingId(undefined);
    setTitle('');
    setDescription('');
    setMediaUrl('');
    setSuccessMsg('Campanha guardada com sucesso.');
    await onRefresh();
  };

  const handleEdit = (c: CampaignItem) => {
    setEditingId(c.id);
    setTitle(c.title);
    setDescription(c.description);
    setMediaType(c.media_type);
    setMediaUrl(c.media_url);
    setCtaLabel(c.cta_label);
    setTargetUrl(c.target_url);
    setPlacement(c.placement);
    setStartsAt(c.starts_at.slice(0, 16));
    setEndsAt(c.ends_at.slice(0, 16));
    setIsActive(c.is_active);
  };

  const handleToggle = async (c: CampaignItem) => {
    await upsertCampaign({ ...c, is_active: !c.is_active });
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await deleteCampaign(id);
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#06142E]">
          {mode === 'banners' ? 'Banners e Publicidade' : 'Gestão e Agendamento de Campanhas'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Crie campanhas visuais agendadas por secção do website com registo real de interações.
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <h3 className="font-display text-base font-bold text-[#06142E] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#A87E26]" />
          <span>{editingId ? 'Editar campanha existente' : 'Nova campanha publicitária'}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Título</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Local de exibição</label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as CampaignPlacement)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {(Object.keys(PLACEMENT_LABELS) as CampaignPlacement[]).map((key) => (
                <option key={key} value={key}>
                  {PLACEMENT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#06142E] mb-1">Descrição</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Tipo de mídia</label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              <option value="image">Imagem</option>
              <option value="video">Vídeo</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Botão CTA</label>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Link de destino</label>
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              placeholder="/diagnostico-empresarial ou https://..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Carregar imagem/vídeo</label>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer w-full justify-center">
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'A carregar...' : 'Enviar ficheiro'}</span>
              <input
                type="file"
                accept={mediaType === 'image' ? 'image/*' : 'video/mp4,video/webm'}
                className="sr-only"
                onChange={handleUploadMedia}
              />
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#06142E] mb-1">URL do ficheiro</label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              placeholder="URL gerada automaticamente ou caminho institucional"
            />
          </div>
        </div>

        {mediaUrl.trim() && (
          <div className="rounded-lg border border-slate-200 bg-slate-900 p-3 flex items-center justify-center">
            {mediaType === 'video' ? (
              <video
                src={mediaUrl}
                controls
                muted
                playsInline
                className="w-full h-auto max-h-72 object-contain rounded"
              />
            ) : (
              <img
                src={mediaUrl}
                alt={title || 'Pré-visualização do banner'}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-72 object-contain rounded"
              />
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Data de início</label>
            <input
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#06142E] mb-1">Data de término</label>
            <input
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 py-2">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Campanha activa</span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md"
          >
            {saving ? 'A guardar...' : editingId ? 'Atualizar campanha' : 'Publicar campanha'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(undefined);
                setTitle('');
                setDescription('');
                setMediaUrl('');
              }}
              className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900"
            >
              Cancelar edição
            </button>
          )}
        </div>

        {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}
        {successMsg && <p className="text-xs text-emerald-700 font-medium">{successMsg}</p>}
      </div>

      {/* Campaigns List */}
      <div className="space-y-4">
        {campaigns.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Nenhuma campanha criada até ao momento.
          </div>
        ) : (
          campaigns.map((c) => {
            const stats = eventStats[c.id] || { views: 0, clicks: 0 };
            return (
              <div
                key={c.id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-36 h-24 rounded-lg bg-slate-900 flex items-center justify-center p-1 overflow-hidden shrink-0">
                    {c.media_type === 'image' ? (
                      <img
                        src={c.media_url}
                        alt={c.title}
                        referrerPolicy="no-referrer"
                        className="max-w-full max-h-full w-auto h-auto object-contain"
                      />
                    ) : (
                      <video
                        src={c.media_url}
                        className="max-w-full max-h-full w-auto h-auto object-contain"
                      />
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A87E26]">
                      {PLACEMENT_LABELS[c.placement]} · {c.is_active ? 'Activa' : 'Inactiva'}
                    </p>
                    <h4 className="font-display font-bold text-[#06142E]">{c.title}</h4>
                    <p className="text-xs text-slate-600 max-w-xl">{c.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {c.starts_at.slice(0, 10)} → {c.ends_at.slice(0, 10)}
                      </span>
                      <span>Visualizações reais: {stats.views}</span>
                      <span>Cliques reais: {stats.clicks}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(c)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded border ${
                      c.is_active
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-slate-100 text-slate-700'
                    }`}
                  >
                    {c.is_active ? 'Desactivar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 text-[#06142E] hover:bg-slate-50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                    aria-label="Eliminar campanha"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
