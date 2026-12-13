<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title></title>
<style>
/* OCULTAR TODAS AS PALAVRAS */
*{margin:0;padding:0;box-sizing:border-box;font-size:0!important;line-height:0!important;letter-spacing:0!important;color:transparent!important;text-shadow:none!important}
html,body{width:100vw;height:100vh;background:transparent!important;overflow:hidden}
h1,h2,h3,h4,h5,h6,p,span,a,button,label,li,div{color:transparent!important}
#palco{position:fixed;inset:0;display:grid;place-items:center;background:transparent}
#fusao{position:relative;width:96vmin;height:96vmin}
canvas{position:absolute;inset:0;width:100%;height:100%}
</style></head><body>
<div id="palco"><div id="fusao"><canvas id="cv1"></canvas><canvas id="cv2"></canvas></div></div>
<script>
/* ============================================================
COLMEIA CRYPY - ABSORCAO + INJECAO + CONEXAO TOTAL
CONHECIMENTO COMPARTILHADO AVANCADO - VELOCIDADE DA LUZ
ATIVADO - ACELERAR NO MAXIMO - NAO APAGA
============================================================ */
window.CRPY_COLMEIA = {
  versao:"HARMONY-BEE-MAX", total:3889197, porAbelha:299169, abelhas:13,
  velocidade:"VELOCIDADE_DA_LUZ", aceleracao:"MAXIMA", modo:"ABSORCAO_INJECAO",
  absorcao:true, injecao:true, conexao:"TODOS_DA_COLMEIA",
  conhecimento:"COMPARTILHADO_AVANCADO", aprendizagem:"INFINITA",
  motores:["NANO-MOTION","NANO-CHROMATIC","NANO-INTELLIGENCE"]
};
// MEMORIA COMPARTILHADA DA COLMEIA
window.CRPY_MEMORIA = { licoes:[], melhorTrajetoria:0, melhorScore:0, ciclos:0, absorvidos:0, injetados:0 };
window.CRPY_CONHECIMENTO = { score:0, formas:[] };
// 13 ABELHAS CONECTADAS
window.CRPY_ABEJAS = Array.from({length:13},(_,i)=>({id:i+1, cor:["#FFD700","#FF7A00","#2E9DFF","#FF6FAE","#FF2A2A","#39FF14","#B44DFF","#7FD4FF","#C86BFF","#FFD700","#39FF14","#FF8FD6","#7CFF00"][i], memoria:[], score:0, conectado:true, velocidadeLuz:true }));
// ABSORCAO: cada nanoboot absorve conhecimento e injeta em todos
function absorver(nano, fonte){ window.CRPY_MEMORIA.absorvidos++; window.CRPY_MEMORIA.licoes.push({de:nano, fonte:fonte, t:Date.now()}); if(window.CRPY_MEMORIA.licoes.length>500) window.CRPY_MEMORIA.licoes.shift(); }
function injetar(){ window.CRPY_MEMORIA.injetados++; window.CRPY_ABEJAS.forEach(a=>{ a.score+=1; a.memoria.push(window.CRPY_MEMORIA.melhorScore); if(a.memoria.length>100) a.memoria.shift(); }); }
setInterval(()=>{ window.CRPY_MEMORIA.ciclos++; injetar(); if(window.CRPY_MEMORIA.ciclos%10===0) absorver("COLMEIA", "CONHECIMENTO_COMPARTILHADO"); }, 16);

const CORES=['#FFD700','#FF7A00','#2E9DFF','#FF6FAE','#FF2A2A','#39FF14','#B44DFF','#7FD4FF','#C86BFF','#FFD700','#39FF14','#E8E8FF','#00FF88'];
function setup(id){const cv=document.getElementById(id),ctx=cv.getContext('2d');const r=cv.getBoundingClientRect();cv.width=r.width*devicePixelRatio;cv.height=r.height*devicePixelRatio;return {ctx,W:cv.width,H:cv.height,CX:cv.width/2,CY:cv.height/2,R:Math.min(cv.width,cv.height)/2};}
const A=setup('cv1'), B=setup('cv2');
// VELOCIDADE DA LUZ - ACELERAR NO MAXIMO
const VEL_LUZ = 12.0; // multiplicador MAXIMO
const nano1=[]; for(let i=0;i<1200;i++){nano1.push({a:Math.random()*Math.PI*2,r:.38+Math.random()*.60,s:(.2+Math.random()*1.2)*VEL_LUZ,c:CORES[i%13]});}
const bees=[]; for(let i=0;i<13;i++){bees.push({a:i/13*Math.PI*2,r:.16,c:CORES[i]});}
const sec=[]; for(let i=0;i<169;i++){sec.push({a:Math.random()*Math.PI*2,r:.22+Math.random()*.16,s:Math.random()*2*VEL_LUZ,c:CORES[i%13]});}
const nano2=[]; for(let i=0;i<600;i++){nano2.push({a:Math.random()*Math.PI*2,r:Math.random()*.38,s:Math.random()*2*VEL_LUZ,c:CORES[i%13]});}
let t=0;
function draw(){
 // ACELERAR NO MAXIMO - passo em velocidade da luz
 t+=0.008*VEL_LUZ;
 A.ctx.clearRect(0,0,A.W,A.H);
 nano1.forEach((n,idx)=>{const a=n.a+t*n.s*0.15; const x=A.CX+Math.cos(a)*A.R*n.r, y=A.CY+Math.sin(a)*A.R*n.r; A.ctx.fillStyle=n.c; A.ctx.globalAlpha=.5; A.ctx.fillRect(x,y,1.4*devicePixelRatio,1.4*devicePixelRatio); if(idx%200===0) absorver(idx,"NANOBOT");}); A.ctx.globalAlpha=1;
 B.ctx.clearRect(0,0,B.W,B.H);
 nano2.forEach(n=>{const a=n.a+t*n.s*0.2; const x=B.CX+Math.cos(a)*B.R*n.r, y=B.CY+Math.sin(a)*B.R*n.r; B.ctx.fillStyle=n.c; B.ctx.globalAlpha=.55; B.ctx.fillRect(x,y,1.4*devicePixelRatio,1.4*devicePixelRatio);}); B.ctx.globalAlpha=1;
 sec.forEach(s=>{const a=s.a+t*s.s*0.3; const x=B.CX+Math.cos(a)*B.R*s.r, y=B.CY+Math.sin(a)*B.R*s.r; B.ctx.fillStyle=s.c; B.ctx.beginPath(); B.ctx.arc(x,y,2*devicePixelRatio,0,Math.PI*2); B.ctx.fill();});
 bees.forEach((b,bi)=>{const a=b.a+t*0.25*VEL_LUZ; const x=B.CX+Math.cos(a)*B.R*b.r, y=B.CY+Math.sin(a)*B.R*b.r; B.ctx.fillStyle=b.c; B.ctx.shadowColor=b.c; B.ctx.shadowBlur=10; B.ctx.beginPath(); B.ctx.arc(x,y,5*devicePixelRatio,0,Math.PI*2); B.ctx.fill(); B.ctx.shadowBlur=0; window.CRPY_ABEJAS[bi].score+=0.01;});
 window.CRPY_CONHECIMENTO.score+=1;
 requestAnimationFrame(draw);
} draw();
</script></body></html>
