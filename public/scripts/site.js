
(()=>{
const toggle=document.getElementById('menu-toggle'),menu=document.getElementById('menu'),scrim=document.getElementById('scrim'),anchors=[...menu.querySelectorAll('a')],sections=[...document.querySelectorAll('main > section')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
function setOpen(open){toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');menu.inert=!open;menu.classList.toggle('open',open);scrim.classList.toggle('open',open)}
toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
scrim.addEventListener('click',()=>{setOpen(false);toggle.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setOpen(false);toggle.focus()}});
anchors.forEach(a=>a.addEventListener('click',()=>{const href=a.getAttribute('href'),section=href?.startsWith('#')?document.querySelector(href):null;setOpen(false);if(section){section.focus({preventScroll:true});}}));
document.addEventListener('focusin',e=>{if(toggle.getAttribute('aria-expanded')==='true'&&!menu.contains(e.target)&&e.target!==toggle)setOpen(false)});
const reveal=[...document.querySelectorAll('.reveal')],identity=document.querySelector('.identity');
const clamp=v=>Math.min(1,Math.max(0,v));
const played=new WeakSet(),lineProgress=new WeakMap(),activeLyrics=new Map();
const motionRoot=document.documentElement,bootOptedIn=motionRoot.dataset.motion==='boot',forced=matchMedia('(forced-colors: active)');
const motionAllowed=()=>bootOptedIn&&motionRoot.dataset.motion!=='fallback'&&!reduced.matches&&!forced.matches;
const lyricTargets='h1.name,h2.page-title';
const wholeTargets='.avatar,.alias,.identity-meta,.work,.development-tools,.profile-list > li,.external-link';
const directions=[[0,-1],[0,1],[-1,0],[1,0]];
let segmenter=null,scheduled=false,introPlayed=false,pendingIntro=false,motionPrepareReady=false,fontsReady=!document.fonts,fontWaitExpired=false,motionReady=false,motionStartQueued=false;const waitingStarts=[];
try{if(typeof Intl.Segmenter==='function')segmenter=new Intl.Segmenter('ja',{granularity:'grapheme'})}catch{}
function layoutTop(el){let y=0;for(let n=el;n;n=n.offsetParent)y+=n.offsetTop;return y}
// Raster skeleton analysis: stroke-like branches of the current font, not a stroke-order dictionary.
function splitInk(rgba,w,h){
  const size=w*h,thin=new Uint8Array(size);
  let ink=0;
  for(let i=0;i<size;i++){if(rgba[i*4+3]>32){thin[i]=1;ink++}}
  if(!ink)return [];
  for(let iteration=0;iteration<64;iteration++){
    let changed=false;
    for(let phase=0;phase<2;phase++){
      const remove=[];
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const p=y*w+x;if(!thin[p])continue;
        const n=thin[p-w],ne=thin[p-w+1],e=thin[p+1],se=thin[p+w+1],s=thin[p+w],sw=thin[p+w-1],v=thin[p-1],nw=thin[p-w-1];
        const count=n+ne+e+se+s+sw+v+nw;
        if(count<2||count>6)continue;
        const turns=(!n&&ne)+(!ne&&e)+(!e&&se)+(!se&&s)+(!s&&sw)+(!sw&&v)+(!v&&nw)+(!nw&&n);
        if(turns!==1)continue;
        if(phase===0?(n*e*s||e*s*v):(n*e*v||n*s*v))continue;
        remove.push(p);
      }
      if(remove.length){changed=true;for(const p of remove)thin[p]=0}
    }
    if(!changed)break;
  }
  const junctions=new Map(),paths=[],edges=new Set();
  const neighbors=p=>{
    const x=p%w,y=(p/w)|0,out=[];
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;
      if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
      const q=p+dy*w+dx;if(!thin[q])continue;
      if(dx&&dy&&(thin[p+dx]||thin[p+dy*w]))continue;
      out.push(q);
    }
    return out;
  };
  for(let p=0;p<size;p++)if(thin[p])junctions.set(p,neighbors(p));
  const edge=(p,q)=>Math.min(p,q)*size+Math.max(p,q);
  function trace(p,q){
    const route=[p];let from=p,to=q;
    while(!edges.has(edge(from,to))){
      edges.add(edge(from,to));route.push(to);
      const next=junctions.get(to);if(!next||next.length!==2)break;
      const following=next[0]===from?next[1]:next[0];from=to;to=following;
    }
    return route;
  }
  for(const [p,near] of junctions){
    if(near.length===0){paths.push([p]);continue}
    if(near.length!==2)for(const q of near)if(!edges.has(edge(p,q)))paths.push(trace(p,q));
  }
  for(const [p,near] of junctions)for(const q of near)if(!edges.has(edge(p,q)))paths.push(trace(p,q));
  if(!paths.length){const p=rgba.findIndex((v,i)=>i%4===3&&v>32);return p<0?[]:[{rgba:new Uint8ClampedArray(rgba),routes:[[(p-3)/4]]}]}
  function tangent(path,atEnd){
    const a=path[atEnd?path.length-1:0],b=path[atEnd?Math.max(0,path.length-5):Math.min(4,path.length-1)];
    const x=(b%w)-(a%w),y=((b/w)|0)-((a/w)|0),len=Math.hypot(x,y);
    return len?{p:a,x:x/len,y:y/len}:null;
  }
  // Continue collinear branches through crossings without duplicating their stroke intersection.
  for(let iteration=0;iteration<32;iteration++){
    let best=null;
    for(let i=0;i<paths.length;i++)for(let j=i+1;j<paths.length;j++){
      if(paths[i].length<3||paths[j].length<3)continue;
      for(const ai of [false,true])for(const bj of [false,true]){
        const a=tangent(paths[i],ai),b=tangent(paths[j],bj);if(!a||!b)continue;
        const gap=Math.hypot(a.p%w-b.p%w,((a.p/w)|0)-((b.p/w)|0));if(gap>1.5)continue;
        const score=-(a.x*b.x+a.y*b.y)-gap*.04;
        if(score>.70&&(!best||score>best.score))best={i,j,ai,bj,score};
      }
    }
    if(!best)break;
    const {i,j,ai,bj}=best,a=ai?paths[i]:paths[i].slice().reverse(),b=bj?paths[j].slice().reverse():paths[j];
    paths[i]=a.concat(b[0]===a[a.length-1]?b.slice(1):b);paths.splice(j,1);
  }
  // Keep actual branches, including isolated dots; remove only tiny nearby junction fragments.
  const relevant=paths.filter((path,i)=>{
    if(path.length>=4)return true;
    return !paths.some((other,j)=>j!==i&&other.length>=4&&path.some(p=>other.some(q=>Math.abs(p%w-q%w)<=2&&Math.abs(((p/w)|0)-((q/w)|0))<=2)));
  });
  const selected=(relevant.length?relevant:paths).sort((a,b)=>b.length-a.length).slice(0,6);
  // Multi-source breadth-first assignment, including every anti-aliased pixel.
  const owner=new Int8Array(size);owner.fill(-1);const queue=new Int32Array(size);let head=0,tail=0;
  selected.forEach((path,k)=>path.forEach(p=>{if(owner[p]===-1){owner[p]=k;queue[tail++]=p}}));
  while(head<tail){
    const p=queue[head++],x=p%w,y=(p/w)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy||x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
      const q=p+dy*w+dx;if(owner[q]!==-1)continue;
      owner[q]=owner[p];queue[tail++]=q;
    }
  }
  const layers=selected.map(()=>new Uint8ClampedArray(rgba.length)),counts=selected.map(()=>0);
  for(let p=0;p<size;p++){
    const i=p*4;if(!rgba[i+3])continue;const k=owner[p];if(k<0)return [];
    layers[k].set(rgba.subarray(i,i+4),i);counts[k]++;
  }
  // Every remaining skeleton route belongs to the nearest selected branch group,
  // retaining smaller strokes even when they share one animated wrapper.
  const routes=selected.map(path=>[path]),kept=new Set(selected);
  for(const path of paths){
    if(kept.has(path))continue;
    let run=[],group=-1;
    for(const p of path){
      const k=owner[p];if(k<0)continue;
      if(k!==group&&run.length){routes[group].push(run);run=[]}
      group=k;run.push(p);
    }
    if(run.length)routes[group].push(run);
  }
  return layers.map((rgba,k)=>({rgba,routes:routes[k]})).filter((_,k)=>counts[k]>0);
}
const strokeCache=new Map(),strokeSampleSize=64,strokeCacheLimit=12*1024*1024;let strokeCacheBytes=0;
function strokeImage(text,font,color){
  const key=font+'\0'+color+'\0'+text;
  if(strokeCache.has(key))return strokeCache.get(key);
  const canvas=document.createElement('canvas');let ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
  ctx.font=font;ctx.textBaseline='alphabetic';ctx.textAlign='left';
  const m=ctx.measureText(text),left=m.actualBoundingBoxLeft,ascent=m.actualBoundingBoxAscent,right=m.actualBoundingBoxRight,descent=m.actualBoundingBoxDescent;
  if(![left,ascent,right,descent].every(Number.isFinite))return null;
  const pad=7,x=left+pad,y=ascent+pad,w=Math.ceil(left+right+pad*2),h=Math.ceil(ascent+descent+pad*2);
  if(w<1||h<1||w>144||h>144)return null;
  canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
  ctx.font=font;ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle=color;ctx.fillText(text,x,y);
  const pixels=ctx.getImageData(0,0,w,h).data,layers=splitInk(pixels,w,h);
  if(!layers.length)return null;
  const bytes=layers.reduce((sum,layer)=>sum+layer.rgba.byteLength+layer.routes.reduce((n,path)=>n+path.length*8,0),0),result={w,h,x,y,layers,bytes};
  if(bytes<=strokeCacheLimit){
    while(strokeCache.size&&(strokeCache.size>=144||strokeCacheBytes+bytes>strokeCacheLimit)){
      const oldest=strokeCache.keys().next().value;strokeCacheBytes-=strokeCache.get(oldest).bytes;strokeCache.delete(oldest);
    }
    strokeCache.set(key,result);strokeCacheBytes+=bytes;
  }
  return result;
}

const svgNS='http://www.w3.org/2000/svg';
function svgNode(name,attrs={}){
  const el=document.createElementNS(svgNS,name);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  return el;
}
function roundedPathD(pts,closed){
  const xy=p=>p.map(n=>n.toFixed(2)).join(',');
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(closed){
    const ring=pts.slice(0,-1),n=ring.length;
    let d='M'+xy(mid(ring[n-1],ring[0]));
    for(let i=0;i<n;i++)d+=' Q'+xy(ring[i])+' '+xy(mid(ring[i],ring[(i+1)%n]));
    return d+' Z';
  }
  let d='M'+xy(pts[0]);
  for(let i=1;i<pts.length-1;i++)d+=' Q'+xy(pts[i])+' '+xy(mid(pts[i],pts[i+1]));
  return d+' L'+xy(pts[pts.length-1]);
}
function straightenRoute(pts,closed){
  const first=pts[0],last=pts[pts.length-1],dx=last[0]-first[0],dy=last[1]-first[1],len=Math.hypot(dx,dy);
  if(!closed&&len>1.5){
    return pts.map(([x,y])=>{const t=Math.max(0,Math.min(1,((x-first[0])*dx+(y-first[1])*dy)/(len*len)));return [first[0]+t*dx,first[1]+t*dy]});
  }
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const horizontal=maxX-minX>=maxY-minY;
  return pts.map(([x,y])=>horizontal?[x,(minY+maxY)/2]:[(minX+maxX)/2,y]);
}
function makeRounded(layer,w,h,color){
  const {rgba,routes}=layer;
  let area=0,length=0;
  for(let i=3;i<rgba.length;i+=4)area+=rgba[i]/255;
  const point=p=>[p%w+.5,Math.floor(p/w)+.5];
  for(const route of routes)for(let i=1;i<route.length;i++){
    const [x,y]=point(route[i]),[a,b]=point(route[i-1]);length+=Math.hypot(x-a,y-b);
  }
  const width=Math.max(1.5,Math.min(10,area/Math.max(1,length)));
  const svg=svgNode('svg',{viewBox:'0 0 '+w+' '+h,overflow:'visible','aria-hidden':'true',focusable:'false'}),morphs=[];
  svg.setAttribute('class','lyric-round');
  for(const route of routes){
    if(!route.length)continue;
    const pts=route.map(point),first=pts[0];
    if(pts.length===1||pts.every(p=>p[0]===first[0]&&p[1]===first[1])){
      const radius=length?width/2:Math.max(.75,Math.min(5,Math.sqrt(area/Math.PI)));
      svg.append(svgNode('circle',{cx:first[0],cy:first[1],r:radius,fill:color}));continue;
    }
    const closed=route.length>3&&route[0]===route[route.length-1],straight=straightenRoute(pts,closed);
    const from=roundedPathD(straight,closed),to=roundedPathD(pts,closed);
    const morphing=pts.some((p,i)=>Math.hypot(p[0]-straight[i][0],p[1]-straight[i][1])>.15);
    const path=svgNode('path',{d:morphing?from:to,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});
    if(morphing){
      const animate=svgNode('animate',{attributeName:'d',begin:'indefinite',dur:'1.4s',calcMode:'spline',keyTimes:'0;1',keySplines:'.22 .3 .35 1',from,to,fill:'freeze'});
      path.append(animate);morphs.push({path,animate,straight,pts,closed});
    }
    svg.append(path);
  }
  return {svg,morphs};
}
function beginMorphs(roots){
  const fallback=[],startTime=performance.now();
  for(const active of roots)if(activeLyrics.get(active.el)===active)for(const morph of active.morphs){
    try{if(typeof morph.animate.beginElement==='function'){morph.animate.beginElement();continue}}catch{}
    morph.animate.remove();fallback.push({active,...morph});
  }
  if(!fallback.length)return;
  function frame(now){
    const t=clamp((now-startTime)/1400),v=t*t*(3-2*t);
    let live=false;
    for(const {active,path,straight,pts,closed} of fallback){
      if(activeLyrics.get(active.el)!==active)continue;
      live=true;
      const mix=pts.map((p,i)=>[straight[i][0]+(p[0]-straight[i][0])*v,straight[i][1]+(p[1]-straight[i][1])*v]);
      path.setAttribute('d',roundedPathD(mix,closed));
    }
    if(live&&t<1)requestAnimationFrame(frame);
  }
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(frame);else frame(startTime+1400);
}
function restoreLyrics(el){
  const active=activeLyrics.get(el);
  if(active){
    clearTimeout(active.timer);
    for(const {wrapper,source} of active.nodes)if(wrapper.parentNode)wrapper.replaceWith(source);
    for(const {target,classes} of active.wholeNodes)target.classList.remove(...classes);
    activeLyrics.delete(el);
  }
  el.classList.remove('lyric-playing','lyric-waiting');
  el.classList.add('motion-visible');
}
function prepareLyrics(el,deadline,counter,bodyIndex){
  if(played.has(el))return null;
  played.add(el);
  if(!motionAllowed()||fontWaitExpired||el.classList.contains('motion-visible')||!segmenter||el.contains(document.activeElement))return null;
  const nodes=[],glyphs=[],morphs=[],wholeNodes=[],targets=el.matches(lyricTargets)?[el]:[...el.querySelectorAll(lyricTargets)];
  try{
    const whole=el.matches(wholeTargets)?[el]:[...el.querySelectorAll(wholeTargets)];
    for(const target of whole){
      const mode=target.matches('.avatar')?'whole-avatar':target.matches('.alias')?'whole-alias':target.matches('.identity-meta')?'whole-info':target.matches('.work')?'whole-card':'whole-dramatic';
      const originalIndex=Math.max(0,reveal.indexOf(el));
      const classes=['whole-enter',originalIndex%2?'whole-right':'whole-left','whole-delay-'+Math.min(bodyIndex*90,270),mode];
      target.classList.add(...classes);wholeNodes.push({target,classes});
    }
    for(const target of targets){
      const style=getComputedStyle(target),px=parseFloat(style.fontSize),scale=px/strokeSampleSize;
      if(!(scale>0))continue;
      const font=style.fontStyle+' '+style.fontWeight+' '+strokeSampleSize+'px '+style.fontFamily,color=style.color;
      for(const source of [...target.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE&&n.data.trim())){
        const wrapper=document.createElement('span');
        for(const item of segmenter.segment(source.data)){
          const text=item.segment;
          if(/^\s+$/u.test(text)||performance.now()>deadline){wrapper.append(document.createTextNode(text));continue}
          const image=strokeImage(text,font,color);
          if(!image){wrapper.append(document.createTextNode(text));continue}
          const glyph=document.createElement('span'),baseline=document.createElement('span');
          glyph.className='lyric-glyph';glyph.append(document.createTextNode(text));baseline.className='lyric-baseline';baseline.setAttribute('aria-hidden','true');glyph.append(baseline);
          const pieces=[],directionStart=counter.i++,distance=Math.max(40,Math.min(180,px*3));
          for(const [i,layer] of image.layers.entries()){
            const piece=document.createElement('span'),ink=document.createElement('canvas'),rounded=makeRounded(layer,image.w,image.h,color);
            ink.width=image.w;ink.height=image.h;
            const ctx=ink.getContext('2d');if(!ctx)throw Error('canvas unavailable');
            const data=ctx.createImageData(image.w,image.h);data.data.set(layer.rgba);ctx.putImageData(data,0,0);
            ink.className='lyric-ink';ink.setAttribute('aria-hidden','true');morphs.push(...rounded.morphs);piece.append(rounded.svg);piece.append(ink);
            piece.className='lyric-piece';piece.setAttribute('aria-hidden','true');piece.style.width=image.w*scale+'px';piece.style.height=image.h*scale+'px';
            const [dx,dy]=directions[(directionStart+i)%directions.length];piece.style.setProperty('--piece-x',dx*distance+'px');piece.style.setProperty('--piece-y',dy*distance+'px');
            pieces.push(piece);glyph.append(piece);
          }
          if(!pieces.length){wrapper.append(document.createTextNode(text));continue}
          glyphs.push({glyph,baseline,pieces,image,scale});wrapper.append(glyph);
        }
        source.replaceWith(wrapper);nodes.push({wrapper,source});
      }
    }
    if(!glyphs.length&&!wholeNodes.length){for(const {wrapper,source} of nodes)if(wrapper.parentNode)wrapper.replaceWith(source);return null}
    // Read all natural inline boxes before writing overlay positions.
    const positions=glyphs.map(({glyph,baseline,pieces,image,scale})=>{
      const box=glyph.getBoundingClientRect(),mark=baseline.getBoundingClientRect();
      return {glyph,pieces,left:-image.x*scale,top:mark.top-box.top-image.y*scale,valid:box.height>0&&Number.isFinite(mark.top)};
    });
    for(const {glyph,pieces,left,top,valid} of positions){
      if(!valid)continue;
      for(const piece of pieces){piece.style.left=left+'px';piece.style.top=top+'px'}
      glyph.classList.add('lyric-fragmented');
      pieces[pieces.length-1].addEventListener('animationend',event=>{if(event.target===pieces[pieces.length-1]&&event.animationName==='stroke-in')glyph.classList.remove('lyric-fragmented')});
    }
    return {el,nodes,morphs,wholeNodes};
  }catch{
    for(const {wrapper,source} of nodes)if(wrapper.parentNode)wrapper.replaceWith(source);
    for(const {target,classes} of wholeNodes)target.classList.remove(...classes);
    return null;
  }
}
function playBatch(roots){
  const deadline=performance.now()+400,ready=[],counter={i:0};
  for(const [index,el] of roots.entries()){const bodyIndex=el===identity?0:Math.max(0,index-(roots[0]===identity?1:0));const active=prepareLyrics(el,deadline,counter,bodyIndex);if(active)ready.push(active);else restoreLyrics(el)}
  // Present prepared pieces in their initial positions before starting the shared motion.
  // The two frame boundary does not stagger any glyph; every CSS animation delay is still zero.
  for(const active of ready){
    const {el}=active;
    active.timer=setTimeout(()=>{if(activeLyrics.get(el)===active)restoreLyrics(el)},5000);
    activeLyrics.set(el,active);
    el.classList.add('lyric-playing','lyric-waiting','motion-visible');
  }
  if(!ready.length)return;
  const start=()=>{
    for(const active of ready)if(activeLyrics.get(active.el)===active)active.el.classList.remove('lyric-waiting');
    beginMorphs(ready);
    for(const active of ready)if(activeLyrics.get(active.el)===active){
      clearTimeout(active.timer);active.timer=setTimeout(()=>restoreLyrics(active.el),1460);
    }
  };
  if(!motionReady){waitingStarts.push(start);scheduleInitialMotion()}
  else if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(start));else start();
}
function initializeMotion(){
  if(!motionAllowed()){
    introPlayed=true;pendingIntro=false;played.add(identity);restoreLyrics(identity);
    sections.forEach(el=>{lineProgress.set(el,1);el.style.setProperty('--line-reveal','1')});
    reveal.forEach(el=>{played.add(el);restoreLyrics(el)});
    if(motionRoot.dataset.motion==='boot'||motionRoot.dataset.motion==='active')motionRoot.dataset.motion='fallback';
    return;
  }
  if(!introPlayed){
    introPlayed=true;pendingIntro=!location.hash||location.hash==='#home';
    // A direct hash is a navigation destination, not a previously unseen intro.
    if(!pendingIntro){
      played.add(identity);restoreLyrics(identity);
      const target=sections.find(el=>'#'+el.id===location.hash||'#'+el.getAttribute('aria-labelledby')===location.hash);
      if(target)for(const el of reveal)if(target.contains(el)){played.add(el);restoreLyrics(el)}
    }
  }
}
function updateCurrent(){
  scheduled=false;
  const vh=innerHeight,y=Math.max(0,scrollY),line=Math.min(vh*.38,320);let current=sections[0];
  if(motionPrepareReady&&motionAllowed()){
    const entering=[];
    for(const el of reveal){
      if(played.has(el))continue;
      const top=layoutTop(el)-y,bottom=top+el.offsetHeight;
      if(top<vh&&bottom>0)entering.push(el);
    }
    entering.sort((a,b)=>layoutTop(a)-layoutTop(b)||a.offsetLeft-b.offsetLeft);if(pendingIntro){pendingIntro=false;entering.unshift(identity)}playBatch(entering);
  }
  for(const section of sections){
    const top=layoutTop(section)-y;if(top<=line)current=section;
    if(section!==sections[0]&&motionAllowed()){
      const progress=Math.max(lineProgress.get(section)||0,clamp((vh-top)/(vh*.65)));
      lineProgress.set(section,progress);section.style.setProperty('--line-reveal',(progress*progress*(3-2*progress)).toFixed(3));
    }
  }
  if(y+vh>=document.documentElement.scrollHeight-4)current=sections[sections.length-1];
  anchors.forEach(a=>a.getAttribute('href')==='#'+current.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
function scheduleUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(updateCurrent)}}
function scheduleInitialMotion(){
  if(!fontsReady||!motionAllowed()||document.visibilityState!=='visible'||document.readyState==='loading')return;
  // Claim the bootstrap only when the font/layout prerequisites are ready.
  // This bounds the total startup wait even when both JS and fonts are slow.
  if(motionRoot.dataset.motion==='boot')motionRoot.dataset.motion='active';
  if(!motionPrepareReady){motionPrepareReady=true;scheduleUpdate()}
  if(motionReady||motionStartQueued)return;
  motionStartQueued=true;
  const ready=()=>{
    motionStartQueued=false;
    if(document.visibilityState!=='visible'||motionReady)return;
    motionReady=true;
    for(const start of waitingStarts.splice(0))start();
    scheduleUpdate();
  };
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(ready));else ready();
}
window.addEventListener('load',scheduleInitialMotion,{once:true});
document.addEventListener('DOMContentLoaded',scheduleInitialMotion,{once:true});
document.addEventListener('visibilitychange',scheduleInitialMotion);
initializeMotion();
if(document.fonts){
  // Canvas stroke layers must sample the same font as the restored Japanese text.
  const japanese=(document.body.textContent||'').match(/[\u3000-\u30ff\u31f0-\u31ff\u3400-\u9fff\uff00-\uffef]/g)?.join('')||'日本語';
  const headings=[...document.querySelectorAll(lyricTargets)].map(el=>el.textContent).join(' ');
  const loaded=Promise.allSettled([
    document.fonts.load('500 60px Jost','Chiluda'),
    document.fonts.load('400 16px "Zen Kaku Gothic New"',japanese),
    document.fonts.load('500 40px "Zen Kaku Gothic New"',headings+' '+japanese)
  ]).then(()=>document.fonts.ready);
  // A slow or unavailable font must never trap text in its pre-animation state.
  let timer;
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>{fontWaitExpired=true;resolve()},3000)});
  Promise.race([loaded,timeout]).catch(()=>{}).finally(()=>{clearTimeout(timer);fontsReady=true;scheduleInitialMotion();scheduleUpdate()});
  loaded.then(()=>{fontWaitExpired=false;scheduleUpdate()}).catch(()=>{});
}
scheduleInitialMotion();
reduced.addEventListener('change',()=>{initializeMotion();scheduleUpdate()});
forced.addEventListener('change',()=>{initializeMotion();scheduleUpdate()});
window.addEventListener('scroll',scheduleUpdate,{passive:true});
window.addEventListener('resize',scheduleUpdate);
window.addEventListener('pageshow',()=>{scheduleInitialMotion();scheduleUpdate()});
document.addEventListener('focusin',event=>{const el=event.target.closest('.reveal,.identity');if(el){played.add(el);restoreLyrics(el)}});
updateCurrent();

})();
