import { ProviderDef } from '../models/status.models';

export const PROVIDERS: ProviderDef[] = [
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://www.githubstatus.com/api/v2/summary.json',
    icon: '🐙',
    category: 'Código e CI/CD',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    url: 'https://www.cloudflarestatus.com/api/v2/summary.json',
    icon: '☁️',
    category: 'CDN, DNS e edge',
  },
  {
    id: 'npm',
    name: 'npm',
    url: 'https://status.npmjs.org/api/v2/summary.json',
    icon: '📦',
    category: 'Registro de pacotes',
  },
];
