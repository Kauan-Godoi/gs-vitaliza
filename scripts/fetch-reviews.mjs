// Busca TODAS as avaliações do Perfil da Empresa no Google e grava em src/data/reviews.json,
// junto com a nota média (averageRating) e o total de avaliações (totalReviewCount).
//
// Variáveis de ambiente (GitHub Secrets):
//   GBP_CLIENT_ID, GBP_CLIENT_SECRET, GBP_REFRESH_TOKEN  -> obrigatórias (OAuth da conta gerente do perfil)
//   GBP_ACCOUNT_ID, GBP_LOCATION_ID                      -> opcionais; sem elas o script descobre o local
//                                                           cujo título contém "GS Vitaliza"
//
// Sem as três credenciais OAuth o script não faz nada e o site usa o reviews.json atual.
// Em qualquer erro o script sai com código 1: o build para e o site no ar continua como está.
//
// O repositório e os logs do Actions são públicos: nunca imprimir tokens, IDs, endereço,
// nomes de autores ou respostas da API. Os erros mostram só a etapa, o código HTTP e a mensagem curta.
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const OUTPUT = new URL('../src/data/reviews.json', import.meta.url);
const STARS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const LOCATION_TITLE = 'gs vitaliza';
const MAX_ATTEMPTS = 4;

const env = (name) => process.env[name]?.trim() || '';
const CLIENT_ID = env('GBP_CLIENT_ID');
const CLIENT_SECRET = env('GBP_CLIENT_SECRET');
const REFRESH_TOKEN = env('GBP_REFRESH_TOKEN');
const ACCOUNT_ID = env('GBP_ACCOUNT_ID');
const LOCATION_ID = env('GBP_LOCATION_ID');


class StepError extends Error {
  constructor(step, status, detail) {
    super(`${step} falhou${status ? ` (HTTP ${status})` : ''}${detail ? `: ${detail}` : ''}`);
  }
}

// Mensagem curta e sem dados sensíveis: corta o tamanho e mascara sequências longas de dígitos (IDs).
function shortMessage(text) {
  return String(text ?? '')
    .replace(/\d{6,}/g, '[…]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

async function errorDetail(res) {
  try {
    const body = await res.json();
    // Google APIs: { error: { message } }; OAuth: { error, error_description }
    return shortMessage(body?.error?.message ?? body?.error_description ?? body?.error?.status ?? body?.error);
  } catch {
    return '';
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const retryable = (status) => status === 429 || status >= 500;

// fetch com novas tentativas em falhas temporárias (429, 5xx e erros de rede).
async function request(step, url, init = {}) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
    } catch (err) {
      if (attempt >= MAX_ATTEMPTS) throw new StepError(step, 0, `erro de rede (${shortMessage(err?.name)})`);
      await wait(step, attempt, 'erro de rede');
      continue;
    }
    if (res.ok) return res.json();
    if (retryable(res.status) && attempt < MAX_ATTEMPTS) {
      await res.body?.cancel();
      await wait(step, attempt, `HTTP ${res.status}`);
      continue;
    }
    throw new StepError(step, res.status, await errorDetail(res));
  }
}

async function wait(step, attempt, reason) {
  // 5 s, 20 s, 60 s: as cotas da API são por minuto.
  const ms = [5_000, 20_000, 60_000][attempt - 1] ?? 60_000;
  console.log(`fetch-reviews: ${step}: ${reason}, nova tentativa em ${ms / 1000} s (${attempt + 1}/${MAX_ATTEMPTS}).`);
  await sleep(ms);
}

async function getAccessToken() {
  const data = await request('Token OAuth', 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!data.access_token) throw new StepError('Token OAuth', 0, 'resposta sem access_token');
  return data.access_token;
}

// Percorre todas as páginas de uma listagem da API.
async function listAll(step, token, baseUrl, key) {
  const items = [];
  let pageToken = '';
  do {
    const url = new URL(baseUrl);
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const data = await request(step, url, { headers: { Authorization: `Bearer ${token}` } });
    items.push(...(data[key] ?? []));
    pageToken = data.nextPageToken ?? '';
  } while (pageToken);
  return items;
}

// Descobre "accounts/X/locations/Y" do local cujo título contém "GS Vitaliza".
async function discoverLocation(token) {
  const accounts = await listAll(
    'Listar contas',
    token,
    'https://mybusinessaccountmanagement.googleapis.com/v1/accounts?pageSize=20',
    'accounts',
  );
  if (accounts.length === 0) throw new StepError('Listar contas', 0, 'nenhuma conta acessível com estas credenciais');

  // O mesmo local pode aparecer em mais de uma conta (conta pessoal e grupo de locais, por exemplo):
  // conta uma vez só, pelo loc.name, e usa a primeira conta em que apareceu.
  const matches = new Map();
  for (const account of accounts) {
    const locations = await listAll(
      'Listar locais',
      token,
      `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title&pageSize=100`,
      'locations',
    );
    for (const loc of locations) {
      if (String(loc.title ?? '').toLowerCase().includes(LOCATION_TITLE) && !matches.has(loc.name)) {
        matches.set(loc.name, `${account.name}/${loc.name}`);
      }
    }
  }

  if (matches.size !== 1) {
    throw new StepError(
      'Descobrir local',
      0,
      matches.size === 0
        ? `nenhum local com "GS Vitaliza" no título (${accounts.length} conta(s) verificada(s))`
        : `${matches.size} locais diferentes com "GS Vitaliza" no título; defina GBP_ACCOUNT_ID e GBP_LOCATION_ID`,
    );
  }
  return [...matches.values()][0];
}

function resolveConfiguredLocation() {
  if (!ACCOUNT_ID && !LOCATION_ID) return null;
  if (!ACCOUNT_ID || !LOCATION_ID) {
    throw new StepError('Configuração', 0, 'defina GBP_ACCOUNT_ID e GBP_LOCATION_ID juntos, ou nenhum dos dois');
  }
  const id = (v, prefix) => v.replace(new RegExp(`^${prefix}/`), '');
  return `accounts/${id(ACCOUNT_ID, 'accounts')}/locations/${id(LOCATION_ID, 'locations')}`;
}

async function fetchReviews(token, locationPath) {
  const all = [];
  let averageRating = null;
  let totalReviewCount = null;
  let pageToken = '';
  do {
    const url = new URL(`https://mybusiness.googleapis.com/v4/${locationPath}/reviews`);
    url.searchParams.set('pageSize', '50');
    url.searchParams.set('orderBy', 'updateTime desc');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const data = await request('Buscar avaliações', url, { headers: { Authorization: `Bearer ${token}` } });
    all.push(...(data.reviews ?? []));
    averageRating ??= typeof data.averageRating === 'number' ? data.averageRating : null;
    totalReviewCount ??= typeof data.totalReviewCount === 'number' ? data.totalReviewCount : null;
    pageToken = data.nextPageToken ?? '';
  } while (pageToken);
  return { all, averageRating, totalReviewCount };
}

// O Google anexa a tradução automática ao comentário; mantemos só o original.
// Dois formatos:
//   "texto (Translated by Google) tradução"            -> o que vem antes da marca
//   "(Translated by Google) tradução (Original) texto" -> o que vem depois de "(Original)"
export function cleanText(comment) {
  let text = String(comment ?? '');
  const original = text.lastIndexOf('(Original)');
  if (original !== -1) text = text.slice(original + '(Original)'.length);
  return text.split('(Translated by Google)')[0].trim();
}

async function main() {
  const token = await getAccessToken();
  const locationPath = resolveConfiguredLocation() ?? (await discoverLocation(token));
  const { all, averageRating, totalReviewCount } = await fetchReviews(token, locationPath);

  let unknownRating = 0;
  const reviews = [];
  for (const r of all) {
    const text = cleanText(r.comment);
    // Avaliações só com estrelas (sem texto) não rendem um card legível.
    if (!text) continue;
    const rating = STARS[r.starRating];
    // Nota desconhecida: descarta em vez de supor 5 estrelas.
    if (!rating) {
      unknownRating++;
      continue;
    }
    reviews.push({
      author: r.reviewer?.displayName?.trim() || 'Cliente Google',
      photo: r.reviewer?.profilePhotoUrl || null,
      rating,
      text,
      date: r.createTime,
    });
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    averageRating,
    totalReviewCount,
    reviews,
  };
  await writeFile(OUTPUT, JSON.stringify(payload, null, 2) + '\n');

  const below5All = all.filter((r) => STARS[r.starRating] && STARS[r.starRating] < 5).length;
  const below5Text = reviews.filter((r) => r.rating < 5).length;
  console.log(
    `fetch-reviews: ${all.length} avaliações recebidas (total no perfil: ${totalReviewCount ?? '?'}), ` +
      `${reviews.length} com texto salvas, nota média ${averageRating ?? '?'}, ` +
      `${below5All} com menos de 5 estrelas (${below5Text} delas com texto), ` +
      `${unknownRating} com texto descartadas por nota desconhecida.`,
  );
}

// Roda só quando executado direto (npm run reviews); importar o módulo não faz chamadas.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    console.log('fetch-reviews: credenciais OAuth ausentes, mantendo src/data/reviews.json atual.');
    process.exit(0);
  }
  main().catch((err) => {
    // Só a mensagem montada por StepError (etapa, HTTP e texto curto); nunca o objeto inteiro.
    const msg = err instanceof StepError ? err.message : `erro inesperado (${shortMessage(err?.name)})`;
    console.error(`fetch-reviews: ${msg}`);
    process.exit(1);
  });
}
