// Dados de exemplo para testar reuso da Skill editorial-3d em outro domínio (Fones & IA).
export const DADOS = {
  titulo: 'AURA Audio',
  subtitulo: 'Cancelamento inteligente e som espacial adaptativo',
  periodo: 'DEMO DE REUSO  ·  HARDWARE & IA',
  fontes: 'CONCEITO FICTÍCIO  ·  GERADO COM A SKILL EDITORIAL-3D DO IALAB',
  cena2: {
    badge: 'ENGENHARIA ACÚSTICA  ·  COMPARATIVO DEMO',
    titulo: 'Resposta de ruído em tempo real',
    sub: 'Exemplo de cena reutilizável com paleta Coral Studio e curva B-spline C².',
    nota: 'DICA: Troque apenas dados.js, marca.svg e cores.json para adaptar este template a qualquer produto.',
    p1960: { brasil: 180, coreia: 120 },
    p2025: { brasil: 14000, coreia: 32000 },
  },
  cena3: {
    badge: 'PIPELINE DE ÁUDIO  ·  LATÊNCIA DEMO',
    titulo: 'Estabilidade sob ruído variável',
    sub: 'Mesma fita 3D e speed ramps da referência, aplicada a outro contexto.',
    pontos: [
      { label: 'Rua', sub: 'Entrada', valor: 82, x: 0.08, cor: 'alerta' },
      { label: 'Metrô', sub: 'Pico', valor: 2400, x: 0.27, cor: 'destaque' },
      { label: 'Cabine', sub: 'Filtro', valor: 1800, x: 0.45, cor: 'destaque' },
      { label: 'IA', sub: 'Ajuste', valor: 4200, x: 0.62, cor: 'alerta', destaque: true },
      { label: 'Voz', sub: 'Foco', valor: 720, x: 0.77, cor: 'destaque' },
      { label: 'Saída', sub: 'Limpa', valor: 18, x: 0.92, cor: 'primaria', destaque: true },
    ],
    ancoras: [
      { t: 'Microfones', d: 'Captação ambiente com baixa distorção.' },
      { t: 'Processamento IA', d: 'Separação adaptativa de voz e ruído.' },
      { t: 'Conforto', d: 'Transição suave sem corte abrupto.' },
    ],
  },
  cena4: {
    badge: 'ESPECIFICAÇÕES  ·  EXEMPLO',
    titulo: 'Arquitetura modular pronta para reuso',
    sub: 'Este projeto prova o fluxo completo de 1 comando da Skill editorial-3d.',
    positivos: [
      { h: 'Geração em 1 linha', d: 'Criado via scripts/novo-projeto.mjs sem copiar manualmente.' },
      { h: 'Estúdio offline', d: 'compilar.mjs gera estudio.html com WebGL 2 e temas ao vivo.' },
      { h: 'Motion blur adaptativo', d: 'exposicao(q) já configurado em render.mjs.' },
    ],
    atencao: [
      { h: 'Personalize dados.js', d: 'Substitua textos, métricas e rótulos reais do seu cliente.' },
      { h: 'Ajuste cores.json', d: 'Alinhe primaria, secundaria e fundo ao brand kit.' },
      { h: 'Evolua a Skill', d: 'Salve novos objetos 3D e curvas de volta em .agents/skills/.' },
    ],
  },
  cena5: {
    badge: 'FLUXO DE CRIAÇÃO  ·  RESUMO',
    titulo: 'Da referência ao vídeo em 60 fps',
    sub: 'Cada projeto alimenta a Skill para acelerar os próximos.',
    fases: [
      { tag: 'REFERÊNCIA', t: 'Estudo de motion', cor: 'alerta', d: 'Analise ritmo, profundidade e transições antes de animar.' },
      { tag: 'SKILL', t: 'Padrão salvo', cor: 'secundaria', d: 'Reutilize curvas B-spline, speed ramps e obturador.' },
      { tag: 'ENTREGA', t: 'Iteração e MP4', cor: 'destaque', d: 'Valide quadros-chave e exporte em 60 fps.' },
    ],
  },
  fechamento: {
    eyebrow: 'AURA AUDIO  ·  CONCEITO',
    l1: 'Um template,',
    l2: 'múltiplos universos.',
    sub1: 'Skill editorial-3d pronta para novos produtos, dados e campanhas',
    sub2: 'com identidade própria e movimento contínuo em 60 fps.',
  },
};
