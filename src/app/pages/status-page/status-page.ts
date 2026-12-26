import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, interval } from 'rxjs';
import { PROVIDERS } from '../../data/providers';
import { ProviderId, ProviderState } from '../../models/status.models';
import { StatusService } from '../../services/status.service';
import {
  componentLabel,
  componentSeverity,
  formatDateTime,
  groupComponents,
  impactLabel,
  incidentStatusLabel,
  indicatorLabel,
  indicatorSeverity,
  overallStatus,
  relativeTime,
  sortComponentsBySeverity,
  topLevelComponents,
} from '../../utils/status-utils';

export const AUTO_REFRESH_MS = 60_000;
export const AUTO_REFRESH_KEY = 'status-hub:auto-refresh';

function readAuto(): boolean {
  try {
    return localStorage.getItem(AUTO_REFRESH_KEY) !== 'off';
  } catch {
    return true;
  }
}

@Component({
  selector: 'app-status-page',
  templateUrl: './status-page.html',
  styleUrl: './status-page.scss',
})
export class StatusPageComponent implements OnInit {
  private readonly api = inject(StatusService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private timer?: Subscription;

  readonly providers = PROVIDERS;
  readonly states = signal<ProviderState[]>([]);
  readonly loading = signal(false);
  readonly lastUpdated = signal<Date | null>(null);
  readonly filter = signal<ProviderId | 'all'>('all');
  readonly autoRefresh = signal(readAuto());
  readonly onlyIssues = signal(false);
  readonly expandedIncident = signal<string | null>(null);
  readonly now = signal(Date.now());

  readonly componentLabel = componentLabel;
  readonly componentSeverity = componentSeverity;
  readonly indicatorLabel = indicatorLabel;
  readonly indicatorSeverity = indicatorSeverity;
  readonly incidentStatusLabel = incidentStatusLabel;
  readonly impactLabel = impactLabel;
  readonly formatDateTime = formatDateTime;
  readonly relativeTime = relativeTime;

  readonly overall = computed(() => overallStatus(this.states()));

  readonly allFailed = computed(
    () => this.states().length > 0 && this.states().every((s) => s.error !== null),
  );

  readonly visibleStates = computed(() =>
    this.filter() === 'all' ? this.states() : this.states().filter((s) => s.provider.id === this.filter()),
  );

  readonly incidents = computed(() =>
    this.visibleStates()
      .flatMap((s) => (s.summary ? s.summary.incidents.map((i) => ({ ...i, provider: s.provider })) : []))
      .sort((a, b) => Date.parse(b.updatedAt ?? '') - Date.parse(a.updatedAt ?? '') || 0),
  );

  readonly maintenances = computed(() =>
    this.visibleStates().flatMap((s) =>
      s.summary ? s.summary.maintenances.map((m) => ({ ...m, provider: s.provider })) : [],
    ),
  );

  ngOnInit(): void {
    this.refresh();
    this.configureTimer();
    this.destroyRef.onDestroy(() => {
      this.timer?.unsubscribe();
      this.request?.unsubscribe();
    });
  }

  refresh(): void {
    this.loading.set(true);
    this.request?.unsubscribe();
    this.request = this.api
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((states) => {
        this.states.set(states);
        this.loading.set(false);
        this.lastUpdated.set(new Date());
        this.now.set(Date.now());
      });
  }

  setFilter(id: ProviderId | 'all'): void {
    this.filter.set(id);
  }

  toggleAutoRefresh(): void {
    this.autoRefresh.update((v) => !v);
    try {
      localStorage.setItem(AUTO_REFRESH_KEY, this.autoRefresh() ? 'on' : 'off');
    } catch {
      // armazenamento indisponível
    }
    this.configureTimer();
  }

  toggleOnlyIssues(): void {
    this.onlyIssues.update((v) => !v);
  }

  toggleIncident(id: string): void {
    this.expandedIncident.set(this.expandedIncident() === id ? null : id);
  }

  componentsOf(state: ProviderState) {
    if (!state.summary) return [];
    const top = topLevelComponents(state.summary.components);
    const base = top.length ? top : groupComponents(state.summary.components);
    const list = this.onlyIssues() ? base.filter((c) => c.status !== 'operational') : base;
    return sortComponentsBySeverity(list);
  }

  groupsOf(state: ProviderState) {
    if (!state.summary) return [];
    const groups = groupComponents(state.summary.components);
    const top = topLevelComponents(state.summary.components);
    if (!top.length) return [];
    return this.onlyIssues() ? groups.filter((g) => g.status !== 'operational') : groups;
  }

  counts(state: ProviderState) {
    const comps = state.summary ? state.summary.components.filter((c) => !c.group) : [];
    return {
      total: comps.length,
      operational: comps.filter((c) => c.status === 'operational').length,
      issues: comps.filter((c) => c.status !== 'operational').length,
    };
  }

  operationalPercent(state: ProviderState): number {
    const c = this.counts(state);
    return c.total ? Math.round((c.operational / c.total) * 1000) / 10 : 0;
  }

  private configureTimer(): void {
    this.timer?.unsubscribe();
    if (!this.autoRefresh()) return;
    this.timer = interval(AUTO_REFRESH_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refresh());
  }
}
