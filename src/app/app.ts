import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <header class="site-header">
      <div class="site-header__inner">
        <div class="brand">
          <span class="brand__logo" aria-hidden="true">🛰️</span>
          <span>
            <strong>Status Hub</strong>
            <small>Status de infraestrutura cloud e dev · Statuspage APIs</small>
          </span>
        </div>
        <span class="site-header__pill">GitHub · Cloudflare · npm</span>
      </div>
    </header>
    <router-outlet />
    <footer class="site-footer">
      <p>
        Dados públicos das páginas de status do
        <a href="https://www.githubstatus.com/" target="_blank" rel="noopener">GitHub</a>,
        <a href="https://www.cloudflarestatus.com/" target="_blank" rel="noopener">Cloudflare</a> e
        <a href="https://status.npmjs.org/" target="_blank" rel="noopener">npm</a>. Projeto de portfólio sem vínculo oficial.
      </p>
    </footer>
  `,
  styles: `
    .site-header {
      border-bottom: 1px solid var(--border);
      background: rgba(11, 16, 32, 0.7);
      backdrop-filter: blur(8px);
    }
    .site-header__inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand strong {
      display: block;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.35rem;
      line-height: 1.1;
    }
    .brand small {
      color: var(--muted);
      font-size: 0.8rem;
    }
    .brand__logo {
      font-size: 2rem;
    }
    .site-header__pill {
      color: var(--accent);
      font-weight: 600;
      border: 1px solid var(--border);
      background: var(--accent-soft);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.85rem;
    }
    .site-footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.85rem;
      padding: 20px;
      border-top: 1px solid var(--border);
      margin-top: 30px;
    }
  `,
})
export class App {}
