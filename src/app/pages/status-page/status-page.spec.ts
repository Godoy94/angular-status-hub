import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PROVIDERS } from '../../data/providers';
import { rawCloudflare, rawSummary } from '../../testing/status-fixtures';
import { AUTO_REFRESH_KEY, AUTO_REFRESH_MS, StatusPageComponent } from './status-page';

describe('StatusPageComponent', () => {
  let fixture: ComponentFixture<StatusPageComponent>;
  let component: StatusPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  const flushAll = (opts: { cloudflareFails?: boolean; allFail?: boolean } = {}) => {
    for (const [i, p] of PROVIDERS.entries()) {
      const req = httpMock.expectOne(p.url);
      if (opts.allFail || (opts.cloudflareFails && i === 1)) {
        req.flush('x', { status: 500, statusText: 'Erro' });
      } else {
        req.flush(i === 1 ? rawCloudflare() : rawSummary());
      }
    }
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [StatusPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(StatusPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    httpMock.verify();
    vi.useRealTimers();
  });

  it('mostra carregamento e depois os três provedores', () => {
    expect(el().textContent).toContain('Carregando status de GitHub, Cloudflare e npm');
    flushAll();
    expect(el().querySelectorAll('.provider').length).toBe(3);
    expect(el().querySelector('h1')?.textContent).toContain('Há degradação em algum provedor');
  });

  it('mostra visão geral operacional quando todos estão bem', () => {
    for (const p of PROVIDERS) httpMock.expectOne(p.url).flush(rawSummary());
    fixture.detectChanges();
    expect(el().querySelector('h1')?.textContent).toContain('Todos os provedores operacionais');
  });

  it('filtra por provedor', () => {
    flushAll();
    component.setFilter('npm');
    fixture.detectChanges();
    const cards = el().querySelectorAll('.provider');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('npm');
  });

  it('lista incidentes ativos e expande as atualizações', () => {
    flushAll();
    const head = el().querySelector('.incident__head') as HTMLButtonElement;
    expect(head.textContent).toContain('Incorrect geo location');
    expect(head.textContent).toContain('Investigando');
    head.click();
    fixture.detectChanges();
    expect(el().querySelector('.incident__body')?.textContent).toContain('Estamos investigando.');
    head.click();
    fixture.detectChanges();
    expect(el().querySelector('.incident__body')).toBeNull();
  });

  it('mostra estado vazio de incidentes quando não há nenhum', () => {
    flushAll();
    component.setFilter('github');
    fixture.detectChanges();
    expect(el().textContent).toContain('Nenhum incidente ativo neste provedor');
  });

  it('mostra somente componentes com problema', () => {
    flushAll();
    component.setFilter('github');
    component.toggleOnlyIssues();
    fixture.detectChanges();
    const names = Array.from(el().querySelectorAll('.provider .component__name')).map((n) => n.textContent);
    expect(names).toEqual(['Actions']);
  });

  it('ordena componentes com problema primeiro', () => {
    flushAll();
    component.setFilter('github');
    fixture.detectChanges();
    expect(el().querySelector('.provider .component__name')?.textContent).toBe('Actions');
  });

  it('mostra grupos de componentes da Cloudflare', () => {
    flushAll();
    component.setFilter('cloudflare');
    fixture.detectChanges();
    expect(el().querySelector('.groups summary')?.textContent).toContain('Grupos de componentes (1)');
  });

  it('isola a falha de um provedor e permite tentar novamente', () => {
    flushAll({ cloudflareFails: true });
    expect(el().querySelectorAll('.provider').length).toBe(3);
    expect(el().querySelector('.provider__error')?.textContent).toContain('Cloudflare');
    (el().querySelector('.provider__error button') as HTMLButtonElement).click();
    flushAll();
    expect(el().querySelector('.provider__error')).toBeNull();
  });

  it('mostra erro geral quando todos os provedores falham', () => {
    flushAll({ allFail: true });
    expect(el().querySelector('.state--error')?.textContent).toContain('Não foi possível consultar nenhum provedor');
    (el().querySelector('.state--error button') as HTMLButtonElement).click();
    flushAll();
    expect(el().querySelectorAll('.provider').length).toBe(3);
  });

  it('atualiza manualmente pelo botão', () => {
    flushAll();
    (Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.includes('Atualizar agora')) as HTMLButtonElement).click();
    flushAll();
    expect(component.lastUpdated()).not.toBeNull();
  });

  it('atualiza automaticamente a cada 60 segundos e permite desativar', () => {
    flushAll();
    vi.useFakeTimers();
    // recria o timer com fake timers ativos
    component.toggleAutoRefresh();
    component.toggleAutoRefresh();
    vi.advanceTimersByTime(AUTO_REFRESH_MS);
    flushAll();
    component.toggleAutoRefresh();
    expect(component.autoRefresh()).toBe(false);
    expect(localStorage.getItem(AUTO_REFRESH_KEY)).toBe('off');
    vi.advanceTimersByTime(AUTO_REFRESH_MS * 2);
    for (const p of PROVIDERS) httpMock.expectNone(p.url);
  });

  it('calcula percentual de componentes operacionais', () => {
    flushAll();
    const github = component.states()[0];
    expect(component.operationalPercent(github)).toBe(66.7);
    expect(component.counts(github)).toEqual({ total: 3, operational: 2, issues: 1 });
  });
});
