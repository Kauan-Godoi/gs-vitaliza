// Dados centrais do negócio. Mantenha iguais ao Perfil da Empresa no Google
// (nome, telefone, área e horário) — o Google cruza essas informações.
import reviewsJson from './reviews.json';

const reviewsData = reviewsJson as { averageRating?: number | null; totalReviewCount?: number | null };

// Nota com uma casa decimal (o Google exibe assim); reserva se o JSON ainda estiver vazio.
const googleRating =
  typeof reviewsData.averageRating === 'number' && reviewsData.averageRating > 0
    ? Math.round(reviewsData.averageRating * 10) / 10
    : 5.0;
const googleReviewCount =
  typeof reviewsData.totalReviewCount === 'number' && reviewsData.totalReviewCount > 0
    ? reviewsData.totalReviewCount
    : 62;

export const site = {
  name: 'GS Vitaliza Estofados',
  shortName: 'GS Vitaliza',
  // MEI do Cal. Usados só na política de privacidade, no rodapé e nos dados estruturados.
  legalName: '62.892.001 Carlos Eduardo Godoi Soares',
  cnpj: '62.892.001/0001-45',
  url: 'https://gsvitaliza.com.br',
  description:
    'Higienização e impermeabilização de sofás, colchões, poltronas, tapetes, carpetes e bancos automotivos a domicílio em Taboão da Serra e região.',
  phoneDisplay: '(11) 97575-1247',
  phoneE164: '+5511975751247',
  email: 'adm@gsvitaliza.com.br',
  whatsappNumber: '5511975751247',
  instagram: 'https://www.instagram.com/gsvitaliza',
  instagramHandle: '@gsvitaliza',
  owner: { name: 'Cal', fullName: 'Carlos Eduardo Godoi Soares', experience: '1 ano e meio' },
  // Empresa de área de serviço (atende a domicílio): só cidade/UF, nunca endereço completo.
  city: 'Taboão da Serra',
  region: 'SP',
  areaServed: ['Taboão da Serra', 'Osasco', 'Santo Amaro', 'Embu das Artes', 'Itapevi', 'Cotia'],
  areaServedSummary: 'Taboão da Serra, Osasco, Santo Amaro, Embu das Artes, Itapevi, Cotia e toda a Grande São Paulo',
  openingHours: [
    { label: 'Segunda a sexta', short: 'Seg a sex', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:00', closes: '18:00' },
    { label: 'Sábado e domingo', short: 'Sáb e dom', days: ['Saturday', 'Sunday'], opens: '07:00', closes: '14:00' },
  ],
  paymentMethods: ['Crédito', 'Débito', 'Pix', 'Dinheiro'],
  google: {
    // Vêm de reviews.json (API do Perfil da Empresa, atualizado a cada build).
    // Reserva: 5,0 e 62, conferidos no perfil em 23/10/2026, usados se a API ainda não preencheu o arquivo.
    rating: googleRating,
    reviewCount: googleReviewCount,
    profileUrl: 'https://share.google/CQ8j87iS3gHWhDKkn',
    // TODO: link "Pedir avaliações" do painel business.google.com (g.page/r/.../review).
    reviewUrl: 'https://share.google/CQ8j87iS3gHWhDKkn',
  },
  formspree: 'https://formspree.io/f/mdalegbn',
};

// Google Analytics 4 e Google Ads. Com os IDs vazios, nenhum script de rastreamento é carregado.
// Preencha quando as contas estiverem criadas (ver "Google Ads" no CLAUDE.md).
export const tracking = {
  /** ID da métrica do Google Analytics 4 (ex.: 'G-XXXXXXXXXX'). */
  ga4Id: 'G-2TEQ6JB86T',
  /** ID da conta do Google Ads (ex.: 'AW-123456789'). */
  googleAdsId: 'AW-18241594151',
  /** Rótulos das ações de conversão do Google Ads: a parte depois da barra em 'AW-123456789/AbC-dEfG'. */
  conversions: {
    whatsapp: '4ittCP_Sm6cdEKfGovpD',
    phone: 'JoobCILTm6cdEKfGovpD',
    email: 'RiyDCI6Vo6cdEKfGovpD',
    form: 'P-QTCPzSm6cdEKfGovpD',
  },
};

/** IDs preenchidos em `tracking`. Vazio = sem tag do Google e sem aviso de cookies. */
export const trackingIds = [tracking.googleAdsId, tracking.ga4Id].filter(Boolean);

export function whatsappLink(message = 'Olá! Vim pelo site e gostaria de um orçamento de higienização.') {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Atributos de um link de WhatsApp com três versões da mensagem: `href` com a mensagem normal ("Vim pelo site"),
 * que funciona sem JavaScript; `data-wa-ad` para quem chegou por anúncio; e `data-wa-perfil` para quem chegou pelo
 * Perfil da Empresa no Google (utm_campaign=perfil). O script de origem (Analytics.astro) troca o href conforme a
 * origem da visita. Nunca colocar gclid ou outro código na mensagem.
 */
export function whatsappAttrs(message: string, adMessage: string, profileMessage: string) {
  return {
    href: whatsappLink(message),
    'data-wa-ad': whatsappLink(adMessage),
    'data-wa-perfil': whatsappLink(profileMessage),
  };
}

/** Link de orçamento pelo WhatsApp; `item` é o que será higienizado (ex.: "higienização de sofá"). */
export function whatsappQuote(item = 'higienização') {
  return whatsappAttrs(
    `Olá! Vim pelo site e gostaria de um orçamento de ${item}.`,
    `Olá! Vi o anúncio de vocês no Google e gostaria de um orçamento de ${item}.`,
    `Olá! Vi o perfil de vocês no Google e gostaria de um orçamento de ${item}.`,
  );
}

export const services = [
  {
    id: 'sofas',
    title: 'Sofá',
    icon: 'sofa',
    text: 'Higienização completa de sofás de todos os tipos — retráteis, de canto, chaise e sofá-cama. Limpeza profunda por extração que remove sujeira encravada, manchas, ácaros e maus odores. Devolve a aparência e o conforto originais!',
  },
  {
    id: 'colchoes',
    title: 'Colchões',
    icon: 'bed',
    text: 'Higienização profissional de colchões de todos os tamanhos. Remove ácaros, bactérias, fungos, resíduos de suor e alérgenos. Essencial para quem busca um sono mais saudável e livre de irritações respiratórias.',
  },
  {
    id: 'cabeceiras',
    title: 'Cabeceiras',
    icon: 'headboard',
    text: 'Cabeceiras estofadas de camas de todos os tamanhos, higienizadas no local. Remove poeira, ácaros, manchas e a sujeira que se acumula onde a cabeça encosta.',
  },
  {
    id: 'automotivos',
    title: 'Bancos automotivos',
    icon: 'car',
    text: 'Limpeza e higienização interna de veículos — bancos de tecido e couro, carpetes, portas e teto. Remove sujeira, odores e bactérias.',
  },
  {
    id: 'poltronas-cadeiras',
    title: 'Poltronas e cadeiras',
    icon: 'chair',
    text: 'Poltronas, cadeiras de jantar estofadas e cadeiras de escritório. Atendemos residências e também comércios, salões e escritórios.',
  },
  {
    id: 'tapetes',
    title: 'Tapetes',
    icon: 'rug',
    text: 'Tapetes de sala e quarto. Recuperamos cores e textura, removendo pó, pelos de pets e sujeira impregnada nas fibras.',
  },
  {
    id: 'carpetes',
    title: 'Carpetes',
    icon: 'carpet',
    text: 'Carpetes de residências, escritórios e comércios. Limpeza profunda por extração que remove poeira, manchas e a sujeira acumulada nas fibras.',
  },
  {
    id: 'infantil',
    title: 'Itens infantis',
    icon: 'baby',
    text: 'Cadeirinhas de carro, bebê-conforto e pelúcias. Higienização cuidadosa, com produtos seguros para os pequenos.',
  },
  {
    id: 'impermeabilizacao',
    title: 'Impermeabilização',
    icon: 'droplet',
    text: 'Impermeabilização de sofás, poltronas, cadeiras e outros estofados. Cria uma proteção nas fibras do tecido que ajuda a evitar que líquidos e sujeira penetrem, facilitando a limpeza no dia a dia.',
    /** Texto da mensagem de orçamento no WhatsApp (o padrão é "higienização de <título>"). */
    quote: 'impermeabilização de estofados',
  },
] as const;

export const reasons = [
  { title: 'Vamos até você', text: 'Atendimento a domicílio com todo o equipamento. Você não precisa transportar nada.' },
  {
    title: `Nota ${site.google.rating.toFixed(1).replace('.', ',')} no Google`,
    text: `Média ${site.google.rating.toFixed(1).replace('.', ',')} em ${site.google.reviewCount} avaliações de clientes reais no Google.`,
  },
  { title: 'Produtos profissionais', text: 'Produtos de alta performance que limpam a fundo e preservam as fibras do tecido.' },
  { title: 'Saúde em primeiro lugar', text: 'Remoção de ácaros, fungos e bactérias — um ambiente mais saudável para sua família e pets.' },
  { title: 'Orçamento rápido', text: 'Mande uma foto pelo WhatsApp e receba seu orçamento sem compromisso.' },
  { title: 'Atendimento próximo', text: 'Contato direto, pontualidade e atenção a cada detalhe do serviço.' },
];

export const steps = [
  { title: 'Solicitação pelo WhatsApp', text: 'Envie fotos do estofado e conte o que precisa. Respondemos rápido com o orçamento.' },
  { title: 'Agendamento', text: 'Escolha o melhor dia e horário. Confirmamos tudo por mensagem.' },
  { title: 'Atendimento a domicílio', text: 'Chegamos com equipamento profissional e fazemos a higienização no seu espaço.' },
  { title: 'Resultado', text: 'Estofado limpo, cheiroso e livre de ácaros. É só aguardar a secagem e aproveitar.' },
];

// TODO: quando o cliente confirmar o tempo médio de secagem, voltar com a pergunta "Quanto tempo leva para secar?"
// (fica no topo da lista). Removida antes da publicação para não mostrar informação sem confirmação.
export const faq = [
  {
    q: 'Preciso estar em casa durante o serviço?',
    a: 'Sim, pedimos que alguém maior de idade receba a equipe e acompanhe o início do atendimento.',
  },
  {
    q: 'O serviço remove todas as manchas?',
    a: 'A grande maioria das manchas sai com a higienização. Algumas, como tinta, caneta ou manchas muito antigas, podem ficar atenuadas. Avaliamos pela foto e falamos com transparência antes de fechar.',
  },
  {
    q: 'Os produtos são seguros para crianças e pets?',
    a: 'Sim. Usamos produtos profissionais próprios para estofados, seguros para uso em casa depois da secagem.',
  },
  {
    q: 'Quais regiões vocês atendem?',
    a: 'Atendemos Taboão da Serra, Osasco, Santo Amaro, Embu das Artes, Itapevi, Cotia e toda a Grande São Paulo. Consulte seu bairro pelo WhatsApp.',
  },
  {
    q: 'Como é feito o orçamento?',
    a: 'Pelo WhatsApp: envie uma foto do item e informe o tamanho (ex.: sofá 3 lugares, colchão queen). O orçamento é gratuito e sem compromisso.',
  },
  {
    q: 'Quais as formas de pagamento?',
    a: 'Aceitamos cartão de crédito, débito, Pix e dinheiro.',
  },
  {
    q: 'Qual o horário de atendimento?',
    a: 'De segunda a sexta, das 7h às 18h. Aos sábados e domingos, das 7h às 14h.',
  },
  {
    q: 'De quanto em quanto tempo devo higienizar?',
    a: 'O recomendado é a cada 6 meses a 1 ano. Em casas com pets, crianças pequenas ou pessoas alérgicas, o ideal é a cada 6 meses.',
  },
];
