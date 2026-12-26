export type ProviderId = 'github' | 'cloudflare' | 'npm';

export interface ProviderDef {
  id: ProviderId;
  name: string;
  url: string;
  icon: string;
  category: string;
}

export type ComponentStatus =
  | 'operational'
  | 'degraded_performance'
  | 'partial_outage'
  | 'major_outage'
  | 'under_maintenance'
  | string;

export interface StatusComponent {
  id: string;
  name: string;
  status: ComponentStatus;
  group: boolean;
  groupId: string | null;
  description: string | null;
  updatedAt: string | null;
}

export interface IncidentUpdate {
  id: string;
  status: string;
  body: string;
  createdAt: string | null;
}

export interface Incident {
  id: string;
  name: string;
  status: string;
  impact: string;
  shortlink: string | null;
  startedAt: string | null;
  updatedAt: string | null;
  updates: IncidentUpdate[];
}

export interface ProviderSummary {
  provider: ProviderDef;
  indicator: string;
  description: string;
  updatedAt: string | null;
  components: StatusComponent[];
  incidents: Incident[];
  maintenances: Incident[];
}

export interface ProviderState {
  provider: ProviderDef;
  summary: ProviderSummary | null;
  error: string | null;
}
