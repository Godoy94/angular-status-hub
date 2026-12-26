import {
  Incident,
  ProviderDef,
  ProviderState,
  ProviderSummary,
  StatusComponent,
} from '../models/status.models';

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const date = (v: unknown): string | null => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null);

export function mapComponent(raw: unknown): StatusComponent | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Record<string, unknown>;
  if (!str(c['id']) || !str(c['name'])) return null;
  return {
    id: str(c['id']),
    name: str(c['name']),
    status: str(c['status']) || 'operational',
    group: c['group'] === true,
    groupId: typeof c['group_id'] === 'string' ? c['group_id'] : null,
    description: typeof c['description'] === 'string' ? c['description'] : null,
    updatedAt: date(c['updated_at']),
  };
}

export function mapIncident(raw: unknown): Incident | null {
  if (!raw || typeof raw !== 'object') return null;
  const i = raw as Record<string, unknown>;
  if (!str(i['id'])) return null;
  const updates = Array.isArray(i['incident_updates']) ? i['incident_updates'] : [];
  return {
    id: str(i['id']),
    name: str(i['name']) || 'Incidente sem título',
    status: str(i['status']),
    impact: str(i['impact']),
    shortlink: typeof i['shortlink'] === 'string' ? i['shortlink'] : null,
    startedAt: date(i['started_at']) ?? date(i['created_at']),
    updatedAt: date(i['updated_at']),
    updates: updates
      .filter((u): u is Record<string, unknown> => !!u && typeof u === 'object')
      .map((u) => ({
        id: str(u['id']),
        status: str(u['status']),
        body: str(u['body']),
        createdAt: date(u['created_at']),
      })),
  };
}

export function mapSummary(provider: ProviderDef, raw: unknown): ProviderSummary {
  const r = (raw ?? {}) as Record<string, unknown>;
  const page = (r['page'] ?? {}) as Record<string, unknown>;
  const status = (r['status'] ?? {}) as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  return {
    provider,
    indicator: str(status['indicator']) || 'none',
    description: str(status['description']) || 'Sem informação',
    updatedAt: date(page['updated_at']),
    components: list(r['components']).map(mapComponent).filter((c): c is StatusComponent => c !== null),
    incidents: list(r['incidents']).map(mapIncident).filter((i): i is Incident => i !== null),
    maintenances: list(r['scheduled_maintenances']).map(mapIncident).filter((i): i is Incident => i !== null),
  };
}

/** Componentes exibíveis: remove grupos e itens internos de grupos (ex.: datacenters da Cloudflare). */
export function topLevelComponents(components: StatusComponent[]): StatusComponent[] {
  return components.filter((c) => !c.group && !c.groupId);
}

export function groupComponents(components: StatusComponent[]): StatusComponent[] {
  return components.filter((c) => c.group);
}

export type Severity = 'ok' | 'warn' | 'bad' | 'maint' | 'unknown';

export function componentSeverity(status: string): Severity {
  switch (status) {
    case 'operational':
      return 'ok';
    case 'degraded_performance':
      return 'warn';
    case 'partial_outage':
    case 'major_outage':
      return 'bad';
    case 'under_maintenance':
      return 'maint';
    default:
      return 'unknown';
  }
}

export function indicatorSeverity(indicator: string): Severity {
  switch (indicator) {
    case 'none':
      return 'ok';
    case 'minor':
      return 'warn';
    case 'major':
    case 'critical':
      return 'bad';
    case 'maintenance':
      return 'maint';
    default:
      return 'unknown';
  }
}

const COMPONENT_LABELS: Record<string, string> = {
  operational: 'Operacional',
  degraded_performance: 'Desempenho degradado',
  partial_outage: 'Interrupção parcial',
  major_outage: 'Interrupção grave',
  under_maintenance: 'Em manutenção',
};

const INDICATOR_LABELS: Record<string, string> = {
  none: 'Todos os sistemas operacionais',
  minor: 'Serviço parcialmente degradado',
  major: 'Interrupção grave',
  critical: 'Interrupção crítica',
  maintenance: 'Manutenção em andamento',
};

const INCIDENT_STATUS: Record<string, string> = {
  investigating: 'Investigando',
  identified: 'Identificado',
  monitoring: 'Monitorando',
  resolved: 'Resolvido',
  postmortem: 'Post-mortem',
  scheduled: 'Agendado',
  in_progress: 'Em andamento',
  verifying: 'Verificando',
  completed: 'Concluído',
};

const IMPACT_LABELS: Record<string, string> = {
  none: 'Sem impacto',
  minor: 'Menor',
  major: 'Maior',
  critical: 'Crítico',
  maintenance: 'Manutenção',
};

export const componentLabel = (s: string): string => COMPONENT_LABELS[s] ?? s;
export const indicatorLabel = (s: string): string => INDICATOR_LABELS[s] ?? 'Status desconhecido';
export const incidentStatusLabel = (s: string): string => INCIDENT_STATUS[s] ?? s;
export const impactLabel = (s: string): string => IMPACT_LABELS[s] ?? s;

export interface OverallStatus {
  severity: Severity;
  label: string;
  incidents: number;
  affectedComponents: number;
  providersDown: number;
}

export function overallStatus(states: ProviderState[]): OverallStatus {
  const loaded = states.filter((s) => s.summary);
  const order: Severity[] = ['bad', 'warn', 'maint', 'unknown', 'ok'];
  let worst: Severity = loaded.length ? 'ok' : 'unknown';
  for (const s of loaded) {
    const sev = indicatorSeverity(s.summary!.indicator);
    if (order.indexOf(sev) < order.indexOf(worst)) worst = sev;
  }
  const incidents = loaded.reduce((acc, s) => acc + s.summary!.incidents.length, 0);
  const affectedComponents = loaded.reduce(
    (acc, s) => acc + s.summary!.components.filter((c) => !c.group && c.status !== 'operational').length,
    0,
  );
  const labels: Record<Severity, string> = {
    ok: 'Todos os provedores operacionais',
    warn: 'Há degradação em algum provedor',
    bad: 'Há interrupção em algum provedor',
    maint: 'Manutenção em algum provedor',
    unknown: 'Status indisponível',
  };
  return {
    severity: worst,
    label: labels[worst],
    incidents,
    affectedComponents,
    providersDown: states.filter((s) => s.error).length,
  };
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function relativeTime(iso: string | null, now = Date.now()): string {
  if (!iso) return '—';
  const diff = Math.max(0, now - Date.parse(iso));
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'agora mesmo';
  if (min < 60) return 'há ' + min + ' min';
  const h = Math.floor(min / 60);
  if (h < 24) return 'há ' + h + ' h';
  const d = Math.floor(h / 24);
  return 'há ' + d + (d === 1 ? ' dia' : ' dias');
}

export function sortComponentsBySeverity(components: StatusComponent[]): StatusComponent[] {
  const rank: Record<Severity, number> = { bad: 0, warn: 1, maint: 2, unknown: 3, ok: 4 };
  return [...components].sort(
    (a, b) => rank[componentSeverity(a.status)] - rank[componentSeverity(b.status)] || a.name.localeCompare(b.name),
  );
}
