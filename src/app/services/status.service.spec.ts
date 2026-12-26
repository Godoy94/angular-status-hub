import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PROVIDERS } from '../data/providers';
import { ProviderState } from '../models/status.models';
import { rawCloudflare, rawSummary } from '../testing/status-fixtures';
import { StatusService } from './status.service';

describe('StatusService', () => {
  let service: StatusService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(StatusService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('consulta o endpoint summary.json do provedor', () => {
    let state: ProviderState | null = null;
    service.getProvider(PROVIDERS[0]).subscribe((s) => (state = s));
    httpMock.expectOne('https://www.githubstatus.com/api/v2/summary.json').flush(rawSummary());
    expect(state!.summary?.components.length).toBe(3);
    expect(state!.error).toBeNull();
  });

  it('converte falha HTTP em estado de erro sem lançar exceção', () => {
    let state: ProviderState | null = null;
    service.getProvider(PROVIDERS[2]).subscribe((s) => (state = s));
    httpMock.expectOne(PROVIDERS[2].url).flush('x', { status: 503, statusText: 'Indisponível' });
    expect(state!.summary).toBeNull();
    expect(state!.error).toContain('npm');
  });

  it('consulta todos os provedores em paralelo e isola falhas', () => {
    let states: ProviderState[] = [];
    service.getAll().subscribe((s) => (states = s));
    httpMock.expectOne(PROVIDERS[0].url).flush(rawSummary());
    httpMock.expectOne(PROVIDERS[1].url).flush(rawCloudflare());
    httpMock.expectOne(PROVIDERS[2].url).error(new ProgressEvent('erro'));
    expect(states.map((s) => s.provider.id)).toEqual(['github', 'cloudflare', 'npm']);
    expect(states[1].summary?.incidents.length).toBe(1);
    expect(states[2].error).not.toBeNull();
  });
});
