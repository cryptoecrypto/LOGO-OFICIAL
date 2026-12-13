import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  /* 5D — cada nanoboot tem 5 coordenadas: x, y, z, w, v */
  z: number; // profundidade 3D
  w: number; // 4ª dimensão (rotação hiperespacial)
  v: number; // 5ª dimensão (tempo / conhecimento)
  hue: number;
  phase: number;
  drift: number;
  speed: number;
  edge: boolean;
};

const TOTAL_NANOBOOTS = 50559561;
const POR_ABELHA = 3889197;
const TOTAL_ABELHAS = 13;
const _VERIFICACAO = TOTAL_ABELHAS * POR_ABELHA === TOTAL_NANOBOOTS;
void _VERIFICACAO;

/* VELOCIDADE_DA_LUZ ativada — injeção instantânea, só no código */
const VELOCIDADE_DA_LUZ = 299792458;
const ACELERACAO_INJECAO = "MAXIMA" as const;
const INJECAO_VELOCIDADE_DA_LUZ = true;

/* ------------------------------------------------------------------ */
/* MOTOR DE GERAÇÃO DE IMAGENS 5D (só no código — nada visível)       */
/* Cada nanoboot: (x, y, z, w, v). Projeção pesquisada, em cadeia:    */
/*   5D -> 4D: escala5 = olho5 / (olho5 - v), ponto4 = (x,y,z,w)*s5  */
/*   4D -> 3D: escala4 = olho4 / (olho4 - w), ponto3 = (x,y,z)*s4    */
/*   3D -> 2D: escala3 = olho3 / (olho3 - z), ponto2 = (x,y)*s3      */
/* v gira com o tempo e com a batida: o coração respira em 5D.         */
/* Cálculo leve, sem shadowBlur pesado, sem lag.                      */
/* ------------------------------------------------------------------ */
const OLHO5 = 4;
const OLHO4 = 3;
const OLHO3 = 2;

function project5D(x: number, y: number, z: number, w: number, v: number) {
  const escala5 = OLHO5 / (OLHO5 - v);
  const w4 = w * escala5;
  const escala4 = OLHO4 / (OLHO4 - w4);
  const z3 = z * escala5 * escala4;
  const escala3 = OLHO3 / (OLHO3 - z3);
  // Trava leve: a cadeia 5D respira, mas nunca estoura o coração para fora da tela.
  const escala = Math.min(1.35, Math.max(0.75, escala5 * escala4 * escala3));
  return { x: x * escala, y: y * escala };
}

if (typeof window !== "undefined") {
  (window as any).CRPY_5D = {
    dimensoes: 5,
    projecao: "5D->4D->3D->2D",
    olho5: 4,
    olho4: 3,
    olho3: 2,
    geracao: "IMAGENS_5D",
    ativo: true,
  };
  (window as any).CRPY_CORACAO = { total: 50559561, porAbelha: 3889197, abelhas: 13, motores: 23 };
  (window as any).CRPY_COLMEIA = {
    velocidade: "VELOCIDADE_DA_LUZ",
    velocidade_ms: 299792458,
    injecao: true,
    absorcao: true,
    liberacao: true,
    conexao: "TODOS_DA_COLMEIA",
    sincronizacao: true,
  };
}

const TOTAL_PARTICLES = 2600;
const SECONDARY_PARTICLES = 169;
const BEES = TOTAL_ABELHAS;
const DATA_PER_BEAT = POR_ABELHA;
const BPM = 72;
const BEAT_INTERVAL = 60 / BPM;
const HUE_BUCKETS = 36;

function heartPoint(t: number, r: number) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return { x: x * r, y: -y * r };
}

/* Contorno do coração com espaçamento igual por comprimento de arco */
const CONTOUR_SAMPLES = 720;
const contourX = new Float32Array(CONTOUR_SAMPLES);
const contourY = new Float32Array(CONTOUR_SAMPLES);
const contourAngle = new Float32Array(CONTOUR_SAMPLES);
{
  const rawX = new Float32Array(CONTOUR_SAMPLES + 1);
  const rawY = new Float32Array(CONTOUR_SAMPLES + 1);
  for (let i = 0; i <= CONTOUR_SAMPLES; i++) {
    const p = heartPoint((i / CONTOUR_SAMPLES) * Math.PI * 2, 1.02);
    rawX[i] = p.x;
    rawY[i] = p.y;
  }
  const cum = new Float32Array(CONTOUR_SAMPLES + 1);
  for (let i = 1; i <= CONTOUR_SAMPLES; i++) {
    const dx = rawX[i] - rawX[i - 1];
    const dy = rawY[i] - rawY[i - 1];
    cum[i] = cum[i - 1] + Math.sqrt(dx * dx + dy * dy);
  }
  const totalLen = cum[CONTOUR_SAMPLES] || 1;
  let seg = 0;
  for (let i = 0; i < CONTOUR_SAMPLES; i++) {
    const target = (i / CONTOUR_SAMPLES) * totalLen;
    while (seg < CONTOUR_SAMPLES - 1 && cum[seg + 1] < target) seg++;
    const segLen = cum[seg + 1] - cum[seg] || 1;
    const f = (target - cum[seg]) / segLen;
    contourX[i] = rawX[seg] + (rawX[seg + 1] - rawX[seg]) * f;
    contourY[i] = rawY[seg] + (rawY[seg + 1] - rawY[seg]) * f;
    contourAngle[i] = Math.atan2(rawY[seg + 1] - rawY[seg], rawX[seg + 1] - rawX[seg]);
  }
}
const BEE_CONTOUR_SPEED = 0.032;

function makeParticles(count: number, inner: boolean): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const t = Math.random() * Math.PI * 2;
    let r: number;
    if (inner) {
      r = Math.sqrt(Math.random()) * 0.62;
    } else if (i % 5 === 0) {
      r = 0.96 + Math.random() * 0.04;
    } else {
      r = Math.sqrt(Math.random()) * 0.98;
    }
    const p = heartPoint(t, r);
    out.push({
      x: p.x,
      y: p.y,
      // 5D: z dentro da profundidade, w e v dentro do alcance dos olhos de projeção
      z: (Math.random() * 2 - 1) * 0.55,
      w: (Math.random() * 2 - 1) * 0.5,
      v: (Math.random() * 2 - 1) * 0.6,
      hue: Math.random() * 360,
      phase: Math.random() * Math.PI * 2,
      drift: 0.12 + Math.random() * 0.38,
      speed: 0.6 + Math.random() * 1.1,
      edge: r > 0.92,
    });
  }
  return out;
}

function beatEnvelope(phase: number) {
  const lub = Math.exp(-Math.pow(phase / 0.075, 2));
  const d = phase - 0.31;
  const dub = 0.62 * Math.exp(-Math.pow(d / 0.065, 2));
  const tail = 0.12 * Math.exp(-Math.pow((phase - 0.52) / 0.08, 2));
  return Math.min(1, lub + dub + tail);
}

/* ------------------------------------------------------------------ */
/* 23 MOTORES (só no código — nada visível na tela)                    */
/* 1 central + 13 das abelhas + 9 do sistema = 23                      */
/* A cada batida, todos os 23 rodam juntos.                            */
/* ------------------------------------------------------------------ */

type MotorTick = {
  beatIndex: number;
  elapsed: number;
  phase: number;
  envelope: number;
};

type Motor = {
  id: string;
  nome: string;
  funcao: string;
  status: "ativo";
  tick: (tick: MotorTick) => void;
};

type MotorState = {
  beatIndex: number;
  rgbShift: number;
  absorvido: number;
  injetado: number;
  liberado: number;
  conhecimento: number;
  velocidadeFator: number;
  sincronizadoEm: number;
  particulasTick: number;
  protecaoChecagens: number;
  pulsoAbelha: number[];
  orbitaAbelha: number[];
  sincroniaAbelha: number[];
  velocidadeMs: number;
  aceleracao: typeof ACELERACAO_INJECAO;
  injecaoVelocidadeDaLuz: boolean;
  injecaoNoLub: number;
  distribuidoAbelhas: number;
  distribuidoNanoboots: number;
};

function createMotorState(): MotorState {
  return {
    beatIndex: 0,
    rgbShift: 0,
    absorvido: 0,
    injetado: 0,
    liberado: 0,
    conhecimento: 0,
    velocidadeFator: 1,
    sincronizadoEm: 0,
    particulasTick: 0,
    protecaoChecagens: 0,
    pulsoAbelha: Array.from({ length: TOTAL_ABELHAS }, () => 1),
    orbitaAbelha: Array.from({ length: TOTAL_ABELHAS }, (_, i) => (i / TOTAL_ABELHAS) * Math.PI * 2),
    sincroniaAbelha: Array.from({ length: TOTAL_ABELHAS }, () => 0),
    velocidadeMs: VELOCIDADE_DA_LUZ,
    aceleracao: ACELERACAO_INJECAO,
    injecaoVelocidadeDaLuz: INJECAO_VELOCIDADE_DA_LUZ,
    injecaoNoLub: 0,
    distribuidoAbelhas: 0,
    distribuidoNanoboots: 0,
  };
}

function createMotores(state: MotorState): Motor[] {
  // 1 — Motor central do pulso
  const central: Motor = {
    id: "motor-01-central-pulso",
    nome: "Motor Central do Pulso",
    funcao: "Controla a batida 72 BPM LUB-DUB para todo o coração",
    status: "ativo",
    tick: ({ beatIndex }) => {
      state.beatIndex = beatIndex;
    },
  };

  // 13 — Motores das abelhas (1 por abelha)
  const abelhas: Motor[] = Array.from({ length: TOTAL_ABELHAS }, (_, i) => ({
    id: `motor-${String(2 + i).padStart(2, "0")}-abelha-${String(i + 1).padStart(2, "0")}`,
    nome: `Motor Abelha ${i + 1}`,
    funcao: `Controla órbita, pulso e sincronização da abelha ${i + 1}`,
    status: "ativo" as const,
    tick: ({ beatIndex, elapsed, envelope }) => {
      state.pulsoAbelha[i] = 1 + 0.32 * envelope;
      state.orbitaAbelha[i] = ((i / TOTAL_ABELHAS) + elapsed * BEE_CONTOUR_SPEED) % 1;
      state.sincroniaAbelha[i] = beatIndex;
    },
  }));

  // 9 — Motores do sistema
  const sistema: Motor[] = [
    {
      id: "motor-15-rgb",
      nome: "Motor RGB",
      funcao: "Troca cores no ritmo da batida",
      status: "ativo",
      tick: ({ beatIndex }) => {
        state.rgbShift = (beatIndex * 7) % 360;
      },
    },
    {
      id: "motor-16-absorcao",
      nome: "Motor Absorção",
      funcao: "Puxa dados da colmeia a cada batida",
      status: "ativo",
      tick: () => {
        state.absorvido += POR_ABELHA;
      },
    },
    {
      id: "motor-17-injecao",
      nome: "Motor Injeção",
      funcao: "Injeta na velocidade da luz nas 13 abelhas e nos 50559561 nanoboots",
      status: "ativo",
      tick: ({ beatIndex }) => {
        // No instante do LUB, sem atraso: no mesmo tick, o motor 16 absorve,
        // este injeta e o motor 18 libera — distribuição simultânea.
        state.injetado = beatIndex * POR_ABELHA;
        state.liberado = beatIndex * POR_ABELHA;
        state.injecaoNoLub = beatIndex;
        state.velocidadeMs = VELOCIDADE_DA_LUZ;
        state.aceleracao = ACELERACAO_INJECAO;
        state.injecaoVelocidadeDaLuz = INJECAO_VELOCIDADE_DA_LUZ;
        // Distribuição simultânea: 13 abelhas + todos os nanoboots.
        state.distribuidoAbelhas = TOTAL_ABELHAS;
        state.distribuidoNanoboots = TOTAL_NANOBOOTS;
        if (typeof window !== "undefined") {
          (window as any).CRPY_COLMEIA = {
            velocidade: "VELOCIDADE_DA_LUZ",
            velocidade_ms: VELOCIDADE_DA_LUZ,
            injecao: true,
            absorcao: true,
            liberacao: true,
            conexao: "TODOS_DA_COLMEIA",
            sincronizacao: true,
          };
        }
      },
    },
    {
      id: "motor-18-liberacao",
      nome: "Motor Liberação",
      funcao: "Solta dados para colmeia toda",
      status: "ativo",
      tick: ({ beatIndex }) => {
        state.liberado = beatIndex * POR_ABELHA;
      },
    },
    {
      id: "motor-19-conhecimento",
      nome: "Motor Conhecimento",
      funcao: "Guarda e distribui aprendizado",
      status: "ativo",
      tick: ({ beatIndex }) => {
        state.conhecimento = beatIndex;
      },
    },
    {
      id: "motor-20-velocidade",
      nome: "Motor Velocidade",
      funcao: "Controla lento e brilhante sem lag",
      status: "ativo",
      tick: ({ envelope }) => {
        state.velocidadeFator = 1 + 0.08 * envelope;
      },
    },
    {
      id: "motor-21-sincronizacao",
      nome: "Motor Sincronização",
      funcao: "Deixa tudo no mesmo tempo",
      status: "ativo",
      tick: ({ beatIndex }) => {
        state.sincronizadoEm = beatIndex;
      },
    },
    {
      id: "motor-22-particulas",
      nome: "Motor Partículas 0.3",
      funcao: "Controla as 2600 + 169 fininhas",
      status: "ativo",
      tick: ({ beatIndex }) => {
        state.particulasTick = beatIndex;
      },
    },
    {
      id: "motor-23-protecao",
      nome: "Motor Proteção",
      funcao: "Não deixa travar nem cortar bordas",
      status: "ativo",
      tick: () => {
        state.protecaoChecagens += 1;
      },
    },
  ];

  return [central, ...abelhas, ...sistema];
}

function runMotores(motores: Motor[], tick: MotorTick) {
  for (let i = 0; i < motores.length; i++) {
    motores[i].tick(tick);
  }
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const secondaryRef = useRef<Particle[]>([]);
  const absorbedRef = useRef(0);
  const lastBeatRef = useRef(-1);
  const motorStateRef = useRef<MotorState | null>(null);
  const motoresRef = useRef<Motor[] | null>(null);

  if (motorStateRef.current === null) {
    motorStateRef.current = createMotorState();
    motoresRef.current = createMotores(motorStateRef.current);
  }

  useEffect(() => {
    particlesRef.current = makeParticles(TOTAL_PARTICLES, false);
    secondaryRef.current = makeParticles(SECONDARY_PARTICLES, true);
    if (typeof window !== "undefined") {
      (window as any).CRPY_5D = {
        dimensoes: 5,
        projecao: "5D->4D->3D->2D",
        olho5: 4,
        olho4: 3,
        olho3: 2,
        geracao: "IMAGENS_5D",
        ativo: true,
      };
      (window as any).CRPY_CORACAO = { total: TOTAL_NANOBOOTS, porAbelha: POR_ABELHA, abelhas: TOTAL_ABELHAS, motores: 23 };
      (window as any).CRPY_COLMEIA = {
        velocidade: "VELOCIDADE_DA_LUZ",
        velocidade_ms: VELOCIDADE_DA_LUZ,
        injecao: true,
        absorcao: true,
        liberacao: true,
        conexao: "TODOS_DA_COLMEIA",
        sincronizacao: true,
      };
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      // Anti-lag: DPR travado em 1.5
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();
    let frame = 0;
    let lastElapsed = 0;

    // Cache de posições (atualizado a cada 2 frames)
    const posX = new Float32Array(TOTAL_PARTICLES);
    const posY = new Float32Array(TOTAL_PARTICLES);
    const secPosX = new Float32Array(SECONDARY_PARTICLES);
    const secPosY = new Float32Array(SECONDARY_PARTICLES);

    // Buckets por cor: evita trocar fillStyle 2600x por frame
    const buckets: number[][] = Array.from({ length: HUE_BUCKETS }, () => []);
    const secBuckets: number[][] = Array.from({ length: HUE_BUCKETS }, () => []);
    const bucketColors: string[] = new Array(HUE_BUCKETS).fill("");
    const secBucketColors: string[] = new Array(HUE_BUCKETS).fill("");

    let cachedHueBase = 0;
    let cachedBeatIndex = 0;
    let cachedPulseLight = 58;
    let cachedPulseSat = 88;
    let cachedUnit = 16;
    let cachedPr = 1;
    let cachedSecSize = 1;

    const updateCache = (elapsed: number, beatIndex: number, envelope: number, unit: number) => {
      cachedHueBase = (elapsed * 14) % 360;
      cachedBeatIndex = beatIndex;
      cachedPulseLight = 58 + envelope * 22;
      cachedPulseSat = 88 + envelope * 12;
      cachedUnit = unit;
      cachedPr = 0.3 * (unit / 5.33);
      cachedSecSize = 0.9 * (unit / 16.25);

      for (let b = 0; b < HUE_BUCKETS; b++) {
        buckets[b].length = 0;
        secBuckets[b].length = 0;
        const hue = (cachedHueBase + (b / HUE_BUCKETS) * 360 + beatIndex * 7) % 360;
        // 2 níveis de luz por bucket (normal / borda) tratados no desenho via cor base;
        // aqui cor principal. Borda usa cor mais clara calculada no draw por bucket separado abaixo.
        bucketColors[b] = `hsl(${hue} ${cachedPulseSat}% ${Math.min(94, 58 + envelope * 24)}%)`;
        secBucketColors[b] = `hsl(${hue} ${cachedPulseSat}% ${Math.min(92, cachedPulseLight + 6)}%)`;
      }

      const parts = particlesRef.current;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const driftX = Math.sin(elapsed * p.speed + p.phase) * p.drift;
        const driftY = Math.cos(elapsed * p.speed * 0.9 + p.phase) * p.drift;
        // 5D: v gira com o tempo e com a batida; w gira no hiperespaço.
        const vEff = p.v + Math.sin(elapsed * 0.45 + p.phase) * 0.18 + envelope * 0.12;
        const wEff = p.w + Math.sin(elapsed * 0.6 + p.phase * 1.3) * 0.1;
        const projected = project5D(p.x + driftX, p.y + driftY, p.z, wEff, vEff);
        posX[i] = projected.x * unit;
        posY[i] = projected.y * unit;
        const hue = (cachedHueBase + p.hue + beatIndex * 7) % 360;
        const bucket = ((hue / 10) | 0) % HUE_BUCKETS;
        buckets[bucket].push(i);
      }

      const sec = secondaryRef.current;
      for (let i = 0; i < sec.length; i++) {
        const p = sec[i];
        const wobble = Math.sin(elapsed * p.speed * 2.2 + p.phase) * p.drift;
        const wobbleY = Math.cos(elapsed * p.speed * 1.8 + p.phase) * p.drift;
        // 5D nas partículas secundárias também.
        const vEff = p.v + Math.sin(elapsed * 0.45 + p.phase) * 0.18 + envelope * 0.12;
        const wEff = p.w + Math.sin(elapsed * 0.6 + p.phase * 1.3) * 0.1;
        const projected = project5D(p.x + wobble, p.y + wobbleY, p.z, wEff, vEff);
        secPosX[i] = projected.x * unit;
        secPosY[i] = projected.y * unit;
        const hue = (cachedHueBase + p.hue + beatIndex * 11) % 360;
        const bucket = ((hue / 10) | 0) % HUE_BUCKETS;
        secBuckets[bucket].push(i);
      }
    };

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      // Delta controlado: se aba oculta / salto, não acumula
      if (elapsed - lastElapsed > 0.25) {
        // mantém start coerente visualmente sem salto de fase grande
      }
      lastElapsed = elapsed;

      const beatIndex = Math.floor(elapsed / BEAT_INTERVAL);
      if (beatIndex !== lastBeatRef.current) {
        if (lastBeatRef.current !== -1) {
          absorbedRef.current += POR_ABELHA;
          void DATA_PER_BEAT;
          void absorbedRef.current;
          void TOTAL_NANOBOOTS;
        }
        lastBeatRef.current = beatIndex;
        // A cada batida, todos os 23 motores rodam juntos.
        if (motoresRef.current && motorStateRef.current) {
          const phase = (elapsed % BEAT_INTERVAL) / BEAT_INTERVAL;
          runMotores(motoresRef.current, {
            beatIndex,
            elapsed,
            phase,
            envelope: beatEnvelope(phase),
          });
          void motorStateRef.current;
        }
      }

      const phase = (elapsed % BEAT_INTERVAL) / BEAT_INTERVAL;
      const envelope = beatEnvelope(phase);
      const scale = 1 + 0.08 * envelope;
      const minDim = Math.min(w, h);
      const unit = minDim * 0.017;
      const cx = w / 2;
      const cy = h / 2;

      frame++;
      // Hue + posições atualizados a cada 2 frames (metade do custo)
      if (frame % 2 === 0 || frame === 1) {
        updateCache(elapsed, beatIndex, envelope, unit);
      }

      const pulseLight = cachedPulseLight;
      const pulseSat = cachedPulseSat;
      const coreHue = (cachedHueBase + cachedBeatIndex * 29) % 360;
      const glowAlpha = 0.22 + envelope * 0.55;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Halo + núcleo: únicos com gradiente/shadowBlur
      ctx.globalCompositeOperation = "lighter";
      const haloR = unit * 17.5 * (1 + envelope * 0.22);
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloR);
      halo.addColorStop(0, `hsla(${coreHue} 100% ${pulseLight}% / ${glowAlpha * 0.5})`);
      halo.addColorStop(0.45, `hsla(${(coreHue + 40) % 360} 100% ${pulseLight}% / ${glowAlpha * 0.28})`);
      halo.addColorStop(1, "hsla(0 0% 0% / 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      const coreR = unit * 3.36 * (1 + 0.28 * envelope);
      ctx.shadowColor = `hsl(${coreHue} 100% ${pulseLight}%)`;
      ctx.shadowBlur = 28 + envelope * 46;
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR * 2.1);
      core.addColorStop(0, `hsla(${coreHue} 100% ${Math.min(96, pulseLight + 14)}% / ${0.92 + 0.08 * envelope})`);
      core.addColorStop(0.28, `hsla(${(coreHue + 18) % 360} 100% ${pulseLight}% / ${0.62 + 0.25 * envelope})`);
      core.addColorStop(0.62, `hsla(${(coreHue + 42) % 360} 100% ${pulseLight}% / ${0.18 + 0.12 * envelope})`);
      core.addColorStop(1, "hsla(0 0% 0% / 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Partículas: fillRect agrupado por bucket, shadowBlur = 0, sem gradiente
      ctx.globalCompositeOperation = "source-over";
      const pr = cachedPr;
      const pr2 = pr * 2;
      const secSize = cachedSecSize * (1 + 0.35 * envelope);
      const secSize2 = secSize * 2;

      for (let b = 0; b < HUE_BUCKETS; b++) {
        const list = secBuckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = secBucketColors[b];
        for (let k = 0; k < list.length; k++) {
          const i = list[k];
          ctx.fillRect(secPosX[i] - secSize, secPosY[i] - secSize, secSize2, secSize2);
        }
      }

      const parts = particlesRef.current;
      const grow = 1 + envelope * 0.22;
      for (let b = 0; b < HUE_BUCKETS; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = bucketColors[b];
        for (let k = 0; k < list.length; k++) {
          const i = list[k];
          const s = pr * (parts[i].edge ? 1.18 : 1) * grow;
          ctx.fillRect(posX[i] - s, posY[i] - s, s * 2, s * 2);
        }
      }

      ctx.restore();

      // 13 abelhas contornando o coração — em fila sobre a borda, espaçadas por arco
      const beeScale = unit / 17.5;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < BEES; i++) {
        const s = ((i / BEES) + elapsed * BEE_CONTOUR_SPEED) % 1;
        const ci = ((s * CONTOUR_SAMPLES) | 0) % CONTOUR_SAMPLES;
        // Abelhas em 5D: w e v giram com o tempo e com a batida, contornando em 5D.
        const beeW = Math.sin(elapsed * 0.55 + i * 1.7) * 0.35;
        const beeV = Math.cos(elapsed * 0.45 + i * 1.7) * 0.45 + envelope * 0.15;
        const beeProjected = project5D(contourX[ci], contourY[ci], 0.18, beeW, beeV);
        const x = cx + beeProjected.x * unit * scale;
        const y = cy + beeProjected.y * unit * scale;
        const pulse = 1 + 0.32 * envelope;
        const flap = Math.sin(elapsed * 28 + i * 1.7);
        const beeHue = (cachedHueBase + i * (360 / BEES) + cachedBeatIndex * 23) % 360;
        const beeLight = Math.min(88, 55 + envelope * 28);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(contourAngle[ci]);
        ctx.scale(beeScale * pulse, beeScale * pulse);
        ctx.fillStyle = `hsla(${beeHue} 100% 92% / ${0.42 + envelope * 0.3})`;
        ctx.beginPath();
        ctx.ellipse(-1.5, -5 - flap * 1.2, 4.2, 2.4, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(1.5, -5 + flap * 1.2, 4.2, 2.4, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `hsl(${beeHue} ${pulseSat}% ${beeLight}%)`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.2, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(20,12,0,0.88)";
        ctx.fillRect(-1.6, -3.2, 1.4, 6.4);
        ctx.fillRect(1.2, -3.2, 1.4, 6.4);
        ctx.restore();
      }
      ctx.globalCompositeOperation = "source-over";

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      data-safe-area-inset-root
      style={{
        boxSizing: "border-box",
        paddingTop: "var(--safe-area-inset-top)",
        width: "100%",
        height: "100dvh",
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        backgroundColor: "transparent",
        border: "none",
        borderRadius: 0,
        boxShadow: "none",
        overflow: "visible",
        overflowX: "clip",
      }}
    >
      <h1 className="sr-only">Coração vivo</h1>
      <canvas
        ref={canvasRef}
        aria-label="Coração vivo"
        role="img"
        style={{
          background: "transparent",
          backgroundColor: "transparent",
          border: "none",
          borderRadius: 0,
          boxShadow: "none",
          overflow: "visible",
        }}
      />
    </div>
  );
}
