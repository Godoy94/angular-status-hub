import { PROVIDERS } from '../data/providers';
import { ProviderState } from '../models/status.models';
import { rawCloudflare, rawSummary } from '../testing/status-fixtures';
import {
  componentLabel,
  componentSeverity,
  formatDateTime,
  groupComponents,
  impactLabel,
  incidentStatusLabel,
  indicatorLabel,
  indicatorSeverity,
  mapSummary,
  overallStatus,
  relativeTime,
  sortComponentsBySeverity,
  topLevelComponents,
} from './status-utils';

const github = PROVIDERS[0];

describe('status-utils', () => {
  it('mapeia o resumo de um provedor', () => {
    const s = mapSummary(github, rawSummary());
    expect(s.indicator).toBe('none');
    expect(s.components.length).toBe(3);
    expect(s.updatedAt).toBe('2026-12-26T17:09:15.166Z');
  });

  it('tolera respostas vazias ou malformadas', () => {
    const s = mapSummary(github, null);
    expect(s.components).toEqual([]);
    expect(s.indicator).toBe('none');
    const s2 = mapSummary(github, { components: [{ name: 'sem id' }, 'x'], incidents: [{}] });
    expect(s2.components).toEqual([]);
    expect(s2.incidents).toEqual([]);
  });

  it('mapeia incidentes e suas atualizações', () => {
    const s = mapSummary(PROVIDERS[1], rawCloudflare());
    expect(s.incidents[0].name).toContain('geo location');
    expect(s.incidents[0].updates[0].body).toBe('Estamos investigando.');
  });

  it('separa componentes de topo e grupos', () => {
    const s = mapSummary(PROVIDERS[1], rawCloudflare());
    expect(topLevelComponents(s.components).map((c) => c.name)).toEqual(['Cloudflare Dashboard']);
    expect(groupComponents(s.components).map((c) => c.name)).toEqual(['Cloudflare Sites and Services']);
  });

  it('classifica severidade de componentes e indicadores', () => {
    expect(componentSeverity('operational')).toBe('ok');
    expect(componentSeverity('degraded_performance')).toBe('warn');
    expect(componentSeverity('major_outage')).toBe('bad');
    expect(componentSeverity('under_maintenance')).toBe('maint');
    expect(componentSeverity('???')).toBe('unknown');
    expect(indicatorSeverity('minor')).toBe('warn');
    expect(indicatorSeverity('critical')).toBe('bad');
    expect(indicatorSeverity('maintenance')).toBe('maint');
  });

  it('traduz rótulos para pt-BR', () => {
    expect(componentLabel('partial_outage')).toBe('Interrupção parcial');
    expect(componentLabel('custom')).toBe('custom');
    expect(indicatorLabel('none')).toBe('Todos os sistemas operacionais');
    expect(indicatorLabel('x')).toBe('Status desconhecido');
    expect(incidentStatusLabel('monitoring')).toBe('Monitorando');
    expect(impactLabel('major')).toBe('Maior');
  });

  it('calcula o status geral pelo pior provedor', () => {
    const ok: ProviderState = { provider: github, summary: mapSummary(github, rawSummary()), error: null };
    const minor: ProviderState = { provider: PROVIDERS[1], summary: mapSummary(PROVIDERS[1], rawCloudflare()), error: null };
    const failed: ProviderState = { provider: PROVIDERS[2], summary: null, error: 'falhou' };
    const overall = overallStatus([ok, minor, failed]);
    expect(overall.severity).toBe('warn');
    expect(overall.incidents).toBe(1);
    expect(overall.affectedComponents).toBe(2);
    expect(overall.providersDown).toBe(1);
    expect(overallStatus([ok]).label).toBe('Todos os provedores operacionais');
    expect(overallStatus([]).severity).toBe('unknown');
  });

  it('ordena componentes pelos mais afetados primeiro', () => {
    const s = mapSummary(github, rawSummary());
    expect(sortComponentsBySeverity(s.components)[0].name).toBe('Actions');
  });

  it('formata datas e tempo relativo', () => {
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime('2026-12-26T17:09:15.166Z')).toMatch(/26\/12\/2026/);
    const now = Date.parse('2026-12-26T18:00:00Z');
    expect(relativeTime('2026-12-26T17:55:00Z', now)).toBe('há 5 min');
    expect(relativeTime('2026-12-26T15:00:00Z', now)).toBe('há 3 h');
    expect(relativeTime('2026-12-24T18:00:00Z', now)).toBe('há 2 dias');
    expect(relativeTime('2026-12-26T17:59:40Z', now)).toBe('agora mesmo');
    expect(relativeTime(null, now)).toBe('—');
  });
});
