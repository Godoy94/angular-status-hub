export function rawSummary(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    page: { id: 'x', name: 'GitHub', url: 'https://www.githubstatus.com', updated_at: '2026-12-26T17:09:15.166Z' },
    components: [
      { id: 'c1', name: 'Git Operations', status: 'operational', group: false, group_id: null, description: 'git', updated_at: '2026-11-25T16:25:34.166Z' },
      { id: 'c2', name: 'API Requests', status: 'operational', group: false, group_id: null, description: null, updated_at: '2026-11-25T16:25:34.166Z' },
      { id: 'c3', name: 'Actions', status: 'degraded_performance', group: false, group_id: null, description: null, updated_at: '2026-11-25T16:25:34.166Z' },
    ],
    incidents: [],
    scheduled_maintenances: [],
    status: { indicator: 'none', description: 'All Systems Operational' },
    ...overrides,
  };
}

export const RAW_INCIDENT = {
  id: 'inc1',
  name: 'Incorrect geo location for some users',
  status: 'investigating',
  impact: 'minor',
  shortlink: 'https://www.cloudflarestatus.com/incidents/inc1',
  started_at: '2026-12-18T07:25:49.797Z',
  updated_at: '2026-12-21T15:35:44.060Z',
  incident_updates: [
    { id: 'u1', status: 'investigating', body: 'Estamos investigando.', created_at: '2026-12-21T15:35:44.060Z' },
  ],
};

export function rawCloudflare(): Record<string, unknown> {
  return rawSummary({
    components: [
      { id: 'g1', name: 'Cloudflare Sites and Services', status: 'degraded_performance', group: true, group_id: null },
      { id: 'dc1', name: 'Amsterdam - (AMS)', status: 'partial_outage', group: false, group_id: 'g2' },
      { id: 's1', name: 'Cloudflare Dashboard', status: 'operational', group: false, group_id: null },
    ],
    incidents: [RAW_INCIDENT],
    status: { indicator: 'minor', description: 'Partially Degraded Service' },
  });
}
