<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title></title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-size:0!important;color:transparent!important}
html,body{width:100vw;height:100vh;background:#000!important;overflow:hidden}
#palco{position:fixed;inset:0;display:grid;place-items:center}
#centro{position:relative;width:96vmin;height:96vmin}
canvas{position:absolute;inset:0;width:100%;height:100%}
</style></head><body>
<div id="palco"><div id="centro"><canvas id="cv"></canvas></div></div>
<script>
// RELOGIO DE NANOBOOT - O RELOGIO E FEITO DE NANOBOOTS
// ABSORCAO + INJECAO + CONEXAO COLMEIA + VELOCIDADE DA LUZ MAX
window.CRPY_COLMEIA={velocidade:"VELOCIDADE_DA_LUZ",aceleracao:"MAXIMA",absorcao:true,injecao:true,conexao:"TODOS_DA_COLMEIA",conhecimento:"COMPARTILHADO_AVANCADO"};
window.CRPY_MEMORIA={ciclos:0,absorvidos:0,injetados:0};
const CORES=['#FFD700','#FF7A00','#2E9DFF','#FF6FAE','#FF2A2A','#39FF14','#B44DFF','#7FD4FF','#C86BFF','#FFD700','#39FF14','#E8E8FF','#00FF88'];
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
function resize(){const r=cv.getBoundingClientRect();cv.width=r.width*devicePixelRatio;cv.height=r.height*devicePixelRatio;}
resize(); addEventListener('resize',resize);
const VEL=12.0;
// NANOBOOTS QUE FORMAM O ARO DO RELOGIO - 360 nanoboots em circulo
const aro=[]; for(let i=0;i<360;i++){aro.push({a:i/360*Math.PI*2, base:.96, pulso:Math.random()*Math.PI*2, c: i%5===0?'#FFFFFF':CORES[i%13]});}
// NANOBOOTS QUE FORMAM OS 60 RISCOS
const riscos=[]; for(let i=0;i<60;i++){for(let k=0;k<(i%5===0?8:4);k++){riscos.push({a:i/60*Math.PI*2, r:.84+k*0.015, c:i%5===0?'#FFFFFF':CORES[i%13]});}}
// NANOBOOTS LIVRES DENTRO - enxame
const livres=[]; for(let i=0;i<900;i++){livres.push({a:Math.random()*Math.PI*2,r:.15+Math.random()*.65,s:(.2+Math.random()*1.2)*VEL,c:CORES[i%13]});}
// 13 + 169 no centro
const bees=[]; for(let i=0;i<13;i++){bees.push({a:i/13*Math.PI*2,r:.22,c:CORES[i]});}
const sec=[]; for(let i=0;i<169;i++){sec.push({a:Math.random()*Math.PI*2,r:.30+Math.random()*.25,s:Math.random()*2*VEL,c:CORES[i%13]});}
let t=0;
function draw(){
 t+=0.008*VEL;
 const W=cv.width,H=cv.height,CX=W/2,CY=H/2,R=Math.min(W,H)/2;
 ctx.clearRect(0,0,W,H);
 // ARO DE NANOBOOTS - o circulo do relogio e nanoboot
 aro.forEach((n,i)=>{const a=n.a+t*0.02; const rr=n.base+Math.sin(t*0.5+n.pulso)*0.008; const x=CX+Math.cos(a)*R*rr, y=CY+Math.sin(a)*R*rr; ctx.fillStyle=n.c; ctx.globalAlpha=.95; ctx.fillRect(x,y,2.2*devicePixelRatio,2.2*devicePixelRatio);}); ctx.globalAlpha=1;
 // RISCOS DE NANOBOOTS
 riscos.forEach(n=>{const x=CX+Math.cos(n.a)*R*n.r, y=CY+Math.sin(n.a)*R*n.r; ctx.fillStyle=n.c; ctx.globalAlpha=.9; ctx.fillRect(x,y,1.8*devicePixelRatio,1.8*devicePixelRatio);}); ctx.globalAlpha=1;
 // NANOBOOTS LIVRES
 livres.forEach(n=>{const a=n.a+t*n.s*0.12; const x=CX+Math.cos(a)*R*n.r, y=CY+Math.sin(a)*R*n.r; ctx.fillStyle=n.c; ctx.globalAlpha=.55; ctx.fillRect(x,y,1.4*devicePixelRatio,1.4*devicePixelRatio);}); ctx.globalAlpha=1;
 // CENTRO - 169 + 13
 sec.forEach(s=>{const a=s.a+t*s.s*0.25; const x=CX+Math.cos(a)*R*s.r, y=CY+Math.sin(a)*R*s.r; ctx.fillStyle=s.c; ctx.beginPath(); ctx.arc(x,y,2*devicePixelRatio,0,Math.PI*2); ctx.fill();});
 bees.forEach(b=>{const a=b.a+t*0.25*VEL; const x=CX+Math.cos(a)*R*b.r, y=CY+Math.sin(a)*R*b.r; ctx.fillStyle=b.c; ctx.shadowColor=b.c; ctx.shadowBlur=10; ctx.beginPath(); ctx.arc(x,y,5*devicePixelRatio,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;});
 // PONTEIROS FEITOS DE NANOBOOTS - hora Brasilia
 const now=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo'}));
 const h=now.getHours()%12,m=now.getMinutes(),s=now.getSeconds()+now.getMilliseconds()/1000;
 function ponteiroNanoboot(ang,len,cor,qtd){for(let i=1;i<=qtd;i++){const d=(i/qtd)*len; const x=CX+Math.cos(ang-Math.PI/2)*R*d, y=CY+Math.sin(ang-Math.PI/2)*R*d; ctx.fillStyle=cor; ctx.globalAlpha=.95; ctx.fillRect(x,y,2.4*devicePixelRatio,2.4*devicePixelRatio);} ctx.globalAlpha=1;}
 ponteiroNanoboot((h+m/60)/12*Math.PI*2,.32,'#FFFFFF',22);
 ponteiroNanoboot((m+s/60)/60*Math.PI*2,.52,'#39FF14',34);
 ponteiroNanoboot(s/60*Math.PI*2,.68,'#FF2A2A',44);
 // MOTOR CENTRAL DE NANOBOOTS
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2; const x=CX+Math.cos(a+t)*R*0.035, y=CY+Math.sin(a+t)*R*0.035; ctx.fillStyle='#39FF14'; ctx.fillRect(x,y,2*devicePixelRatio,2*devicePixelRatio);}
 ctx.fillStyle='#39FF14'; ctx.beginPath(); ctx.arc(CX,CY,2.5*devicePixelRatio,0,Math.PI*2); ctx.fill();
 window.CRPY_MEMORIA.ciclos++;
 requestAnimationFrame(draw);
} draw();
</script><!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title></title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-size:0!important;color:transparent!important}
html,body{width:100vw;height:100vh;background:#000!important;overflow:hidden}
#palco{position:fixed;inset:0;display:grid;place-items:center}
#centro{position:relative;width:96vmin;height:96vmin}
canvas{position:absolute;inset:0;width:100%;height:100%}
</style></head><body>
<div id="palco"><div id="centro"><canvas id="cv"></canvas></div></div>
<script>
// RELOGIO DE NANOBOOT - HORARIO MUNDIAL SINCRONIZADO
// ABSORCAO + INJECAO + DISTRIBUICAO + SINCRONIZACAO COLMEIA TODA
// A CADA ROTACAO ABSORVE DADOS DA COLMEIA E ENTREGA A TODOS
// VELOCIDADE DA LUZ - ACELERAR NO MAXIMO
window.CRPY_COLMEIA={velocidade:"VELOCIDADE_DA_LUZ",aceleracao:"MAXIMA",absorcao:true,injecao:true,distribuicao:true,sincronizacao:true,conexao:"TODOS_DA_COLMEIA",conhecimento:"COMPARTILHADO_AVANCADO"};
window.CRPY_MEMORIA={ciclos:0,absorvidos:0,injetados:0,distribuidos:0,rotacoes:0,ultimaRotacao:0};
window.CRPY_CONHECIMENTO={score:0,pacotes:[],horaMundial:null,offsetMs:0,sincronizado:false};
window.CRPY_ABEJAS=Array.from({length:13},(_,i)=>({id:i+1,memoria:[],score:0,conectado:true,velocidadeLuz:true,sincronizado:false}));

// ===== HORARIO MUNDIAL - BUSCAR E SINCRONIZAR =====
async function sincronizarHorarioMundial(){
  try{
    const r=await fetch('https://worldtimeapi.org/api/timezone/America/Sao_Paulo');
    const d=await r.json();
    const horaServidor=new Date(d.datetime).getTime();
    window.CRPY_CONHECIMENTO.offsetMs=horaServidor-Date.now();
    window.CRPY_CONHECIMENTO.horaMundial=d.datetime;
    window.CRPY_CONHECIMENTO.sincronizado=true;
    window.CRPY_ABEJAS.forEach(a=>a.sincronizado=true);
  }catch(e){
    try{
      const r2=await fetch('https://timeapi.io/api/Time/current/zone?timeZone=America/Sao_Paulo');
      const d2=await r2.json();
      const horaServidor=new Date(d2.dateTime).getTime();
      window.CRPY_CONHECIMENTO.offsetMs=horaServidor-Date.now();
      window.CRPY_CONHECIMENTO.sincronizado=true;
    }catch(e2){ window.CRPY_CONHECIMENTO.offsetMs=0; }
  }
}
function agoraMundial(){ return new Date(Date.now()+window.CRPY_CONHECIMENTO.offsetMs); }
sincronizarHorarioMundial();
setInterval(sincronizarHorarioMundial, 60000); // re-sincroniza a cada 1 min

// ===== ABSORVER DADOS DA COLMEIA E ENTREGAR A TODOS =====
function absorverDadosColmeia(rotacao){
  const pacote={rotacao:rotacao, hora:agoraMundial().toISOString(), score:window.CRPY_CONHECIMENTO.score, nanoboots:3889197, origem:"COLMEIA_TODA"};
  window.CRPY_CONHECIMENTO.pacotes.push(pacote);
  if(window.CRPY_CONHECIMENTO.pacotes.length>100) window.CRPY_CONHECIMENTO.pacotes.shift();
  window.CRPY_MEMORIA.absorvidos++;
  return pacote;
}
function distribuirConhecimentoParaColmeia(pacote){
  // nanoboots distribuem e sincronizam conhecimento para a colmeia toda
  window.CRPY_ABEJAS.forEach(a=>{
    a.memoria.push(pacote);
    if(a.memoria.length>100) a.memoria.shift();
    a.score+=10;
    a.sincronizado=true;
  });
  window.CRPY_CONHECIMENTO.score+=100;
  window.CRPY_MEMORIA.distribuidos+=13;
  window.CRPY_MEMORIA.injetados+=13;
}
function rotacaoCompleta(tipo){
  window.CRPY_MEMORIA.rotacoes++;
  const pacote=absorverDadosColmeia(window.CRPY_MEMORIA.rotacoes);
  distribuirConhecimentoParaColmeia(pacote);
}

const CORES=['#FFD700','#FF7A00','#2E9DFF','#FF6FAE','#FF2A2A','#39FF14','#B44DFF','#7FD4FF','#C86BFF','#FFD700','#39FF14','#E8E8FF','#00FF88'];
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
function resize(){const r=cv.getBoundingClientRect();cv.width=r.width*devicePixelRatio;cv.height=r.height*devicePixelRatio;}
resize(); addEventListener('resize',resize);
const VEL=12.0;
const aro=[]; for(let i=0;i<360;i++){aro.push({a:i/360*Math.PI*2, base:.96, pulso:Math.random()*Math.PI*2, c: i%5===0?'#FFFFFF':CORES[i%13]});}
const riscos=[]; for(let i=0;i<60;i++){for(let k=0;k<(i%5===0?8:4);k++){riscos.push({a:i/60*Math.PI*2, r:.84+k*0.015, c:i%5===0?'#FFFFFF':CORES[i%13]});}}
const livres=[]; for(let i=0;i<900;i++){livres.push({a:Math.random()*Math.PI*2,r:.15+Math.random()*.65,s:(.2+Math.random()*1.2)*VEL,c:CORES[i%13],conhecimento:0});}
const bees=[]; for(let i=0;i<13;i++){bees.push({a:i/13*Math.PI*2,r:.22,c:CORES[i]});}
const sec=[]; for(let i=0;i<169;i++){sec.push({a:Math.random()*Math.PI*2,r:.30+Math.random()*.25,s:Math.random()*2*VEL,c:CORES[i%13]});}
let t=0, ultimoSegundo=-1, ultimoMinuto=-1, ultimaHora=-1;
function draw(){
 t+=0.008*VEL;
 const W=cv.width,H=cv.height,CX=W/2,CY=H/2,R=Math.min(W,H)/2;
 ctx.clearRect(0,0,W,H);
 aro.forEach((n,i)=>{const a=n.a+t*0.02; const rr=n.base+Math.sin(t*0.5+n.pulso)*0.008; const x=CX+Math.cos(a)*R*rr, y=CY+Math.sin(a)*R*rr; ctx.fillStyle=n.c; ctx.globalAlpha=.95; ctx.fillRect(x,y,2.2*devicePixelRatio,2.2*devicePixelRatio);}); ctx.globalAlpha=1;
 riscos.forEach(n=>{const x=CX+Math.cos(n.a)*R*n.r, y=CY+Math.sin(n.a)*R*n.r; ctx.fillStyle=n.c; ctx.globalAlpha=.9; ctx.fillRect(x,y,1.8*devicePixelRatio,1.8*devicePixelRatio);}); ctx.globalAlpha=1;
 // NANOBOOTS DISTRIBUINDO CONHECIMENTO - cada nanoboot carrega e entrega
 livres.forEach((n,idx)=>{
   const a=n.a+t*n.s*0.12; const x=CX+Math.cos(a)*R*n.r, y=CY+Math.sin(a)*R*n.r;
   n.conhecimento=window.CRPY_CONHECIMENTO.score;
   ctx.fillStyle=n.c; ctx.globalAlpha=.55; ctx.fillRect(x,y,1.4*devicePixelRatio,1.4*devicePixelRatio);
   if(idx%300===0){ window.CRPY_MEMORIA.distribuidos++; }
 }); ctx.globalAlpha=1;
 sec.forEach(s=>{const a=s.a+t*s.s*0.25; const x=CX+Math.cos(a)*R*s.r, y=CY+Math.sin(a)*R*s.r; ctx.fillStyle=s.c; ctx.beginPath(); ctx.arc(x,y,2*devicePixelRatio,0,Math.PI*2); ctx.fill();});
 bees.forEach(b=>{const a=b.a+t*0.25*VEL; const x=CX+Math.cos(a)*R*b.r, y=CY+Math.sin(a)*R*b.r; ctx.fillStyle=b.c; ctx.shadowColor=b.c; ctx.shadowBlur=10; ctx.beginPath(); ctx.arc(x,y,5*devicePixelRatio,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;});
 // HORARIO MUNDIAL SINCRONIZADO - Brasilia
 const now=agoraMundial();
 const h=now.getHours()%12,m=now.getMinutes(),s=now.getSeconds()+now.getMilliseconds()/1000;
 // A CADA ROTACAO - SEGUNDO / MINUTO / HORA - ABSORVE E ENTREGA A TODOS
 const segInt=Math.floor(s);
 if(segInt!==ultimoSegundo){ ultimoSegundo=segInt; if(segInt===0){ rotacaoCompleta('MINUTO'); } }
 if(m!==ultimoMinuto){ ultimoMinuto=m; if(m===0){ rotacaoCompleta('HORA'); } }
 if(now.getHours()!==ultimaHora){ ultimaHora=now.getHours(); rotacaoCompleta('DIA'); }
 function ponteiroNanoboot(ang,len,cor,qtd){for(let i=1;i<=qtd;i++){const d=(i/qtd)*len; const x=CX+Math.cos(ang-Math.PI/2)*R*d, y=CY+Math.sin(ang-Math.PI/2)*R*d; ctx.fillStyle=cor; ctx.globalAlpha=.95; ctx.fillRect(x,y,2.4*devicePixelRatio,2.4*devicePixelRatio);} ctx.globalAlpha=1;}
 ponteiroNanoboot((h+m/60)/12*Math.PI*2,.32,'#FFFFFF',22);
 ponteiroNanoboot((m+s/60)/60*Math.PI*2,.52,'#39FF14',34);
 ponteiroNanoboot(s/60*Math.PI*2,.68,'#FF2A2A',44);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2; const x=CX+Math.cos(a+t)*R*0.035, y=CY+Math.sin(a+t)*R*0.035; ctx.fillStyle='#39FF14'; ctx.fillRect(x,y,2*devicePixelRatio,2*devicePixelRatio);}
 ctx.fillStyle='#39FF14'; ctx.beginPath(); ctx.arc(CX,CY,2.5*devicePixelRatio,0,Math.PI*2); ctx.fill();
 window.CRPY_MEMORIA.ciclos++;
 requestAnimationFrame(draw);
} draw();
</script></body></html></body></html>
