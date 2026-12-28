/* Paints the two quote scenes (quote-site.js, quote-arch.js, quote-pongal.js) on a canvas, for browsers that are slow with moving SVG:
   Safari on the Mac, and every browser on the iPhone and iPad. The scenes stay as they are: they still draw into SVG elements, but those
   are not on the page. After every step this file looks at what has changed and paints the picture. Parts that stand still
   are painted once and kept.
   QuoteCanvas(section, [the svg elements on the page]) gives {layers, fit, paint, off}. */
window.QuoteCanvas=(()=>{
const NS='http://www.w3.org/2000/svg',ID=[1,0,0,1,0,0];
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
/* "translate(3 4) scale(2) rotate(9 1 1) skewX(3)" */
const RT=/(\w+)\s*\(([^)]*)\)/g,RN=/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
const matrix=s=>{let m=null,q;RT.lastIndex=0;while((q=RT.exec(s))){const v=(q[2].match(RN)||[]).map(Number),r=Math.PI/180;let n;
  if(q[1]==='translate')n=[1,0,0,1,v[0]||0,v[1]||0];else if(q[1]==='scale')n=[v[0],0,0,v.length>1?v[1]:v[0],0,0];
  else if(q[1]==='rotate'){const c=Math.cos(v[0]*r),i=Math.sin(v[0]*r),x=v[1]||0,y=v[2]||0;n=[c,i,-i,c,x-c*x+i*y,y-i*x-c*y];}
  else if(q[1]==='skewX')n=[1,0,Math.tan(v[0]*r),1,0,0];else if(q[1]==='skewY')n=[1,Math.tan(v[0]*r),0,1,0,0];else if(q[1]==='matrix')n=v;else continue;
  m=m?mul(m,n):n;}return m;};
/* the box around a path; curves are followed in small steps */
const ARG={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0},TOK=/([a-zA-Z])|([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/g;
const box=d=>{let x=0,y=0,sx=0,sy=0,px=0,py=0,cmd='',a=[],X0=1/0,Y0=1/0,X1=-1/0,Y1=-1/0,last='';const P=(u,v)=>{if(u<X0)X0=u;if(u>X1)X1=u;if(v<Y0)Y0=v;if(v>Y1)Y1=v;};
  const run=()=>{const U=cmd.toUpperCase(),rel=cmd!==U,ox=rel?x:0,oy=rel?y:0;
    if(U==='M'){x=a[0]+ox;y=a[1]+oy;sx=x;sy=y;P(x,y);cmd=rel?'l':'L';}else if(U==='L'){x=a[0]+ox;y=a[1]+oy;P(x,y);}else if(U==='H'){x=a[0]+ox;P(x,y);}else if(U==='V'){y=a[0]+oy;P(x,y);}
    else if(U==='C'||U==='S'||U==='Q'||U==='T'){let c;if(U==='C')c=[a[0]+ox,a[1]+oy,a[2]+ox,a[3]+oy,a[4]+ox,a[5]+oy];else if(U==='S')c=[last==='C'?2*x-px:x,last==='C'?2*y-py:y,a[0]+ox,a[1]+oy,a[2]+ox,a[3]+oy];
      else{const qx=U==='Q'?a[0]+ox:last==='Q'?2*x-px:x,qy=U==='Q'?a[1]+oy:last==='Q'?2*y-py:y,ex=a[U==='Q'?2:0]+ox,ey=a[U==='Q'?3:1]+oy;c=[x+(qx-x)*2/3,y+(qy-y)*2/3,ex+(qx-ex)*2/3,ey+(qy-ey)*2/3,ex,ey];px=qx;py=qy;}
      for(let i=1;i<=8;i++){const t=i/8,u=1-t;P(u*u*u*x+3*u*u*t*c[0]+3*u*t*t*c[2]+t*t*t*c[4],u*u*u*y+3*u*u*t*c[1]+3*u*t*t*c[3]+t*t*t*c[5]);}
      if(U==='C'||U==='S'){px=c[2];py=c[3];}x=c[4];y=c[5];}
    else if(U==='A'){let[rx,ry,phi,la,sw]=a;const ex=a[5]+ox,ey=a[6]+oy;rx=Math.abs(rx);ry=Math.abs(ry);if(rx&&ry&&(ex!==x||ey!==y)){phi*=Math.PI/180;const c=Math.cos(phi),s=Math.sin(phi),dx=(x-ex)/2,dy=(y-ey)/2,x1=c*dx+s*dy,y1=-s*dx+c*dy,l=x1*x1/rx/rx+y1*y1/ry/ry;if(l>1){rx*=Math.sqrt(l);ry*=Math.sqrt(l);}
      const k=(la===sw?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*y1*y1-ry*ry*x1*x1)/(rx*rx*y1*y1+ry*ry*x1*x1))),cx1=k*rx*y1/ry,cy1=-k*ry*x1/rx,cx=c*cx1-s*cy1+(x+ex)/2,cy=s*cx1+c*cy1+(y+ey)/2,t1=Math.atan2((y1-cy1)/ry,(x1-cx1)/rx);let dt=Math.atan2((-y1-cy1)/ry,(-x1-cx1)/rx)-t1;if(sw&&dt<0)dt+=2*Math.PI;if(!sw&&dt>0)dt-=2*Math.PI;
      for(let i=1;i<16;i++){const t=t1+dt*i/16;P(cx+rx*Math.cos(t)*c-ry*Math.sin(t)*s,cy+rx*Math.cos(t)*s+ry*Math.sin(t)*c);}}x=ex;y=ey;P(x,y);}
    else if(U==='Z'){x=sx;y=sy;}
    last=U==='S'?'C':U==='T'?'Q':U;a=[];};
  /* the two flags of an arc may be written without a space; the scenes always write them apart */
  let q;TOK.lastIndex=0;while((q=TOK.exec(d))){if(q[1]){cmd=q[1];a=[];if(cmd==='Z'||cmd==='z')run();}else{a.push(+q[2]);if(a.length===ARG[cmd.toUpperCase()])run();}}
  return X1<X0?null:[X0,Y0,X1,Y1];};

return (A,svgs)=>{
  const css=getComputedStyle(document.documentElement),V=s=>s.replace(/var\((--[\w-]+)[^)]*\)/g,(m,n)=>css.getPropertyValue(n).trim()),ACC=css.getPropertyValue('--accent').trim()||'#56C8F0';
  /* the scenes get their own svg elements, outside the page, that answer questions about their place like the ones on the page */
  const base=svgs[0],host=document.createElement('div');host.getBoundingClientRect=()=>A.getBoundingClientRect();
  const layers=svgs.map(q=>{const e=q.cloneNode(false);e.getScreenCTM=()=>base.getScreenCTM();host.append(e);return e;});
  const cv=document.createElement('canvas');cv.className='qcv';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0';base.before(cv);
  const main=cv.getContext('2d');let W=0,H=0,D=1,BM=ID,PX=1;
  /* ---- a plain copy of the drawing: only what is needed for painting ---- */
  const node=e=>e.__n||(e.__n=make(e)),byId=new Map(),NOPAINT={defs:1,linearGradient:1,radialGradient:1,clipPath:1,mask:1,filter:1,stop:1};let gen=1;
  const make=e=>{const n={e,t:e.tagName,up:null,kids:[],m:null,s:null,g:null,at:0,hot:0,op:1,hid:false,clip:null,mask:null,filt:null};if(e.id)byId.set(e.id,n);attrs(n);kids(n);return n;};
  const kids=n=>{const K=[];for(const c of n.e.children){const k=node(c);k.up=n;K.push(k);}n.kids=K;};
  const ref=v=>{const q=/#([\w-]+)/.exec(v||'');return q?q[1]:null;};
  const moved=n=>{const tr=n.e.getAttribute('transform');n.m=tr?matrix(tr):null;};
  const heir=st=>st.fill+'|'+st.stroke+'|'+st.fillOpacity+'|'+st.strokeOpacity+'|'+st.strokeWidth+'|'+st.strokeLinecap+'|'+st.strokeLinejoin+'|'+st.strokeDasharray+'|'+st.font+st.letterSpacing;
  const attrs=n=>{const e=n.e,st=e.style;moved(n);dressed(n);
    n.clip=ref(e.getAttribute('clip-path'));n.mask=ref(e.getAttribute('mask'));n.filt=ref(e.getAttribute('filter'));n.g=null;};
  const dressed=n=>{const st=n.e.style;n.s=null;if(st){if(n.t==='g'){const h=heir(st);if(n.h!==undefined&&n.h!==h)redo(n);n.h=h;}n.op=st.opacity===''?1:Math.min(1,Math.max(0,+st.opacity));n.hid=st.display==='none'||st.visibility==='hidden';const tl=st.translate;n.sl=tl?(tl.match(RN)||[]).map(Number):null;const cp=st.clipPath&&/inset\(([\d.]+)px/.exec(st.clipPath);n.cut=cp?+cp[1]:0;}};
  /* style: the element's own, then the page's rule for path, line and rect, then what it gets from its parents */
  const look=(n,p,def)=>{for(let q=n;q;q=q.up){const v=q.e.style&&q.e.style[p]||q===n&&q.e.getAttribute(p.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()));if(v)return v;}return def;};
  const px=v=>parseFloat(v)||0;
  const style=n=>{const e=n.e,st=e.style,R=n.t==='path'||n.t==='line'||n.t==='rect';
    const f=V(R?st.fill||'none':look(n,'fill','#000')),k=V(R?st.stroke||ACC:look(n,'stroke','none')),q=v=>{const u=/url\(["']?#([\w-]+)/.exec(v);return v==='none'||!v?null:u?{u:u[1]}:v;};
    const da=look(n,'strokeDasharray','none');
    return n.s={f:q(f),k:q(k),fo:Math.min(1,+look(n,'fillOpacity',1)),ko:Math.min(1,+look(n,'strokeOpacity',1)),w:px(look(n,'strokeWidth','1')),cap:look(n,'strokeLinecap','butt'),join:look(n,'strokeLinejoin','miter'),rule:look(n,'fillRule','nonzero'),
      ns:R&&st.vectorEffect!=='none'&&e.getAttribute('vector-effect')!=='none'&&!/vector-effect:\s*none/.test(e.getAttribute('style')||''),da:da==='none'?null:da.split(/[\s,]+/).map(px),off:px(look(n,'strokeDashoffset','0')),
      font:n.t==='text'?V(st.font||look(n,'font','10px sans-serif')):null,ls:n.t==='text'?px(look(n,'letterSpacing','0')):0,an:n.t==='text'?e.getAttribute('text-anchor')||'start':0};};
  const num=(e,a)=>+e.getAttribute(a)||0;
  const geo=n=>{const e=n.e,t=n.t;let p=null,b=null;
    if(t==='path'){const d=e.getAttribute('d');if(d){p=new Path2D(d);b=()=>box(d);}}
    else if(t==='circle'||t==='ellipse'){const x=num(e,'cx'),y=num(e,'cy'),rx=t==='circle'?num(e,'r'):num(e,'rx'),ry=t==='circle'?rx:num(e,'ry');if(rx>0&&ry>0){p=new Path2D();p.ellipse(x,y,rx,ry,0,0,2*Math.PI);b=()=>[x-rx,y-ry,x+rx,y+ry];}}
    else if(t==='rect'){const x=num(e,'x'),y=num(e,'y'),w=num(e,'width'),h=num(e,'height'),r=Math.min(num(e,'rx')||num(e,'ry'),w/2,h/2);if(w>0&&h>0){p=new Path2D();if(r>0){p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();}else p.rect(x,y,w,h);b=()=>[x,y,x+w,y+h];}}
    else if(t==='line'){const x=num(e,'x1'),y=num(e,'y1'),u=num(e,'x2'),v=num(e,'y2');p=new Path2D();p.moveTo(x,y);p.lineTo(u,v);b=()=>[Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v)];}
    const g=n.g={p,b,bb:undefined};return g;};
  const bb=g=>g.bb===undefined?g.bb=g.b?g.b():null:g.bb;
  /* ---- gradients: one object each, in the drawing's own units or in the unit square of the shape ---- */
  const grads=new Map(),frac=(e,a,d)=>{const v=e.getAttribute(a);return v===null?d:/%/.test(v)?parseFloat(v)/100:+v;};
  const grad=(c,id)=>{let G=grads.get(id);if(G===undefined){const n=byId.get(id);if(!n){return null;}const e=n.e,us=e.getAttribute('gradientUnits')==='userSpaceOnUse';let g;
      if(n.t==='linearGradient')g=c.createLinearGradient(frac(e,'x1',0),frac(e,'y1',0),frac(e,'x2',1),frac(e,'y2',0));else{const x=frac(e,'cx',.5),y=frac(e,'cy',.5),r=frac(e,'r',.5);g=c.createRadialGradient(frac(e,'fx',x),frac(e,'fy',y),0,x,y,r);}
      let lo=0;for(const s of e.children){const col=s.getAttribute('stop-color')||s.style.stopColor||'#000',o=s.getAttribute('stop-opacity');lo=Math.max(lo,Math.min(1,frac(s,'offset',0)));g.addColorStop(lo,rgba(V(col),o===null?1:+o));}
      grads.set(id,G={g,us});}return G;};
  const probe=document.createElement('canvas').getContext('2d'),rgbaC=new Map(),rgba=(c,o)=>{let q=rgbaC.get(c);if(!q){probe.fillStyle='#000';probe.fillStyle=c;const h=probe.fillStyle;if(h[0]==='#')q=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(1);else q=h.match(/[\d.]+/g).map(Number);rgbaC.set(c,q);}return `rgba(${q[0]},${q[1]},${q[2]},${q[3]*o})`;};
  /* ---- painting ---- */
  const fresh=()=>({f:0,k:0,w:-1,cap:0,join:0,da:null,al:-1,font:0}),SC=[];   /* what the canvas is set to, so nothing is set twice; spare canvases */
  const spare=()=>{const c=SC.pop()||document.createElement('canvas').getContext('2d');if(c.canvas.width!==W||c.canvas.height!==H){c.canvas.width=W;c.canvas.height=H;}else{const q=c.__q||[0,0,W,H];c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(q[0],q[1],q[2]-q[0],q[3]-q[1]);}c.__s=fresh();c.__q=null;return c;},back=(c,q)=>{c.__q=q||null;SC.push(c);};
  const setM=(c,m)=>c.setTransform(m[0],m[1],m[2],m[3],m[4],m[5]);
  const clipPath=id=>{const n=byId.get(id);if(!n)return null;if(n.cp)return n.cp;const p=new Path2D();let rule='nonzero';const add=(k,m)=>{for(const q of k.kids){if(q.hid)continue;const M=q.m?mul(m,q.m):m;if(q.t==='g'){add(q,M);continue;}const g=q.g||geo(q);if(q.e.getAttribute('clip-rule')==='evenodd'||q.e.style.clipRule==='evenodd')rule='evenodd';if(g.p){if(M===ID)p.addPath(g.p);else p.addPath(g.p,new DOMMatrix(M));}}};add(n,ID);return n.cp={p,rule};};
  const alpha=(c,v)=>{const s=c.__s;if(s.al!==v){s.al=v;c.globalAlpha=v;}};
  const fillG=(c,n,g,G,m,al)=>{alpha(c,al);if(G.us){c.fillStyle=G.g;c.__s.f=0;setM(c,m);c.fill(g.p,n.s.rule);return;}
    const b=bb(g);if(!b||b[2]-b[0]<=0||b[3]-b[1]<=0)return;const w=b[2]-b[0],h=b[3]-b[1],u=mul(m,[w,0,0,h,b[0],b[1]]);c.fillStyle=G.g;c.__s.f=0;
    if(n.t==='rect'&&!n.e.getAttribute('rx')){setM(c,u);c.fillRect(0,0,1,1);}else if(n.t==='circle'||n.t==='ellipse'){setM(c,u);c.beginPath();c.arc(.5,.5,.5,0,2*Math.PI);c.fill();}
    else{c.save();setM(c,m);c.clip(g.p,n.s.rule);setM(c,u);c.fillRect(0,0,1,1);c.restore();c.__s=fresh();}};
  const shape=(c,n,m,al)=>{const s=n.s||style(n),S=c.__s;
    if(n.t==='text'){const e=n.e,tx=e.textContent;if(!tx||!s.f||s.f.u)return;setM(c,m);alpha(c,al*s.fo);if(S.f!==s.f){c.fillStyle=s.f;S.f=s.f;}if(S.font!==s.font){c.font=s.font;S.font=s.font;}
      const x=num(e,'x'),y=num(e,'y');if(!s.ls){const a=s.an==='middle'?'center':s.an==='end'?'right':'left';if(c.textAlign!==a)c.textAlign=a;if(s.k&&!s.k.u&&/paint-order/.test(e.getAttribute('style'))){/* an outline behind the letters */c.strokeStyle=s.k;S.k=s.k;c.lineWidth=S.w=s.w;c.lineJoin=S.join='round';c.strokeText(tx,x,y);}c.fillText(tx,x,y);return;}
      if(c.textAlign!=='left')c.textAlign='left';if(!n.tw||n.tw.x!==tx){let q=0;const A=[...tx].map(h=>{const r=[h,q];q+=c.measureText(h).width+s.ls;return r;});n.tw={x:tx,A,w:q};}const x0=x-(s.an==='middle'?n.tw.w/2:s.an==='end'?n.tw.w:0);for(const[h,q]of n.tw.A)c.fillText(h,x0+q,y);return;}
    const g=n.g||geo(n);if(!g.p)return;
    if(s.f&&s.fo>0){if(s.f.u){const G=grad(c,s.f.u);if(G)fillG(c,n,g,G,m,al*s.fo);}else{alpha(c,al*s.fo);if(S.f!==s.f||c.__s.f!==s.f){c.fillStyle=s.f;c.__s.f=s.f;}setM(c,m);c.fill(g.p,s.rule);}}
    if(s.k&&s.ko>0&&s.w>0){const S=c.__s;let p=g.p,w=s.w,dk=1;alpha(c,al*s.ko);
      if(s.k.u){const G=grad(c,s.k.u);if(!G)return;c.strokeStyle=G.g;S.k=0;}else if(S.k!==s.k){c.strokeStyle=s.k;S.k=s.k;}
      const sx=m[0]*m[0]+m[1]*m[1],sy=m[2]*m[2]+m[3]*m[3];
      if(s.ns){if(Math.abs(sx-sy)>.06*Math.max(sx,sy)||Math.abs(m[0]*m[2]+m[1]*m[3])>.06*Math.max(sx,sy)){if(!s.k.u){p=new Path2D();p.addPath(g.p,new DOMMatrix(m));c.setTransform(1,0,0,1,0,0);w=s.w*D;dk=D;}else{w=s.w*D/Math.sqrt(sx);dk=D/Math.sqrt(sx);setM(c,m);}}else{const q=Math.sqrt(sx);if(!q)return;w=s.w*D/q;dk=D/q;setM(c,m);}}else setM(c,m);
      if(S.w!==w){c.lineWidth=w;S.w=w;}if(S.cap!==s.cap){c.lineCap=s.cap;S.cap=s.cap;}if(S.join!==s.join){c.lineJoin=s.join;S.join=s.join;}
      if(s.da){const pl=num(n.e,'pathLength');if(pl){if(g.len===undefined)g.len=n.e.getTotalLength();dk=g.len/pl;}c.setLineDash(s.da.length%2?s.da.concat(s.da).map(v=>v*dk):s.da.map(v=>v*dk));c.lineDashOffset=s.off*dk;S.da=1;}else if(S.da){c.setLineDash([]);S.da=null;}
      c.stroke(p);}};
  /* a soft edge without the blur filter, which Safari's canvas does not have: painted small, then enlarged */
  const soft=(c,src,sd)=>{const q=Math.max(1,sd*D*PX*1.1),w=Math.max(1,Math.round(W/q)),h=Math.max(1,Math.round(H/q)),t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src.canvas,0,0,w,h);src.setTransform(1,0,0,1,0,0);src.globalAlpha=1;src.clearRect(0,0,W,H);src.imageSmoothingQuality='high';src.drawImage(t,0,0,W,H);src.__s=fresh();};
  /* the wet road bends the mirror picture a little */
  const ripple=(c,src,n,m)=>{const e=n.e,y0=num(e,'y'),h=num(e,'height'),dm=[...e.children].find(q=>q.tagName==='feDisplacementMap'),of=[...e.children].find(q=>q.tagName==='feOffset'),a=dm?num(dm,'scale'):4,dy=of?num(of,'dy'):0,s=m[3],t=spare();const st=Math.max(1,Math.round(D)),Y=Math.max(0,Math.round(m[5]+y0*s)),E=Math.min(H,Math.round(m[5]+(y0+h)*s));
    for(let y=Y;y<E;y+=st){const u=(y-Y)/s+dy,o=a*s*(.21*Math.sin(u*1.9)+.17*Math.sin(u*3.7+1.3)+.1*Math.sin(u*.8+.5)),v=.12*a*s*Math.sin(u*2.6+2);t.drawImage(src.canvas,0,Math.max(0,y+v),W,st,o,y,W,st);}return t;};
  /* the box of a part on the canvas, in canvas dots, with room for its lines */
  const reach=(n,m,B)=>{if(n.hid||n.op<.004||NOPAINT[n.t])return B;if(n.m)m=mul(m,n.m);if(n.t==='g'||n.t==='svg'){for(const k of n.kids)reach(k,m,B);return B;}const s=n.s||style(n);let b;
    if(n.t==='text'){const z=parseFloat((/([\d.]+)px/.exec(s.font)||[0,10])[1]),w=(z*.75+s.ls)*n.e.textContent.length,x=num(n.e,'x'),y=num(n.e,'y');b=[x-w,y-z*1.2,x+w,y+z*.5];}else b=bb(n.g||geo(n));if(!b)return B;
    const sc=Math.sqrt(Math.max(m[0]*m[0]+m[1]*m[1],m[2]*m[2]+m[3]*m[3])),p=2+(s.k?(s.ns?s.w*D:s.w*sc)*(s.join==='miter'?2:.8):0);
    for(let i=0;i<4;i++){const x=b[i&1?2:0],y=b[i&2?3:1],u=m[0]*x+m[2]*y+m[4],v=m[1]*x+m[3]*y+m[5];if(u-p<B[0])B[0]=u-p;if(u+p>B[2])B[2]=u+p;if(v-p<B[1])B[1]=v-p;if(v+p>B[3])B[3]=v+p;}return B;};
  const frame=(n,m)=>{const t=n.m;n.m=null;const B=reach(n,m,[1/0,1/0,-1/0,-1/0]);n.m=t;const q=[Math.max(0,Math.floor(B[0])),Math.max(0,Math.floor(B[1])),Math.min(W,Math.ceil(B[2])),Math.min(H,Math.ceil(B[3]))];return q[2]>q[0]&&q[3]>q[1]?q:null;};
  const whole=n=>n.op<.93&&n.kids.length>1;   /* see-through as a whole: its parts must not shine through each other */
  /* small see-through groups (people behind glass, far workers) are all painted next to each other on one sheet, before the picture itself */
  const AT=document.createElement('canvas').getContext('2d');let ax=0,ay=0,ah=0,flat=0;const AW=()=>AT.canvas.width,sheet=()=>{ax=ay=ah=0;AT.setTransform(1,0,0,1,0,0);AT.globalAlpha=1;AT.clearRect(0,0,AT.canvas.width,AT.canvas.height);AT.__s=fresh();};
  const prep=(n,m)=>{if(n.hid||n.op<.004||NOPAINT[n.t]||!n.kids.length)return;if(n.m)m=mul(m,n.m);if(n.mask||n.filt)return;
    if(!whole(n)){for(const k of n.kids)prep(k,m);return;}
    const q=frame(n,m);n.tl=null;n.tk=clock;if(!q)return;const w=q[2]-q[0],h=q[3]-q[1];if(w>AW()/3||h>AT.canvas.height/3)return;if(ax+w>AW()){ax=0;ay+=ah;ah=0;}if(ay+h>AT.canvas.height)return;
    const o=n.op,t=n.m;n.op=1;n.m=null;flat++;AT.save();AT.setTransform(1,0,0,1,0,0);AT.beginPath();AT.rect(ax,ay,w,h);AT.clip();AT.__s=fresh();paint(AT,n,[m[0],m[1],m[2],m[3],m[4]-q[0]+ax,m[5]-q[1]+ay],1);AT.restore();AT.__s=fresh();flat--;n.op=o;n.m=t;n.tl=[ax,ay,w,h,q[0],q[1]];ax+=w;if(h>ah)ah=h;};
  const paint=(c,n,m,al)=>{if(n.hid||n.op<.004||NOPAINT[n.t])return;al*=n.op;if(n.m)m=mul(m,n.m);
    if(n.mask||n.filt||!flat&&whole(n)&&al>.004){if(c===main&&n.tk===clock&&!n.mask&&!n.filt){const t=n.tl;if(t){c.setTransform(1,0,0,1,0,0);alpha(c,al);c.drawImage(AT.canvas,t[0],t[1],t[2],t[3],t[4],t[5],t[2],t[3]);return;}}special(c,n,m,al);return;}
    let cl=null;if(n.clip){cl=clipPath(n.clip);if(cl){c.save();setM(c,m);c.clip(cl.p,cl.rule);}}
    if(n.t==='g'||n.t==='svg')for(const k of n.kids)paint(c,k,m,al);else shape(c,n,m,al);
    if(cl){c.restore();c.__s=fresh();}};
  /* a group that is see-through as a whole, masked or filtered is painted on its own first */
  const special=(c,n,m,al)=>{const op=n.op,ma=n.mask,fi=n.filt;const Q=fi?[0,0,W,H]:frame(n,m);if(!Q)return;let t=spare();n.op=1;n.mask=n.filt=null;const tr=n.m;n.m=null;paint(t,n,m,1);n.op=op;n.mask=ma;n.filt=fi;n.m=tr;
    if(fi){const f=byId.get(fi);if(f){const b=f.kids.find(q=>q.t==='feGaussianBlur'),d=f.kids.find(q=>q.t==='feDisplacementMap');if(d){const u=ripple(c,t,f,m);back(t);t=u;}else if(b)soft(c,t,parseFloat(b.e.getAttribute('stdDeviation'))||1);}}
    if(ma){const k=byId.get(ma);if(k){const q=spare();for(const j of k.kids)paint(q,j,m,1);t.setTransform(1,0,0,1,0,0);t.globalAlpha=1;t.globalCompositeOperation='destination-in';t.drawImage(q.canvas,0,0);t.globalCompositeOperation='source-over';back(q);}}
    c.setTransform(1,0,0,1,0,0);alpha(c,al);c.drawImage(t.canvas,Q[0],Q[1],Q[2]-Q[0],Q[3]-Q[1],Q[0],Q[1],Q[2]-Q[0],Q[3]-Q[1]);back(t,ma?null:Q);};
  /* ---- what has changed since the last picture ---- */
  let clock=0;const touch=n=>{n.hot=clock;for(let q=n;q;q=q.up){q.at=clock;}};
  let late=[];const obs=new MutationObserver(L=>{late.push(...L);})   /* changes between two pictures, a click for example, are kept for the next one */
    ;
  const redo=n=>{n.s=null;for(const k of n.kids)redo(k);};
  const change=()=>{const L=late.concat(obs.takeRecords());late=[];for(const r of L){const e=r.target;if(e===host){root=null;continue;}const n=e.__n;if(!n)continue;const a=r.attributeName;
      if(r.type==='childList')kids(n);else if(a==='transform'){if(n.cm!==clock){n.cm=clock;moved(n);}}else if(a==='style'){if(n.cs!==clock){n.cs=clock;dressed(n);}}
      else if(a==='clip-path'||a==='mask'||a==='filter')attrs(n);else if(a==='id')byId.set(e.id,n);else{n.g=null;if(a[0]==='s'||a[0]==='f')n.s=null;}
      if(n.at!==clock||n.hot!==clock)touch(n);if(n.df===undefined){let q=n;while(q&&!DEF[q.t])q=q.up;n.df=q||null;}
      if(n.df)for(let q=n.df;q;q=q.up)if(q.e.id&&DEF[q.t]&&q.cq!==clock){q.cq=clock;q.cp=null;grads.delete(q.e.id);uses(q.e.id);}}};
  const DEF={linearGradient:1,radialGradient:1,clipPath:1,mask:1,filter:1};
  const uses=id=>{const w=n=>{if(n.clip===id||n.mask===id||n.filt===id||n.s&&(n.s.f&&n.s.f.u===id||n.s.k&&n.s.k.u===id))touch(n);n.kids.forEach(w);};(root||[]).forEach(w);};
  let root=null;const roots=()=>{if(!root){root=[...host.children].map(node);}return root;};
  const layerM=n=>n.sl?mul([1,0,0,1,(n.sl[0]||0)*D,(n.sl[1]||0)*D],BM):BM;
  const top=(c,n)=>{if(n.hid||n.op<.004)return;if(n.t==='svg'||n.t==='SVG'){const m=layerM(n);if(n.op<.996)group(c,n,m);else for(const k of n.kids)paint(c,k,m,1);}
    else{c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(0,(n.cut||0)*D,W,H);c.clip();const a=n.op;for(const k of n.kids){const q=k.op;k.op=q*a;top(c,k);k.op=q;}c.restore();c.__s=fresh();}};
  const group=(c,n,m)=>{const t=spare();for(const k of n.kids)paint(t,k,m,1);c.setTransform(1,0,0,1,0,0);alpha(c,n.op);c.drawImage(t.canvas,0,0);back(t);};
  obs.observe(host,{attributes:true,childList:true,subtree:true});
  /* sharp on every screen: one dot of the canvas is one dot of the screen */
  const fit=()=>{D=Math.min(3,devicePixelRatio||1);const r=A.getBoundingClientRect(),M=base.getScreenCTM(),w=Math.round(A.clientWidth*D),h=Math.round(A.clientHeight*D);if(!M||!w||!h)return;PX=M.a;const cs=getComputedStyle(base),sn=v=>{v=parseFloat(v)||0;return Math.round(v)-v;};   /* a browser puts a picture on whole dots; do the same */
    BM=[M.a*D,0,0,M.d*D,(M.e-r.left+sn(cs.left))*D,(M.f-r.top+sn(cs.top))*D];if(w!==W||h!==H){W=cv.width=w;H=cv.height=h;SC.length=0;AT.canvas.width=Math.min(2048,Math.round(1024*D));AT.canvas.height=Math.min(1536,Math.round(640*D));}kept.forEach(o=>{if(o.c)o.c.canvas.width=o.c.canvas.height=0;});kept=new Map();main.__s=fresh();};
  /* ---- parts that stand still: neighbours that have not changed for a while are painted once on a picture of their own, and that is used until
     one of them moves. The list below is in painting order */
  const REST=40,FEW=10,KEEP=9;let kept=new Map(),stat={kept:0,made:0,shapes:0};
  const count=n=>{if(n.hid||n.op<.004||NOPAINT[n.t])return 0;if(!n.kids.length)return n.t==='g'?0:1;let c=0;for(const k of n.kids)c+=count(k);return c;};
  const list=(R)=>{const out=[],go=(n,m,h)=>{if(n.hid||n.op<.004||NOPAINT[n.t])return;h=Math.max(h,n.hot);
        if((n.t==='g'||n.t==='svg')&&!n.clip&&!n.mask&&!n.filt&&n.op>.996&&n.kids.length>1&&clock-n.at<REST){const M=n.m?mul(m,n.m):m;for(const k of n.kids)go(k,M,h);return;}
        out.push({n,m,last:Math.max(h,n.at)});};
    for(const n of R){if(n.t==='svg'&&n.op>.996)go(n,layerM(n),0);else if(!n.hid&&n.op>.003)out.push({n,m:null,last:clock});}return out;};
  let serial=1;const idOf=n=>n.no||(n.no=serial++);
  const draw=()=>{clock++;change();const L=list(roots()),runs=[];let run=null;stat.shapes=0;stat.made=0;
    for(const q of L){if(clock-q.last>=REST){if(!run)runs.push(run={k:'',L:[],c:0});run.k+=idOf(q.n)+'.'+q.last+' ';run.L.push(q);if(q.n.cc===undefined||q.n.cat!==q.last){q.n.cat=q.last;q.n.cc=count(q.n);}run.c+=q.n.cc;}else{run=null;runs.push(q);}}
    const big=runs.filter(q=>q.L&&q.c>=FEW).sort((a,b)=>b.c-a.c).slice(0,KEEP),use=new Set(big);let now=new Map();
    for(const q of big){const o=kept.get(q.k);if(o){now.set(q.k,o);kept.delete(q.k);}}
    const free=[...kept.values()].filter(o=>o.c).map(o=>o.c);
    for(const q of big){if(now.has(q.k)||stat.made>1)continue;stat.made++;const B=[1/0,1/0,-1/0,-1/0];for(const i of q.L)reach(i.n,i.m,B);const x=Math.max(0,Math.floor(B[0])),y=Math.max(0,Math.floor(B[1])),w=Math.min(W,Math.ceil(B[2]))-x,h=Math.min(H,Math.ceil(B[3]))-y;if(!(w>0&&h>0)){now.set(q.k,{w:0});continue;}
      const c=free.pop()||document.createElement('canvas').getContext('2d');if(c.canvas.width!==w||c.canvas.height!==h){c.canvas.width=w;c.canvas.height=h;}else{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,w,h);}c.__s=fresh();
      const f=spare();for(const i of q.L)paint(f,i.n,i.m,1);c.drawImage(f.canvas,x,y,w,h,0,0,w,h);back(f);now.set(q.k,{c,x,y,w,h});}
    free.forEach(c=>{c.canvas.width=c.canvas.height=0;});kept=now;stat.kept=kept.size;
    sheet();for(const q of runs){if(q.L){if(!kept.has(q.k))for(const i of q.L)prep(i.n,i.m);}else if(q.m)prep(q.n,q.m);}
    main.setTransform(1,0,0,1,0,0);main.globalAlpha=1;main.clearRect(0,0,W,H);main.__s=fresh();
    for(const q of runs){if(!q.L){if(q.m){paint(main,q.n,q.m,1);}else top(main,q.n);continue;}const o=use.has(q)&&kept.get(q.k);if(o){if(o.w){main.setTransform(1,0,0,1,0,0);alpha(main,1);main.drawImage(o.c.canvas,o.x,o.y);}}else for(const i of q.L)paint(main,i.n,i.m,1);}};
  /* a new scene is about to be drawn into the layers */
  const clear=()=>{grads.clear();byId.clear();root=null;host.querySelectorAll('.qrain').forEach(e=>e.remove());layers.forEach(l=>{l.replaceChildren();l.removeAttribute('style');l.__n=null;});obs.takeRecords();late=[];};
  return {layers,host,fit,clear,paint:draw,canvas:cv,info:()=>`kept ${stat.kept}`,stat:()=>stat,has:id=>byId.has(id),off(){obs.disconnect();cv.remove();}};
};
})();
