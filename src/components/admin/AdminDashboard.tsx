import {
  Activity,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import type {
  AuditLogEntry,
  CampaignItem,
  StoredBusinessDiagnostic,
  StoredContactRequest,
  StoredCvApplication,
} from '../../types/aevora';

interface AdminDashboardProps {
  cvApps: StoredCvApplication[];
  diagnostics: StoredBusinessDiagnostic[];
  contactRequests: StoredContactRequest[];
  campaigns: CampaignItem[];
  auditLogs: AuditLogEntry[];
  loading: boolean;
  onNavigateTab: (tab: string) => void;
}

export function AdminDashboard({
  cvApps,
  diagnostics,
  contactRequests,
  campaigns,
  auditLogs,
  loading,
  onNavigateTab,
}: AdminDashboardProps) {
  const totalRequests = cvApps.length + diagnostics.length + contactRequests.length;

  const newRequests =
    cvApps.filter((c) => c.status === 'Novo pedido').length +
    diagnostics.filter((d) => d.status === 'Novo diagnóstico').length +
    contactRequests.filter((r) => r.status === 'Novo pedido' || r.status === 'novo').length;

  const inAnalysisCount =
    cvApps.filter((c) =>
      ['Em análise', 'Informação adicional necessária', 'Em preparação', 'Aguardando aprovação'].includes(c.status)
    ).length +
    diagnostics.filter((d) =>
      ['Em análise', 'Contacto necessário', 'Preparação da proposta', 'Negociação'].includes(d.status)
    ).length +
    contactRequests.filter((r) => r.status === 'Em análise').length;

  const respondedCount =
    cvApps.filter((c) => c.status === 'Concluído').length +
    diagnostics.filter((d) =>
      ['Proposta enviada', 'Convertido em cliente'].includes(d.status)
    ).length +
    contactRequests.filter((r) => r.status === 'Respondido' || r.status === 'Concluído').length;

  const now = Date.now();
  const activeCampaignsCount = campaigns.filter((c) => {
    if (!c.is_active) return false;
    const s = new Date(c.starts_at).getTime();
    const e = new Date(c.ends_at).getTime();
    return (!Number.isNaN(s) ? now >= s : true) && (!Number.isNaN(e) ? now <= e : true);
  }).length;

  const kpis = [
    {
      label: 'Total de pedidos recebidos',
      value: totalRequests,
      icon: Inbox,
      target: 'requests',
    },
    {
      label: 'Novos pedidos',
      value: newRequests,
      icon: Sparkles,
      target: 'requests',
    },
    {
      label: 'Pedidos de CV (AEVORA Jobs)',
      value: cvApps.length,
      icon: FileText,
      target: 'cv_room',
    },
    {
      label: 'Diagnósticos empresariais',
      value: diagnostics.length,
      icon: Briefcase,
      target: 'diagnostics',
    },
    {
      label: 'Pedidos em análise',
      value: inAnalysisCount,
      icon: Clock,
      target: 'requests',
    },
    {
      label: 'Pedidos respondidos',
      value: respondedCount,
      icon: CheckCircle2,
      target: 'requests',
    },
    {
      label: 'Campanhas activas',
      value: activeCampaignsCount,
      icon: Megaphone,
      target: 'campaigns',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#06142E]">
          Visão Geral Operacional
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Indicadores calculados em tempo real a partir dos registos da base de dados.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <button
                key={kpi.label}
                type="button"
                onClick={() => onNavigateTab(kpi.target)}
                className="text-left p-5 rounded-xl bg-white border border-slate-200 hover:border-[#C89B3C] transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                  <Icon className="w-4 h-4 text-[#A87E26] shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-[#06142E] tabular-nums">
                  {kpi.value}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Actividade recente */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-[#06142E]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#06142E]">
              Actividade Recente
            </h3>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            Últimos {auditLogs.length} registos administrativos
          </span>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-lg">
            Ainda não existem ações registadas na auditoria administrativa.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-[#06142E]">{log.action}</span>
                  <span className="text-slate-500"> · {log.entity_type}</span>
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  <span>{log.actor_email}</span>
                  <span className="mx-2">·</span>
                  <span>{new Date(log.created_at).toLocaleString('pt-PT')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
