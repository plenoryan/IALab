// Dados factuais e atribuídos usados tanto pelo palco 3D quanto pelo HUD 2D.
export const DADOS = {
  titulo: 'Política no Brasil',
  subtitulo: 'Acertos, gargalos e lições da história global',
  periodo: 'SÍNTESE HISTÓRICA  ·  1960–2026',
  fontes: 'FONTES: BANCO MUNDIAL · FMI · OCDE · BANCO CENTRAL DO BRASIL · V-DEM INSTITUTE',
  cena2: {
    badge: 'BANCO MUNDIAL  ·  PIB PER CAPITA NOMINAL',
    titulo: 'A armadilha da renda média',
    sub: 'Em 1960, o Brasil tinha renda média superior à da Coreia do Sul. Em seis décadas, as trajetórias divergiram.',
    nota: 'BANCO MUNDIAL (2024): 108 países enfrentam a armadilha da renda média. Educação, exportação e inovação diferenciam as transições.',
    p1960: { brasil: 235, coreia: 159 },
    p2025: { brasil: 10713, coreia: 36227 },
  },
  cena3: {
    badge: 'BANCO CENTRAL DO BRASIL & IBGE  ·  IPCA',
    titulo: 'Do fracasso à estabilização monetária',
    sub: 'Após 6 planos frustrados (1985–1993), o Plano Real encerrou a hiperinflação crônica em 1994.',
    pontos: [
      { label: '1986', sub: 'Cruzado', valor: 65, x: 0.08, cor: 'alerta' },
      { label: '1990', sub: 'Collor', valor: 1476, x: 0.27, cor: 'destaque' },
      { label: '1993', sub: 'IPCA', valor: 2477, x: 0.45, cor: 'destaque' },
      { label: 'Jun/1994', sub: 'Pico', valor: 4922, x: 0.62, cor: 'alerta', destaque: true },
      { label: 'Dez/1994', sub: 'Real', valor: 916, x: 0.77, cor: 'destaque' },
      { label: '1995', sub: 'Estabil.', valor: 22, x: 0.92, cor: 'primaria', destaque: true },
    ],
    ancoras: [
      { t: '1994 · URV e Real', d: 'Unidade de conta que quebrou a inércia inflacionária.' },
      { t: '1999 · Metas e câmbio', d: 'Câmbio flutuante e regime de metas de inflação.' },
      { t: 'Lição comparada', d: 'Coordenação fiscal e credibilidade sustentam resultados.' },
    ],
  },
  cena4: {
    badge: 'OCDE & FMI  ·  DIAGNÓSTICO ESTRUTURAL',
    titulo: 'Avanços recentes e gargalos persistentes',
    sub: 'Relatórios internacionais apontam reformas relevantes, mas produtividade e contas públicas seguem sob pressão.',
    positivos: [
      { h: 'Reforma tributária do consumo (2024)', d: 'Aprovada pelo Congresso; simplificação tende a reduzir custos e distorções (OCDE / Banco Mundial).' },
      { h: 'Sistema financeiro resiliente', d: 'Margens de segurança elevadas e histórico de controle monetário desde 1999 (OCDE).' },
      { h: 'Escala econômica global', d: 'Cerca de 1,96% do PIB mundial em 2025, com liderança em agro e energia limpa.' },
    ],
    atencao: [
      { h: 'Baixa produtividade entre setores', d: 'O FMI destaca que o gargalo é como as empresas produzem: inovação, crédito e concorrência.' },
      { h: 'Pressão fiscal e dívida elevada', d: 'A OCDE recomenda âncora fiscal crível e maior eficiência do gasto público.' },
      { h: 'Infraestrutura e abertura comercial', d: 'Investimento ainda abaixo do necessário para fechar lacunas logísticas.' },
    ],
  },
  cena5: {
    badge: 'V-DEM INSTITUTE  ·  DEMOCRACY REPORT 2026',
    titulo: 'Resiliência institucional em contexto global',
    sub: 'Enquanto mais países registram retração democrática na última década, o Brasil apresenta recuperação parcial.',
    fases: [
      { tag: 'CENÁRIO GLOBAL', t: 'Onda de autocratização', cor: 'alerta', d: 'Mais países com quedas do que avanços em índices democráticos nos últimos 10 anos.' },
      { tag: 'TRAJETÓRIA BRASIL', t: 'Reversão ("U-turn")', cor: 'secundaria', d: 'Um dos poucos casos de retomada após período recente de deterioração institucional.' },
      { tag: 'LIMITES ATUAIS', t: 'Recuperação parcial', cor: 'destaque', d: 'Funcionamento recomposto, mas causas da polarização seguem abertas segundo analistas.' },
    ],
  },
  fechamento: {
    eyebrow: 'LIÇÃO DA HISTÓRIA COMPARADA',
    l1: 'Instituições previsíveis,',
    l2: 'produtividade e educação.',
    sub1: 'É a combinação de estabilidade, reformas duradouras e confiança institucional',
    sub2: 'que define quais países avançam — e quais ficam estagnados.',
  },
};
