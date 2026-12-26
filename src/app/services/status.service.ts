import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { PROVIDERS } from '../data/providers';
import { ProviderDef, ProviderState } from '../models/status.models';
import { mapSummary } from '../utils/status-utils';

@Injectable({ providedIn: 'root' })
export class StatusService {
  private readonly http = inject(HttpClient);

  getProvider(provider: ProviderDef): Observable<ProviderState> {
    return this.http.get<unknown>(provider.url).pipe(
      map((raw) => ({ provider, summary: mapSummary(provider, raw), error: null })),
      catchError(() =>
        of<ProviderState>({
          provider,
          summary: null,
          error: 'Não foi possível consultar o status do ' + provider.name + '.',
        }),
      ),
    );
  }

  /** Consulta todos os provedores em paralelo; a falha de um não derruba os demais. */
  getAll(providers: ProviderDef[] = PROVIDERS): Observable<ProviderState[]> {
    return forkJoin(providers.map((p) => this.getProvider(p)));
  }
}
