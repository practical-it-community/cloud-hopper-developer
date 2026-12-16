import {WIDTH,HEIGHT,fresh,hop,step} from './engine.mjs';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),status=document.querySelector('#status'),bestEl=document.querySelector('#best');
let state=fresh(),best=0,last=0,prior='ready';
try{best=Number(localStorage.getItem('cloud-hopper-best'))||0;}catch{}bestEl.textContent=best;
function action(){if(state.mode==='over')state=fresh();hop(state);}
function reset(){state=fresh();}
canvas.addEventListener('pointerdown',action);document.querySelector('#hop').addEventListener('click',action);document.querySelector('#restart').addEventListener('click',reset);
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLButtonElement)return;if(e.code==='Space'&&!e.repeat){e.preventDefault();action();}if(e.code==='Enter'&&!e.repeat){e.preventDefault();reset();}});
function draw(){const gradient=ctx.createLinearGradient(0,0,0,HEIGHT);gradient.addColorStop(0,'#133b64');gradient.addColorStop(1,'#71c3df');ctx.fillStyle=gradient;ctx.fillRect(0,0,WIDTH,HEIGHT);
ctx.fillStyle='#d9f6ff66';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(30+i*82,90+(i%2)*95,40,15,0,0,Math.PI*2);ctx.fill();}
for(const p of state.pipes){ctx.fillStyle='#16324d';ctx.fillRect(p.x,0,54,p.center-84);ctx.fillRect(p.x,p.center+84,54,HEIGHT-p.center-84);ctx.fillStyle='#64f1d4';for(let y=12;y<p.center-95;y+=24)ctx.fillRect(p.x+12,y,30,4);for(let y=p.center+96;y<HEIGHT-10;y+=24)ctx.fillRect(p.x+12,y,30,4);}
ctx.fillStyle='#ffd978';ctx.beginPath();ctx.arc(90,state.y,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#10213b';ctx.fillRect(95,state.y-6,4,4);ctx.fillStyle='#fff';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(String(state.score),WIDTH/2,38);
if(state.mode!=='playing'){ctx.fillStyle='#091c36d9';ctx.fillRect(22,215,316,104);ctx.fillStyle='#fff';ctx.font='bold 24px system-ui';ctx.fillText(state.mode==='over'?'Game over':'Ready to fly?',180,252);ctx.font='16px system-ui';ctx.fillText(state.mode==='over'?'Tap or Space to retry':'Tap, click or press Space',180,285);}}
function tick(t){const dt=last?Math.min((t-last)/1000,.033):0;last=t;step(state,dt);if(state.mode!==prior){status.textContent=state.mode==='over'?`Game over. Score ${state.score}.`:state.mode==='playing'?'Playing.':'Ready to play.';prior=state.mode;}
if(state.score>best){best=state.score;bestEl.textContent=best;try{localStorage.setItem('cloud-hopper-best',String(best));}catch{}}draw();requestAnimationFrame(tick);}
requestAnimationFrame(tick);
