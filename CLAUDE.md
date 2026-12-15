# GS Vitaliza — contexto do projeto

Site da **GS Vitaliza Estofados**, higienização de estofados a domicílio em Taboão da Serra/SP. Domínio: `gsvitaliza.com.br`.
Desenvolvedor: Kauan Godoi Soares. Dono da empresa: **Cal** (Carlos Eduardo Godoi Soares), com cerca de 1 ano e meio de experiência em set/2026. Sempre tratar como "Cal" no site.
Todo o conteúdo do site e a comunicação com o usuário são em **português do Brasil**.

## Estado atual (dez/2026)

- **O site novo (Astro) está publicado** em https://gsvitaliza.com.br desde 23/10/2026 (merge do PR #1, `redesign` → `main`), antes da API de avaliações.
- **Carrossel de avaliações no ar desde 15/12/2026** (merge do PR #5, `avaliacoes` → `main`). Na publicação: 80 avaliações no Google, 76 com texto no carrossel, nota 5,0.
- O GitHub Pages publica pelo workflow `.github/workflows/deploy.yml` (Source = GitHub Actions). **Todo push na `main` vai direto para o ar.** Trabalhe sempre em uma branch (`redesign` ou outra) e só mescle na `main` quando o usuário aprovar.
- O repositório é clonado do GitHub numa pasta fora do OneDrive (a cópia antiga no OneDrive foi abandonada). Depois de clonar: `npm install`.
- O site antigo (template Bootstrap) está guardado na tag **`site-antigo`**. Para voltar atrás em emergência: reverter o merge na `main` (`git revert -m 1 <merge>`) ou publicar a partir da tag.
- O site antigo só tinha `/index.html`, que continua existindo no site novo; não foi preciso criar redirecionamentos.

## Comandos

```bash
npm install        # dependências (Node 22+; local usa Node 25)
npm run dev        # http://localhost:4321
npm run build      # gera dist/
npm run preview    # serve dist/ localmente
npx astro check    # checagem de tipos (deve dar 0 erros)
npm run reviews    # busca avaliações do Google (só funciona com as credenciais em variáveis de ambiente)
```

## Estrutura

| Caminho | O quê |
| --- | --- |
| `src/data/site.ts` | **Fonte única dos dados do negócio**: telefone/WhatsApp, e-mail, Instagram, dono, razão social/CNPJ, cidade/UF (sem endereço), cidades atendidas, horários, formas de pagamento, nota e links do Google, Formspree, serviços, "por que escolher", passos do processo e perguntas frequentes. Também `tracking` (IDs do GA4/Google Ads) e `trackingIds` |
| `src/data/results.ts` | Pares de antes/depois (fotos em `src/assets/resultados/`, nomes `<item>-antes` / `<item>-depois`). Cards verticais 3:4, 3 por linha (flex, última linha centralizada). Sem foto, o site mostra um espaço reservado listrado |
| `src/data/reviews.json` | Avaliações do carrossel, nota média (`averageRating`) e total (`totalReviewCount`). **No repositório fica vazio**: quem preenche é o `fetch-reviews.mjs` durante o build no Actions (não é commitado). Nunca inserir avaliações inventadas, nem para teste. Com o arquivo vazio, a seção mostra só o selo e um botão para o perfil no Google |
| `src/components/sections/*.astro` | Seções da home, nesta ordem: Hero, Services, WhyUs, Process, Results, Reviews, About, Faq, BlogTeaser, Contact |
| `src/components/` | Header (pílula flutuante; prop `overlay` só na home), Footer, Icon (SVGs inline), BeforeAfter (comparador), PostCard, FloatButtons (Instagram + WhatsApp flutuantes), Analytics (tag do Google, Consent Mode v2 e conversões), CookieConsent (aviso de cookies) |
| `src/layouts/BaseLayout.astro` | `<head>`, fontes, SEO/OG e dados estruturados `HomeAndConstructionBusiness` (sem rua/CEP: empresa de área de serviço). Props `overlayHeader` (hero escuro) e `noindex` |
| `src/env.d.ts` | Tipos de `window.gsConsent` / `window.gsTrack` / `window.gsOrigem` |
| `src/content/blog/*.md` | Artigos do blog (schema em `src/content.config.ts`: title, description, date, cover, coverAlt, draft) |
| `src/pages/` | `index.astro` (com dados estruturados de FAQ), `blog/index.astro`, `blog/[id].astro`, `404.astro`, `obrigado.astro` (destino do formulário, `noindex`, fora do sitemap), `privacidade.astro` (política LGPD) |
| `src/assets/brand/` | `logo.png` (logo recortada), `cal-recorte.png` (foto do Cal sem fundo, 1180×1656, margens transparentes cortadas; enquadrada no CSS do Hero com `height: 90%`), `hero.jpeg` |
| `src/assets/portfolio/` | Fotos da galeria e dos cards de serviço (`07.jpg`, a cadeirinha rasgada, não é usada de propósito). Card sem foto no objeto `media` de `Services.astro` mostra o ícone grande sobre fundo azul; serviço com `quote` em `site.ts` muda o texto da mensagem do WhatsApp |
| `scripts/fetch-reviews.mjs` | Busca **todas** as avaliações pela API do Perfil da Empresa no Google e grava em `reviews.json` (com nota e total). Descobre sozinho a conta e o local se `GBP_ACCOUNT_ID`/`GBP_LOCATION_ID` não existirem |
| `.github/workflows/deploy.yml` | Build + deploy no GitHub Pages; roda a cada push na `main` e diariamente às 09:00 UTC (para atualizar as avaliações). O job `deploy` só roda na `main`: em outra branch (Run workflow) só o build roda, e o artefato `github-pages` fica para conferência |
| `public/CNAME` | `gsvitaliza.com.br` |
| `public/` (ícones) | Favicon pronto, entregue pelo usuário (`favicon.svg`, `favicon.ico` 16/32/48, `favicon-48x48.png`, `favicon-96x96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-512-maskable.png`) e `site.webmanifest`. Tags no `<head>` do `BaseLayout.astro`; `theme-color` `#123a8f` |

## Convenções e armadilhas

- **CSS com escopo do Astro não alcança elementos de componentes filhos.** Para estilizar o `<img>` gerado por `<Image>` ou o `<svg>` do `<Icon>`, use `:global(img)` / `:global(.classe)`. Esse bug já aconteceu várias vezes.
- `aspect-ratio` num container sem `overflow: hidden` deixa a imagem esticar o container. Use `overflow: hidden` ou imagem `position: absolute; inset: 0`.
- Cores e tokens ficam em `src/styles/global.css` (`--blue-*`, `--header-h: 76px`, etc.). Botões: `.btn--whatsapp`, `--primary`, `--light`, `--ghost`, `--outline`.
- Ícones: adicione novos no objeto `paths` de `Icon.astro` (traço no estilo Lucide; os preenchidos ficam em `filled`).
- Content collections no Astro v7: `glob` vem de `astro/loaders`, `z` de `astro/zod` e `render` de `astro:content`.
- Mantenha nome, telefone, área e horário **iguais ao Perfil da Empresa no Google** (o Google cruza essas informações).
- Fonte Plus Jakarta Sans hospedada no próprio site via `@fontsource/plus-jakarta-sans` (só o subconjunto `latin-*`, pesos 400–800, importados no `BaseLayout`). **Não usar Google Fonts.**
- **Nunca colocar o endereço do Perfil no Google** (é a casa do dono) em nenhum arquivo do repositório (ele é público), nem em página, rodapé ou dados estruturados. Mostrar só "Taboão da Serra/SP" e a área atendida.
- Animação `.reveal` só aparece com JS. Respeite `prefers-reduced-motion`.
- Screenshots com Chrome headless: a janela tem largura mínima de ~500px. Para testar mobile (390px), renderize dentro de um `<iframe>` de 390px, ou use o DevTools Protocol (`Emulation.setDeviceMetricsOverride`), que aceita 390px direto.
- Ao testar o carrossel de avaliações: `[data-next]`/`[data-prev]` também existem no lightbox da galeria (que vem antes na página); use `#avaliacoes [data-next]`. E não use `captureBeyondViewport: true` no print: ele redimensiona a janela, o `scroll-snap` se reajusta e o carrossel "salta" de card.
- Carrossel de avaliações: a inicial do autor fica sempre por baixo da foto; se a foto do Google não carregar, o `<img>` é removido (`onerror`) e a inicial aparece. Com um texto aberto ("Leia mais"), `.carousel__track:has(.is-open)` alinha os cards pelo topo para os outros não esticarem.

## Dados confirmados pelo cliente

- Horário: seg–sex 7h–18h; sáb e dom 7h–14h (o horário de **abertura** no fim de semana foi suposto como 7h).
- Cidades: Taboão da Serra, Osasco, Santo Amaro, Embu das Artes, Itapevi, Cotia e toda a Grande São Paulo.
- Pagamento: crédito, débito, Pix e dinheiro.
- Endereço: Taboão da Serra/SP. O endereço completo do Perfil no Google é a casa do dono e **não fica no repositório** (decisão de out/2026, removido dos arquivos em dez/2026). A empresa é tratada como área de serviço (atende a domicílio).
- Perfil no Google: https://share.google/CQ8j87iS3gHWhDKkn (nota 5,0, 62 avaliações em 23/10/2026). `site.google.rating` e `reviewCount` vêm do `reviews.json` (API); 5,0 e 62 são só a reserva no `site.ts` para quando o arquivo estiver vazio (build local, por exemplo).
- WhatsApp: (11) 97575-1247. Instagram: @gsvitaliza. Formulário: Formspree `mdalegbn`.
- Empresa: MEI. Razão social 62.892.001 Carlos Eduardo Godoi Soares, CNPJ 62.892.001/0001-45 (`site.legalName` / `site.cnpj`). Aparecem só na política de privacidade, no rodapé e nos dados estruturados; no resto do site o dono é sempre "Cal".

## Já recebido do cliente

- Foto do Cal em alta resolução (sem fundo).
- Fotos reais de antes/depois: sofá retrátil, colchão, tapete, poltrona e banco automotivo.

## Pendências (aguardando o cliente)

1. História do Cal para a seção Sobre. Hoje há um texto genérico provisório (sem anos de experiência, cursos ou números) e um `TODO` em `About.astro`.
2. Tempo médio de secagem. A pergunta foi **removida** do FAQ (site e dados estruturados) até haver resposta confirmada; `TODO` em `site.ts`.
3. ✅ Resolvido (23/10/2026): serviços confirmados pelo Cal: sofá, colchões, cabeceiras, bancos automotivos, poltronas e cadeiras, tapetes, carpetes, itens infantis e impermeabilização de estofados. Faltam fotos reais de **cabeceira** e de **carpete** (os cards mostram o ícone sobre fundo azul); a impermeabilização usa a foto `10.jpg` (sofá claro), que é ilustrativa.
4. Diferenciais concretos (garantia, produtos, cursos) e outras perguntas frequentes.
5. Link "Pedir avaliações" do painel do Perfil da Empresa (`site.google.reviewUrl`; hoje aponta para o perfil).
6. ✅ Resolvido (23/10/2026): o endereço fica oculto no site.
7. Atualizar o horário no Perfil do Google para ficar igual ao do site.
8. Temas para o blog.
9. ✅ Resolvido (15/12/2026): API de avaliações aprovada pelo Google.
10. Configurar o Perfil da Empresa como área de serviço e ocultar o endereço (a API já foi aprovada).

## Próximos passos (do lado do Kauan)

**Prioridade agora:**
1. **Google Search Console:** verificar o domínio. Se for pela tag HTML, adicionar a `<meta name="google-site-verification">` no `BaseLayout.astro` (o código vem do Search Console); depois enviar `https://gsvitaliza.com.br/sitemap-index.xml`.

**Pendências técnicas:**
- No Perfil da Empresa no Google, trocar o link do site para `https://gsvitaliza.com.br/?utm_source=google&utm_medium=organic&utm_campaign=perfil` (sem isso a origem "perfil" nunca aparece).
- No GA4, cadastrar `local_botao`, `servico` e `origem` como dimensões personalizadas (escopo de evento).
- Marcar **Enforce HTTPS** em Settings → Pages (estava desligado em 23/10/2026).
- Testar um envio real do formulário (chegada no e-mail pelo Formspree e redirecionamento para `/obrigado/`).
- Ocultar o endereço no Perfil da Empresa no Google (área de serviço); a API já foi aprovada.

## API de avaliações do Google

- **Gratuita**, mas exige aprovação: perfil verificado há mais de 60 dias e formulário "Business Profile API access request" com o número do projeto no Google Cloud.
- Passo a passo combinado: o Cal adiciona o Kauan como Gerente do perfil → projeto no Google Cloud → pedido de acesso → ativar *Google My Business API* (v4, reviews), *My Business Account Management API* e *My Business Business Information API* → OAuth (tela de consentimento Externo, **publicada "Em produção"**, senão o refresh token expira em 7 dias) → refresh token via OAuth Playground com o escopo `https://www.googleapis.com/auth/business.manage` → descobrir o ID da conta e o ID do local.
- **Status (15/12/2026):** acesso **aprovado** (pedido de 23/10/2026, registro 6-9945000041834), cota de 300 requisições por minuto. Tela de consentimento OAuth **"Em produção"**.
- Secrets no GitHub: `GBP_CLIENT_ID`, `GBP_CLIENT_SECRET` e `GBP_REFRESH_TOKEN` **cadastrados** (obrigatórios; sem eles o script não faz nada e sai com código 0). `GBP_ACCOUNT_ID` e `GBP_LOCATION_ID` são **opcionais** e não estão cadastrados: o script lista as contas (Account Management API) e os locais de cada uma (Business Information API, `readMask=name,title`), com paginação, e usa o único local cujo título contém "GS Vitaliza". Zero ou mais de um local = erro (não escolhe sozinho). Se cadastrar, os dois juntos.
- **Nunca pedir nem receber as chaves no chat.** O Kauan cadastra direto nos Secrets; o teste é rodando o workflow (Actions → Deploy → Run workflow).
- O script grava `averageRating` e `totalReviewCount` da API; o `site.ts` usa esses valores em `site.google.rating` (arredondada a uma casa) e `reviewCount`, e daí Hero, selo das avaliações, Sobre, "por que escolher" e dados estruturados (`AggregateRating`).
- O script ignora avaliações sem texto (só estrelas) e descarta as de nota desconhecida (nunca supõe 5 estrelas). Não filtra por nota.
- Falha temporária (429, 5xx, rede): até 4 tentativas (espera de 5, 20 e 60 s). Se ainda falhar, sai com código 1: o build para e o site no ar continua como está.
- **Repositório e logs são públicos:** o script nunca imprime tokens, IDs, endereço, nomes ou respostas da API. Erros mostram só etapa, código HTTP e mensagem curta (sequências longas de dígitos mascaradas).
- O GitHub desativa agendamentos (`schedule`) de repositórios públicos após 60 dias sem atividade no repositório. O job `keepalive` do `deploy.yml` roda só no evento `schedule` (com `actions: write` só nele e `continue-on-error`, sem afetar o deploy) e executa `gh workflow enable deploy.yml`. **O GitHub não garante que isso zere a contagem dos 60 dias**: é a técnica usada pela comunidade, não documentada. Se as avaliações pararem de atualizar, ver Actions → Deploy → "Enable workflow".

## Google Ads

O site novo existe para receber tráfego de anúncios do Google Ads depois da publicação. Priorize conversão (botões de orçamento visíveis, WhatsApp, velocidade) em toda mudança.

- IDs em `tracking` (`src/data/site.ts`). **Vazios = nenhum script do Google, nenhum aviso de cookies e nenhum link "Preferências de cookies".**
- **Status (23/10/2026):** IDs preenchidos. GA4 `G-2TEQ6JB86T`; Google Ads `AW-18241594151`, com rótulos para `form`, `whatsapp`, `phone` e `email` (o `send_to` é montado como `AW-18241594151/<rótulo>`). Testado no Chrome headless com as requisições ao Google bloqueadas, para não gerar conversões falsas na conta.
- Consent Mode v2, modo avançado: `ad_storage`, `ad_user_data`, `ad_personalization` e `analytics_storage` começam `denied` antes da tag; `ads_data_redaction` e `url_passthrough` ligados. A escolha fica no `localStorage` (`gs-consent`). O aviso (`CookieConsent.astro`) é um cartão no canto inferior esquerdo no desktop e uma barra no rodapé da tela no celular, com espaço à direita para os botões flutuantes; testado em 390×844 sem cobrir o botão "Solicitar orçamento gratuito" do hero.
- `Analytics.astro` carrega a tag do Google (gtag) e conta como conversão: clique em link `wa.me` (`whatsapp`), `tel:` (`phone`), `mailto:` (`email`) e a visita a `/obrigado` (`form`). Cada um dispara `generate_lead` no GA4 (uma vez por clique) e, se houver rótulo em `tracking.conversions`, a conversão do Ads.
- Parâmetros do `generate_lead`: `method` (`whatsapp`, `phone`, `email`, `form`), `origem` (`anuncio`, `perfil` ou `site`, de `window.gsOrigem.tipo`), `local_botao` (vem do `data-local` mais próximo do link: `hero`, `menu`, `flutuante`, `servicos`, `processo`, `sobre`, `duvidas`, `contato`, `rodape`, `blog`, `404`, `obrigado`, `privacidade`; sem marcação = `outro`; o formulário manda `contato`) e `servico` (o `data-servico` dos cards de serviço, ex.: `sofas`). **Área nova com botão de contato precisa de `data-local`.** Para aparecerem nos relatórios do GA4, `local_botao` e `servico` precisam estar cadastrados como dimensões personalizadas (escopo de evento).
- **Origem da visita, sem cookies:** o primeiro script do `Analytics.astro` (roda mesmo sem IDs em `tracking`) lê `gclid`, `gbraid`, `wbraid` e as UTMs da URL e guarda no `sessionStorage` (`gs-origem`), valendo para a sessão inteira ao navegar entre páginas; se o `sessionStorage` falhar, vale só a URL atual. Expõe `window.gsOrigem = { params, tipo }`. Tipos: **`anuncio`** = `gclid`, `gbraid` ou `wbraid` com valor, ou `utm_medium=cpc`; **`perfil`** = `utm_campaign=perfil` (link do Perfil da Empresa no Google); **`site`** = o resto (sem diferenciar maiúsculas). **O anúncio tem prioridade:** com anúncio guardado na sessão, uma visita posterior com outra origem (perfil ou outras UTMs) não o substitui, nem na mensagem nem no `origem` do formulário; um anúncio novo substitui o perfil.
- **Mensagem do WhatsApp por origem:** os links de contato usam `whatsappQuote(item)` ou `whatsappAttrs(normal, anuncio, perfil)` de `site.ts`. O `href` sai do build com "Olá! Vim pelo site..." (funciona sem JS); `data-wa-ad` guarda "Olá! Vi o anúncio de vocês no Google..." e `data-wa-perfil` guarda "Olá! Vi o perfil de vocês no Google..."; o script troca o `href` conforme o tipo. **O site do Perfil da Empresa no Google deve apontar para `https://gsvitaliza.com.br/?utm_source=google&utm_medium=organic&utm_campaign=perfil`** (só `utm_campaign=perfil` importa para a mensagem). A mensagem nunca leva gclid nem outro código. O link da política de privacidade (`whatsappLink` puro, sem `data-wa-ad`) não muda. Motivo (dez/2026): o Google Ads registrou 199 cliques e o GA4 só 4 sessões de Paid Search, porque quem recusa ou ignora os cookies quase não aparece; a mensagem permite contar no WhatsApp quem veio de anúncio.
- O formulário envia via `fetch` ao Formspree e redireciona para `/obrigado/`. O campo oculto `origem` leva `window.gsOrigem.params` (`gclid`/`gbraid`/`wbraid`/UTMs) ou `direto`.
- Para trocar ou adicionar uma conversão: criar as ações de conversão no Google Ads (tipo "Site", configuração manual com código), copiar o `AW-...` e os rótulos para `tracking`; opcionalmente criar a propriedade GA4 (`G-...`) e vincular ao Ads.
- A política de privacidade (`/privacidade`) lista os dados coletados (campos do formulário, `origem`) e os fornecedores (Formspree, Google Analytics/Ads/Perfil da Empresa, Meta/WhatsApp, CRM, GitHub Pages, Cloudflare) e descreve o aviso de cookies. Atualize a política e a data dela se mudar o formulário ou entrar outra ferramenta.
- **Cloudflare (fora do repositório):** o domínio passa pela Cloudflare (`Server: cloudflare`), que injeta no site no ar a proteção de e-mail (`mailto:` vira `/cdn-cgi/l/email-protection#...` no HTML e o `email-decode.min.js` desfaz no navegador; o clique no e-mail continua contando) e o **Cloudflare Web Analytics** (`static.cloudflareinsights.com/beacon.min.js`, injetado pelo navegador, então não aparece no HTML baixado por `curl`). O Web Analytics fica ligado de propósito (conta visitas sem cookies, inclusive de quem recusa o aviso) e está na política. Conferido em 15/12/2026: uma visita comum não grava cookie, `localStorage` nem `sessionStorage` da Cloudflare. **Se ligar Bot Fight Mode, desafios ou outro recurso que grave cookie (`__cf_bm`, `cf_clearance`...), revise a política**, que diz que a visita comum não recebe cookies da Cloudflare.

## Publicação

1. **Settings → Pages → Source = GitHub Actions** (já configurado; antes era "Deploy from a branch", que serviria o código-fonte).
2. Mudanças entram no ar ao mesclar na `main` (via PR). O workflow publica em 1 a 2 minutos.
3. **Enforce HTTPS** em Settings → Pages deve ficar marcado (a política de privacidade promete HTTPS).
4. Atualização manual das avaliações: **Actions → Deploy → Run workflow** (o `deploy.yml` tem `workflow_dispatch`); ele também roda todo dia às 09:00 UTC.
5. O DNS **não muda**: o domínio já aponta para o GitHub Pages deste repositório e o `CNAME` está em `public/`.

## Git

- Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Só fazer commit ou push quando o usuário pedir. Push na `main` publica o site.
