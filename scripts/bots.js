// Équipe simulée qui esquive, ramasse, relève et suit les consignes : sert à mesurer la difficulté, pas à jouer.
// bun scripts/bots.js <dossier du jeu> <carte 0 à 7> <joueurs> <première partie> <dernière + 1> [options JSON : style (0 à 3, sinon tous), job, hard (0 à 2), noEvents, noRides, noGags ; slow et err : joueurs moins vifs (pas entre deux décisions, part d'erreurs)]
const [,,dir,map,n,from,to,opt]=process.argv,O=JSON.parse(opt??'{}');
const {Game}=await import(dir+'/src/sim.js'),{UPGRADES}=await import(dir+'/src/upgrades.js'),S=await import(dir+'/src/shared.js'),EV=await import(dir+'/src/events.js').catch(()=>({})),MP=await import(dir+'/src/maps.js').catch(()=>null),CO=await import(dir+'/src/cold.js').catch(()=>null);
const {PLAYER,WORLD,ZOMBIES}=S;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const deaths={};const {sheltered}=await import(dir+'/src/yeti.js').catch(()=>({}));
const KIT=await import(dir+'/src/fight-kit.js').catch(()=>null),FI=await import(dir+'/src/fights.js');
const CV=await import(dir+'/src/fights-caverne.js').catch(()=>null);
const FA=await import(dir+'/src/fights-arene.js').catch(()=>null);
const GD=await import(dir+'/src/guide.js').catch(()=>null);
const TR=await import(dir+'/src/traffic.js').catch(()=>({}));
const SV=await import(dir+'/src/servers.js').catch(()=>null);
const RO=await import(dir+'/src/road.js').catch(()=>null),DV=await import(dir+'/src/drive.js').catch(()=>null);
// Un joueur au volant : il suit le pilote automatique, garde son turbo pour les coups durs, et répond aux boss. Seul, il lâche le volant pour réparer.
function wheel(g,p,i){
  const s=g.road,solo=g.team===1,low=s.parts.some((q,k)=>q.open||q.hp<(k===3?0.3:0.16)),fine=s.parts.every((q,k)=>!q.open&&q.hp>(k===3?0.6:0.45)),F=g.fight,n=F?.n;
  if(s.driver===p.id){
    if(s.stop&&solo||solo&&low&&!g.fight?.spikes){g.setInput(p.id,0,0,false,!p.swapped);return true}
    let x=DV.pilot(s,s.danger,{ahead:O.see??2.2}),y=0,t=s.gauge>0.85;
    if(s.fork)x=s.x<0?(s.x>-330?-1:0):(s.x<330?1:0);
    if(F?.spikes&&(s.x-F.spikes.from)*-F.side<250)x=-F.side; if(n===36&&F.mode===1&&(s.x-F.from)*-F.side<230)x=-F.side; if(n===34){t=!!F.cable}
    if(F?.traps?.some(q=>!q.c&&!(q.fall>0))&&g.random()<0.5){x=s.x>0?-1:1;y=1}
    if(n===35&&!(F.daze>0)){const l=F.booths.indexOf(Math.min(...F.booths));x=Math.abs(DV.LANES[l]-s.x)<60?0:Math.sign(DV.LANES[l]-s.x);if(s.things.length)y=1}
    const go=x>0.35?1:x<-0.35?-1:0;g.setInput(p.id,go,y,t);return true}
  if(!s.driver&&!s.stop&&(solo?fine:i===0)&&!F?.traps?.length){const d=Math.hypot(p.x-DV.WHEEL.x,p.y-DV.WHEEL.y);if(d<50){g.setInput(p.id,0,0,false,!p.swapped);return true}p.toWheel=true}else p.toWheel=false;
  return false}
const DIRS=[[0,0]];for(let i=0;i<16;i++)DIRS.push([Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
const sp0=PLAYER.speed,CLOSE=['pda','stamp','mouse','cutter','fish','skates','umbrella','whip','pendulum','clocker','torch','pickaxe'];
function think(g,p,i){
  if(g.road&&DV&&!O.nobody&&wheel(g,p,i))return;
  const obs=g.obstacles??MP?.MAPS[g.map]?.obstacles??S.OBSTACLES??[],e=g.event,k=e?.kind,E=EV.EVENT??{};
  const near=g.zombies.filter(z=>z.hp>0&&!z.out&&Math.hypot(z.x-p.x,z.y-p.y)<330&&(!g.fps||O.allSeeing||Math.hypot(z.x-p.x,z.y-p.y)<95||(!SV.behind(p,z)&&SV.sees(p,z,obs)))),shots=g.shots.filter(s=>Math.hypot(s.x-p.x,s.y-p.y)<330),zones=g.zones.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<q.r+250),traps=(g.traps??[]).filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<200);
  const down=[...g.players.values()].filter(q=>!q.alive&&!q.dead).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0],mates=[...g.players.values()].filter(q=>q!==p&&q.alive);
  let goal=null,w=0; const close=(l,m)=>{let b=null,d=m;for(const o of l){const v=Math.hypot(o.x-p.x,o.y-p.y);if(v<d){d=v;b=o}}return b};
  if(e&&k===E.drill&&!O.ignoreDrill){goal={x:e.x,y:e.y};w=Math.hypot(p.x-e.x,p.y-e.y)>60?3:0}
  else if(down){goal=down;w=Math.hypot(p.x-down.x,p.y-down.y)>40?1.6:0.2}
  else if(p.hp<p.maxHp*0.7&&close(g.donuts??[],700)){goal=close(g.donuts,700);w=1.5}
  else{goal=close(g.gems,600);w=0.8;if(!goal||p.i%2&&!goal){goal={x:1200,y:g.map?660:220};w=0.3}}
  const C=g.cold;if(C&&!down){ // chambre froide : sondes, puis batterie, puis bonus, et délivrer un collègue gelé
    const iced=mates.find(q=>q.cold.ice>0&&Math.hypot(q.x-p.x,q.y-p.y)<600),todo=C.chain?.probes.filter(q=>q.k<1)??[];
    if(iced){goal=iced;w=Math.hypot(iced.x-p.x,iced.y-p.y)>55?2.5:0.2}
    else if(todo.length&&!O.ignoreChain){goal=todo.length>1&&mates.length?todo[i%todo.length]:close(todo,9999);w=Math.hypot(goal.x-p.x,goal.y-p.y)>40?2.5:0.1}
    else if(p.cold.bat<0.3||p.cold.plug&&p.cold.bat<0.95){goal=close(MP.STATIONS,9999);p.cold.plug=true;w=Math.hypot(goal.x-p.x,goal.y-p.y)>70?1.8:0.3}else p.cold.plug=false;
  }
  let led=null;if(g.fight?.n===17){const F=g.fight,B=g.boss;if(goal&&w===0.3)w=0; // arène : il suit la flèche de la consigne, comme un joueur
    if(!down&&(!goal||!w)){goal=B;w=Math.hypot(B.x-p.x,B.y-p.y)>(melee0(p)?70:300)?0.8:0}
    if(!O.ignoreFight){const s=GD.guide({ft:FI.fightView(g),zones:g.zones.map(q=>[q.id,q.x,q.y,q.r]),zombies:g.zombies.filter(z=>z.hp>0).map(z=>[z.id,z.x,z.y,z.type,100]),team:[...g.players.values()].filter(q=>q.alive),me:p.id,at:p,obstacles:obs});
      if(s?.ok){if(!F.rewind){goal=null;led='ok'}}else if(s?.look==='hit'){const d=Math.hypot(s.x-p.x,s.y-p.y);goal=s;w=d>(melee0(p)?50:130)?3:0.1}else if(s){goal=s;w=7;led='go'}}
  }
  if(g.fight?.n===18){const F=g.fight,B=g.boss,c=F.cast;if(goal&&w===0.3)w=0; // caverne : piliers, cercle, miel et réveils
    const behind=q=>{const d=Math.hypot(q.x-B.x,q.y-B.y)||1;return{x:q.x+(q.x-B.x)/d*95,y:q.y+(q.y-B.y)/d*95}},cover=()=>CV.PILLARS.map(behind).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0],go=(q,k,d)=>{goal=q;w=Math.hypot(q.x-p.x,q.y-p.y)>d?k:0.1};
    if(!down&&(!goal||!w))go(B,0.8,melee0(p)?75:300);
    if(!O.ignoreFight){
      if(F.sleep){const l=F.sleep.clocks.filter(q=>!q.c);if(l.length)go(l[i%l.length],3.5,30)}
      else if(c?.name==='roar')go(cover(),6,18);
      else if(c?.name==='stampede'&&c.on===p)go(cover(),4,18);
      else if(c?.name==='pounce'&&!c.solo&&c.on!==p)go(c,5,50);
      else if(F.carrier?.on===p){const a=Math.atan2(p.y-800,p.x-1200)+(p.id%2?0.5:-0.5);go({x:1200+Math.cos(a)*560,y:800+Math.sin(a)*560},3,10)}}
  }
  const F=g.fight;if(F?.meeting&&!down){const m=F.meeting,q=Math.hypot(p.x-m.x,p.y-m.y);if(q>110){goal=m;w=q/sp0+2>m.left?6:1.5}}
  if(F?.hours){const t=F.hours.who.get(p.id);if(t>=0){goal=F.hours.boxes[t];w=4}}
  if(F?.area&&!down){const q=Math.hypot(p.x-F.area.x,p.y-F.area.y);if(q>F.area.r*0.6){goal=F.area;w=2.5}}
  // Nouveaux combats : colis, borne, radiateur, codes-barres à scanner, étiquette à recoller, souffle à fuir.
  let beam=null,pull=null,gust=null;const V=F&&KIT&&FI.FIGHTS?.[F.n]&&!O.ignoreFight?FI.fightView(g):null;if(V){const T=KIT.THING,q=KIT.errand(V[7],V[8],p.id,p);
    for(const o of V[7]){if(o[1]===T.beam)beam=o;if(o[1]===T.pull)pull=o;if(o[1]===T.gust)gust=o}
    if(q){const d=Math.hypot(q.x-p.x,q.y-p.y);goal=q;w=d>30?4:0.3}
    else if(V[8]&&V[8][0]===KIT.DUTY.label&&V[8][1].some(r=>r[0]===p.id)){goal=g.boss;w=4}
    else if(!down){const pan=V[7].filter(o=>o[1]===T.panel&&!o[7]),off=V[7].filter(o=>o[1]===T.heater&&o[6]<100);
      if(pan.length){const o=pan[i%pan.length];goal={x:o[2],y:o[3]};w=2.6}else if(off.length&&(i+g.wave)%2===0){const o=off.sort((a,b)=>Math.hypot(a[2]-p.x,a[3]-p.y)-Math.hypot(b[2]-p.x,b[3]-p.y))[0];goal={x:o[2],y:o[3]};w=Math.hypot(o[2]-p.x,o[3]-p.y)>50?1.8:0.4}}}
  let calm=false;if(g.road&&!O.ignoreRoad){const rd=RO.roadView(g),team=[...g.players.values()].filter(q=>q.alive); // tournée de livraison : dangers, puis réparations, un joueur par partie abîmée
    const s=GD.guide({ft:F?FI.fightView(g):null,rd,zones:[],zombies:[],team,me:p.id,at:p,obstacles:obs});calm=g.fight?.check>0&&g.fight.check<1.5;
    if(s&&!s.ok){goal=s;w=7}else if(s?.ok&&F?.n>31){goal=null}else if(s?.ok&&rd[4]&&rd[4][0]<3){goal=null}
    else if(!down&&F?.n>31&&i%4<3&&!(rd[2]&&i%2===0)){const B=g.boss;goal=B.y>1120?{x:Math.max(1040,Math.min(1360,B.x)),y:1070}:B.y<400?{x:1066+133*(i%3),y:530}:{x:B.x<1200?1040:1360,y:Math.max(520,Math.min(1080,B.y))};w=Math.hypot(goal.x-p.x,goal.y-p.y)>40?1.6:0.1}
    else if(!down&&g.fight?.n===26&&i%3<2){goal={x:g.boss.x<1200?1040:1360,y:Math.max(520,Math.min(1080,g.boss.y))};w=Math.hypot(goal.x-p.x,goal.y-p.y)>40?1.6:0.1}
    else if(!s&&!down){const l=RO.SPOTS.map((q,k)=>[q,rd[3][k][0]-(k===3&&g.road.stop?70:0)-(rd[3][k][1]?25:0)]).filter(q=>q[1]<70&&!mates.some(m=>Math.hypot(m.x-q[0].x,m.y-q[0].y)<64)).sort((a,b)=>a[1]-b[1]);if(l.length){const [q]=l[Math.min(i%Math.max(1,team.length),l.length-1)];goal=q;w=Math.hypot(q.x-p.x,q.y-p.y)>45?2.6:0.6}else if(!goal||w===0.3){const q=RO.SPOTS[i%3];goal=q;w=Math.hypot(q.x-p.x,q.y-p.y)>60?0.9:0.1}}}
  if(p.toWheel&&!down){goal=DV.WHEEL;w=4}
  let shootAt=null;p.away=null;if(g.srv&&F&&!O.ignoreFight&&!down){const B=g.boss,go=(q,k,d)=>{goal=q;w=Math.hypot(q.x-p.x,q.y-p.y)>d?k:0.1},at=(q,d,k)=>{if(Math.hypot(q.x-p.x,q.y-p.y)<520&&SV.sees(p,q,obs))shootAt=q;else go(q,k,d)}; // boss de la salle des serveurs
    if(F.n===20&&!(F.open>0)){const q=F.pads.find(o=>!o.a&&o.c===F.code[F.at]);if(q)at(q,60,2.2)}
    if(F.n===20&&F.open>0||F.n===21&&F.broken&&!goal)go(B,1.6,melee0(p)?75:260);
    if(F.n===22&&F.dark){go(B,1.4,260);if(Math.hypot(B.x-p.x,B.y-p.y)<520&&SV.sees(p,B,obs))shootAt=B}
    if(F.n===23){const T=F.turrets.find(o=>Math.hypot(o.x-p.x,o.y-p.y)<520&&SV.sees(p,o,obs));if(T)shootAt=T;const a=F.face+(i%2?0.45:-0.45)*(i?1:0),d=melee0(p)?80:230;if(!(p.hp<p.maxHp*0.4))go({x:B.x+Math.cos(a)*d,y:B.y+Math.sin(a)*d},2,40)}
    if(F.n===24){const q=F.popups.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(q&&Math.hypot(q.x-p.x,q.y-p.y)<330&&SV.sees(p,q,obs))shootAt=q}}
  const melee=p.hp>p.maxHp*0.35&&UPGRADES.every((u,i)=>!u.weapon||!p.up[i]||CLOSE.includes(u.key));if(melee&&g.boss&&!down){const B=g.boss,d=Math.hypot(B.x-p.x,B.y-p.y);if(d>(O.reach??125)){goal=B;w=1.2}}
  let best=1e9,bd=DIRS[0];const sp=PLAYER.speed;
  for(const d of DIRS){let c=0;
    for(const t of [0.2,0.45,0.8]){
      const x=p.x+d[0]*sp*t,y=p.y+d[1]*sp*t,f=t<0.3?1.2:t<0.6?1:0.6;
      if(x<20||y<20||x>WORLD.w-20||y>WORLD.h-20)c+=6*f; else{const m=Math.min(x,y,WORLD.w-x,WORLD.h-y);if(m<160)c+=(160-m)/160*1.2*f}
      if(obs.hull){const h=obs.hull,m=Math.min(x-h.x,y-h.y,h.x+h.w-x,h.y+h.h-y);if(m<PLAYER.r)c+=3*f}
      if(obs.disc){const m=obs.disc.r-Math.hypot(x-1200,y-800);c+=m<20?6*f:m<150?(150-m)/150*1.2*f:0}
      for(const o of obs)if(x>o.x-PLAYER.r&&x<o.x+o.w+PLAYER.r&&y>o.y-PLAYER.r&&y<o.y+o.h+PLAYER.r)c+=4*f;
      for(const z of near){const T=ZOMBIES[z.type],v=(T.speed??60)*t,q=Math.hypot(x-z.x,y-z.y)||1,l=q-Math.min(v,q)*0.6-T.r-PLAYER.r;c+=melee?(l<8?5:l<20?1.2:l<48?-0.5*(T.boss?3:1):0)*f:(l<6?5:l<60?1.6*(1-l/60)+0.4:l<150?0.4*(1-(l-60)/90):0)*f*(T.boss?2:1);
        if(z.dash>0||z.warn>0){const dx=x-z.x,dy=y-z.y,al=dx*Math.cos(z.a)+dy*Math.sin(z.a),off=Math.abs(-dx*Math.sin(z.a)+dy*Math.cos(z.a));if(al>-20&&al<480&&off<T.r+34)c+=7*f}}
      for(const s of shots){const u=x-(s.x+Math.cos(s.a)*s.speed*t),v=y-(s.y+Math.sin(s.a)*s.speed*t);if(Math.hypot(u,v)<42)c+=6*f}
      for(const q of zones)if(Math.hypot(x-q.x,y-q.y)<q.r+22&&q.left>t-0.45)c+=6*f*(q.left<0.7?1.5:0.8);
      if(beam&&Math.hypot(x-beam[2],y-beam[3])<beam[4]&&KIT.turnTo(beam[5],Math.atan2(y-beam[3],x-beam[2]))<0.5)c+=2.2*f;
      if(pull){const q=Math.hypot(x-pull[2],y-pull[3]);if(q<pull[4])c+=3*(1-q/pull[4])*f+(q<130?4*f:0)}
      if(gust&&!sheltered(obs,{x,y},Math.atan2(y-gust[3],x-gust[2])))c+=0.9*f;
      if(g.fight?.n===17&&!O.ignoreFight){const F=g.fight,A=FA,u=x-1200,v=y-800;
        for(const q of [...F.quarts?.slices??[],...F.half?.slices??[]])if(led==='ok'&&A.inSlice(q,{x,y}))c+=6*f;
        for(const q of F.rifts)if(Math.hypot(x-q.x,y-q.y)<q.r+18)c+=4*f;
        for(const q of F.bombs?.list??[])if(q.on!==p&&Math.hypot(x-q.x,y-q.y)<q.r+20)c+=5*f;
        if(led==='ok'){for(const q of [...F.stop?.tiles??[],...F.towers?.list??[]]){const d0=Math.hypot(p.x-q.x,p.y-q.y);if(d0<q.r&&Math.hypot(x-q.x,y-q.y)>q.r-12)c+=8*f}}
        if(F.sweep){const s=F.sweep,a=F.a+(s.warn>0?0:s.dir*0.5*t);for(const [b,len] of [[0,735],[Math.PI,470]]){const on=u*Math.cos(a+b)+v*Math.sin(a+b),off=(-u*Math.sin(a+b)+v*Math.cos(a+b))*s.dir;if(on>-20&&on<len+20&&off>-45&&off<150)c+=(off<48?7:2*(1-(off-48)/100))*f}}}
      if(g.fight?.n===18&&!O.ignoreFight){const F=g.fight,B=g.boss,q=F.cast,u=x-B.x,v=y-B.y;if(q?.name==='swipe'&&Math.hypot(u,v)<360&&KIT.turnTo(Math.atan2(v,u),B.a)<1.2)c+=6*f;
        if(q?.name==='stampede'||B.dash>0){const al=u*Math.cos(B.a)+v*Math.sin(B.a),off=Math.abs(-u*Math.sin(B.a)+v*Math.cos(B.a));if(al>-20&&off<90&&!CV.hidden(B,{x,y}))c+=5*f}
        if(q?.solo&&Math.hypot(x-q.x,y-q.y)<150)c+=6*f;for(const h of F.honey)if(Math.hypot(x-h.x,y-h.y)<h.r+10)c+=1.4*f}
      if(g.fight?.laser){const l=g.fight.laser,B=g.boss;for(let i=0;i<l.n;i++){const a=l.a+i*Math.PI+(l.warn>0?0:l.dir*0.5*t),u=x-B.x,v=y-B.y,on=u*Math.cos(a)+v*Math.sin(a),off=(-u*Math.sin(a)+v*Math.cos(a))*l.dir;if(on>0&&off>-45&&off<150&&SV.reach(B,a,1000,obs)>on-20)c+=(off<48?7:2.5*(1-(off-48)/100))*f}}
      if(g.fight?.popups)for(const q of g.fight.popups)if(Math.hypot(x-q.x,y-q.y)<145&&q.left<1.6)c+=5*f;
      if(g.srv)for(const [i,w] of g.srv.wires.entries())if(w.state&&SV.toCable({x,y},MP.CABLES[i])<34)c+=(w.state===2?4:1.5)*f;
      for(const q of traps)if(Math.hypot(x-q.x,y-q.y)<55)c+=3*f;
      if(C){for(const q of C.labels??[])if(!q.back&&!(p.cold.peel>g.time)&&Math.hypot(x-q.x,y-q.y)<52)c+=2.5*f;if(F?.wind&&!sheltered(obs,{x,y},F.wind.a))c+=0.8*f}
      if(F?.area?.k>0&&EV.inFire(EV.safeArea(F.area.x,F.area.y,F.area.r,Math.min(1,F.area.k+0.04)),x,y))c+=6*f;
      if(k===E.drill&&e.k>0&&EV.safeArea&&EV.inFire(EV.safeArea(e.x,e.y,e.r,Math.min(1,e.k+0.05*t)),x,y))c+=6*f;
      const R=g.ride;if(R&&R.state<2&&TR.groups){const ax=R.lane.axis,a=ax==='x'?y:x,al=ax==='x'?x:y;for(const G of TR.groups(g.map,ax,R.lane.at)){const o=Math.abs(a-G.at);if((al-TR.spotOf(G,ax,R.u))*R.dir*G.way>-30&&o<G.side+16)c+=(2+2*(1-o/(G.side+16)))*f}}
      else if(R&&R.state<2){const a=R.lane.axis==='x'?y:x,al=R.lane.axis==='x'?x:y;if((al-R.u)*R.dir>-30&&Math.abs(a-R.lane.at)<(g.map?70:210)&&!(g.map===0&&Math.abs(a-R.lane.at)<45))c+=(1+Math.min(3,Math.abs(a-R.lane.at)<30?3:2))*f}
      const G=g.gag;if(G&&(G.kind===3||G.kind===4||G.kind===0||G.kind===5)&&Math.hypot(x-G.x,y-G.y)<Math.max(G.r||0,110))c+=3*f;
      for(const m of mates){const q=Math.hypot(x-m.x,y-m.y);if(q<90&&!down&&k!==E.drill)c+=0.35*(1-q/90)*f;else if(q>520)c+=0.15*f}
    }
    if(goal){const q=Math.hypot(goal.x-p.x,goal.y-p.y)||1;c-=w*((goal.x-p.x)*d[0]+(goal.y-p.y)*d[1])/q}
    if(p.lx!==undefined)c-=0.15*(d[0]*p.lx+d[1]*p.ly);
    if(c<best){best=c;bd=d}}
  if(calm)bd=DIRS[0];p.lx=bd[0];p.ly=bd[1];g.setInput(p.id,bd[0],bd[1]);
  if(g.fps){ // salle des serveurs : il se tourne vers le zombie visible le plus proche, à vitesse humaine et sans viser parfaitement
    let t=null,m=650;for(const z of g.zombies){const d=Math.hypot(z.x-p.x,z.y-p.y)+(SV.behind(p,z)?200:0);if(z.hp>0&&d<m&&SV.sees(p,z,obs)){m=d;t=z}}
    if(shootAt&&!(m<130))t=shootAt;
    const goalA=t?Math.atan2(t.y-p.y,t.x-p.x)+(g.random()-0.5)*0.16:Math.atan2(bd[1],bd[0]),dA=Math.atan2(Math.sin(goalA-p.aim),Math.cos(goalA-p.aim)),max=(O.turn??5)*(O.slow??3)/30;
    g.setAim(p.id,p.aim+Math.max(-max,Math.min(max,dA)),!!t&&Math.abs(dA)<0.5,p.leaps=(p.leaps??0)+(g.random()<(O.leap??0.04)?1:0))}
}
const melee0=p=>UPGRADES.every((u,i)=>!u.weapon||!p.up[i]||[...CLOSE,'ink','jack'].includes(u.key));
const RS={t:0,stop:0,open:0,in:0,out:0};let LV=0,wins=0,N=0,W=0,T=0;const fights={};const why={},ends=[];
for(let s=+from;s<+to;s++){const g=new Game(rng(s),+map);for(let i=1;i<=+n;i++)g.addPlayer(i,'P'+i,(i-1)%6);g.map=+map;if(O.jobs===undefined)for(const p of g.players.values())p.job=O.job??(p.id-1)%6;g.start();if(O.hard!==undefined)g.hard=O.hard;if(O.noRides)g.rides=[];if(O.noGags)g.gags=[];if(O.noEvents)g.eventIn=1e9;
 const lose=g.lose?.bind(g),hurt=g.hurt?.bind(g);let tag='autre';
 let st=0;while(g.phase==='play'&&st++<60000){
  if(O.rare!==undefined&&g.wave>3)g.rareAt=O.rare;if(g.styles)for(const id of [...g.styles.wait])g.dress(id,O.style??(id-1)%4);if(g.choice)for(const [id,o] of [...g.choice.offers]){const p=g.players.get(id),low=p.hp<p.maxHp*0.45;const sc=i=>{const u=UPGRADES[i];return u.key==='snack'?(low?4:-1):u.weapon?(p.up[i]?3+p.up[i]*0.2:2.2):({overtime:2.6,espresso:2.5,health:low?3.5:2.3,shoes:1.8,badge:1,epi:2.4,xxl:2,training:2.1,battery:1.2,spirit:+n>1?1.5:2.35}[u.key]??0)};let b=0;o.forEach((u,j)=>{if(sc(u)>sc(o[b]))b=j});g.pick(id,b)}
  if(st%(O.slow??3)===0){let i=0;for(const p of g.players.values()){if(p.alive){think(g,p,i);if(O.err&&g.random()<O.err){const a=g.random()*6.28;g.setInput(p.id,Math.cos(a),Math.sin(a))}}i++}}
  if(g.boss){const n=g.boss.type-S.FIRST_BOSS;(fights[n]??=[0,0])[0]+=1/30;if(g.boss.seen!==1){g.boss.seen=1;fights[n][1]++}}
  const before=[...g.players.values()].map(p=>p.hp);const ev=g.event?.kind,fire=ev===4&&g.event.k>0;
  if(g.road){const r=g.road;RS.t++;if(r.stop)RS.stop++;for(const q of r.parts)if(q.open)RS.open++;RS.in+=g.zombies.filter(z=>!z.out&&z.hp>0).length;RS.out+=g.zombies.filter(z=>z.out&&z.hp>0).length}
  g.step(1/30);if(g.road)for(const f of g.fx)if(f[0][0]==='y'&&f[0].length===2)RS[f[0]]=(RS[f[0]]??0)+1;g.fx=[];g.rings=[];[...g.players.values()].forEach((p,i)=>{const l=before[i]-p.hp;if(l>0){const t=fire&&l<1.2?'feu':g.ride&&l>8?'passage':'monstres';why[t]=(why[t]??0)+l;if(p.hp<=0&&g.boss)deaths[g.boss.type-S.FIRST_BOSS]=(deaths[g.boss.type-S.FIRST_BOSS]??0)+1;if(p.hp<=0)why['chute '+(fire?'pendant incendie':t)]=(why['chute '+(fire?'pendant incendie':t)]??0)+1}});
 }
 wins+=g.won?1:0;N++;W+=g.wave;T+=g.time;ends.push(g.won?"G":g.boss?Math.round(g.boss.hp/g.boss.max*100)+"%":g.wave);LV+=g.level}
for(const k in why)why[k]=Math.round(why[k]);
console.log(`${wins}/${N} vague ${(W/N).toFixed(1)} ${ends.join(' ')} ${JSON.stringify(why)} ${(T/N/60).toFixed(1)} min, niveau ${(LV/N).toFixed(1)}, combats ${Object.entries(fights).map(([n,q])=>n+': '+Math.round(q[0]/q[1])+' s/'+(deaths[n]??0)+' chutes').join(', ')}`);
if(RS.t){for(const k of ['stop','open','in','out'])RS[k]=+(RS[k]/RS.t).toFixed(2);for(const k in RS)if(k[0]==='y')RS[k]=+(RS[k]/N).toFixed(1);console.log(`  ${n} joueurs, par partie : arrêté ${RS.stop}, parties ouvertes ${RS.open}, zombies à bord ${RS.in}, sur la route ${RS.out}`,JSON.stringify(RS))}
