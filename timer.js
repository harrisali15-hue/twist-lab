const $=s=>document.querySelector(s),KEY='cubetimer.v1';
let data={times:[],insp:10};
try{Object.assign(data,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}};
const fmt=ms=>{if(ms==null)return'–';const s=ms/1000;if(s<60)return s.toFixed(2);const m=Math.floor(s/60);return m+':'+(s-m*60).toFixed(2).padStart(5,'0')};
// average of n with best & worst dropped (WCA style)
const avg=(a,n)=>{if(a.length<n)return null;const x=a.slice(-n).slice().sort((p,q)=>p-q).slice(1,-1);return x.reduce((p,q)=>p+q,0)/x.length};
const bestAvg=(a,n)=>{let b=null;for(let i=n;i<=a.length;i++){const v=avg(a.slice(0,i),n);if(v!=null&&(b==null||v<b))b=v}return b};
let state='idle',t0=0,raf=0,inspEnd=0;
const pad=$('#pad'),disp=$('#disp'),hint=$('#hint');
const wrap=$('#padwrap');
function expand(){if(pad.classList.contains('full'))return;const r=pad.getBoundingClientRect();wrap.style.height=r.height+'px';Object.assign(pad.style,{position:'fixed',top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px',zIndex:50,margin:0});pad.getBoundingClientRect();pad.classList.add('full');Object.assign(pad.style,{top:'0px',left:'0px',width:'100vw',height:'100dvh'})}
function collapse(){if(!pad.classList.contains('full'))return;const r=wrap.getBoundingClientRect();pad.classList.remove('full');Object.assign(pad.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px'});setTimeout(()=>{pad.removeAttribute('style');wrap.style.height=''},480)}
function set(s,h){state=s;pad.classList.remove('insp','run');if(s==='inspect')pad.classList.add('insp');if(s==='run')pad.classList.add('run');hint.textContent=h}
function startRun(){expand();cancelAnimationFrame(raf);t0=performance.now();set('run','Tap to stop');const f=()=>{disp.textContent=fmt(performance.now()-t0);raf=requestAnimationFrame(f)};f()}
function startInspect(){expand();const n=data.insp*1000;inspEnd=performance.now()+n;set('inspect','Tap to start solving');const f=()=>{const left=inspEnd-performance.now();if(left<=0){startRun();return}disp.textContent=Math.ceil(left/1000);raf=requestAnimationFrame(f)};f()}
function stop(){cancelAnimationFrame(raf);const t=Math.round(performance.now()-t0);disp.textContent=fmt(t);data.times.push(t);save();set('idle','Tap to start');render();collapse()}
function press(){if(state==='idle'){data.insp>0?startInspect():startRun()}else if(state==='inspect'){cancelAnimationFrame(raf);startRun()}else stop()}
pad.addEventListener('pointerdown',e=>{e.preventDefault();press()});
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();press()}});
function render(){const a=data.times;
$('#sBest').textContent=fmt(a.length?Math.min(...a):null);$('#sA5').textContent=fmt(avg(a,5));$('#sA12').textContent=fmt(avg(a,12));
$('#sB5').textContent=fmt(bestAvg(a,5));$('#sB12').textContent=fmt(bestAvg(a,12));$('#sN').textContent=a.length;
$('#sMean').textContent=fmt(a.length?a.reduce((p,q)=>p+q,0)/a.length:null);
const best=a.length?Math.min(...a):0,ul=$('#list');ul.innerHTML='';
for(let i=a.length-1;i>=0;i--){const li=document.createElement('li');li.innerHTML='<span>'+(i+1)+'. '+(a[i]===best?'🏆 ':'')+fmt(a[i])+'</span>';const b=document.createElement('button');b.textContent='✕';b.setAttribute('aria-label','Delete');b.onclick=()=>{data.times.splice(i,1);save();render()};li.append(b);ul.append(li)}}
const segs=[...document.querySelectorAll('#insp button')],mk=()=>segs.forEach(b=>b.classList.toggle('on',+b.dataset.v===data.insp));segs.forEach(b=>b.onclick=()=>{data.insp=+b.dataset.v;save();mk()});mk();
$('#clr').onclick=()=>{if(confirm('Delete all saved times?')){data.times=[];save();render()}};
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
