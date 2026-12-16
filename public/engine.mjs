export const WIDTH=360, HEIGHT=560, R=13;
export function fresh(){return {mode:'ready',y:HEIGHT/2,vy:0,score:0,pipes:[],until:1.3};}
export function hop(s){if(s.mode==='over')return;if(s.mode==='ready')s.mode='playing';s.vy=-295;}
export function step(s,dt,random=Math.random){
 if(s.mode!=='playing')return;
 s.vy+=850*dt;s.y+=s.vy*dt;s.until-=dt;
 if(s.until<=0){s.pipes.push({x:WIDTH+20,center:155+random()*250,scored:false});s.until+=1.65;}
 for(const p of s.pipes){p.x-=145*dt;const overlap=p.x<90+R&&p.x+54>90-R;
 if(overlap&&(s.y-R<p.center-84||s.y+R>p.center+84)){s.mode='over';return;}
 if(!p.scored&&p.x+54<90-R){p.scored=true;s.score++;}}
 s.pipes=s.pipes.filter(p=>p.x+54>0);
 if(s.y-R<0||s.y+R>HEIGHT)s.mode='over';
}
