// Funções globais criadas pela tag do Google (Analytics.astro); só existem quando há IDs em `tracking`.
// `gsOrigem` existe sempre (script de origem da visita, também em Analytics.astro).
interface Window {
  gsConsent?: (granted: boolean) => void;
  gsTrack?: (kind: 'whatsapp' | 'phone' | 'email' | 'form', details?: { local_botao: string; servico?: string }) => void;
  gsOrigem?: { params: string; tipo: 'anuncio' | 'perfil' | 'site' };
}
