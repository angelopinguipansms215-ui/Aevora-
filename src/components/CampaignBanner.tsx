import { useEffect, useRef } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { recordCampaignEvent, sanitizeExternalUrl } from '../lib/supabase';
import type { CampaignItem, CampaignPlacement } from '../types/aevora';

interface CampaignBannerProps {
  campaigns: CampaignItem[];
  placement: CampaignPlacement;
  variant?: 'dark' | 'light';
  onNavigatePath?: (path: string) => void;
}

export function CampaignBanner({
  campaigns,
  placement,
  variant = 'light',
  onNavigatePath,
}: CampaignBannerProps) {
  const viewedIdsRef = useRef<Set<string>>(new Set());

  const matching = campaigns.filter((c) => c.placement === placement);

  useEffect(() => {
    for (const item of matching) {
      if (!viewedIdsRef.current.has(item.id)) {
        viewedIdsRef.current.add(item.id);
        recordCampaignEvent(item.id, 'view').catch(() => {});
      }
    }
  }, [matching]);

  if (matching.length === 0) return null;

  const isDark = variant === 'dark';

  const handleCtaClick = (campaign: CampaignItem) => {
    recordCampaignEvent(campaign.id, 'click').catch(() => {});
    const safeUrl = sanitizeExternalUrl(campaign.target_url);
    if (safeUrl.startsWith('/') && onNavigatePath) {
      onNavigatePath(safeUrl);
    }
  };

  return (
    <section
      aria-label="Campanha em destaque"
      className={
        isDark
          ? 'py-8 bg-[#040D1E] border-y border-white/10'
          : 'py-8 bg-slate-100 border-y border-slate-200'
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {matching.map((campaign) => {
          const safeTarget = sanitizeExternalUrl(campaign.target_url);
          const isInternalPath = safeTarget.startsWith('/') && !safeTarget.startsWith('//');
          const isAnchor = safeTarget.startsWith('#');
          const safeMediaUrl = sanitizeExternalUrl(campaign.media_url);

          return (
            <div
              key={campaign.id}
              className={`rounded-xl overflow-hidden border grid grid-cols-1 lg:grid-cols-12 items-stretch ${
                isDark
                  ? 'bg-[#06142E] border-white/15 text-white'
                  : 'bg-white border-slate-200 text-slate-900 shadow-sm'
              }`}
            >
              {safeMediaUrl && safeMediaUrl !== '#contactos' && (
                <div
                  className={`lg:col-span-6 flex items-center justify-center overflow-hidden p-3 sm:p-4 ${
                    isDark ? 'bg-[#040D1E]' : 'bg-slate-900'
                  }`}
                >
                  {campaign.media_type === 'video' ? (
                    <video
                      src={safeMediaUrl}
                      controls
                      muted
                      playsInline
                      className="w-full h-auto max-h-[540px] object-contain rounded-lg"
                    />
                  ) : (
                    <img
                      src={safeMediaUrl}
                      alt={campaign.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-[540px] object-contain rounded-lg"
                    />
                  )}
                </div>
              )}

              <div
                className={`${
                  safeMediaUrl && safeMediaUrl !== '#contactos' ? 'lg:col-span-6' : 'lg:col-span-12'
                } p-6 sm:p-8 flex flex-col justify-center`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B3C]">
                  Campanha AEVORA
                </p>
                <h3
                  className={`mt-2 font-display text-xl sm:text-2xl font-bold leading-snug ${
                    isDark ? 'text-white' : 'text-[#06142E]'
                  }`}
                >
                  {campaign.title}
                </h3>
                {campaign.description && (
                  <p
                    className={`mt-2.5 text-sm sm:text-base leading-relaxed max-w-2xl ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {campaign.description}
                  </p>
                )}

                <div className="mt-5">
                  {isInternalPath && onNavigatePath ? (
                    <button
                      type="button"
                      onClick={() => handleCtaClick(campaign)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors"
                    >
                      <span>{campaign.cta_label || 'Saber mais'}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  ) : isAnchor ? (
                    <a
                      href={safeTarget}
                      onClick={() => recordCampaignEvent(campaign.id, 'click').catch(() => {})}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors"
                    >
                      <span>{campaign.cta_label || 'Saber mais'}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </a>
                  ) : (
                    <a
                      href={safeTarget}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => recordCampaignEvent(campaign.id, 'click').catch(() => {})}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors"
                    >
                      <span>{campaign.cta_label || 'Saber mais'}</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
