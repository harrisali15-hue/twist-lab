const q=s=>document.querySelector(s),FACES='URFDLB';
const COL={U:'#ffffff',R:'#e8272f',F:'#1fa653',D:'#ffd60a',L:'#ff8a00',B:'#1f6bff'};
const CN={U:'WHITE',R:'RED',F:'GREEN',D:'YELLOW',L:'ORANGE',B:'BLUE'};
const SIDE={U:'top',R:'right',F:'front',D:'bottom',L:'left',B:'back'};
const chip=F=>'<span class="chip"><i class="dot" style="background:'+COL[F]+'"></i>'+CN[F]+'</span>';
let linked=true,S,sel='U',moves=[],states=[],step=0;
const msg=(t,bad)=>{const m=q('#msg');m.textContent=t;m.style.color=bad?'#ff7a9c':''};
const showPlayer=()=>{q('#vEnter').hidden=true;q('#vSolve').hidden=false;scrollTo(0,0)},showEnter=()=>{q('#vSolve').hidden=true;q('#vEnter').hidden=false};
// ---- 3D cube
function make(stage,onTap){const cube=document.createElement('div');cube.className='cube';const els=[];
 for(let f=0;f<6;f++){const fe=document.createElement('div');fe.className='face f-'+FACES[f];for(let i=0;i<9;i++){const s=document.createElement('div');s.className='s';s.dataset.i=9*f+i;fe.append(s);els.push(s)}cube.append(fe)}
 stage.append(cube);const o={cube,els,a:-28,b:-38};
 o.view=(a,b)=>{o.a=a;o.b=b;cube.style.transform='rotateX('+a+'deg) rotateY('+b+'deg)'};o.view(o.a,o.b);
 let d=null;
 stage.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,m:0};cube.classList.add('drag')});
 addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.m+=Math.abs(dx)+Math.abs(dy);if(d.m>6)o.view(Math.max(-89,Math.min(89,o.a-dy*.6)),o.b+dx*.6);if(d.m>6&&o.peer&&linked)o.peer.view(o.a,o.b)});
 addEventListener('pointerup',e=>{if(!d)return;cube.classList.remove('drag');const t=document.elementFromPoint(e.clientX,e.clientY);if(d.m<=6&&onTap&&t&&t.dataset&&t.dataset.i)onTap(+t.dataset.i);d=null});
 o.paint=(st,hl,sym)=>{o.els.forEach((el,k)=>{const c=st[k];el.style.backgroundColor=c?COL[c]:'';el.className='s'+(hl&&FACES[Math.floor(k/9)]===hl?' hl':'');el.textContent=hl&&k%9===4&&FACES[Math.floor(k/9)]===hl?sym:''})};
 return o}
const ed=make(q('#stage'),i=>{if(i%9!==4){S[i]=sel;face=FACES[Math.floor(i/9)];refresh()}});
const rs=make(q('#stage2')),rs2=make(q('#stage3'));rs.peer=rs2;rs2.peer=rs;
const mini=make(q('#mini'));mini.paint([...Array(54).keys()].map(k=>FACES[Math.floor(k/9)]));
function reset(){S=Array(54).fill('');for(let f=0;f<6;f++)S[9*f+4]=FACES[f];showEnter();refresh()}
const pal=q('#pal'),tabs=q('#tabs'),fg=q('#fg');let face='F';
for(const F of FACES){const b=document.createElement('button');b.style.background=COL[F];b.dataset.f=F;b.setAttribute('aria-label',CN[F]);b.innerHTML='<span></span>';b.onclick=()=>{sel=F;refresh()};pal.append(b)}
for(const F of FACES){const b=document.createElement('button');b.dataset.f=F;b.innerHTML='<i class="dot" style="background:'+COL[F]+'"></i>'+SIDE[F];b.onclick=()=>{face=F;ed.view(...VIEW[F]);refresh()};tabs.append(b)}
for(let i=0;i<9;i++){const c=document.createElement('div');c.dataset.i=i;fg.append(c)}
function refresh(){const f=FACES.indexOf(face);ed.paint(S);
 [...tabs.children].forEach(b=>b.classList.toggle('on',b.dataset.f===face));
 [...fg.children].forEach((c,i)=>{const v=S[9*f+i];c.style.background=v?COL[v]:'';c.className=i===4?'ctr':''});
 [...pal.children].forEach(b=>{const n=S.filter(x=>x===b.dataset.f).length;b.firstChild.textContent=n+'/9';b.classList.toggle('on',b.dataset.f===sel);b.classList.toggle('done',n===9)})}
let painting=false;const hit=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);if(t&&t.parentNode===fg&&+t.dataset.i!==4){const k=9*FACES.indexOf(face)+ +t.dataset.i;if(S[k]!==sel){S[k]=sel;refresh()}}};
fg.addEventListener('pointerdown',e=>{painting=true;hit(e)});addEventListener('pointermove',e=>{if(painting)hit(e)});addEventListener('pointerup',()=>painting=false);
q('#reset').onclick=reset;
// ---- solve
q('#solve').disabled=true;msg('Loading solver…');
setTimeout(()=>{try{Cube.initSolver();q('#solve').disabled=false;msg('Solver ready.')}catch(e){msg('Solver failed to load.',1)}},60);
q('#solve').onclick=()=>{
 for(const F of FACES){const n=S.filter(x=>x===F).length;if(n!==9)return msg('The '+CN[F]+' colour is used '+n+' times – each colour must appear exactly 9 times.',1)}
 msg('Solving…');
 setTimeout(()=>{try{
  const str=S.join(''),sol=Cube.fromString(str).solve();if(sol==null)throw 0;
  moves=sol.trim().split(/\s+/).filter(Boolean);
  const t=Cube.fromString(str);if(moves.length)t.move(moves.join(' '));if(!t.isSolved())throw 0;
  const cur=Cube.fromString(str);states=[cur.asString()];for(const m of moves){cur.move(m);states.push(cur.asString())}
  step=0;showPlayer();show();msg(moves.length?'Solution found: '+moves.length+' moves.':'Already solved!')
 }catch(e){msg("That cube isn't possible – a colour is probably wrong. Check each face against your cube.",1)}},40)};
const VIEW={F:[-15,-15],R:[-15,-75],B:[-15,165],L:[-15,75],U:[-62,-15],D:[55,-15]};
function show(){const n=moves.length,m=moves[step];if(!playing)anim.reset(states[step]);q('#prev').disabled=!step;q('#next').disabled=step>=n;q('#barfill').style.width=(n?step/n*100:100)+'%';
 if(!m){rs.paint(states[step],null);rs2.paint(states[step],null);q('#count').textContent='Done';q('#move').textContent='🎉 Solved!';q('#why').innerHTML='';rs.view(-28,-38);rs2.view(-28,-38);return}
 const f=m[0],mod=m[1]||'',sym=mod==="'"?'↺':mod==='2'?'½':'↻';
 rs.paint(states[step],f,sym);rs2.paint(states[step+1],f,'');rs.view(...VIEW[f]);rs2.view(...VIEW[f]);
 q('#count').textContent='Move '+(step+1)+' of '+n;q('#move').textContent=f+mod+' '+sym;
 q('#why').innerHTML='Turn the '+chip(f)+' centre face (the '+SIDE[f]+' side) <b>'+(mod==="'"?'anticlockwise ¼ turn':mod==='2'?'half turn (180°)':'clockwise ¼ turn')+'</b>.<div class="muted">Clockwise = as if looking straight at that face. Keep green facing you and white on top.</div>'}
q('#next').onclick=()=>{if(step<moves.length){step++;show()}};q('#prev').onclick=()=>{if(step>0){step--;show()}};
// ---- camera
const SC=['F','R','B','L','U','D'];
function steps(){const side=mirror?'left':'right',same='Turn it <b>the same way again</b>.';return[
 {l:['<b>Start position:</b> '+chip('F')+' centre pointing at the camera, '+chip('U')+' centre on top.'],see:['F','U','top edge']},
 {l:['Turn the cube sideways so the face on the <b>'+side+'</b> of the picture swings round to face the camera. Keep '+chip('U')+' on top.'],see:['R','U','top edge']},
 {l:[same+' Keep '+chip('U')+' on top.'],see:['B','U','top edge']},
 {l:[same+' Keep '+chip('U')+' on top.'],see:['L','U','top edge']},
 {l:['Turn it the same way <b>one more time</b>. '+chip('F')+' points at the camera again.','Now tilt the <b>top of the cube toward the camera</b> until the '+chip('U')+' centre faces the camera.'],see:['U','B','top edge','F','bottom edge']},
 {l:['Tilt the <b>top of the cube away from the camera</b>. '+chip('F')+' comes back to face the camera – <b>keep tilting the same way</b> until the '+chip('D')+' centre faces the camera.'],see:['D','F','top edge','B','bottom edge']}]}
let mirror=false,dflip=false,auto=false;
function applyMini(){q('#mini').style.transform=(mirror!==dflip)?'scaleX(-1)':''}
function setMirror(m){mirror=m;q('#vid').style.transform=m?'scaleX(-1)':'';applyMini();q('#mir').textContent=m?'↔ Mirrored: on':'↔ Mirrored: off';if(!q('#cam').hidden)camStep()}
function lab([r,g,b]){const f=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92},R=f(r),G=f(g),B=f(b),h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,
 X=(.4124*R+.3576*G+.1805*B)/.95047,Y=.2126*R+.7152*G+.0722*B,Z=(.0193*R+.1192*G+.9505*B)/1.08883;return[116*h(Y)-16,500*(h(X)-h(Y)),200*(h(Y)-h(Z))]}
const dist=(a,b)=>.35*(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2,hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const NOM=FACES.split('').map(F=>lab(hex(COL[F])));
let stream,si=0,raw={},buf=[],curId,tick,refs=NOM.slice(),cd0=0,hold=0,sig='',stab=0,lastOk=0,low=false,lumCv;
const cls=(rgb,R)=>{const l=lab(rgb);let b=0,bd=1e9,sd=1e9;R.forEach((r,i)=>{const d=dist(l,r);if(d<bd){sd=bd;bd=d;b=i}else if(d<sd)sd=d});return{L:FACES[b],d:bd,m:sd/(bd||1)}};
const prog=make(q('#prog'));
function sample(){const v=q('#vid'),cv=q('#cv'),vw=v.videoWidth,vh=v.videoHeight;if(!vw)return null;cv.width=vw;cv.height=vh;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(v,0,0);
 const sc=Math.min(v.clientWidth/vw,v.clientHeight/vh),side=.6*Math.min(v.clientWidth,v.clientHeight)/sc,cell=side/3,x0=vw/2-side/2,y0=vh/2-side/2,out=[];
 for(let i=0;i<9;i++){const w=Math.max(2,Math.round(cell*.4)),d=x.getImageData(Math.round(x0+(i%3)*cell+cell*.3),Math.round(y0+Math.floor(i/3)*cell+cell*.3),w,w).data,px=[[],[],[]];
  for(let k=0;k<d.length;k+=4){px[0].push(d[k]);px[1].push(d[k+1]);px[2].push(d[k+2])}
  out.push(px.map(a=>{a.sort((p,r)=>p-r);return a[a.length>>1]}))}
 return out}
function stopCam(){clearInterval(tick);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;q('#cam').hidden=true;q('#cd').textContent='';document.body.classList.remove('camopen')}
function camStep(){const F=SC[si],st=steps()[si],sd=st.see,RN={F:'R',R:'B',B:'L',L:'F',U:'R',D:'R'}[F];
 q('#step').innerHTML='<b>Face '+(si+1)+'/6 – scan the '+chip(F)+' face</b><ol style="margin:4px 0;padding-left:20px">'+st.l.map(x=>'<li>'+x+'</li>').join('')+'</ol><div class="muted">You should see '+chip(sd[0])+' in the middle, '+chip(sd[1])+' along the '+sd[2]+(sd[3]?', '+chip(sd[3])+' along the '+sd[4]:'')+', '+chip(RN)+' along the <b>'+(mirror?'left':'right')+'</b> edge. Directions are from the camera\'s point of view.</div>';
 q('#grid').style.setProperty('--t',COL[F]);q('#back').disabled=!si;
 const T={F:[0,0],R:[0,-90],B:[0,180],L:[0,90],U:[-90,0],D:[90,0]}[F];mini.cube.style.transform='rotateX(-25deg) rotateY(-30deg) rotateX('+T[0]+'deg) rotateY('+T[1]+'deg)'}
function doCapture(){if(!buf.length||q('#cam').hidden)return;const F=SC[si],f=FACES.indexOf(F);
 const avg=[...Array(9).keys()].map(i=>[0,1,2].map(c=>buf.reduce((a,s)=>a+s[i][c],0)/buf.length));
 raw[F]=avg;refs[f]=lab(avg[4]);hold=performance.now()+1500;cd0=0;q('#cd').textContent='';
 for(let i=0;i<9;i++)S[9*f+i]=i===4?F:cls(avg[i],refs).L;
 face=F;refresh();prog.paint(S);prog.view(...VIEW[F]);si++;buf=[];
 if(si<6)return camStep();
 for(const G of SC){const g=FACES.indexOf(G);for(let i=0;i<9;i++)S[9*g+i]=i===4?G:cls(raw[G][i],refs).L}
 stopCam();refresh();ed.view(-28,-38);msg('Scan complete. Spin the cube and check every face. Pick a colour, then tap or drag on the squares to fix any mistakes.')}
async function openCam(id){if(stream)stream.getTracks().forEach(t=>t.stop());
 const base={width:{ideal:1280},height:{ideal:720}};
 stream=await navigator.mediaDevices.getUserMedia({video:id?{...base,deviceId:{exact:id}}:{...base,facingMode:{ideal:'environment'}},audio:false});
 const v=q('#vid');v.srcObject=stream;await v.play();const tr=stream.getVideoTracks()[0],se=tr.getSettings();curId=se.deviceId;
 setMirror(se.facingMode?se.facingMode!=='environment':!/back|rear|environment/i.test(tr.label));
 const n=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');q('#flip').hidden=n.length<2;q('#flip').n=n;
 const g=q('#grid'),s=.6*Math.min(v.clientWidth,v.clientHeight);g.style.width=g.style.height=s+'px';
 clearInterval(tick);tick=setInterval(()=>{const s=sample();if(!s)return;buf.push(s);if(buf.length>4)buf.shift();
  lumCv=lumCv||document.createElement('canvas');lumCv.width=lumCv.height=8;const lx=lumCv.getContext('2d',{willReadFrequently:true});lx.drawImage(q('#vid'),0,0,8,8);const ld=lx.getImageData(0,0,8,8).data;let fm=0;for(let k=0;k<ld.length;k+=4)fm+=.2126*ld[k]+.7152*ld[k+1]+.0722*ld[k+2];fm/=64;low=fm<55||Math.max(...s.map(c=>.2126*c[0]+.7152*c[1]+.0722*c[2]))<85;q('#low').hidden=!low;
  const T=FACES.indexOf(SC[si]),live=refs.slice();live[T]=lab(s[4]);const res=s.map(c=>cls(c,live));
  [...q('#grid').children].forEach((c,i)=>c.firstChild.style.setProperty('--c',COL[res[mirror?Math.floor(i/3)*3+2-i%3:i].L]));
  const ok=!low&&cls(s[4],refs).L===SC[si]&&res.every(r=>r.d<4500&&r.m>1.15),now=performance.now();if(ok)lastOk=now;
  if(auto&&now>hold&&(ok||(cd0&&now-lastOk<900))){if(!cd0)cd0=now;const left=3-(now-cd0)/1000;if(left<=0)doCapture();else q('#cd').textContent=Math.ceil(left)}else{cd0=0;q('#cd').textContent=''}},150)}
q('#scan').onclick=async()=>{try{reset();refs=NOM.slice();raw={};buf=[];si=0;prog.paint(S);q('#cam').hidden=false;document.body.classList.add('camopen');camStep();await openCam()}catch(e){stopCam();msg('Camera not available ('+(e.message||e.name)+'). You can still paint the cube by hand.',1)}};
q('#flip').onclick=async()=>{const n=q('#flip').n,i=(n.findIndex(d=>d.deviceId===curId)+1)%n.length;try{await openCam(n[i].deviceId)}catch(e){msg('Could not switch camera.',1)}};
q('#mir').onclick=()=>setMirror(!mirror);q('#dflip').onclick=()=>{dflip=!dflip;applyMini()};
q('#autob').onclick=()=>{auto=!auto;q('#autob').textContent='⏱ Auto: '+(auto?'on':'off');cd0=0;q('#cd').textContent=''};
q('#stopcam').onclick=stopCam;q('#back').onclick=()=>{if(si>0){si--;camStep()}};q('#cap').onclick=doCapture;
addEventListener('keydown',e=>{if(e.code==='Space'&&!q('#cam').hidden){e.preventDefault();doCapture()}});

// ---- animated cube (27 cubies, real layer turns)
const AX={R:['X',90],L:['X',-90],U:['Y',-90],D:['Y',90],F:['Z',90],B:['Z',-90]};
const LAY={R:c=>c.x==1,L:c=>c.x==-1,U:c=>c.y==1,D:c=>c.y==-1,F:c=>c.z==1,B:c=>c.z==-1};
const info=(f,x,y,z)=>({U:y==1&&[0,z+1,x+1],R:x==1&&[1,1-y,1-z],F:z==1&&[2,1-y,x+1],D:y==-1&&[3,1-z,x+1],L:x==-1&&[4,1-y,z+1],B:z==-1&&[5,1-y,1-x]})[f];
function makeAnim(stage){const cube=document.createElement('div');cube.className='cube';stage.append(cube);const cs=[];
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){const el=document.createElement('div');el.className='cb',fs={};
  for(const F of FACES){const f=document.createElement('div');f.className='cf f-'+F;const i=document.createElement('i');f.append(i);el.append(f);fs[F]=i}
  const tr='translate3d(calc(var(--c)*'+x+'),calc(var(--c)*'+(-y)+'),calc(var(--c)*'+z+'))',base='rotateX(0deg) rotateY(0deg) rotateZ(0deg) '+tr;el.style.transform=base;cube.append(el);cs.push({el,x,y,z,fs,base,tr})}
 const o={cube,a:-25,b:-35};o.view=(a,b)=>{o.a=a;o.b=b;cube.style.transform='rotateX('+a+'deg) rotateY('+b+'deg)'};o.view(-25,-35);
 let d=null;stage.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY};cube.classList.add('drag')});
 addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;o.view(Math.max(-89,Math.min(89,o.a-dy*.6)),o.b+dx*.6)});
 addEventListener('pointerup',()=>{if(d){cube.classList.remove('drag');d=null}});
 o.paint=st=>{for(const c of cs)for(const F of FACES){const k=info(F,c.x,c.y,c.z);c.fs[F].style.backgroundColor=k?COL[st[9*k[0]+3*k[1]+k[2]]]:'transparent';c.fs[F].style.opacity=k?1:0}};
 o.reset=st=>{cs.forEach(c=>{c.el.style.transition='none';c.el.style.transform=c.base});o.paint(st);cube.offsetWidth};
 o.turn=(m,ms)=>new Promise(res=>{const[ax,ang]=AX[m[0]],a=ang*(m[1]==="'"?-1:m[1]==='2'?2:1),T={X:0,Y:0,Z:0};T[ax]=a;
  cs.forEach(c=>{if(LAY[m[0]](c)){c.el.style.transition='transform '+ms+'ms cubic-bezier(.45,.05,.55,.95)';c.el.style.transform='rotateX('+T.X+'deg) rotateY('+T.Y+'deg) rotateZ('+T.Z+'deg) '+c.tr}});setTimeout(res,ms+80)});
 o.focus=m=>cs.forEach(c=>{const on=!m||LAY[m[0]](c);for(const F of FACES)c.fs[F].style.opacity=info(F,c.x,c.y,c.z)?(on?1:.28):0});
 return o}
const anim=makeAnim(q('#stage4'));let playing=false,stopF=false,slow=true;const dur=m=>(m[1]==='2'?180:90)*(slow?24:12);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const say=m=>{const f=m[0],mod=m[1]||'';return 'Turn the '+chip(f)+' centre face (the '+SIDE[f]+' side) <b>'+(mod==="'"?'anticlockwise ¼ turn':mod==='2'?'half turn (180°)':'clockwise ¼ turn')+'</b>.'};
const HOLD=[-25,-35],AV=m=>'UFR'.includes(m[0])?HOLD:VIEW[m[0]];
async function playAnim(all){if(playing||step>=moves.length)return;playing=true;stopF=false;const start=step,end=all?moves.length:start+1;
 anim.reset(states[start]);anim.view(...HOLD);
 for(let t=5;t>0&&!stopF;t--){q('#acd').textContent=t;q('#banner').innerHTML='<b>Get ready.</b> Hold your cube like the model: '+chip('F')+' centre facing you, '+chip('U')+' centre on top.';await wait(1000)}
 q('#acd').textContent='';
 for(let i=start;i<end&&!stopF;i++){const m=moves[i],hid=!'UFR'.includes(m[0]),half=m[1]==='2';if(all){step=i;show()}
  anim.reset(states[i]);anim.view(...AV(m));anim.focus(m);
  q('#banner').innerHTML='<div style="font-size:2rem;font-weight:900;color:var(--hi)">'+m+(half?' ↻↻':m[1]==="'"?' ↺':' ↻')+'</div><b>Move '+(i+1)+' of '+moves.length+':</b> '+say(m)+(half?'<br>Half turn: the bright layer will rotate a full 180°. Either direction works.':'')+(hid?'<br>The camera moved to show the '+SIDE[m[0]]+' side. Your cube stays held the same way.':'');
  await wait(hid?2800:2300);if(stopF)break;await anim.turn(m,dur(m));anim.reset(states[i+1]);await wait(2200)}
 if(all&&!stopF){step=end;playing=false;show()}
 if(!all&&!stopF){await wait(1800);anim.reset(states[start])}
 playing=false;if(stopF)anim.reset(states[step]);q('#banner').innerHTML=stopF?'Stopped.':'Done. Press play to watch again.'}
const sp=document.createElement('button');sp.className='big';sp.id='aspeed';sp.textContent='🐢 Speed: slow';q('#astop').after(sp);sp.onclick=()=>{slow=!slow;sp.textContent=slow?'🐢 Speed: slow':'🐇 Speed: normal'};
q('#aplay').onclick=()=>playAnim(false);q('#aall').onclick=()=>playAnim(true);q('#astop').onclick=()=>{stopF=true};
['#next','#prev'].forEach(i=>q(i).addEventListener('click',()=>{stopF=true}));
document.querySelectorAll('#modeSeg button').forEach(b=>b.onclick=()=>{stopF=true;const a=b.dataset.m==='anim';q('#pairBox').hidden=a;q('#animBox').hidden=!a;document.querySelectorAll('#modeSeg button').forEach(x=>x.classList.toggle('on',x===b));if(a){anim.view(...HOLD);anim.reset(states[step]||states[0]);q('#banner').innerHTML='Press play. You get 5 seconds to hold your cube the right way, then watch the turn.'}});
q('#edit').onclick=showEnter;q('#link').onclick=()=>{linked=!linked;q('#link').textContent=linked?'🔗 Linked':'⛓ Unlinked'};q('#paintbtn').onclick=()=>q('#painter').scrollIntoView({behavior:'smooth'});
addEventListener('keydown',e=>{if(!q('#vSolve').hidden){if(e.key==='ArrowRight')q('#next').click();if(e.key==='ArrowLeft')q('#prev').click()}});
reset();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
