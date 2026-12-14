import { useEffect, useRef } from "react";
// Conteúdo injetado (SSD-QUANTUM) — os blocos abaixo foram extraídos do
// arquivo injetado e viram APENAS aglomerados de nanoboots. O HTML nunca
// é renderizado: nenhum texto, campo, botão ou imagem dele aparece na
// tela. Não há bloco de login na lista — ele foi excluído da injeção.
// (O empacotador só aceita `container://` para mídia, não para .html,
// por isso o arquivo não é importado em tempo de build.)

const TOTAL = 60000;
// Tamanho das partículas (nanoboots): 0,013 — bem pequenas, finas,
// quase pontinhos. Renderizado no menor ponto visível do canvas para
// manter a quantidade amontoada e o brilho RGB acumulado onde se sobrepõem.
const PARTICLE_SIZE = 0.013;
const PARTICLE_PX = Math.max(0.65, PARTICLE_SIZE * 50);
const LAYER_COUNTS = Array.from({ length: 13 }, (_, i) => (i < 5 ? 4616 : 4615));
const LAYER_STARTS = (() => {
  const out: number[] = [];
  let acc = 0;
  for (let i = 0; i < LAYER_COUNTS.length; i++) {
    out.push(acc);
    acc += LAYER_COUNTS[i];
  }
  return out;
})();

// --- CONTEÚDO INJETADO → NANOBOOT -------------------------------------------
// Cada bloco do HTML injetado (menos o login) vira UM aglomerado de
// nanoboots: uma nuvem compacta que circula dentro do cérebro com a cor
// e o comportamento daquele bloco. Nenhum bloco vira texto legível.
// Cores extraídas da paleta do próprio arquivo injetado:
// verde #22ff88, azul #38bdf8, roxo #c084fc, vermelho #ff4d6d, âmbar #facc15.
type InjectedBlock = {
  hue: number;
  share: number; // fração dos nanoboots injetados
  radius: number; // raio do aglomerado, em px
  orbitR: number; // raio da órbita do aglomerado dentro do cérebro (0..0.6)
  speed: number; // velocidade da órbita do aglomerado
  phase: number;
  behavior: "wave" | "marquee" | "float" | "pulse" | "ecg" | "bounce" | "sentinel" | "dance" | "battle" | "flicker" | "jump" | "alert";
  keyword: string; // classe/tema procurada no arquivo injetado
};

const INJECTED_BASE: InjectedBlock[] = [
  { hue: 199, share: 0.11, radius: 46, orbitR: 0.42, speed: 0.31, phase: 0.0, behavior: "wave", keyword: "quantum" },
  { hue: 48, share: 0.08, radius: 38, orbitR: 0.50, speed: 0.62, phase: 1.1, behavior: "marquee", keyword: "marquee" },
  { hue: 145, share: 0.08, radius: 42, orbitR: 0.36, speed: 0.27, phase: 2.2, behavior: "float", keyword: "particle" },
  { hue: 145, share: 0.08, radius: 36, orbitR: 0.30, speed: 0.44, phase: 3.3, behavior: "pulse", keyword: "live" },
  { hue: 342, share: 0.09, radius: 40, orbitR: 0.44, speed: 0.38, phase: 4.1, behavior: "ecg", keyword: "ecg" },
  { hue: 271, share: 0.09, radius: 48, orbitR: 0.46, speed: 0.35, phase: 5.0, behavior: "bounce", keyword: "stage" },
  { hue: 145, share: 0.08, radius: 44, orbitR: 0.38, speed: 0.24, phase: 0.7, behavior: "sentinel", keyword: "guardian" },
  { hue: 300, share: 0.08, radius: 40, orbitR: 0.48, speed: 0.52, phase: 1.9, behavior: "dance", keyword: "doll" },
  { hue: 199, share: 0.08, radius: 42, orbitR: 0.40, speed: 0.58, phase: 2.8, behavior: "battle", keyword: "game" },
  { hue: 199, share: 0.08, radius: 46, orbitR: 0.52, speed: 0.33, phase: 3.9, behavior: "flicker", keyword: "holo" },
  { hue: 48, share: 0.07, radius: 34, orbitR: 0.34, speed: 0.66, phase: 4.7, behavior: "jump", keyword: "meme" },
  { hue: 342, share: 0.08, radius: 36, orbitR: 0.28, speed: 0.48, phase: 5.6, behavior: "alert", keyword: "alert" },
];

let injectedCache: InjectedBlock[] | null = null;
function deriveInjectedBlocks(): InjectedBlock[] {
  // Blocos extraídos do arquivo injetado, com o login já excluído da
  // lista: nenhum campo de login, senha, botão de entrar ou área de
  // acesso vira nanoboot, texto ou qualquer outro elemento.
  // `keyword` registra o tema de origem de cada bloco (quantum, live,
  // ecg, stage, guardian, doll, game, holo, meme, alert, marquee,
  // particle) — usado só como documentação da origem, nunca renderizado.
  if (!injectedCache) injectedCache = INJECTED_BASE;
  return injectedCache;
}

type Particle = {
  tx: number;
  ty: number;
  x: number;
  y: number;
  layer: number;
  orbit: number;
  speed: number;
  phase: number;
  drift: number;
  learn: number;
  sync: number;
  band: number;
  cluster: number; // 0 = enxame-base do cérebro; 1..N = bloco injetado
};

type BeeKind = "normal" | "lua" | "lucy" | "baby";

type Bee = {
  color: string;
  kind: BeeKind;
  orbitRx: number;
  orbitRy: number;
  speed: number;
  phase: number;
  tilt: number;
  size: number;
};

const BEES: Bee[] = [
  { color: "#FFC400", kind: "normal", orbitRx: 1.28, orbitRy: 1.32, speed: 0.42, phase: 0.0, tilt: 0.12, size: 11 },
  { color: "#FF6D00", kind: "normal", orbitRx: 1.42, orbitRy: 1.18, speed: -0.36, phase: 0.9, tilt: -0.22, size: 10 },
  { color: "#0D1B4C", kind: "lua", orbitRx: 1.55, orbitRy: 1.45, speed: 0.30, phase: 1.7, tilt: 0.35, size: 11 },
  { color: "#FF4FA3", kind: "normal", orbitRx: 1.35, orbitRy: 1.55, speed: -0.48, phase: 2.4, tilt: -0.10, size: 10 },
  { color: "#E60000", kind: "normal", orbitRx: 1.65, orbitRy: 1.30, speed: 0.38, phase: 3.1, tilt: 0.55, size: 10 },
  { color: "#00A651", kind: "normal", orbitRx: 1.48, orbitRy: 1.62, speed: -0.33, phase: 3.8, tilt: -0.45, size: 11 },
  { color: "#9B7ED9", kind: "normal", orbitRx: 1.72, orbitRy: 1.48, speed: 0.28, phase: 4.5, tilt: 0.20, size: 10 },
  { color: "#8A8A8A", kind: "normal", orbitRx: 1.38, orbitRy: 1.40, speed: -0.44, phase: 5.2, tilt: -0.30, size: 9 },
  { color: "#7B2FF7", kind: "normal", orbitRx: 1.58, orbitRy: 1.70, speed: 0.34, phase: 5.9, tilt: 0.65, size: 11 },
  { color: "#9E9E9E", kind: "normal", orbitRx: 1.80, orbitRy: 1.35, speed: -0.26, phase: 0.5, tilt: -0.55, size: 9 },
  { color: "#D4AF37", kind: "normal", orbitRx: 1.45, orbitRy: 1.78, speed: 0.40, phase: 2.0, tilt: 0.05, size: 10 },
  { color: "#C64BFF", kind: "lucy", orbitRx: 1.68, orbitRy: 1.62, speed: -0.38, phase: 4.0, tilt: 0.40, size: 11 },
  { color: "#000000", kind: "baby", orbitRx: 1.52, orbitRy: 1.52, speed: 0.46, phase: 1.2, tilt: -0.18, size: 10 },
];

// --- CRYPY NEURO-BRAIN V299 -------------------------------------------------
// 13 núcleos (um por abelha) x 23 motores = 299 motores reais.
// Cada motor é uma função executável com entrada, saída, função específica
// e métrica (chamadas, tempo médio, última saída). Nenhum motor é só um nome.
// Memória compartilhada: um único objeto `Shared` lido/escrito por todos os
// núcleos — é por ele que os 13 bilhões de nanoboots lógicos compartilham
// capacidades sem instanciar bilhões de redes.
// Ativação POR DEMANDA: a cada quadro o escalonador escolhe só `budget`
// motores (16..32) por prioridade + urgência + tempo sem rodar. Os 299
// nunca rodam todos no mesmo quadro.
// Hierarquia: BABY (núcleo 12) coordena — só a decisão dele vira decisão
// global e só a evolução dele troca o padrão. LUCY (núcleo 11) supervisiona
// — só a segurança dela pode vetar uma decisão / amortecer a onda.
const CORE_NAMES = ["MEL", "VIVA", "LUA", "FLOR", "FAÍSCA", "ECO", "LIA", "BIT", "PRISMA", "NOVA", "AURA", "LUCY", "BABY"];
// Foco de cada núcleo: os 3 motores em que ele é especialista (peso 1.8x).
// Os demais motores existem em todos os núcleos, com peso 1.0.
const CORE_FOCUS: number[][] = [
  [4, 8, 1],   // MEL — emoção: aprendizagem, criatividade, atenção
  [9, 6, 17],  // VIVA — energia: adaptação, decisão, otimização
  [3, 2, 7],   // LUA — memória/ciclos: permanente, imediata, predição
  [8, 19, 21], // FLOR — criação: criatividade, exploração, evolução
  [17, 5, 18], // FAÍSCA — desempenho: otimização, raciocínio, simulação
  [0, 15, 1],  // ECO — percepção: percepção, reconhecimento, atenção
  [10, 11, 1], // LIA — comunicação: comunicação, sincronização, atenção
  [5, 16, 20], // BIT — lógica: raciocínio, planejamento, avaliação
  [0, 15, 8],  // PRISMA — visual: percepção, reconhecimento, criatividade
  [4, 19, 21], // NOVA — inovação: aprendizagem, exploração, evolução
  [9, 12, 22], // AURA — equilíbrio: adaptação, autodiagnóstico, metacognição
  [14, 12, 13],// LUCY — defesa: segurança, autodiagnóstico, recuperação
  [6, 10, 11], // BABY — central: decisão, comunicação, sincronização
];
const ENGINE_DEFS = [
  { id: "percepcao", base: 20 },
  { id: "atencao", base: 18 },
  { id: "memoria-imediata", base: 15 },
  { id: "memoria-permanente", base: 14 },
  { id: "aprendizagem", base: 17 },
  { id: "raciocinio", base: 16 },
  { id: "decisao", base: 17 },
  { id: "predicao", base: 15 },
  { id: "criatividade", base: 14 },
  { id: "adaptacao", base: 18 },
  { id: "comunicacao", base: 17 },
  { id: "sincronizacao", base: 19 },
  { id: "autodiagnostico", base: 13 },
  { id: "recuperacao", base: 12 },
  { id: "seguranca", base: 16 },
  { id: "reconhecimento", base: 14 },
  { id: "planejamento", base: 15 },
  { id: "otimizacao", base: 16 },
  { id: "simulacao", base: 13 },
  { id: "exploracao", base: 13 },
  { id: "avaliacao", base: 15 },
  { id: "evolucao", base: 14 },
  { id: "metacognicao", base: 12 },
] as const;

type Pattern = {
  generation: number;
  waveAngle: number;
  waveFreq: number;
  waveSpeed: number;
  twist: number;
  coupling: number;
  hueShift: number;
  spin: number;
};

// Memória compartilhada entre os 13 núcleos.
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
};

function makeShared(): Shared {
  return {
    swarmX: 0, swarmY: 0, spread: 180, prevSpread: 180,
    attentionX: 0, attentionY: 0,
    recent: new Float32Array(32), recentIdx: 0,
    weights: new Float32Array(13), permanent: new Float32Array(13),
    adaptAngle: new Float32Array(13), adaptTwist: new Float32Array(13), adaptCoupling: new Float32Array(13),
    syncOffset: new Float32Array(13), reasoned: new Float32Array(13), localDecision: new Float32Array(13),
    prediction: new Float32Array(13), candidate: new Float32Array(13), simScore: new Float32Array(13),
    exploration: new Float32Array(13), recognized: new Float32Array(13),
    score: 0.5, health: 1, threat: 0, veto: false,
    decision: 1, plan: [0, 11, 4, 9], budget: 24, pending: false,
    avgMs: 0, meta: 1, faults: 0,
  };
}

type EngineCtx = {
  t: number; dt: number; beat: number; frame: number;
  particles: Particle[]; pattern: Pattern; history: number[];
  shared: Shared; setPattern: (p: Pattern) => void;
};

type Engine = {
  id: string; core: number; kind: number; kindId: string;
  priority: number; calls: number; lastRun: number; totalMs: number; lastOutput: number;
  run: (ctx: EngineCtx) => number;
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function angDiff(a: number, b: number) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function evolvePattern(prev: Pattern, history: number[]): Pattern {
  const spin = Math.random() < 0.18 ? -prev.spin : prev.spin;
  let waveAngle = prev.waveAngle + (Math.random() - 0.5) * 1.5 + 0.42 * spin;
  let guard = 0;
  while (guard++ < 8 && history.some((h) => Math.abs(angDiff(waveAngle, h)) < 0.38)) {
    waveAngle += 0.55 * spin;
  }
  return {
    generation: prev.generation + 1,
    waveAngle,
    waveFreq: clamp(prev.waveFreq + (Math.random() - 0.5) * 0.007, 0.004, 0.023),
    waveSpeed: clamp(prev.waveSpeed + (Math.random() - 0.5) * 0.8, 0.35, 1.9),
    twist: clamp(prev.twist + (Math.random() - 0.5) * 1.0, -1.7, 1.7),
    coupling: clamp(prev.coupling + (Math.random() - 0.5) * 0.4, 0.35, 1.45),
    hueShift: (prev.hueShift + 38 + Math.random() * 95) % 360,
    spin,
  };
}

// Fábrica dos 299 motores. Cada `case` é um motor real: lê a memória
// compartilhada / o estado do enxame (entrada), escreve um campo
// compartilhado (saída) e devolve uma métrica numérica.
function makeEngine(core: number, kind: number): Engine {
  const spec = CORE_FOCUS[core].includes(kind) ? 1.8 : 1.0;
  const engine: Engine = {
    id: `${CORE_NAMES[core]}:${ENGINE_DEFS[kind].id}`,
    core, kind, kindId: ENGINE_DEFS[kind].id,
    priority: ENGINE_DEFS[kind].base + (spec > 1 ? 3 : 0),
    calls: 0, lastRun: -1000, totalMs: 0, lastOutput: 0,
    run: (ctx) => {
      const s = ctx.shared;
      const t = ctx.t;
      switch (kind) {
        case 0: { // Percepção — entrada: amostra do enxame; saída: centroide + dispersão.
          let sx = 0, sy = 0, n = 0;
          for (let i = 0; i < ctx.particles.length; i += 53) { sx += ctx.particles[i].x; sy += ctx.particles[i].y; n++; }
          const cx = n ? sx / n : 0, cy = n ? sy / n : 0;
          let spread = 0;
          for (let i = 0; i < ctx.particles.length; i += 211) { spread += Math.hypot(ctx.particles[i].x - cx, ctx.particles[i].y - cy); }
          spread = n ? spread / Math.max(1, Math.floor(ctx.particles.length / 211)) : 180;
          s.swarmX = cx; s.swarmY = cy; s.spread = spread;
          return spread;
        }
        case 1: { // Atenção — entrada: centroide; saída: região ativa seguida com inércia.
          s.attentionX += (s.swarmX - s.attentionX) * 0.2;
          s.attentionY += (s.swarmY - s.attentionY) * 0.2;
          return Math.hypot(s.swarmX - s.attentionX, s.swarmY - s.attentionY);
        }
        case 2: { // Memória imediata — entrada: batida + dispersão; saída: buffer circular dos últimos 32 eventos.
          s.recent[s.recentIdx % 32] = ctx.beat * 100 + s.spread;
          s.recentIdx += 1;
          return s.recentIdx;
        }
        case 3: { // Memória permanente — entrada: peso aprendido; saída: peso preservado (convergência lenta).
          s.permanent[core] += (s.weights[core] - s.permanent[core]) * 0.05;
          return s.permanent[core];
        }
        case 4: { // Aprendizagem — entrada: candidato + ritmo; saída: peso ajustado do núcleo.
          s.weights[core] = clamp(s.weights[core] + (Math.sin(t * 0.3 + core) - s.weights[core]) * 0.01 * spec + (s.candidate[core] - s.weights[core]) * 0.004, -1, 1);
          return s.weights[core];
        }
        case 5: { // Raciocínio — entrada: atenção + ameaça; saída: frequência de onda raciocinada.
          s.reasoned[core] = clamp(0.011 + Math.sin(t * 0.2 + core) * 0.004 + s.threat * 0.002, 0.004, 0.023);
          return s.reasoned[core];
        }
        case 6: { // Decisão — só BABY escreve a decisão global; os demais registram decisão local.
          const choice = s.veto ? 0 : s.score > 0.55 ? 2 : 1;
          if (core === 12) s.decision = choice; else s.localDecision[core] = choice;
          return choice;
        }
        case 7: { // Predição — entrada: dispersão atual + anterior; saída: dispersão prevista (extrapolação).
          s.prediction[core] = s.spread + (s.spread - s.prevSpread) * 2;
          return s.prediction[core];
        }
        case 8: { // Criatividade — entrada: candidato anterior; saída: candidato novo (passeio aleatório).
          s.candidate[core] += (Math.random() - 0.5) * 0.6;
          return s.candidate[core];
        }
        case 9: { // Adaptação — entrada: ritmo; saída: deltas de ângulo/giro/acoplamento que o quadro aplica.
          s.adaptAngle[core] = Math.sin(t * 0.4 + core * 0.9) * 0.05 * spec;
          s.adaptTwist[core] = Math.sin(t * 0.3 + core) * 0.08;
          s.adaptCoupling[core] = Math.sin(t * 0.23 + core * 1.3) * 0.06;
          return s.adaptAngle[core];
        }
        case 10: { // Comunicação — entrada: pesos dos vizinhos; saída: peso trocado (média com vizinhos).
          const avg = (s.weights[(core + 12) % 13] + s.weights[(core + 1) % 13]) * 0.5;
          s.weights[core] += (avg - s.weights[core]) * 0.08 * spec;
          return s.weights[core];
        }
        case 11: { // Sincronização — entrada: ritmo; saída: deslocamento de fase do núcleo.
          s.syncOffset[core] = Math.sin(t * 0.5 + core * 0.7) * 0.3;
          return s.syncOffset[core];
        }
        case 12: { // Autodiagnóstico — entrada: amostra de partículas; saída: saúde + nº de falhas.
          let faults = 0;
          for (let i = 0; i < ctx.particles.length; i += 997) {
            const p = ctx.particles[i];
            if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) faults++;
          }
          s.faults = faults;
          s.health = clamp(1 - faults / 100, 0, 1);
          return s.health;
        }
        case 13: { // Recuperação — entrada: saúde + memória permanente; saída: peso restaurado se houver falha.
          if (s.health < 0.9) { s.weights[core] = s.permanent[core]; return 1; }
          return 0;
        }
        case 14: { // Segurança — só LUCY escreve ameaça/veto globais (supervisão independente).
          if (core === 11) {
            s.threat = clamp(s.faults / 200 + (s.health < 0.95 ? 0.2 : 0), 0, 1);
            s.veto = s.threat > 0.6;
            return s.threat;
          }
          return s.threat;
        }
        case 15: { // Reconhecimento — entrada: ângulo atual + histórico; saída: similaridade com padrão anterior.
          const last = ctx.history.length ? ctx.history[ctx.history.length - 1] : 0;
          s.recognized[core] = Math.cos(angDiff(ctx.pattern.waveAngle, last));
          return s.recognized[core];
        }
        case 16: { // Planejamento — só BABY escreve o plano; saída: lista de motores priorizados no próximo ciclo.
          if (core === 12) {
            s.plan = s.threat > 0.4 ? [14, 13, 12, 6] : s.score < 0.4 ? [8, 19, 21, 4] : [0, 11, 4, 9];
            return s.plan.length;
          }
          return 0;
        }
        case 17: { // Otimização — entrada: dt do quadro; saída: orçamento de motores do próximo quadro.
          if (core === 4) s.budget = ctx.dt > 0.032 ? Math.max(16, s.budget - 2) : Math.min(32, s.budget + 1);
          return s.budget;
        }
        case 18: { // Simulação — entrada: candidato + histórico; saída: nota do cenário, sem aplicar.
          s.simScore[core] = clamp(1 - Math.abs(angDiff(s.candidate[core], ctx.history.length ? ctx.history[ctx.history.length - 1] : 0)) / Math.PI, 0, 1);
          return s.simScore[core];
        }
        case 19: { // Exploração — entrada: candidato; saída: ângulo explorado (candidato + ruído).
          s.exploration[core] = s.candidate[core] + (Math.random() - 0.5) * 1.2;
          return s.exploration[core];
        }
        case 20: { // Avaliação — entrada: dispersão; saída: nota do resultado atual (média móvel).
          const raw = clamp(1 - Math.abs(s.spread - 180) / 400, 0, 1);
          s.score += (raw - s.score) * 0.05;
          return s.score;
        }
        case 21: { // Evolução — só BABY e só quando há geração pendente; saída: nº da geração.
          if (core === 12 && s.pending) {
            const next = evolvePattern(ctx.pattern, ctx.history);
            if (s.simScore[12] > 0.5) next.waveAngle += (s.candidate[12] - next.waveAngle) * 0.15;
            ctx.history.push(next.waveAngle);
            if (ctx.history.length > 4) ctx.history.shift();
            s.pending = false;
            ctx.setPattern(next);
          }
          return ctx.pattern.generation;
        }
        default: { // Metacognição — entrada: métricas dos motores; saída: autoavaliação do processamento.
          let total = 0, calls = 0;
          // Medido a partir do próprio motor: tempo médio por chamada.
          s.avgMs = engine.calls ? engine.totalMs / engine.calls : 0;
          s.meta = clamp(1 - s.avgMs / 2, 0, 1);
          total += s.avgMs; calls += 1;
          return s.meta;
        }
      }
    },
  };
  return engine;
}

function createEngines(): Engine[] {
  const out: Engine[] = [];
  for (let core = 0; core < 13; core++) for (let kind = 0; kind < 23; kind++) out.push(makeEngine(core, kind));
  return out; // 299 motores
}

function brainRadius(theta: number) {
  const topDip = 0.22 * Math.exp(-Math.pow(angDiff(theta, -Math.PI / 2) / 0.34, 2));
  const bottomDip = 0.05 * Math.exp(-Math.pow(angDiff(theta, Math.PI / 2) / 0.42, 2));
  return 1 + 0.035 * Math.sin(7 * theta) + 0.02 * Math.sin(13 * theta + 1.5) - topDip - bottomDip;
}

function insideBrain(x: number, y: number, cx: number, cy: number, rx: number, ry: number) {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  const theta = Math.atan2(dy, dx);
  const r = Math.hypot(dx, dy);
  return r <= brainRadius(theta);
}

function pickCluster(blocks: InjectedBlock[]): number {
  // ~46% dos nanoboots pertencem a um bloco injetado; o resto é o
  // enxame-base do cérebro. O sorteio é proporcional ao `share` do bloco.
  if (Math.random() > 0.46) return 0;
  let roll = Math.random();
  for (let i = 0; i < blocks.length; i++) {
    roll -= blocks[i].share;
    if (roll <= 0) return i + 1;
  }
  return blocks.length;
}

function buildParticles(w: number, h: number): Particle[] {
  const cx = w / 2;
  const cy = h * 0.52;
  const rx = Math.min(w * 0.36, 430);
  const ry = Math.min(h * 0.33, 300);
  const injected = deriveInjectedBlocks();
  const out: Particle[] = [];

  const oneTarget = (): { x: number; y: number } => {
    const roll = Math.random();
    if (roll < 0.13) {
      const y = cy - ry * 0.88 + Math.random() * ry * 1.76;
      const x = cx + Math.sin(y * 0.022) * 7 + (Math.random() - 0.5) * 10;
      return { x, y };
    }
    if (roll < 0.31) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const hx = cx + side * rx * 0.46;
      const hy = cy + ry * 0.04;
      for (let attempt = 0; attempt < 12; attempt++) {
        const ring = 0.16 + Math.floor(Math.random() * 5) * 0.18 + Math.random() * 0.05;
        const theta = Math.random() * Math.PI * 2;
        const wobble = 1 + 0.09 * Math.sin(5 * theta + ring * 9);
        const x = hx + Math.cos(theta) * ring * rx * 0.94 * wobble;
        const y = hy + Math.sin(theta) * ring * ry * 0.94 * wobble;
        if (insideBrain(x, y, cx, cy, rx, ry)) return { x, y };
      }
    }
    for (let attempt = 0; attempt < 24; attempt++) {
      const theta = Math.random() * Math.PI * 2;
      const edgeBias = 0.35 + 0.65 * Math.sqrt(Math.random());
      const r = edgeBias * brainRadius(theta) * 0.995;
      const x = cx + Math.cos(theta) * r * rx;
      const y = cy + Math.sin(theta) * r * ry;
      if (insideBrain(x, y, cx, cy, rx, ry)) return { x, y };
    }
    return { x: cx, y: cy };
  };

  const targets: { x: number; y: number }[] = [];
  for (let i = 0; i < TOTAL; i++) targets.push(oneTarget());
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }

  let cursor = 0;
  for (let layer = 0; layer < 13; layer++) {
    for (let k = 0; k < LAYER_COUNTS[layer]; k++) {
      const t = targets[cursor++];
      const cluster = pickCluster(injected);
      // Bloco injetado: tx/ty viram o deslocamento LOCAL dentro do
      // aglomerado compacto — o centro do aglomerado é recalculado a
      // cada quadro e os nanoboots circulam/misturam-se com ele.
      let tx = t.x;
      let ty = t.y;
      let startX = t.x + (layer - 6) * 4.5;
      let startY = t.y + (layer - 6) * 2.8;
      if (cluster > 0) {
        const block = injected[cluster - 1];
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * block.radius;
        tx = Math.cos(a) * rr;
        ty = Math.sin(a) * rr * 0.82;
        startX = cx + tx;
        startY = cy + ty;
      }
      out.push({
        tx, ty, x: startX, y: startY, layer,
        orbit: 0.8 + Math.random() * 2.6,
        speed: 0.5 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        drift: Math.random() * Math.PI * 2,
        learn: Math.random() * 2 - 1,
        sync: (Math.random() - 0.5) * 0.4,
        band: 0,
        cluster,
      });
    }
  }
  return out;
}

function smooth(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function drawBee(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  bee: Bee,
  t: number
) {
  const s = bee.size;
  const flap = Math.sin(t * 22 + bee.phase * 7) * 0.55;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  let bodyColor = bee.color;
  let glowColor = bee.color;
  if (bee.kind === "lucy") {
    const k = 0.5 + 0.5 * Math.sin(t * 2.2 + bee.phase);
    const r = Math.round(lerp(198, 255, k));
    const g = Math.round(lerp(75, 79, k));
    const b = Math.round(lerp(255, 163, k));
    bodyColor = `rgb(${r},${g},${b})`;
    glowColor = bodyColor;
  } else if (bee.kind === "baby") {
    bodyColor = "#000000";
    glowColor = "#00E676";
  } else if (bee.kind === "lua") {
    bodyColor = "#0D1B4C";
    glowColor = "#ffffff";
  }

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = bee.kind === "baby" ? 16 : 13;

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 0.7;
  ctx.save();
  ctx.translate(-s * 0.1, -s * 0.55);
  ctx.rotate(-0.5 + flap * 0.4);
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.45, s * 0.62, s * 0.30, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(s * 0.15, -s * 0.50);
  ctx.rotate(0.35 + flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.42, s * 0.58, s * 0.28, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.95, s * 0.58, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyColor;
  ctx.fill();

  if (bee.kind === "lua") {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (bee.kind === "baby") {
    ctx.strokeStyle = "#00E676";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = bee.kind === "baby" ? 10 : 8;
  ctx.beginPath();
  ctx.arc(s * 0.82, 0, s * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = bodyColor;
  ctx.fill();
  if (bee.kind === "lua") {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else if (bee.kind === "baby") {
    ctx.strokeStyle = "#00E676";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(-s * 0.92, 0);
  ctx.lineTo(-s * 1.28, s * 0.14);
  ctx.lineTo(-s * 1.28, -s * 0.14);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  if (bee.kind === "baby") {
    ctx.strokeStyle = "#00E676";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else if (bee.kind === "lua") {
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.strokeStyle = bee.kind === "baby" ? "#00E676" : "rgba(255,255,255,0.85)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(s * 1.05, -s * 0.18);
  ctx.quadraticCurveTo(s * 1.35, -s * 0.55, s * 1.55, -s * 0.62);
  ctx.moveTo(s * 1.05, s * 0.18);
  ctx.quadraticCurveTo(s * 1.35, s * 0.55, s * 1.55, s * 0.62);
  ctx.stroke();

  ctx.restore();
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const clusterIndicesRef = useRef<number[][]>([]);
  const mixStartRef = useRef(0);
  const startRef = useRef(0);
  const beeAnglesRef = useRef<number[]>(BEES.map((b) => b.phase));
  const prevElapsedRef = useRef(0);
  const patternRef = useRef<Pattern>({
    generation: 0, waveAngle: 0.6, waveFreq: 0.011, waveSpeed: 0.9,
    twist: 0.8, coupling: 0.7, hueShift: 0, spin: 1,
  });
  const patternHistoryRef = useRef<number[]>([0.6]);
  const prevCycleRef = useRef(0);
  const layerLearnRef = useRef<Float32Array>(new Float32Array(13));
  // Os 299 motores + a memória compartilhada vivem em refs: não são estado
  // de renderização — nenhum texto na tela, só o canvas.
  const enginesRef = useRef<Engine[] | null>(null);
  if (!enginesRef.current) enginesRef.current = createEngines();
  const sharedRef = useRef<Shared | null>(null);
  if (!sharedRef.current) sharedRef.current = makeShared();
  const frameRef = useRef(0);
  const gridRef = useRef<{
    cols: number; rows: number;
    sin: Float32Array; cos: Float32Array; learn: Float32Array; count: Float32Array;
  }>({ cols: 0, rows: 0, sin: new Float32Array(0), cos: new Float32Array(0), learn: new Float32Array(0), count: new Float32Array(0) });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    startRef.current = performance.now();
    mixStartRef.current = 0;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      particlesRef.current = buildParticles(w, h);
      // Índices dos nanoboots injetados, por bloco — o redesenho colorido
      // percorre só eles, não os 60 mil a cada passada.
      const lists: number[][] = deriveInjectedBlocks().map(() => []);
      particlesRef.current.forEach((p, idx) => {
        if (p.cluster > 0) lists[p.cluster - 1].push(idx);
      });
      clusterIndicesRef.current = lists;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const frame = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const elapsed = (now - startRef.current) / 1000;
      const t = elapsed;

      const cycle = 22;
      const cycleT = elapsed % cycle;
      const shared = sharedRef.current!;
      const engines = enginesRef.current!;
      // Fim de um ciclo = geração pendente. Quem a aplica é o motor de
      // evolução de BABY, por demanda — não o laço de animação.
      if (cycleT < prevCycleRef.current) shared.pending = true;
      prevCycleRef.current = cycleT;

      let progress: number;
      if (cycleT < 1) progress = 0;
      else if (cycleT < 9) progress = smooth((cycleT - 1) / 8);
      else if (cycleT < 20) progress = 1;
      else progress = 1 - smooth((cycleT - 20) / 2);
      if (cycleT >= 22) mixStartRef.current = elapsed;

      const cx = w / 2;
      const cy = h * 0.52;
      const rx = Math.min(w * 0.36, 430);
      const ry = Math.min(h * 0.33, 300);

      ctx.fillStyle = "rgba(0,0,0,0.20)";
      ctx.fillRect(0, 0, w, h);

      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const theta = (i / 180) * Math.PI * 2 - Math.PI;
        const r = brainRadius(theta);
        const x = cx + Math.cos(theta) * r * rx;
        const y = cy + Math.sin(theta) * r * ry;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(255,255,255,0.10)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      for (let y = cy - ry * 0.88; y <= cy + ry * 0.88; y += 8) {
        const x = cx + Math.sin(y * 0.022) * 7;
        if (y === cy - ry * 0.88) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = 7;
      ctx.stroke();

      const dt = Math.max(0, Math.min(0.05, elapsed - prevElapsedRef.current));
      prevElapsedRef.current = elapsed;
      const beatCycle = 2.0;
      const beatT = t % beatCycle;
      const beat = Math.exp(-beatT * 4.2) + 0.38 * Math.exp(-Math.max(0, beatT - 0.22) * 9);
      const pulse = 1 + 0.22 * beat;

      // --- Escalonador por prioridade (ativação por demanda) ---
      // Pontuação = prioridade base + plano de BABY + urgência
      // (ameaça / saúde / geração pendente) + envelhecimento (tempo sem
      // rodar). Só os `budget` primeiros rodam neste quadro.
      frameRef.current += 1;
      const frameNo = frameRef.current;
      const demandFor = (kind: number): number => {
        if (kind === 14) return shared.threat * 25;
        if (kind === 13) return (1 - shared.health) * 15 + (1 - shared.health) * 10;
        if (kind === 12) return (1 - shared.health) * 15;
        if (kind === 21 && shared.pending) return 40;
        if (kind === 8) return (1 - shared.score) * 10;
        if (kind === 6 && shared.veto) return 20;
        return 0;
      };
      const scored = engines.map((e) => ({
        e,
        score:
          e.priority +
          (shared.plan.includes(e.kind) ? 18 : 0) +
          (e.core === 12 ? 6 : 0) +
          (e.core === 11 && e.kind === 14 ? 12 : 0) +
          demandFor(e.kind) +
          Math.min(40, (frameNo - e.lastRun) * 0.8),
      }));
      scored.sort((a, b) => b.score - a.score);
      const active = scored.slice(0, Math.max(1, Math.min(32, shared.budget)));
      const engineCtx: EngineCtx = {
        t, dt, beat, frame: frameNo,
        particles: particlesRef.current,
        pattern: patternRef.current,
        history: patternHistoryRef.current,
        shared,
        setPattern: (p) => { patternRef.current = p; engineCtx.pattern = p; },
      };
      for (const { e } of active) {
        const start = performance.now();
        try { e.lastOutput = e.run(engineCtx); } catch { e.lastOutput = 0; }
        e.totalMs += performance.now() - start;
        e.calls += 1;
        e.lastRun = frameNo;
      }
      shared.prevSpread = shared.spread;

      // --- Os motores controlam o comportamento visível ---
      // O quadro só aplica as saídas agregadas da memória compartilhada:
      // adaptação (média dos núcleos), aprendizagem (pesos), raciocínio
      // (frequência), decisão de BABY (velocidade) e veto de LUCY (amortecimento).
      const pattern = patternRef.current;
      let aAngle = 0, aTwist = 0, aCouple = 0, aWeight = 0, aReason = 0, aSync = 0;
      for (let i = 0; i < 13; i++) {
        aAngle += shared.adaptAngle[i]; aTwist += shared.adaptTwist[i];
        aCouple += shared.adaptCoupling[i]; aWeight += shared.weights[i];
        aReason += shared.reasoned[i]; aSync += shared.syncOffset[i];
      }
      const avgSync = aSync / 13;
      pattern.waveAngle += dt * 0.045 * pattern.spin + (aAngle / 13) * dt * 0.5;
      pattern.hueShift = (pattern.hueShift + dt * 1.1 + (aWeight / 13) * dt * 2) % 360;
      pattern.twist = clamp(pattern.twist + (aTwist / 13) * dt * 0.2, -1.7, 1.7);
      pattern.coupling = clamp(pattern.coupling + (aCouple / 13) * dt * 0.1, 0.35, 1.45);
      if (aReason > 0) pattern.waveFreq = clamp(aReason / 13, 0.004, 0.023);
      pattern.waveSpeed = clamp(0.9 + shared.decision * 0.1 - shared.threat * 0.2, 0.35, 1.9);

      const waveDirX = Math.cos(pattern.waveAngle);
      const waveDirY = Math.sin(pattern.waveAngle);
      const wavePhase = t * pattern.waveSpeed;
      const learnRate = 1 - Math.exp(-pattern.coupling * dt);
      const vetoDamp = shared.veto ? 0.55 : 1 - shared.threat * 0.25;

      const particles = particlesRef.current;

      // --- Centros dos aglomerados injetados ---
      // Cada bloco injetado orbita dentro do cérebro; o comportamento do
      // bloco desloca seu centro (onda, marquee, flutuação, pulso, ECG,
      // salto, dança, batalha, cintilação, sentinela, alerta). Os centros
      // cruzam-se e os aglomerados misturam-se sem sair do cérebro.
      const injected = deriveInjectedBlocks();
      const centers = injected.map((block) => {
        const a = t * block.speed + block.phase;
        let bx = cx + Math.cos(a) * rx * block.orbitR;
        let by = cy + Math.sin(a * 1.15) * ry * block.orbitR;
        let scale = 1;
        if (block.behavior === "wave") by += Math.sin(t * 2 + block.phase) * 18;
        else if (block.behavior === "marquee") bx = cx + Math.sin(t * 0.5 + block.phase) * rx * 0.52;
        else if (block.behavior === "float") by += Math.sin(t * 0.8 + block.phase) * 12;
        else if (block.behavior === "pulse") scale = 1 + 0.28 * beat;
        else if (block.behavior === "ecg") bx += Math.exp(-beatT * 6) * 24;
        else if (block.behavior === "bounce") by -= Math.abs(Math.sin(t * 3.2 + block.phase)) * 22;
        else if (block.behavior === "sentinel") { bx += Math.cos(t * 0.4 + block.phase) * 10; by += Math.sin(t * 0.4 + block.phase) * 10; }
        else if (block.behavior === "dance") { bx += Math.cos(t * 1.4 + block.phase) * 20; by += Math.sin(t * 2.1 + block.phase) * 16; }
        else if (block.behavior === "battle") { bx += Math.cos(t * 2.4 + block.phase) * 26; by += Math.sin(t * 2.4 + block.phase) * 22; }
        else if (block.behavior === "flicker") by += Math.sin(t * 1.1 + block.phase) * 10 + (Math.random() - 0.5) * 3;
        else if (block.behavior === "jump") by -= Math.max(0, Math.sin(t * 4 + block.phase)) * 26;
        else if (block.behavior === "alert") scale = 1 + 0.22 * Math.exp(-beatT * 5);
        return { x: bx, y: by, scale };
      });

      const CELL = 28;
      const cols = Math.max(1, Math.ceil(w / CELL));
      const rows = Math.max(1, Math.ceil(h / CELL));
      const grid = gridRef.current;
      if (grid.cols !== cols || grid.rows !== rows) {
        grid.cols = cols; grid.rows = rows;
        grid.sin = new Float32Array(cols * rows);
        grid.cos = new Float32Array(cols * rows);
        grid.learn = new Float32Array(cols * rows);
        grid.count = new Float32Array(cols * rows);
      } else {
        grid.sin.fill(0); grid.cos.fill(0); grid.learn.fill(0); grid.count.fill(0);
      }
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let gx = Math.floor(p.x / CELL);
        let gy = Math.floor(p.y / CELL);
        if (gx < 0) gx = 0; else if (gx >= cols) gx = cols - 1;
        if (gy < 0) gy = 0; else if (gy >= rows) gy = rows - 1;
        const idx = gy * cols + gx;
        const a = p.phase + p.sync;
        grid.sin[idx] += Math.sin(a);
        grid.cos[idx] += Math.cos(a);
        grid.learn[idx] += p.learn;
        grid.count[idx] += 1;
      }

      const layerLearn = layerLearnRef.current;
      const layerSnapshot = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let l = 0; l < 13; l++) layerSnapshot[l] = layerLearn[l];
      for (let l = 0; l < 13; l++) {
        const prev = layerSnapshot[(l + 12) % 13];
        const nextL = layerSnapshot[(l + 1) % 13];
        const target = (prev + nextL) * 0.5 + Math.sin(t * 0.32 + l * 0.9 + pattern.waveAngle) * 22;
        layerLearn[l] += (target - layerLearn[l]) * learnRate * 0.35;
      }

      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let gx = Math.floor(p.x / CELL);
        let gy = Math.floor(p.y / CELL);
        if (gx < 0) gx = 0; else if (gx >= cols) gx = cols - 1;
        if (gy < 0) gy = 0; else if (gy >= rows) gy = rows - 1;
        let sumSin = 0, sumCos = 0, sumLearn = 0, sumCount = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = gy + dy;
          if (yy < 0 || yy >= rows) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = gx + dx;
            if (xx < 0 || xx >= cols) continue;
            const idx = yy * cols + xx;
            sumSin += grid.sin[idx]; sumCos += grid.cos[idx];
            sumLearn += grid.learn[idx]; sumCount += grid.count[idx];
          }
        }
        if (sumCount > 0) {
          const neighborLearn = sumLearn / sumCount;
          p.learn += (neighborLearn - p.learn) * learnRate * 0.55;
          const neighborPhase = Math.atan2(sumSin, sumCos);
          p.sync += angDiff(neighborPhase, p.phase + p.sync) * learnRate * 0.55;
        }

        const stackX = (p.layer - 6) * 4.5 * (1 - progress);
        const stackY = (p.layer - 6) * 2.8 * (1 - progress);
        // Nanoboot injetado: base = centro do aglomerado + deslocamento
        // local (com o pulso/escala do comportamento do bloco). Enxame-
        // base: base = posição absoluta no cérebro, como antes.
        let baseX: number;
        let baseY: number;
        if (p.cluster > 0) {
          const c = centers[p.cluster - 1];
          baseX = c.x + p.tx * c.scale + stackX;
          baseY = c.y + p.ty * c.scale + stackY;
        } else {
          baseX = p.tx + stackX;
          baseY = p.ty + stackY;
        }
        const relX = baseX - cx;
        const relY = baseY - cy;
        const ang = Math.atan2(relY, relX);
        const wave =
          (Math.sin((relX * waveDirX + relY * waveDirY) * pattern.waveFreq * 6 + wavePhase + pattern.twist * ang) * 0.72 +
          Math.sin(wavePhase * 0.6 + ang * 2 + p.learn) * 0.28) * vetoDamp;
        p.learn = clamp(p.learn + wave * 0.0016, -1, 1);
        const combined = wave * 0.75 + p.learn * 0.5;
        let band = Math.floor(((combined + 1.25) / 2.5) * 4);
        if (band < 0) band = 0; else if (band > 3) band = 3;
        p.band = band;

        const syncedPhase = t * p.speed + p.phase + p.sync + avgSync;
        const ox = Math.cos(syncedPhase) * p.orbit + Math.sin(t * 0.37 + p.drift) * 1.4 + waveDirX * wave * 3.4;
        const oy = Math.sin(syncedPhase * 1.25 + p.phase) * p.orbit * 0.7 + Math.cos(t * 0.29 + p.drift) * 1.4 + waveDirY * wave * 3.4;
        let targetX = baseX + ox;
        let targetY = baseY + oy;
        const ndx = (targetX - cx) / rx;
        const ndy = (targetY - cy) / ry;
        if (Math.hypot(ndx, ndy) > 0.78 && !insideBrain(targetX, targetY, cx, cy, rx, ry)) {
          for (let k = 0; k < 8; k++) {
            targetX = cx + (targetX - cx) * 0.9;
            targetY = cy + (targetY - cy) * 0.9;
            if (insideBrain(targetX, targetY, cx, cy, rx, ry)) break;
          }
        }
        p.x += (targetX - p.x) * 0.055;
        p.y += (targetY - p.y) * 0.055;
      }

      const light = 62 + 26 * beat;
      for (let band = 0; band < 4; band++) {
        for (let layer = 0; layer < 13; layer++) {
          const hue = (layer * (360 / 13) + t * 9 + pattern.hueShift + layerLearn[layer] + (band - 1.5) * 22) % 360;
          ctx.fillStyle = `hsl(${hue < 0 ? hue + 360 : hue}, 100%, ${light}%)`;
          const start = LAYER_STARTS[layer];
          const end = start + LAYER_COUNTS[layer];
          for (let i = start; i < end; i++) {
            const p = particles[i];
            if (p.band === band && p.cluster === 0) ctx.fillRect(p.x, p.y, PARTICLE_PX, PARTICLE_PX);
          }
        }
      }
      // Aglomerados injetados: desenhados com a cor do bloco, para a cor
      // de cada bloco permanecer legível como mancha — sem nenhuma letra.
      // O cintilar (holo) pisca parte dos nanoboots.
      for (let band = 0; band < 4; band++) {
        for (let ci = 0; ci < injected.length; ci++) {
          const block = injected[ci];
          const flicker = block.behavior === "flicker" && Math.sin(t * 9 + ci * 2.1) < -0.55;
          if (flicker) continue;
          const hue = (block.hue + t * 9 + (band - 1.5) * 14) % 360;
          ctx.fillStyle = `hsl(${hue < 0 ? hue + 360 : hue}, 100%, ${light}%)`;
          const indices = clusterIndicesRef.current[ci] || [];
          for (let k = 0; k < indices.length; k++) {
            const p = particles[indices[k]];
            if (p.band === band) ctx.fillRect(p.x, p.y, PARTICLE_PX, PARTICLE_PX);
          }
        }
      }
      ctx.globalCompositeOperation = "source-over";

      const coreR = 30 * pulse;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3.2);
      grad.addColorStop(0, "rgba(0,255,136,1)");
      grad.addColorStop(0.28, "rgba(0,255,136,0.55)");
      grad.addColorStop(1, "rgba(0,255,136,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#00ff88";
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 0.52, 0, Math.PI * 2);
      ctx.fill();

      const beePos = BEES.map((bee, bi) => {
        beeAnglesRef.current[bi] += bee.speed * dt * (1 + 0.55 * beat);
        const angle = beeAnglesRef.current[bi];
        const oRx = rx * bee.orbitRx;
        const oRy = ry * bee.orbitRy;
        const ex = Math.cos(angle) * oRx;
        const ey = Math.sin(angle) * oRy;
        const cosT = Math.cos(bee.tilt);
        const sinT = Math.sin(bee.tilt);
        const wx = ex * cosT - ey * sinT;
        const wy = ex * sinT + ey * cosT;
        const bx = cx + wx;
        const by = cy + wy;
        const dex = -Math.sin(angle) * oRx;
        const dey = Math.cos(angle) * oRy;
        const dwx = dex * cosT - dey * sinT;
        const dwy = dex * sinT + dey * cosT;
        const heading = Math.atan2(dwy, dwx) + (bee.speed < 0 ? Math.PI : 0);
        return { bee, angle, bx, by, heading };
      });

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 0.6;
      for (const { bx, by } of beePos) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = `rgba(0,255,136,${0.035 + 0.11 * beat})`;
        ctx.stroke();
      }

      const travel = 1 - Math.exp(-beatT * 2.8);
      for (const { bx, by } of beePos) {
        const px = cx + (bx - cx) * travel;
        const py = cy + (by - cy) * travel;
        const fade = Math.max(0, 1 - travel);
        const pg = ctx.createRadialGradient(px, py, 0, px, py, 9);
        pg.addColorStop(0, `rgba(0,255,136,${0.95 * fade})`);
        pg.addColorStop(1, "rgba(0,255,136,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      for (const { bee, angle, bx, by, heading } of beePos) {
        const depth = 0.72 + 0.28 * Math.sin(angle);
        ctx.globalAlpha = depth;
        drawBee(ctx, bx, by, heading, bee, t);
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      data-safe-area-inset-root
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}
      className="relative h-[100dvh] w-full overflow-x-clip bg-black"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
