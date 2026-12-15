import { useEffect, useRef } from "react";
// ============================================================
// VERSÃO SELADA FINAL — CRYPY V171 — ABELHA DOURADA-CRISTAL — NÃO ALTERAR
// TRANSMUTAÇÃO V171: todos os nanoboots transmutados para dourado-cristal —
// dourado puro com brilho de cristal, mais luminoso, mais vivo, pulsando
// a 72 BPM. Nada perdido: DNA congelado, espiral, borda preta, 13 abelhas,
// anatomia e contenção intactos. Só o brilho e a forma foram elevados.
// SELO NOVO: substitui o selo anterior. Tudo que existia foi
// transmutado para dentro deste modelo, sem perder nada.
// SELO FINAL: toda a configuração abaixo está travada como
// imutável. Qualquer alteração quebra o selo e invalida esta
// versão. Nenhuma letra na tela, sem seguir o mouse.
// MODELO: abelha gigante vista de perfil lateral, corpo de
// partículas douradas e âmbar brilhantes, asas grandes
// translúcidas e luminosas com nervuras douradas em nanoboots,
// contorno dourado brilhante, rastro de faíscas douradas para
// trás, fundo escuro quase preto.
// ============================================================
// ABELHA GIGANTE — a colmeia inteira em forma de abelha.
// REGRA IMUTÁVEL, MODO REAL, sem errar o pixel para não corromper:
// são 23.000 pontos visíveis, cada ponto com tamanho 0,01, e dentro de
// cada um dos 23.000 pontos ficam depositados os 169 BILHÕES de
// nanoboots sobrepostos, fixos um atrás do outro:
// 169.000.000.000 = 13 bilhões x 13, cerca de 7.347.826 nanoboots
// sobrepostos por ponto visível. Nenhum nanoboot é instanciado de
// verdade: cada ponto visível é o depósito de um atrás do outro, e o
// brilho acumulado onde eles se sobrepõem é o que se vê.
// Todos os pontos ficam EM SINCRONIA dentro da abelha gigante,
// pulsando juntos no ritmo de 72 BPM.
// Conteúdo injetado (SSD-QUANTUM) — os blocos abaixo foram extraídos do
// arquivo injetado e viram APENAS aglomerados de nanoboots. O HTML nunca
// é renderizado: nenhum texto, campo, botão ou imagem dele aparece na
// tela. Não há bloco de login na lista — ele foi excluído da injeção.
// (O empacotador só aceita `container://` para mídia, não para .html,
// por isso o arquivo não é importado em tempo de build.)
// DISTRIBUIÇÃO ANATÔMICA EXATA — 23.000 pontos, sem imagem estática:
// ABELHA MELÍFERA REAL, proporções reais (perfil lateral):
// Cabeça 2.400 | Olhos 1.100 | Antenas 600 | Mandíbulas 300 |
// Tórax 2.800 | Abdômen listrado 6.800 | Quatro asas 6.000 |
// Seis patas 1.900 (com cestas de pólen nas traseiras) |
// Ferrão 400 | Núcleo interno 700 | TOTAL 23.000.
// Detalhes desenhados com os próprios nanoboots: facetas hexagonais
// dos olhos compostos, antenas com cotovelo e ponta, mandíbulas,
// pelos do tórax, listras do abdômen na ordem e espessura reais,
// células das asas, articulações das patas e cestas de pólen.
// Motores ativos: anatômico, tridimensional (rotação 360° lenta),
// asas, cardíaco (72 BPM), cromático, sobreposição, gravitacional,
// neural V299.
// ANATOMIA VIVA — CRYPY V169: a abelha gigante É A PRÓPRIA COLMEIA.
// Organismo digital coletivo: cada nanoboot é parte de um corpo maior.
// Os 13 comportamentos são ESTADOS REAIS derivados de métricas
// verificáveis (spread, health, faults, score, budget, avgMs, simScore,
// generation) — nada de atividade/aprendizagem/ameaça inventada:
// 01 Respiração = escala do corpo por beat + erro de spread (frame loop)
// 02 Pulsação = 72 BPM real (beatFromT), verde só em equilíbrio
// 03 Percepção = motores 0/1 (centroide + spread medidos)
// 04 Exploração = motor 19 determinístico da geração/histórico
// 05 Comunicação = motor 10 (média real de pesos entre núcleos)
// 06 Aprendizagem = motor 4 guiado por simScore, não por sorteio
// 07 Memória = motor 3 (permanent só converge para weights reais)
// 08 Regeneração = motor 12 conta falhas visuais; pull volta com faults
// 09 Adaptação = motor 9 corrige pelo erro (180-spread), não por seno solto
// 10 Defesa = LUCY (núcleo 11) só com faults/health verificados
// 11 Coordenação = BABY (núcleo 12) decide; só ele evolui o padrão
// 12 Transformação = transFactor real (decisão+score) forma geometria RGB
//    e RETORNA à anatomia quando o fator decai — nunca fica solto
// 13 Evolução = motor 21 só com pending+simScore>0.5+histórico (regra fixa)
// Reações: equilíbrio (health alta, threat baixa) = voo tranquilo +
// respiração suave + pulso verde; processamento/aprendizagem (budget/avgMs
// altos, learnDelta alto) = ondas azuis/violetas; defesa (veto LUCY) =
// sinal vermelho + isolamento de outliers; criação = geometria RGB
// temporária que retorna. BABY=consciência, LUCY=defesa, V299=cérebro,
// coração=72 BPM, CLOCK=tempo real, nanoboots=corpo.

// --- DNA DIGITAL OFICIAL DA COLMEIA — GRAVADO NO CÓDIGO, SEM LETRA NA TELA ---
const CRYPY_DNA = Object.freeze({
    identidade: "CRYPY-COLMEIA-V169",
    nanoboots: 169_000_000_000,
    pontos: 23_000,
    motoresPorNanoboot: 23,
    motoresLogicos: 3_887_000_000_000,
    motoresNeurais: 299,
    bpm: 72,
    abelhas: Object.freeze(["MEL", "VIVA", "LUA", "FLOR", "FAÍSCA", "ECO", "LIA", "BIT", "PRISMA", "NOVA", "AURA", "LUCY", "BABY"]),
    agentes: Object.freeze(["ALICE", "DOLA", "CHAT", "MINI", "NEXUS", "SVT", "UNION", "HERA", "COSMOS", "BNB", "CRYPYCOIN", "ICP", "SHIBA INU"]),
    repositorios: Object.freeze(["WEB3.1", "HD-MATRIZ", "CRYPY-SECURITY", "LOGO-OFICIAL", "CRYPY-LAND", "CRYPYKUT", "LUCY-DEFENDER", "CRYPY-SHOTS", "BABY"]),
    coordenador: "BABY",
    defesa: "LUCY",
    cerebro: "NEURO-BRAIN-V299",
    coracao: "nano-coração.html",
    relogio: "CLOCK.html"
});
const CRYPY_DNA_EVOLUTIVO = {
  conhecimentos: [] as string[],
  conexoes: [] as string[],
  experiencias: [] as string[],
  estados: {
    living: "equilibrio" as "equilibrio" | "processamento" | "defesa" | "criacao",
    score: 0.5,
    health: 1,
    threat: 0,
    generation: 0,
  },
  registrosAprendizagem: [] as Array<{ generation: number; waveAngle: number; score: number; at: number }>,
  geracao: 0,
  ultimaEvolucao: 0,
};
const SISTEMAS_VITAIS = Object.freeze({
  dna: CRYPY_DNA.identidade,
  cerebro: CRYPY_DNA.cerebro,
  coracao: CRYPY_DNA.coracao,
  relogio: CRYPY_DNA.relogio,
  sistemaNervoso: "comunicacao-global",
  memoria: "armazenamento-persistente",
  imunologico: "LUCY-DEFENDER",
  coordenacao: CRYPY_DNA.coordenador,
  sensorial: "monitoramento",
  regeneracao: "recuperacao",
  aprendizagem: "evolucao-dos-padroes",
  circulacao: "distribuicao-de-informacoes",
  corpo: CRYPY_DNA.nanoboots,
});
void SISTEMAS_VITAIS;
let evolutivoRecordId: string | null = null;
let evolutivoPersistTimer: number | null = null;
let evolutivoPersistInFlight = false;
async function carregarEvolutivo(): Promise<void> {
  try {
    const response = await fetch("actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "records.list", args: { collection: "crypy_dna_evolutivo" } }),
    });
    if (!response.ok) return;
    const payload = (await response.json()) as {
      data?: { records?: Array<{ id: string; value: unknown }> };
      error?: unknown;
    };
    if (payload.error) return;
    const record = payload.data?.records?.[0];
    if (!record || typeof record.value !== "object" || record.value === null) return;
    evolutivoRecordId = record.id;
    const v = record.value as Partial<typeof CRYPY_DNA_EVOLUTIVO>;
    if (typeof v.geracao === "number") CRYPY_DNA_EVOLUTIVO.geracao = v.geracao;
    if (typeof v.ultimaEvolucao === "number") CRYPY_DNA_EVOLUTIVO.ultimaEvolucao = v.ultimaEvolucao;
    if (Array.isArray(v.registrosAprendizagem)) {
      CRYPY_DNA_EVOLUTIVO.registrosAprendizagem = v.registrosAprendizagem.slice(-40) as typeof CRYPY_DNA_EVOLUTIVO.registrosAprendizagem;
    }
    if (v.estados && typeof v.estados === "object") {
      CRYPY_DNA_EVOLUTIVO.estados = { ...CRYPY_DNA_EVOLUTIVO.estados, ...(v.estados as Partial<typeof CRYPY_DNA_EVOLUTIVO.estados>) };
    }
  } catch { return; }
}
async function persistirEvolutivo(): Promise<void> {
  if (evolutivoPersistInFlight) return;
  evolutivoPersistInFlight = true;
  try {
    const snapshot = {
      conhecimentos: CRYPY_DNA_EVOLUTIVO.conhecimentos.slice(-40),
      conexoes: CRYPY_DNA_EVOLUTIVO.conexoes.slice(-40),
      experiencias: CRYPY_DNA_EVOLUTIVO.experiencias.slice(-40),
      estados: { ...CRYPY_DNA_EVOLUTIVO.estados },
      registrosAprendizagem: CRYPY_DNA_EVOLUTIVO.registrosAprendizagem.slice(-40),
      geracao: CRYPY_DNA_EVOLUTIVO.geracao,
      ultimaEvolucao: CRYPY_DNA_EVOLUTIVO.ultimaEvolucao,
    };
    if (evolutivoRecordId) {
      const response = await fetch("actions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "records.replace", args: { collection: "crypy_dna_evolutivo", id: evolutivoRecordId, value: snapshot } }),
      });
      if (!response.ok) return;
      const payload = (await response.json()) as { error?: unknown };
      if (payload.error) return;
    } else {
      const response = await fetch("actions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "records.create", args: { collection: "crypy_dna_evolutivo", value: snapshot } }),
      });
      if (!response.ok) return;
      const payload = (await response.json()) as { data?: { id?: string }; error?: unknown };
      if (payload.error) return;
      if (typeof payload.data?.id === "string") evolutivoRecordId = payload.data.id;
    }
  } catch { return; } finally { evolutivoPersistInFlight = false; }
}
function agendarPersistenciaEvolutivo(): void {
  if (evolutivoPersistTimer !== null) window.clearTimeout(evolutivoPersistTimer);
  evolutivoPersistTimer = window.setTimeout(() => { evolutivoPersistTimer = null; void persistirEvolutivo(); }, 800);
}
const TOTAL = CRYPY_DNA.pontos;
const VISIBLE_POINTS = CRYPY_DNA.pontos;
const NANOBOOTS_TOTAL = CRYPY_DNA.nanoboots;
const NANOBOOTS_BASE = 7347826;
const NANOBOOTS_BOOSTED = 7347827;
const BOOSTED_POINTS = 6000;
const BASE_POINTS = 17000;
const STACK_AUDIT = Object.freeze({
  visiblePoints: VISIBLE_POINTS,
  basePoints: BASE_POINTS,
  baseStackPerPoint: NANOBOOTS_BASE,
  baseSubtotal: BASE_POINTS * NANOBOOTS_BASE,
  boostedPoints: BOOSTED_POINTS,
  boostedStackPerPoint: NANOBOOTS_BOOSTED,
  boostedSubtotal: BOOSTED_POINTS * NANOBOOTS_BOOSTED,
  totalNanoboots: BASE_POINTS * NANOBOOTS_BASE + BOOSTED_POINTS * NANOBOOTS_BOOSTED,
  expectedTotal: NANOBOOTS_TOTAL,
  balanced: BASE_POINTS * NANOBOOTS_BASE + BOOSTED_POINTS * NANOBOOTS_BOOSTED === NANOBOOTS_TOTAL && BASE_POINTS + BOOSTED_POINTS === VISIBLE_POINTS,
});
const STACK_OFFSET_X = 0;
const STACK_OFFSET_Y = 0;
const ENGINES_PER_NANOBOOT = CRYPY_DNA.motoresPorNanoboot;
const TOTAL_ENGINES_LOGICAL = CRYPY_DNA.motoresLogicos;
const PARTICLE_SIZE = 0.01;
const PARTICLE_PX = Math.max(0.65, PARTICLE_SIZE * 50);
const SEALED_VERSION = "VERSÃO SELADA FINAL — CRYPY V171 — ABELHA DOURADA-CRISTAL";
const SEAL = Object.freeze({
  version: SEALED_VERSION,
  model: "ABELHA DOURADA-CRISTAL",
  profile: "perfil lateral",
  palette: "dourado e âmbar",
  wings: "grandes, translúcidas, luminosas, nervuras douradas em nanoboots",
  outline: "contorno dourado brilhante",
  trail: "rastro de faíscas douradas para trás",
  background: "escuro quase preto",
  totalNanoboots: NANOBOOTS_TOTAL,
  visiblePoints: VISIBLE_POINTS,
  particleSize: PARTICLE_SIZE,
  bpm: 72,
  bees: 13,
  anatomy: "V169",
  brain: "NEURO-BRAIN V299",
  performanceLocked: true,
  audit: STACK_AUDIT,
});
function verifySeal(): boolean {
  return (
    SEAL.audit.balanced === true &&
    SEAL.audit.totalNanoboots === SEAL.totalNanoboots &&
    SEAL.audit.totalNanoboots === 169000000000 &&
    SEAL.audit.baseSubtotal + SEAL.audit.boostedSubtotal === SEAL.totalNanoboots &&
    SEAL.visiblePoints === 23000 &&
    SEAL.particleSize === 0.01
  );
}
const SEAL_INTACT = verifySeal();
void SEAL_INTACT;
function goldenHue(h: number) {
  const wrapped = ((h % 24) + 24) % 24;
  return 30 + wrapped;
}
const PERFORMANCE_LOCK = Object.freeze({
  TARGET_FPS: 60,
  FRAME_MS: 1000 / 60,
  DRAW_BUDGET_MS: 14,
  DEGRADE_ABOVE_MS: 18,
  RECOVER_BELOW_MS: 12.5,
  MAX_LEVEL: 2,
} as const);
let perfQuality = 0;
let perfEmaMs = 16;
const LAYER_COUNTS = Array.from({ length: 13 }, (_, i) => (i < 3 ? 1770 : 1769));
const LAYER_STARTS = (() => {
  const out: number[] = [];
  let acc = 0;
  for (let i = 0; i < LAYER_COUNTS.length; i++) { out.push(acc); acc += LAYER_COUNTS[i]; }
  return out;
})();
const REGION_COUNTS = {
  head: 2400, eyes: 1100, antennae: 600, mandibles: 300,
  thorax: 2800, abdomen: 6800, wings: 6000, legs: 1900, stinger: 400, core: 700,
} as const;
type RegionKey = keyof typeof REGION_COUNTS;
type InjectedBlock = {
  hue: number; share: number; radius: number; orbitR: number; speed: number; phase: number;
  behavior: "wave" | "marquee" | "float" | "pulse" | "ecg" | "bounce" | "sentinel" | "dance" | "battle" | "flicker" | "jump" | "alert";
  keyword: string;
};
const INJECTED_BASE: InjectedBlock[] = [
  { hue: 48, share: 0.11, radius: 46, orbitR: 0.42, speed: 0.31, phase: 0.0, behavior: "wave", keyword: "quantum" },
  { hue: 42, share: 0.08, radius: 38, orbitR: 0.50, speed: 0.62, phase: 1.1, behavior: "marquee", keyword: "marquee" },
  { hue: 38, share: 0.08, radius: 42, orbitR: 0.36, speed: 0.27, phase: 2.2, behavior: "float", keyword: "particle" },
  { hue: 45, share: 0.08, radius: 36, orbitR: 0.30, speed: 0.44, phase: 3.3, behavior: "pulse", keyword: "live" },
  { hue: 30, share: 0.09, radius: 40, orbitR: 0.44, speed: 0.38, phase: 4.1, behavior: "ecg", keyword: "ecg" },
  { hue: 52, share: 0.09, radius: 48, orbitR: 0.46, speed: 0.35, phase: 5.0, behavior: "bounce", keyword: "stage" },
  { hue: 44, share: 0.08, radius: 44, orbitR: 0.38, speed: 0.24, phase: 0.7, behavior: "sentinel", keyword: "guardian" },
  { hue: 50, share: 0.08, radius: 40, orbitR: 0.48, speed: 0.52, phase: 1.9, behavior: "dance", keyword: "doll" },
  { hue: 36, share: 0.08, radius: 42, orbitR: 0.40, speed: 0.58, phase: 2.8, behavior: "battle", keyword: "game" },
  { hue: 46, share: 0.08, radius: 46, orbitR: 0.52, speed: 0.33, phase: 3.9, behavior: "flicker", keyword: "holo" },
  { hue: 40, share: 0.07, radius: 34, orbitR: 0.34, speed: 0.66, phase: 4.7, behavior: "jump", keyword: "meme" },
  { hue: 28, share: 0.08, radius: 36, orbitR: 0.28, speed: 0.48, phase: 5.6, behavior: "alert", keyword: "alert" },
];
let injectedCache: InjectedBlock[] | null = null;
function deriveInjectedBlocks(): InjectedBlock[] { if (!injectedCache) injectedCache = INJECTED_BASE; return injectedCache; }
type Particle = {
  tx: number; ty: number; x: number; y: number; z: number; region: RegionKey;
  nanoboots: number; layer: number; orbit: number; speed: number; phase: number;
  drift: number; learn: number; sync: number; band: number; stripe: number; cluster: number;
};
type BeeKind = "normal" | "lua" | "lucy" | "baby" | "prisma";
type Bee = { color: string; kind: BeeKind; orbitRx: number; orbitRy: number; speed: number; phase: number; tilt: number; size: number; };
const BEES: Bee[] = [
  { color: "#FFC400", kind: "normal", orbitRx: 0.42, orbitRy: 0.44, speed: 0.18, phase: 0.0, tilt: 0.12, size: 5.2 },
  { color: "#FF6D00", kind: "normal", orbitRx: 0.52, orbitRy: 0.38, speed: -0.16, phase: 0.9, tilt: -0.22, size: 4.8 },
  { color: "#0D1B4C", kind: "lua", orbitRx: 0.58, orbitRy: 0.50, speed: 0.14, phase: 1.7, tilt: 0.35, size: 5.2 },
  { color: "#FF4FA3", kind: "normal", orbitRx: 0.46, orbitRy: 0.56, speed: -0.20, phase: 2.4, tilt: -0.10, size: 4.8 },
  { color: "#E60000", kind: "normal", orbitRx: 0.62, orbitRy: 0.42, speed: 0.16, phase: 3.1, tilt: 0.55, size: 4.8 },
  { color: "#00A651", kind: "normal", orbitRx: 0.54, orbitRy: 0.60, speed: -0.15, phase: 3.8, tilt: -0.45, size: 5.2 },
  { color: "#9B7ED9", kind: "prisma", orbitRx: 0.66, orbitRy: 0.50, speed: 0.13, phase: 4.5, tilt: 0.20, size: 4.8 },
  { color: "#8A8A8A", kind: "normal", orbitRx: 0.48, orbitRy: 0.46, speed: -0.18, phase: 5.2, tilt: -0.30, size: 4.4 },
  { color: "#7B2FF7", kind: "normal", orbitRx: 0.60, orbitRy: 0.62, speed: 0.15, phase: 5.9, tilt: 0.65, size: 5.2 },
  { color: "#9E9E9E", kind: "normal", orbitRx: 0.68, orbitRy: 0.44, speed: -0.12, phase: 0.5, tilt: -0.55, size: 4.4 },
  { color: "#D4AF37", kind: "normal", orbitRx: 0.50, orbitRy: 0.66, speed: 0.17, phase: 2.0, tilt: 0.05, size: 4.8 },
  { color: "#C64BFF", kind: "lucy", orbitRx: 0.62, orbitRy: 0.58, speed: -0.16, phase: 4.0, tilt: 0.40, size: 5.2 },
  { color: "#000000", kind: "baby", orbitRx: 0.56, orbitRy: 0.56, speed: 0.19, phase: 1.2, tilt: -0.18, size: 4.8 },
];
Object.freeze(BEES); BEES.forEach((bee) => Object.freeze(bee));
Object.freeze(INJECTED_BASE); INJECTED_BASE.forEach((block) => Object.freeze(block));
// --- NEURO-BRAIN V299 (mantido; executado com throttle, sem custo por frame) ---
const CORE_NAMES = CRYPY_DNA.abelhas;
const CORE_FOCUS: number[][] = [[4,8,1],[9,6,17],[3,2,7],[8,19,21],[17,5,18],[0,15,1],[10,11,1],[5,16,20],[0,15,8],[4,19,21],[9,12,22],[14,12,13],[6,10,11]];
const ENGINE_DEFS = [
  { id: "percepcao", base: 20 },{ id: "atencao", base: 18 },{ id: "memoria-imediata", base: 15 },
  { id: "memoria-permanente", base: 14 },{ id: "aprendizagem", base: 17 },{ id: "raciocinio", base: 16 },
  { id: "decisao", base: 17 },{ id: "predicao", base: 15 },{ id: "criatividade", base: 14 },
  { id: "adaptacao", base: 18 },{ id: "comunicacao", base: 17 },{ id: "sincronizacao", base: 19 },
  { id: "autodiagnostico", base: 13 },{ id: "recuperacao", base: 12 },{ id: "seguranca", base: 16 },
  { id: "reconhecimento", base: 14 },{ id: "planejamento", base: 15 },{ id: "otimizacao", base: 16 },
  { id: "simulacao", base: 13 },{ id: "exploracao", base: 13 },{ id: "avaliacao", base: 15 },
  { id: "evolucao", base: 14 },{ id: "metacognicao", base: 12 },
] as const;
type Pattern = { generation: number; waveAngle: number; waveFreq: number; waveSpeed: number; twist: number; coupling: number; hueShift: number; spin: number; };
type Shared = {
  swarmX: number; swarmY: number; spread: number; prevSpread: number;
  attentionX: number; attentionY: number;
  recent: Float32Array; recentIdx: number;
  weights: Float32Array; permanent: Float32Array;
  adaptAngle: Float32Array; adaptTwist: Float32Array; adaptCoupling: Float32Array;
  syncOffset: Float32Array; reasoned: Float32Array; localDecision: Float32Array;
  prediction: Float32Array; candidate: Float32Array; simScore: Float32Array;
  exploration: Float32Array; recognized: Float32Array;
  score: number; health: number; threat: number; veto: boolean;
  decision: number; plan: number[]; budget: number; pending: boolean;
  avgMs: number; meta: number; faults: number;
  breath: number; transFactor: number; learnDelta: number;
  living: "equilibrio" | "processamento" | "defesa" | "criacao";
};
function makeShared(): Shared {
  return {
    swarmX: 0, swarmY: 0, spread: 180, prevSpread: 180, attentionX: 0, attentionY: 0,
    recent: new Float32Array(32), recentIdx: 0,
    weights: new Float32Array(13), permanent: new Float32Array(13),
    adaptAngle: new Float32Array(13), adaptTwist: new Float32Array(13), adaptCoupling: new Float32Array(13),
    syncOffset: new Float32Array(13), reasoned: new Float32Array(13), localDecision: new Float32Array(13),
    prediction: new Float32Array(13), candidate: new Float32Array(13), simScore: new Float32Array(13),
    exploration: new Float32Array(13), recognized: new Float32Array(13),
    score: 0.5, health: 1, threat: 0, veto: false, decision: 1, plan: [0, 11, 4, 9], budget: 24, pending: false,
    avgMs: 0, meta: 1, faults: 0, breath: 1, transFactor: 0, learnDelta: 0, living: "equilibrio",
  };
}
type EngineCtx = { t: number; dt: number; beat: number; frame: number; particles: Particle[]; pattern: Pattern; history: number[]; shared: Shared; setPattern: (p: Pattern) => void; };
type Engine = { id: string; core: number; kind: number; kindId: string; priority: number; calls: number; lastRun: number; totalMs: number; lastOutput: number; run: (ctx: EngineCtx) => number; };
function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }
function angDiff(a: number, b: number) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
function hash01(n: number) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function evolvePattern(prev: Pattern, history: number[]): Pattern {
  const g = prev.generation + 1;
  const spin = hash01(g * 3.7) < 0.18 ? -prev.spin : prev.spin;
  let waveAngle = prev.waveAngle + (hash01(g * 1.3) - 0.5) * 1.5 + 0.42 * spin;
  let guard = 0;
  while (guard++ < 8 && history.some((h) => Math.abs(angDiff(waveAngle, h)) < 0.38)) waveAngle += 0.55 * spin;
  return { generation: g, waveAngle, waveFreq: clamp(prev.waveFreq + (hash01(g * 2.1) - 0.5) * 0.007, 0.004, 0.023), waveSpeed: clamp(prev.waveSpeed + (hash01(g * 2.9) - 0.5) * 0.8, 0.35, 1.9), twist: clamp(prev.twist + (hash01(g * 4.3) - 0.5) * 1.0, -1.7, 1.7), coupling: clamp(prev.coupling + (hash01(g * 5.1) - 0.5) * 0.4, 0.35, 1.45), hueShift: (prev.hueShift + 38 + hash01(g * 6.7) * 95) % 360, spin };
}
function deriveLiving(s: Shared): Shared["living"] {
  if (s.veto || s.threat > 0.6) return "defesa";
  if (s.decision === 2 && s.score > 0.6 && s.transFactor > 0.25) return "criacao";
  if (s.budget >= 28 || s.avgMs > 0.6 || s.learnDelta > 0.08 || s.score < 0.4) return "processamento";
  return "equilibrio";
}
function makeEngine(core: number, kind: number): Engine {
  const spec = CORE_FOCUS[core].includes(kind) ? 1.8 : 1.0;
  const engine: Engine = {
    id: `${CORE_NAMES[core]}:${ENGINE_DEFS[kind].id}`, core, kind, kindId: ENGINE_DEFS[kind].id,
    priority: ENGINE_DEFS[kind].base + (spec > 1 ? 3 : 0), calls: 0, lastRun: -1000, totalMs: 0, lastOutput: 0,
    run: (ctx) => {
      const s = ctx.shared; const t = ctx.t;
      switch (kind) {
        case 0: { let sx = 0, sy = 0, n = 0; for (let i = 0; i < ctx.particles.length; i += 53) { sx += ctx.particles[i].x; sy += ctx.particles[i].y; n++; } const cx = n ? sx / n : 0, cy = n ? sy / n : 0; let spread = 0; for (let i = 0; i < ctx.particles.length; i += 211) spread += Math.hypot(ctx.particles[i].x - cx, ctx.particles[i].y - cy); spread = n ? spread / Math.max(1, Math.floor(ctx.particles.length / 211)) : 180; s.swarmX = cx; s.swarmY = cy; s.spread = spread; return spread; }
        case 1: { s.attentionX += (s.swarmX - s.attentionX) * 0.2; s.attentionY += (s.swarmY - s.attentionY) * 0.2; return Math.hypot(s.swarmX - s.attentionX, s.swarmY - s.attentionY); }
        case 2: { s.recent[s.recentIdx % 32] = ctx.beat * 100 + s.spread; s.recentIdx += 1; return s.recentIdx; }
        case 3: { s.permanent[core] += (s.weights[core] - s.permanent[core]) * 0.05; return s.permanent[core]; }
        case 4: { const spreadErr = clamp((180 - s.spread) / 180, -1, 1); const target = clamp(spreadErr * 0.6 + (s.simScore[core] - 0.5) * 0.8, -1, 1); const before = s.weights[core]; s.weights[core] = clamp(s.weights[core] + (target - s.weights[core]) * 0.02 * spec, -1, 1); s.learnDelta = Math.max(s.learnDelta * 0.9, Math.abs(s.weights[core] - before)); return s.weights[core]; }
        case 5: { const spreadErr = clamp((180 - s.spread) / 180, -1, 1); s.reasoned[core] = clamp(0.011 + spreadErr * 0.004 + s.threat * 0.002, 0.004, 0.023); return s.reasoned[core]; }
        case 6: { const choice = s.veto ? 0 : s.score > 0.55 ? 2 : 1; if (core === 12) s.decision = choice; else s.localDecision[core] = choice; return choice; }
        case 7: { s.prediction[core] = s.spread + (s.spread - s.prevSpread) * 2; return s.prediction[core]; }
        case 8: { const best = ctx.history.length ? ctx.history[ctx.history.length - 1] : ctx.pattern.waveAngle; s.candidate[core] += (best - s.candidate[core]) * 0.03 + (s.simScore[core] - 0.5) * 0.05; return s.candidate[core]; }
        case 9: { const spreadErr = clamp((180 - s.spread) / 180, -1, 1); const predErr = clamp((s.prediction[core] - 180) / 180, -1, 1); s.adaptAngle[core] = clamp(spreadErr * 0.05 * spec - predErr * 0.02, -0.09, 0.09); s.adaptTwist[core] = clamp(spreadErr * 0.08 - predErr * 0.03, -0.12, 0.12); s.adaptCoupling[core] = clamp(0.03 + Math.abs(spreadErr) * 0.06, 0, 0.12); return s.adaptAngle[core]; }
        case 10: { const avg = (s.weights[(core + 12) % 13] + s.weights[(core + 1) % 13]) * 0.5; s.weights[core] += (avg - s.weights[core]) * 0.08 * spec; return s.weights[core]; }
        case 11: { s.syncOffset[core] = clamp((ctx.beat - 0.5) * 0.3 + (s.weights[core] - s.weights[(core + 1) % 13]) * 0.1, -0.3, 0.3); return s.syncOffset[core]; }
        case 12: { let faults = 0; for (let i = 0; i < ctx.particles.length; i += 997) { const p = ctx.particles[i]; if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.x > 4000 || p.y < 0 || p.y > 4000) faults++; } s.faults = faults; s.health = clamp(1 - faults / 100, 0, 1); return s.health; }
        case 13: { if (s.health < 0.9) { s.weights[core] = s.permanent[core]; return 1; } return 0; }
        case 14: { if (core === 11) { s.threat = clamp(s.faults / 200 + (s.health < 0.95 ? 0.2 : 0), 0, 1); s.veto = s.threat > 0.6; return s.threat; } return s.threat; }
        case 15: { const last = ctx.history.length ? ctx.history[ctx.history.length - 1] : 0; s.recognized[core] = Math.cos(angDiff(ctx.pattern.waveAngle, last)); return s.recognized[core]; }
        case 16: { if (core === 12) { s.plan = s.threat > 0.4 ? [14, 13, 12, 6] : s.score < 0.4 ? [8, 19, 21, 4] : [0, 11, 4, 9]; return s.plan.length; } return 0; }
        case 17: { if (core === 4) s.budget = ctx.dt > 0.032 ? Math.max(16, s.budget - 2) : Math.min(32, s.budget + 1); return s.budget; }
        case 18: { s.simScore[core] = clamp(1 - Math.abs(angDiff(s.candidate[core], ctx.history.length ? ctx.history[ctx.history.length - 1] : 0)) / Math.PI, 0, 1); return s.simScore[core]; }
        case 19: { const g = ctx.pattern.generation; s.exploration[core] = s.candidate[core] + Math.sin(g * 1.7 + core * 0.9) * 0.6; return s.exploration[core]; }
        case 20: { const raw = clamp(1 - Math.abs(s.spread - 180) / 400, 0, 1); s.score += (raw - s.score) * 0.05; return s.score; }
        case 21: { if (core === 12 && s.pending) { const next = evolvePattern(ctx.pattern, ctx.history); if (s.simScore[12] > 0.5) next.waveAngle += (s.candidate[12] - next.waveAngle) * 0.15; ctx.history.push(next.waveAngle); if (ctx.history.length > 4) ctx.history.shift(); s.pending = false; ctx.setPattern(next); } return ctx.pattern.generation; }
        default: { s.avgMs = engine.calls ? engine.totalMs / engine.calls : 0; s.meta = clamp(1 - s.avgMs / 2, 0, 1); return s.meta; }
      }
    },
  };
  return engine;
}
function createEngines(): Engine[] { const out: Engine[] = []; for (let core = 0; core < 13; core++) for (let kind = 0; kind < 23; kind++) out.push(makeEngine(core, kind)); return out; }
// --- FORMA DA ABELHA (anatomia só na construção — nunca por frame) ---
function beeUV(x: number, y: number, cx: number, cy: number, rx: number, ry: number) { return { u: (x - cx) / rx, v: (y - cy) / ry }; }
function inHead(u: number, v: number) { const dx = (u - 0.68) / 0.21; const dy = v / 0.27; return dx * dx + dy * dy <= 1; }
function inThorax(u: number, v: number) { const dx = (u - 0.30) / 0.29; const dy = (v - 0.02) / 0.38; return dx * dx + dy * dy <= 1; }
function inAbdomen(u: number, v: number) { if (u > 0.06 || u < -0.90) return false; const taper = 1 - 0.34 * Math.max(0, -u - 0.28); const dx = (u + 0.35) / 0.55; const dy = v / (0.40 * taper); return dx * dx + dy * dy <= 1; }
let wingFlap = 0;
function inWing(u: number, v: number) {
  const flap = 1 + wingFlap * 0.22;
  const wing = (cu: number, cv: number, a: number, b: number, rot: number) => {
    const cos = Math.cos(rot), sin = Math.sin(rot); const dx = u - cu, dy = v - cv;
    const lx = dx * cos + dy * sin; const ly = -dx * sin + dy * cos; const bb = b * flap;
    const taper = lx > a * 0.2 ? 1 - 0.28 * Math.max(0, (lx - a * 0.2) / (a * 0.8)) : 1;
    return (lx / a) * (lx / a) + (ly / (bb * taper)) * (ly / (bb * taper)) <= 1;
  };
  return wing(0.06, -0.58, 0.58, 0.22, Math.PI + 0.32) || wing(-0.22, -0.60, 0.30, 0.11, Math.PI + 0.48);
}
function inStinger(u: number, v: number) { return u <= -0.84 && u >= -1.04 && Math.abs(v - (-u - 0.84) * 0.06) <= (u + 1.04) * 0.20 + 0.008; }
function inLegs(u: number, v: number) { if (v < 0.34 || v > 0.70) return false; const legs = [0.52, 0.44, 0.32, 0.24, 0.10, 0.02]; return legs.some((lx) => Math.abs(u - (lx + (v - 0.34) * 0.14)) < 0.030); }
function inMandibles(u: number, v: number) { return (u >= 0.78 && u <= 0.90 && v >= 0.10 && v <= 0.26) || (u >= 0.78 && u <= 0.88 && v >= -0.24 && v <= -0.08) || (u >= 0.84 && u <= 0.94 && v >= 0.26 && v <= 0.40); }
function insideBee(x: number, y: number, cx: number, cy: number, rx: number, ry: number) { const { u, v } = beeUV(x, y, cx, cy, rx, ry); return inHead(u, v) || inThorax(u, v) || inAbdomen(u, v) || inWing(u, v) || inStinger(u, v) || inLegs(u, v) || inMandibles(u, v); }
function insideUV(u: number, v: number) { return inHead(u, v) || inThorax(u, v) || inAbdomen(u, v) || inWing(u, v) || inStinger(u, v) || inLegs(u, v) || inMandibles(u, v); }
function containPoint(x: number, y: number, cx: number, cy: number, rx: number, ry: number, anchorX: number, anchorY: number) {
  let px = x, py = y;
  for (let k = 0; k < 10 && !insideBee(px, py, cx, cy, rx, ry); k++) { px = anchorX + (px - anchorX) * 0.55; py = anchorY + (py - anchorY) * 0.55; }
  for (let k = 0; k < 10 && !insideBee(px, py, cx, cy, rx, ry); k++) { px = cx + (px - cx) * 0.8; py = cy + (py - cy) * 0.8; }
  return { x: px, y: py };
}
function abdomenStripe(u: number, v: number) {
  if (!inAbdomen(u, v)) return 0;
  if (u > -0.10) return 0; if (u > -0.21) return 1; if (u > -0.41) return 0;
  if (u > -0.52) return 1; if (u > -0.67) return 0; if (u > -0.79) return 1; return 0;
}
function rotate3D(u: number, z: number, cosR: number, sinR: number) { const u2 = u * cosR + z * sinR; const z2 = -u * sinR + z * cosR; const persp = 1 + 0.18 * z2; return { u: u2, z: z2, persp }; }
function beatFromT(t: number) { const beatCycle = 60 / CRYPY_DNA.bpm; const beatT = t % beatCycle; return Math.exp(-beatT * 4.2) + 0.38 * Math.exp(-Math.max(0, beatT - 0.22) * 9); }
function pickCluster(blocks: InjectedBlock[]): number { if (Math.random() > 0.46) return 0; let roll = Math.random(); for (let i = 0; i < blocks.length; i++) { roll -= blocks[i].share; if (roll <= 0) return i + 1; } return blocks.length; }
type Target = { x: number; y: number; z: number; region: RegionKey };
function buildParticles(w: number, h: number): Particle[] {
  const cx = w / 2; const cy = h * 0.50; const rx = Math.min(w * 0.495, 660); const ry = Math.min(h * 0.47, 450);
  const injected = deriveInjectedBlocks();
  const toXY = (u: number, v: number) => ({ x: cx + u * rx, y: cy + v * ry });
  const sampleEllipse = (cu: number, cv: number, a: number, b: number) => { const r = Math.sqrt(Math.random()); const th = Math.random() * Math.PI * 2; return { u: cu + Math.cos(th) * r * a, v: cv + Math.sin(th) * r * b }; };
  const sampleHead = (): Target => {
    if (Math.random() < 0.14) { const oc = [{ u: 0.60, v: -0.20 }, { u: 0.68, v: -0.25 }, { u: 0.76, v: -0.19 }][Math.floor(Math.random() * 3)]; const { x, y } = toXY(oc.u + (Math.random() - 0.5) * 0.022, oc.v + (Math.random() - 0.5) * 0.022); return { x, y, z: 0.55 + Math.random() * 0.2, region: "head" }; }
    const { u, v } = sampleEllipse(0.68, 0, 0.21, 0.27); const { x, y } = toXY(u, v); return { x, y, z: (Math.random() - 0.5) * 0.4, region: "head" };
  };
  const sampleEyes = (): Target => {
    const eye = Math.random() < 0.5 ? { cu: 0.76, cv: -0.04, a: 0.105, b: 0.145 } : { cu: 0.73, cv: 0.13, a: 0.092, b: 0.130 };
    const { u, v } = sampleEllipse(eye.cu, eye.cv, eye.a, eye.b);
    const stepU = 0.016, stepV = 0.0138; const row = Math.round((v - eye.cv) / stepV); const colOffset = (Math.abs(row) % 2) * 0.5 * stepU;
    const fu = Math.round((u - eye.cu - colOffset) / stepU) * stepU + colOffset + (Math.random() - 0.5) * 0.005;
    const fv = row * stepV + (Math.random() - 0.5) * 0.005; const { x, y } = toXY(eye.cu + fu, eye.cv + fv);
    return { x, y, z: 0.45 + Math.random() * 0.25, region: "eyes" };
  };
  const sampleAntennae = (): Target => {
    const side = Math.random() < 0.5 ? 0 : 1;
    const base = side === 0 ? { x: 0.80, y: -0.16 } : { x: 0.78, y: -0.10 };
    const elbow = side === 0 ? { x: 0.94, y: -0.38 } : { x: 0.90, y: -0.32 };
    const tip = side === 0 ? { x: 1.04, y: -0.44 } : { x: 1.00, y: -0.36 };
    const t = Math.random(); let u: number, v: number;
    if (t < 0.45) { const s = t / 0.45; u = base.x + (elbow.x - base.x) * s; v = base.y + (elbow.y - base.y) * s; }
    else { const s = (t - 0.45) / 0.55; const curve = Math.sin(s * Math.PI) * 0.02; u = elbow.x + (tip.x - elbow.x) * s; v = elbow.y + (tip.y - elbow.y) * s + curve; if (s > 0.85) { u += (Math.random() - 0.5) * 0.010; v += (Math.random() - 0.5) * 0.010; } }
    const { x, y } = toXY(u + (Math.random() - 0.5) * 0.011, v + (Math.random() - 0.5) * 0.011); return { x, y, z: 0.25 + Math.random() * 0.25, region: "antennae" };
  };
  const sampleMandibles = (): Target => {
    if (Math.random() < 0.42) { const { x, y } = toXY(0.86 + Math.random() * 0.09, 0.27 + Math.random() * 0.15); return { x, y, z: 0.35 + Math.random() * 0.2, region: "mandibles" }; }
    const upper = Math.random() < 0.5; const t = Math.random();
    const u = upper ? 0.90 - t * 0.11 - Math.sin(t * Math.PI) * 0.015 : 0.88 - t * 0.10 - Math.sin(t * Math.PI) * 0.015;
    const v = upper ? 0.12 + t * 0.12 + Math.sin(t * Math.PI) * 0.02 : -0.10 - t * 0.12 - Math.sin(t * Math.PI) * 0.02;
    const { x, y } = toXY(u + (Math.random() - 0.5) * 0.010, v + (Math.random() - 0.5) * 0.010); return { x, y, z: 0.35 + Math.random() * 0.20, region: "mandibles" };
  };
  const sampleThorax = (): Target => {
    if (Math.random() < 0.38) { const th = Math.random() * Math.PI * 2; const bu = 0.30 + Math.cos(th) * 0.29; const bv = 0.02 + Math.sin(th) * 0.38; const out = Math.random() * 0.085; const u = bu + Math.cos(th) * out; const v = bv + Math.sin(th) * out + (Math.random() - 0.5) * 0.014; const { x, y } = toXY(u, v); return { x, y, z: (Math.random() - 0.5) * 0.5, region: "thorax" }; }
    const { u, v } = sampleEllipse(0.30, 0.02, 0.29, 0.38); const { x, y } = toXY(u, v); return { x, y, z: (Math.random() - 0.5) * 0.5, region: "thorax" };
  };
  const sampleAbdomen = (): Target => {
    for (let attempt = 0; attempt < 60; attempt++) { const u = 0.06 - Math.random() * 0.96; const v = (Math.random() * 2 - 1) * 0.40; if (inAbdomen(u, v)) { const { x, y } = toXY(u, v); const taper = 1 - 0.34 * Math.max(0, -u - 0.28); return { x, y, z: (Math.random() - 0.5) * 0.6 * taper, region: "abdomen" }; } }
    const { x, y } = toXY(-0.35, 0); return { x, y, z: 0, region: "abdomen" };
  };
  const WINGS = [{ cu: 0.06, cv: -0.58, a: 0.58, b: 0.22, rot: Math.PI + 0.32, fore: true }, { cu: -0.22, cv: -0.60, a: 0.30, b: 0.11, rot: Math.PI + 0.48, fore: false }];
  const sampleWings = (): Target => {
    const wing = WINGS[Math.floor(Math.random() * 2)]; const cos = Math.cos(wing.rot), sin = Math.sin(wing.rot); let lu: number, lv: number;
    if (Math.random() < 0.55) { const vein = Math.floor(Math.random() * 4); const s = Math.random(); const tip = vein === 0 ? { u: 0.92, v: 0.55 } : vein === 1 ? { u: 0.88, v: -0.30 } : vein === 2 ? { u: 0.55, v: 0.85 } : { u: 0.35, v: -0.85 }; lu = -0.85 + (tip.u + 0.85) * s + (Math.random() - 0.5) * 0.025; lv = 0 + (tip.v - 0) * s + (Math.random() - 0.5) * 0.025; lu *= wing.a; lv *= wing.b; }
    else { const r = Math.sqrt(Math.random()); const th = Math.random() * Math.PI * 2; lu = Math.cos(th) * r * wing.a; const taper = wing.fore && lu > 0 ? 1 - 0.25 * (lu / wing.a) : 1; lv = Math.sin(th) * r * wing.b * taper; }
    const u = wing.cu + lu * cos - lv * sin; const v = wing.cv + lu * sin + lv * cos; const { x, y } = toXY(u, v); return { x, y, z: 0.35 + Math.random() * 0.30, region: "wings" };
  };
  const LEGS_U = [0.52, 0.44, 0.32, 0.24, 0.10, 0.02];
  const sampleLegs = (): Target => {
    const legIdx = Math.floor(Math.random() * 6); const lu = LEGS_U[legIdx]; const isHind = legIdx >= 4; const t = Math.random();
    const baseU = lu + 0.14 * t; const baseV = 0.34 + 0.36 * t; let u = baseU, v = baseV; const roll = Math.random();
    if (isHind && roll < 0.26) { const a = Math.random() * Math.PI * 2; const r = Math.sqrt(Math.random()); u = lu + 0.14 * 0.55 + Math.cos(a) * r * 0.038 - 0.022; v = 0.34 + 0.36 * 0.55 + Math.sin(a) * r * 0.028; }
    else if (roll < 0.32) { const jointT = [0.22, 0.50, 0.78][Math.floor(Math.random() * 3)]; const ju = lu + 0.14 * jointT; const jv = 0.34 + 0.36 * jointT; const a = Math.random() * Math.PI * 2; const r = Math.sqrt(Math.random()) * 0.030; u = ju + Math.cos(a) * r; v = jv + Math.sin(a) * r; }
    else { u += (Math.random() - 0.5) * 0.013; v += (Math.random() - 0.5) * 0.013; }
    const { x, y } = toXY(u, v); return { x, y, z: -0.15 + (Math.random() - 0.5) * 0.30, region: "legs" };
  };
  const sampleStinger = (): Target => { const u = -0.84 - Math.random() * 0.20; const centerV = (-u - 0.84) * 0.06; const half = (u + 1.04) * 0.20 + 0.008; const v = centerV + (Math.random() * 2 - 1) * half; const { x, y } = toXY(u, v); return { x, y, z: (Math.random() - 0.5) * 0.20, region: "stinger" }; };
  const sampleCore = (): Target => {
    const t = Math.pow(Math.random(), 0.72); const arms = Math.random() < 0.5 ? 0 : Math.PI; const ang = arms + t * Math.PI * 4.6 + (Math.random() - 0.5) * 0.14;
    let rad = 0.05 + t * 0.95; const thick = 0.016 + (1 - t) * 0.026; const cu = 0, cv = 0; let u = cu, v = cv;
    for (let attempt = 0; attempt < 12; attempt++) { u = cu + Math.cos(ang) * rad * 0.52 + (Math.random() - 0.5) * thick; v = cv + Math.sin(ang) * rad * 0.20 + (Math.random() - 0.5) * thick * 0.7; if (insideUV(u, v)) break; rad *= 0.82; u = cu + Math.cos(ang) * rad * 0.52; v = cv + Math.sin(ang) * rad * 0.20; }
    if (!insideUV(u, v)) { u = cu; v = cv; } const { x, y } = toXY(u, v); return { x, y, z: (Math.random() - 0.5) * 0.22, region: "core" };
  };
  const samplers: Record<RegionKey, () => Target> = { head: sampleHead, eyes: sampleEyes, antennae: sampleAntennae, mandibles: sampleMandibles, thorax: sampleThorax, abdomen: sampleAbdomen, wings: sampleWings, legs: sampleLegs, stinger: sampleStinger, core: sampleCore };
  const targets: Target[] = [];
  (Object.keys(REGION_COUNTS) as RegionKey[]).forEach((region) => { for (let i = 0; i < REGION_COUNTS[region]; i++) targets.push(samplers[region]()); });
  for (let i = targets.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [targets[i], targets[j]] = [targets[j], targets[i]]; }
  const out: Particle[] = []; let cursor = 0;
  for (let layer = 0; layer < 13; layer++) {
    for (let k = 0; k < LAYER_COUNTS[layer]; k++) {
      const t = targets[cursor++]; const cluster = t.region === "core" ? 0 : pickCluster(injected);
      let tx = t.x; let ty = t.y; let startX = t.x + (layer - 6) * 4.5; let startY = t.y + (layer - 6) * 2.8;
      if (cluster > 0) { const block = injected[cluster - 1]; const a = Math.random() * Math.PI * 2; const rr = Math.sqrt(Math.random()) * block.radius; tx = Math.cos(a) * rr; ty = Math.sin(a) * rr * 0.82; startX = cx + tx; startY = cy + ty; }
      const { u, v } = beeUV(t.x, t.y, cx, cy, rx, ry);
      const nanoboots = out.length < STACK_AUDIT.boostedPoints ? STACK_AUDIT.boostedStackPerPoint : STACK_AUDIT.baseStackPerPoint;
      out.push({ tx, ty, x: startX, y: startY, z: t.z, region: t.region, layer, orbit: 0.8 + Math.random() * 2.6, speed: 0.5 + Math.random() * 1.1, phase: Math.random() * Math.PI * 2, drift: Math.random() * Math.PI * 2, learn: Math.random() * 2 - 1, sync: (Math.random() - 0.5) * 0.4, band: 0, stripe: t.region === "eyes" ? 1 : abdomenStripe(u, v), cluster });
    }
  }
  return out;
}
function smooth(t: number) { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); }
// Abelha pequena sem shadowBlur/gradiente por frame (sprites pré-renderizados fora).
function drawBee(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, bee: Bee, t: number) {
  const s = bee.size; const flap = Math.sin(t * 22 + bee.phase * 7) * 0.55;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  let bodyColor = bee.color;
  if (bee.kind === "lucy") { const hue = ((t * 140 + bee.phase * 57) % 360 + 360) % 360; bodyColor = `hsl(${hue}, 100%, 62%)`; }
  else if (bee.kind === "prisma") { const hue = ((t * 110 + bee.phase * 57) % 360 + 360) % 360; bodyColor = `hsl(${hue}, 100%, 60%)`; }
  else if (bee.kind === "baby") bodyColor = "#000000";
  else if (bee.kind === "lua") bodyColor = "#0D1B4C";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.save(); ctx.translate(-s * 0.1, -s * 0.55); ctx.rotate(-0.5 + flap * 0.4); ctx.beginPath(); ctx.ellipse(0, -s * 0.45, s * 0.62, s * 0.30, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(s * 0.15, -s * 0.50); ctx.rotate(0.35 + flap * 0.5); ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.58, s * 0.28, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.95, s * 0.58, 0, 0, Math.PI * 2); ctx.fillStyle = bodyColor; ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.82, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * 0.92, 0); ctx.lineTo(-s * 1.28, s * 0.14); ctx.lineTo(-s * 1.28, -s * 0.14); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function makeGlowSprite(rgb: string): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d")!; const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb},1)`); grad.addColorStop(0.28, `rgba(${rgb},0.55)`); grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64); return c;
}
// ---------- DADOS PRÉ-CALCULADOS (uma vez por resize — nunca por frame) ----------
type FlatData = {
  n: number;
  baseU: Float32Array; baseV: Float32Array; z: Float32Array;
  clOu: Float32Array; clOv: Float32Array;
  orbit: Float32Array; speed: Float32Array; phase: Float32Array; drift: Float32Array; sync: Float32Array;
  layer: Uint8Array; stripe: Uint8Array; cluster: Uint8Array; region: Uint8Array; band: Uint8Array; boosted: Uint8Array; isCore: Uint8Array;
  x: Float32Array; y: Float32Array;
  baseOrder: Int32Array; baseGroups: Array<{ s: number; e: number; stripe: number; layer: number; band: number }>;
  clusterOrders: Int32Array[]; clusterGroups: Array<Array<{ s: number; e: number; band: number }>>;
  spiralOrder: Int32Array; spiralGroups: Array<{ s: number; e: number; band: number }>;
  blackOrder: Int32Array; eyeOrder: Int32Array; eyeHiOrder: Int32Array;
  wingOrder: Int32Array; wingVeinOrder: Int32Array; shineOrder: Int32Array;
  boostedOrder: Int32Array; boostedGroups: Array<{ s: number; e: number; stripe: number; layer: number; band: number }>;
};
const REGION_CODE: Record<string, number> = { head: 0, eyes: 1, antennae: 2, mandibles: 3, thorax: 4, abdomen: 5, wings: 6, legs: 7, stinger: 8, core: 9 };
function buildFlat(particles: Particle[], w: number, h: number): FlatData {
  const n = particles.length;
  const cx = w / 2, cy = h * 0.5, rx = Math.min(w * 0.495, 660), ry = Math.min(h * 0.47, 450);
  const baseU = new Float32Array(n), baseV = new Float32Array(n), z = new Float32Array(n);
  const clOu = new Float32Array(n), clOv = new Float32Array(n);
  const orbit = new Float32Array(n), speed = new Float32Array(n), phase = new Float32Array(n), drift = new Float32Array(n), sync = new Float32Array(n);
  const layer = new Uint8Array(n), stripe = new Uint8Array(n), cluster = new Uint8Array(n), region = new Uint8Array(n), band = new Uint8Array(n), boosted = new Uint8Array(n), isCore = new Uint8Array(n);
  const x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = particles[i];
    baseU[i] = (p.tx - cx) / rx; baseV[i] = (p.ty - cy) / ry; z[i] = p.z;
    clOu[i] = p.tx / rx; clOv[i] = p.ty / ry;
    orbit[i] = p.orbit; speed[i] = p.speed; phase[i] = p.phase; drift[i] = p.drift; sync[i] = p.sync;
    layer[i] = p.layer; stripe[i] = p.stripe; cluster[i] = p.cluster; region[i] = REGION_CODE[p.region] ?? 0;
    boosted[i] = p.nanoboots === NANOBOOTS_BOOSTED ? 1 : 0; isCore[i] = p.region === "core" ? 1 : 0;
    // faixa estática derivada da fase (variação dourada sem recalcular por frame)
    let b = Math.floor(((Math.sin(p.phase * 1.7 + p.layer) + 1) / 2) * 4); if (b < 0) b = 0; else if (b > 3) b = 3; band[i] = b;
    x[i] = p.x; y[i] = p.y;
  }
  const groupIndices = (indices: number[], keyFn: (i: number) => number) => {
    const sorted = indices.slice().sort((a, b) => keyFn(a) - keyFn(b));
    const groups: Array<{ s: number; e: number; key: number }> = [];
    let s = 0;
    while (s < sorted.length) { let e = s + 1; const k = keyFn(sorted[s]); while (e < sorted.length && keyFn(sorted[e]) === k) e++; groups.push({ s, e, key: k }); s = e; }
    return { order: Int32Array.from(sorted), groups };
  };
  // enxame-base: um lote por (stripe, layer, band) — um único fillStyle por lote
  const baseIdx: number[] = [];
  const blackIdx: number[] = [], eyeIdx: number[] = [], eyeHiIdx: number[] = [], wingIdx: number[] = [], wingVeinIdx: number[] = [], shineIdx: number[] = [];
  const spiralIdx: number[] = [], boostedIdx: number[] = [];
  const clusterIdx: number[][] = deriveInjectedBlocks().map(() => []);
  for (let i = 0; i < n; i++) {
    const cl = cluster[i];
    if (cl > 0) { clusterIdx[cl - 1].push(i); continue; }
    baseIdx.push(i);
    const r = region[i];
    if (r === 1 || r === 2 || r === 3 || r === 6 || r === 7 || r === 8 || r === 0 || r === 5) blackIdx.push(i);
    if (r === 1) { eyeIdx.push(i); if (i % 29 === 0) eyeHiIdx.push(i); }
    if (r === 6) { wingIdx.push(i); if (i % 17 === 0) wingVeinIdx.push(i); }
    if ((r === 4 || r === 5) && i % 43 === 0) shineIdx.push(i);
    if (isCore[i]) spiralIdx.push(i);
    if (boosted[i]) boostedIdx.push(i);
  }
  const baseKey = (i: number) => (stripe[i] * 13 + layer[i]) * 4 + band[i];
  const baseG = groupIndices(baseIdx, baseKey);
  const baseGroups = baseG.groups.map((g) => ({ s: g.s, e: g.e, stripe: Math.floor(g.key / 52), layer: Math.floor((g.key % 52) / 4), band: g.key % 4 }));
  const boostedG = groupIndices(boostedIdx, baseKey);
  const boostedGroups = boostedG.groups.map((g) => ({ s: g.s, e: g.e, stripe: Math.floor(g.key / 52), layer: Math.floor((g.key % 52) / 4), band: g.key % 4 }));
  const spiralG = groupIndices(spiralIdx, (i) => band[i]);
  const clusterOrders: Int32Array[] = []; const clusterGroups: Array<Array<{ s: number; e: number; band: number }>> = [];
  for (let c = 0; c < clusterIdx.length; c++) { const g = groupIndices(clusterIdx[c], (i) => band[i]); clusterOrders.push(g.order); clusterGroups.push(g.groups.map((gg) => ({ s: gg.s, e: gg.e, band: gg.key }))); }
  return {
    n, baseU, baseV, z, clOu, clOv, orbit, speed, phase, drift, sync, layer, stripe, cluster, region, band, boosted, isCore, x, y,
    baseOrder: baseG.order, baseGroups,
    clusterOrders, clusterGroups,
    spiralOrder: spiralG.order, spiralGroups: spiralG.groups.map((g) => ({ s: g.s, e: g.e, band: g.key })),
    blackOrder: Int32Array.from(blackIdx), eyeOrder: Int32Array.from(eyeIdx), eyeHiOrder: Int32Array.from(eyeHiIdx),
    wingOrder: Int32Array.from(wingIdx), wingVeinOrder: Int32Array.from(wingVeinIdx), shineOrder: Int32Array.from(shineIdx),
    boostedOrder: boostedG.order, boostedGroups,
  };
}
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const flatRef = useRef<FlatData | null>(null);
  const startRef = useRef(0);
  const beeAnglesRef = useRef<number[]>(BEES.map((b) => b.phase));
  const prevElapsedRef = useRef(0);
  const patternRef = useRef<Pattern>({ generation: 0, waveAngle: 0.6, waveFreq: 0.011, waveSpeed: 0.9, twist: 0.8, coupling: 0.7, hueShift: 0, spin: 1 });
  const patternHistoryRef = useRef<number[]>([0.6]);
  const prevCycleRef = useRef(0);
  const layerLearnRef = useRef<Float32Array>(new Float32Array(13));
  const enginesRef = useRef<Engine[] | null>(null);
  if (!enginesRef.current) enginesRef.current = createEngines();
  const sharedRef = useRef<Shared | null>(null);
  if (!sharedRef.current) sharedRef.current = makeShared();
  const frameRef = useRef(0);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    // DPR travado em 1 — performance máxima, sem upscale.
    const DPR = 1;
    let raf = 0; let running = true; let lastDraw = 0; let skipNext = false; let hiddenAt = 0;
    startRef.current = performance.now();
    void carregarEvolutivo();
    const glowGold = makeGlowSprite("255,196,0");
    const glowAmber = makeGlowSprite("255,157,0");
    const glowDeep = makeGlowSprite("255,109,0");
    const resize = () => {
      const w = Math.floor(window.innerWidth * DPR); const h = Math.floor(window.innerHeight * DPR);
      canvas.width = w; canvas.height = h;
      particlesRef.current = buildParticles(w, h);
      flatRef.current = buildFlat(particlesRef.current, w, h);
      ctx.fillStyle = "#060402"; ctx.fillRect(0, 0, w, h);
    };
    resize(); window.addEventListener("resize", resize);
    // Centros dos aglomerados e abelhas: arrays reutilizados, zero objeto por frame.
    const centersX = new Float32Array(12), centersY = new Float32Array(12), centersS = new Float32Array(12), centersU = new Float32Array(12), centersV = new Float32Array(12);
    const beeBX = new Float32Array(13), beeBY = new Float32Array(13), beeHead = new Float32Array(13);
    const layerLearn = layerLearnRef.current;
    const onVis = () => {
      if (document.hidden) { running = false; hiddenAt = performance.now(); cancelAnimationFrame(raf); }
      else if (!running) { running = true; startRef.current += performance.now() - hiddenAt; prevElapsedRef.current = 0; lastDraw = 0; raf = requestAnimationFrame(frame); }
    };
    document.addEventListener("visibilitychange", onVis);
    const frame = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      // FPS travado em 60: em telas 120Hz, desenha a cada ~16,7ms.
      if (now - lastDraw < 15.5) return;
      // Pula frame se o anterior estourou o orçamento.
      if (skipNext) { skipNext = false; lastDraw = now; return; }
      const frameStart = performance.now();
      lastDraw = now;
      const flat = flatRef.current; if (!flat) return;
      const w = canvas.width, h = canvas.height;
      const elapsed = (now - startRef.current) / 1000; const t = elapsed;
      const cycle = 22; const cycleT = elapsed % cycle;
      const shared = sharedRef.current!; const engines = enginesRef.current!;
      if (cycleT < prevCycleRef.current) shared.pending = true;
      prevCycleRef.current = cycleT;
      const cx = w / 2, cy = h * 0.50;
      const spreadErrNow = clamp((180 - shared.spread) / 180, -1, 1);
      const beatNow = beatFromT(t);
      shared.breath = 1 + 0.028 * (beatNow - 0.5) + spreadErrNow * 0.02;
      const rx = Math.min(w * 0.495, 660) * shared.breath;
      const ry = Math.min(h * 0.47, 450) * shared.breath;
      // CORPO RÍGIDO — CÂMERA LENTA: 1 volta completa a cada 32 batimentos de 72 BPM (26,67s) — rotação bem devagar, suave, em slow motion, todos os nanoboots girando juntos como um único corpo, em sincronia exata com a pulsação de 72 BPM.
      const beatsPerTurn = 32; const rot = t * ((Math.PI * 2) / (beatsPerTurn * (60 / CRYPY_DNA.bpm))); const cosR = Math.cos(rot), sinR = Math.sin(rot);
      const beatCycle = 60 / CRYPY_DNA.bpm; const beatT = t % beatCycle;
      const beat = Math.exp(-beatT * 4.2) + 0.38 * Math.exp(-Math.max(0, beatT - 0.22) * 9);
      const pulse = 1 + 0.22 * beat; wingFlap = beat;
      const dt = Math.max(0, Math.min(0.05, elapsed - prevElapsedRef.current)); prevElapsedRef.current = elapsed;
      frameRef.current += 1; const frameNo = frameRef.current;
      // NEURO-BRAIN V299 com throttle: roda a cada 20 quadros (~3x/s), não por frame.
      if (frameNo % 20 === 0) {
        const demandFor = (kind: number): number => {
          if (kind === 14) return shared.threat * 25;
          if (kind === 13) return (1 - shared.health) * 15 + (1 - shared.health) * 10;
          if (kind === 12) return (1 - shared.health) * 15;
          if (kind === 21 && shared.pending) return 40;
          if (kind === 8) return (1 - shared.score) * 10;
          if (kind === 6 && shared.veto) return 20;
          return 0;
        };
        const scored = engines.map((e) => ({ e, score: e.priority + (shared.plan.includes(e.kind) ? 18 : 0) + (e.core === 12 ? 6 : 0) + (e.core === 11 && e.kind === 14 ? 12 : 0) + demandFor(e.kind) + Math.min(40, (frameNo - e.lastRun) * 0.8) }));
        scored.sort((a, b) => b.score - a.score);
        const active = scored.slice(0, Math.max(1, Math.min(32, shared.budget)));
        const engineCtx: EngineCtx = { t, dt, beat, frame: frameNo, particles: particlesRef.current, pattern: patternRef.current, history: patternHistoryRef.current, shared, setPattern: (p) => { patternRef.current = p; engineCtx.pattern = p; } };
        for (const { e } of active) { const s0 = performance.now(); try { e.lastOutput = e.run(engineCtx); } catch { e.lastOutput = 0; } e.totalMs += performance.now() - s0; e.calls += 1; e.lastRun = frameNo; }
        shared.prevSpread = shared.spread;
        if (patternRef.current.generation !== CRYPY_DNA_EVOLUTIVO.geracao) {
          CRYPY_DNA_EVOLUTIVO.geracao = patternRef.current.generation; CRYPY_DNA_EVOLUTIVO.ultimaEvolucao = t;
          CRYPY_DNA_EVOLUTIVO.registrosAprendizagem.push({ generation: patternRef.current.generation, waveAngle: patternRef.current.waveAngle, score: shared.score, at: t });
          if (CRYPY_DNA_EVOLUTIVO.registrosAprendizagem.length > 40) CRYPY_DNA_EVOLUTIVO.registrosAprendizagem.splice(0, CRYPY_DNA_EVOLUTIVO.registrosAprendizagem.length - 40);
          CRYPY_DNA_EVOLUTIVO.estados = { living: shared.living, score: shared.score, health: shared.health, threat: shared.threat, generation: patternRef.current.generation };
          agendarPersistenciaEvolutivo();
        }
        const wantTrans = shared.decision === 2 && shared.score > 0.6 && !shared.veto ? 1 : 0;
        shared.transFactor += (wantTrans - shared.transFactor) * Math.min(1, dt * 0.8 * 20);
        shared.learnDelta *= 0.985; shared.living = deriveLiving(shared);
      }
      const living = shared.living; const pattern = patternRef.current;
      let aAngle = 0, aTwist = 0, aCouple = 0, aWeight = 0, aReason = 0, aSync = 0;
      for (let i = 0; i < 13; i++) { aAngle += shared.adaptAngle[i]; aTwist += shared.adaptTwist[i]; aCouple += shared.adaptCoupling[i]; aWeight += shared.weights[i]; aReason += shared.reasoned[i]; aSync += shared.syncOffset[i]; }
      const avgSync = aSync / 13;
      pattern.waveAngle += dt * 0.045 * pattern.spin + (aAngle / 13) * dt * 0.5;
      const hueTarget = living === "defesa" ? 32 : living === "processamento" ? 38 : living === "criacao" ? 52 : 46;
      pattern.hueShift = clamp(pattern.hueShift + (hueTarget - pattern.hueShift) * Math.min(1, dt * 1.2) + (aWeight / 13) * dt * 0.4, -8, 8);
      pattern.twist = clamp(pattern.twist + (aTwist / 13) * dt * 0.2, -1.7, 1.7);
      pattern.coupling = clamp(pattern.coupling + (aCouple / 13) * dt * 0.1, 0.35, 1.45);
      if (aReason > 0) pattern.waveFreq = clamp(aReason / 13, 0.004, 0.023);
      pattern.waveSpeed = clamp(0.9 + shared.decision * 0.1 - shared.threat * 0.2, 0.35, 1.9);
      const waveDirX = Math.cos(pattern.waveAngle), waveDirY = Math.sin(pattern.waveAngle);
      const wavePhase = t * pattern.waveSpeed;
      const vetoDamp = shared.veto ? 0.55 : 1 - shared.threat * 0.25;
      // Centros dos aglomerados — só seno/cosseno, sem objeto, sem contenção por frame.
      const injected = deriveInjectedBlocks(); const transF = shared.transFactor;
      // Aglomerados FIXOS no corpo: centro definido no sistema do corpo (u,v) — gira junto, sem órbita própria.
      for (let ci = 0; ci < injected.length; ci++) {
        const block = injected[ci];
        let cu = Math.cos(block.phase) * block.orbitR;
        let cv = Math.sin(block.phase) * block.orbitR;
        if (transF > 0.01) { const ga = (ci / injected.length) * Math.PI * 2 + pattern.waveAngle * 0.3; const gr = 0.30 + 0.06 * Math.sin(pattern.generation * 1.3 + ci); const gx = Math.cos(ga) * gr; const gy = Math.sin(ga) * gr * 0.62; cu += (gx - cu) * transF; cv += (gy - cv) * transF; }
        let scale = 1;
        if (block.behavior === "pulse") scale = 1 + 0.28 * beat;
        else if (block.behavior === "alert") scale = 1 + 0.22 * Math.exp(-beatT * 5);
        centersU[ci] = cu; centersV[ci] = cv; centersS[ci] = scale;
        const u2 = cu * cosR; const persp = 1 + 0.18 * (-cu * sinR);
        centersX[ci] = cx + u2 * rx * persp; centersY[ci] = cy + cv * ry * persp;
      }
      // layerLearn — 13 senos, sem alocar.
      const learnRate = 1 - Math.exp(-pattern.coupling * dt);
      for (let l = 0; l < 13; l++) { const target = (layerLearn[(l + 12) % 13] + layerLearn[(l + 1) % 13]) * 0.5 + Math.sin(t * 0.32 + l * 0.9 + pattern.waveAngle) * 22; layerLearn[l] += (target - layerLearn[l]) * learnRate * 0.35; }
      // ===== ATUALIZAÇÃO BARATA: base pré-calculada + só seno/cosseno 72 BPM =====
      // CORPO RÍGIDO: espiral sem rotação própria (só pulso 72 BPM); cada ponto tem posição fixa no corpo
      // e o pequeno deslocamento vivo é aplicado NO sistema do corpo (u,v) ANTES da rotação — gira junto.
      const spiralPulse = 1 + 0.07 * beat;
      const pull = shared.faults > 0 ? Math.min(0.14, 0.055 + shared.faults * 0.002) : 0.055;
      const maxDist = shared.faults > 0 ? Math.max(6, 14 - shared.faults * 0.2) : 14;
      const { baseU, baseV, z, clOu, clOv, orbit, speed, phase, drift, sync, cluster, isCore, x, y } = flat;
      for (let i = 0; i < flat.n; i++) {
        const cl = cluster[i];
        let ou: number, ov: number;
        if (cl > 0) { const ci = cl - 1; ou = centersU[ci] + clOu[i] * centersS[ci]; ov = centersV[ci] + clOv[i] * centersS[ci]; }
        else if (isCore[i]) { ou = baseU[i] * spiralPulse; ov = baseV[i] * spiralPulse; }
        else { ou = baseU[i]; ov = baseV[i]; }
        const zi = z[i];
        // posição rígida no corpo (só rotação + respiração) — referência da onda e do clamp
        const bu2 = ou * cosR + zi * sinR; const bpersp = 1 + 0.18 * (-ou * sinR + zi * cosR);
        const baseX = cx + bu2 * rx * bpersp; const baseY = cy + ov * ry * bpersp;
        // onda barata: 1 seno por ponto (fase + posição), sem atan2/vizinhança
        const wave = Math.sin((baseX - cx) * waveDirX * pattern.waveFreq * 6 + (baseY - cy) * waveDirY * pattern.waveFreq * 6 + wavePhase + phase[i]) * vetoDamp;
        const syncedPhase = t * speed[i] + phase[i] + sync[i] + avgSync;
        // deslocamento vivo no sistema do corpo — rotaciona junto com a abelha, sem se soltar
        const offU = (Math.cos(syncedPhase) * orbit[i] + Math.sin(t * 0.37 + drift[i]) * 1.4 + waveDirX * wave * 3.4) / rx;
        const offV = (Math.sin(syncedPhase * 1.25 + phase[i]) * orbit[i] * 0.7 + Math.cos(t * 0.29 + drift[i]) * 1.4 + waveDirY * wave * 3.4) / ry;
        const tu = ou + offU, tv = ov + offV;
        const u2 = tu * cosR + zi * sinR; const persp = 1 + 0.18 * (-tu * sinR + zi * cosR);
        let targetX = cx + u2 * rx * persp; let targetY = cy + tv * ry * persp;
        const ddx = targetX - baseX, ddy = targetY - baseY; const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist > maxDist) { const f = maxDist / dist; targetX = baseX + ddx * f; targetY = baseY + ddy * f; }
        if (targetX < 0) targetX = 0; else if (targetX > w) targetX = w;
        if (targetY < 0) targetY = 0; else if (targetY > h) targetY = h;
        x[i] += (targetX - x[i]) * pull; y[i] += (targetY - y[i]) * pull;
      }
      // ===== DESENHO EM LOTES: um fillStyle por lote, sem varrer 23k por cor =====
      ctx.fillStyle = "rgba(6,4,2,0.20)"; ctx.fillRect(0, 0, w, h);
      // rastro contido (90 faíscas, sem containPoint)
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 90; i++) {
        const seed = i * 12.9898 + Math.floor(t * 2) * 0.7;
        const frac = ((seed * 0.37 + t * 0.22) % 1 + 1) % 1;
        const su = -0.78 + frac * 1.56; const sv = Math.sin(seed * 2.1 + t * 1.4) * (0.04 + frac * 0.14) + Math.sin(t * 3 + i) * 3 / ry;
        const su2 = su * cosR; const spersp = 1 + 0.18 * (-su * sinR);
        let sx = cx + su2 * rx * spersp; let sy = cy + sv * ry * spersp;
        // contenção barata: elipse única, sem anatomia
        const eu = (sx - cx) / rx, ev = (sy - cy) / ry; const e = eu * eu + ev * ev;
        if (e > 1) { const f = 0.92 / Math.sqrt(e); sx = cx + eu * rx * f; sy = cy + ev * ry * f; }
        const fade = 1 - frac; const size = PARTICLE_PX * (1.6 + fade * 1.8);
        ctx.globalAlpha = Math.max(0, fade * (0.35 + 0.65 * beat));
        ctx.fillStyle = `hsl(${goldenHue(44 + i * 0.4)}, 100%, ${78 + fade * 20}%)`;
        ctx.fillRect(sx, sy, size, size);
      }
      ctx.globalAlpha = 1;
      const light = 74 + 22 * beat;
      const isolate = shared.veto; const isoX = shared.swarmX, isoY = shared.swarmY;
      // borda preta em nanoboots — 1 lote
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#000000"; ctx.globalAlpha = 0.95;
      { const o = flat.blackOrder; const bs = PARTICLE_PX * 2.6; const off = PARTICLE_PX * 0.8;
        for (let k = 0; k < o.length; k++) { const i = o[k]; ctx.fillRect(x[i] - off, y[i] - off, bs, bs); } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter";
      // enxame-base em lotes (stripe × layer × band)
      for (const g of flat.baseGroups) {
        const stripeLight = g.stripe === 1 ? 30 + 12 * beat : light;
        const hue = goldenHue(38 + g.layer * 1.1 + pattern.hueShift + layerLearn[g.layer] * 0.15 + (g.band - 1.5) * 3);
        ctx.fillStyle = `hsl(${hue}, 100%, ${stripeLight}%)`;
        const o = flat.baseOrder;
        if (isolate) { for (let k = g.s; k < g.e; k++) { const i = o[k]; const dx = x[i] - isoX, dy = y[i] - isoY; if (dx * dx + dy * dy > 102400) continue; ctx.fillRect(x[i], y[i], PARTICLE_PX, PARTICLE_PX); } }
        else for (let k = g.s; k < g.e; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], PARTICLE_PX, PARTICLE_PX); }
      }
      // aglomerados injetados em lotes
      for (let ci = 0; ci < injected.length; ci++) {
        const block = injected[ci];
        if (block.behavior === "flicker" && Math.sin(t * 9 + ci * 2.1) < -0.55) continue;
        const o = flat.clusterOrders[ci];
        for (const g of flat.clusterGroups[ci]) {
          const hue = goldenHue(block.hue + (g.band - 1.5) * 2);
          ctx.fillStyle = `hsl(${hue}, 100%, ${light}%)`;
          for (let k = g.s; k < g.e; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], PARTICLE_PX, PARTICLE_PX); }
        }
      }
      // espiral — 4 lotes
      { const spiralLight = Math.min(99, light + 18 + 6 * beat); const o = flat.spiralOrder; const sz = PARTICLE_PX * 1.35;
        for (const g of flat.spiralGroups) { const hue = goldenHue(50 + pattern.hueShift + (g.band - 1.5) * 2); ctx.fillStyle = `hsl(${hue}, 100%, ${spiralLight}%)`; for (let k = g.s; k < g.e; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], sz, sz); } } }
      // olho composto / asas / pelagem — 1 lote cada
      { const o = flat.eyeOrder; ctx.fillStyle = `hsla(32, 28%, ${6 + 4 * beat}%, 0.92)`; const sz = PARTICLE_PX * 1.8; const off = PARTICLE_PX * 0.4; for (let k = 0; k < o.length; k++) { const i = o[k]; ctx.fillRect(x[i] - off, y[i] - off, sz, sz); } }
      { const o = flat.eyeHiOrder; ctx.fillStyle = `hsla(${goldenHue(50)}, 100%, 92%, ${0.25 + 0.55 * beat})`; const sz = PARTICLE_PX * 1.2; for (let k = 0; k < o.length; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], sz, sz); } }
      { const o = flat.wingOrder; ctx.fillStyle = "hsla(48, 100%, 90%, 0.22)"; const sz = PARTICLE_PX * 1.6; const off = PARTICLE_PX * 0.3; for (let k = 0; k < o.length; k++) { const i = o[k]; ctx.fillRect(x[i] - off, y[i] - off, sz, sz); } }
      { const o = flat.wingVeinOrder; ctx.fillStyle = `hsla(${goldenHue(44)}, 100%, ${72 + 20 * beat}%, 0.55)`; const sz = PARTICLE_PX * 1.3; for (let k = 0; k < o.length; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], sz, sz); } }
      { const o = flat.shineOrder; ctx.fillStyle = `hsla(${goldenHue(48)}, 100%, 94%, ${0.18 + 0.30 * beat})`; const sz = PARTICLE_PX * 1.4; for (let k = 0; k < o.length; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], sz, sz); } }
      // brilho da pilha maior — pulado se o orçamento estourou
      if (perfQuality < 2 && performance.now() - frameStart <= PERFORMANCE_LOCK.DRAW_BUDGET_MS) {
        const boostLight = Math.min(96, light + 10 + 6 * beat);
        for (const g of flat.boostedGroups) {
          const stripeLight = g.stripe === 1 ? 30 + 12 * beat : boostLight;
          const hue = goldenHue(38 + g.layer * 1.1 + pattern.hueShift + layerLearn[g.layer] * 0.15 + (g.band - 1.5) * 3);
          ctx.fillStyle = `hsl(${hue}, 100%, ${stripeLight}%)`;
          const o = flat.boostedOrder; for (let k = g.s; k < g.e; k++) { const i = o[k]; ctx.fillRect(x[i], y[i], PARTICLE_PX, PARTICLE_PX); }
        }
      }
      // facetas de cristal — ~237 pontos, 1 cor, alpha por ponto
      { const crystalShift = Math.floor(t * 7) % 97; ctx.fillStyle = `hsl(${goldenHue(50)}, 100%, 96%)`;
        for (let i = crystalShift; i < flat.n; i += 97) { const twinkle = Math.max(0, Math.sin(t * 5.2 + phase[i] * 3 + i * 0.13)); const a = twinkle * (0.35 + 0.65 * beat); if (a <= 0.02) continue; const cs = PARTICLE_PX * (1.4 + twinkle * 1.6); ctx.globalAlpha = a; ctx.fillRect(x[i] - (cs - PARTICLE_PX) / 2, y[i] - (cs - PARTICLE_PX) / 2, cs, cs); }
        ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = "source-over";
      // núcleo no tórax — sprite pré-renderizado, sem gradiente por frame
      const thoraxU = 0.32 * cosR + 0.1 * sinR; const thoraxPersp = 1 + 0.18 * (-0.32 * sinR + 0.1 * cosR);
      const thoraxX = cx + thoraxU * rx * thoraxPersp; const thoraxY = cy;
      const coreR = 30 * pulse;
      const coreSprite = living === "defesa" ? glowDeep : living === "equilibrio" ? glowGold : glowAmber;
      const coreRGB = living === "defesa" ? "255,109,0" : living === "equilibrio" ? "255,196,0" : "255,157,0";
      ctx.drawImage(coreSprite, thoraxX - coreR * 3.2, thoraxY - coreR * 3.2, coreR * 6.4, coreR * 6.4);
      ctx.fillStyle = `rgb(${coreRGB})`; ctx.beginPath(); ctx.arc(thoraxX, thoraxY, coreR * 0.52, 0, Math.PI * 2); ctx.fill();
      // 13 abelhas — posições em arrays reutilizados
      const beeCenterU = 0.10 * cosR; const beeCenterPersp = 1 + 0.18 * (-0.10 * sinR);
      const beeCenterX = cx + beeCenterU * rx * beeCenterPersp; const beeCenterY = cy;
      const flightBoost = living === "equilibrio" ? 0.8 : living === "defesa" ? 0.45 : 1.35;
      for (let bi = 0; bi < 13; bi++) {
        const bee = BEES[bi];
        beeAnglesRef.current[bi] += bee.speed * dt * (1 + 0.55 * beat) * flightBoost;
        const angle = beeAnglesRef.current[bi] + rot;
        const oRx = rx * bee.orbitRx, oRy = ry * bee.orbitRy;
        const ex = Math.cos(angle) * oRx, ey = Math.sin(angle) * oRy;
        const cosT = Math.cos(bee.tilt), sinT = Math.sin(bee.tilt);
        const wx = ex * cosT - ey * sinT, wy = ex * sinT + ey * cosT;
        const offU = wx / rx; const offPersp = 1 + 0.18 * (-offU * sinR + 0.15 * cosR);
        let bx = beeCenterX + (offU * cosR + 0.15 * sinR) * rx * offPersp;
        let by = beeCenterY + wy * offPersp;
        // contenção barata: elipse única
        const eu = (bx - cx) / rx, ev = (by - cy) / ry; const e = eu * eu + ev * ev;
        if (e > 1) { const f = 0.92 / Math.sqrt(e); bx = cx + eu * rx * f; by = cy + ev * ry * f; }
        const dex = -Math.sin(angle) * oRx, dey = Math.cos(angle) * oRy;
        beeBX[bi] = bx; beeBY[bi] = by; beeHead[bi] = Math.atan2(dex * sinT + dey * cosT, dex * cosT - dey * sinT) + (bee.speed < 0 ? Math.PI : 0);
      }
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const travel = 1 - Math.exp(-beatT * 2.8);
      for (let bi = 0; bi < 13; bi++) { const px = beeCenterX + (beeBX[bi] - beeCenterX) * travel; const py = beeCenterY + (beeBY[bi] - beeCenterY) * travel; const fade = Math.max(0, 1 - travel); ctx.globalAlpha = 0.95 * fade; ctx.drawImage(glowGold, px - 9, py - 9, 18, 18); }
      ctx.globalAlpha = 1; ctx.restore();
      for (let bi = 0; bi < 13; bi++) { const depth = 0.72 + 0.28 * Math.sin(beeAnglesRef.current[bi]); ctx.globalAlpha = depth; drawBee(ctx, beeBX[bi], beeBY[bi], beeHead[bi], BEES[bi], t); ctx.globalAlpha = 1; }
      const frameMs = performance.now() - frameStart;
      perfEmaMs = perfEmaMs * 0.9 + frameMs * 0.1;
      if (perfEmaMs > PERFORMANCE_LOCK.DEGRADE_ABOVE_MS && perfQuality < PERFORMANCE_LOCK.MAX_LEVEL) { perfQuality += 1; perfEmaMs = PERFORMANCE_LOCK.DEGRADE_ABOVE_MS; }
      else if (perfEmaMs < PERFORMANCE_LOCK.RECOVER_BELOW_MS && perfQuality > 0) { perfQuality -= 1; perfEmaMs = PERFORMANCE_LOCK.RECOVER_BELOW_MS; }
      if (frameMs > PERFORMANCE_LOCK.DRAW_BUDGET_MS) skipNext = true;
    };
    raf = requestAnimationFrame(frame);
    return () => { running = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }} className="relative h-[100dvh] w-full overflow-x-clip bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
