/* The building site behind the Fazlur Khan quote (index.html, section .q-khan).
   One function: QuoteSite(base, live, [left, right], sideBySide, [wordsTop, wordsBottom]) draws the scene into two SVG layers
   and returns its controls: tick, state, restore, reset, seek, easier. Everything is plain SVG and needs no library. */
window.QuoteSite=(()=>{
/* ============ a real site: RCC frame with steel X-braces, built in true sequence ============
   One number drives everything: c, the count of building cycles so far. In the time-lapse c runs fast
   (a floor every 0.7 s); it then eases down to real time (a lift every 20 s) and carries on. */
const NS='http://www.w3.org/2000/svg';
const mk=(p,tag,a)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;};
const cl=v=>Math.max(0,Math.min(1,v)),ss=v=>{v=cl(v);return v*v*(3-2*v);},mix=(a,b,k)=>a+(b-a)*k,n2=v=>v.toFixed(2);
const G=740,FH=680/19,NFL=18,X0=120,X1=280,BAY=40,TIER=6,XM=200;
const lvl=f=>G-f*FH,colW=f=>f<TIER?8:f<2*TIER?6.4:5;
const colX=(i,f)=>X0+i*BAY+(i===0?colW(f)/2:i===4?-colW(f)/2:0);
/* One cycle = one floor. In each cycle the crane works first (u 0 to 0.6) and only then is concrete pumped
   (u 0.68 to 1), so the two are never over the deck together.
   r rebar, m the placing boom, x a pair of brace halves, s the single strut, b blocks and panels, k concrete, - crane idle.
   Floors 0-4 are poured by the boom truck; from cycle 5 the pump, pipeline and placing boom take over. */
const PLAN='r----mx-rx-x-rx--xsx',LAPSE=PLAN.length-1,POURS=[22,25],DONE=26;
const kind=n=>n<0?'r':n<PLAN.length?PLAN[n]:n<DONE?'rbk'[(n-PLAN.length)%3]:'rb'[(n-DONE)%2];   /* real time: steel, blocks, concrete; after the last pour the pump rests */
const idles=q=>q==='-'||q==='k';
const PICK={r:46,x:46,s:46,m:46,b:62,k:46,'-':46},LOW={r:G-31,x:G-31,s:G-31,m:G-34,b:G-34};
const Fof=c=>{if(c<=0)return 0;const n=Math.floor(c),u=c-n;if(n>=LAPSE)return Math.min(20.3,LAPSE-.08+(c-LAPSE)*1.5);return Math.max(0,u<.68?n-.08+.52*u/.68:n+.44+.48*(u-.68)/.32);};   /* floors under way */
const deckAt=c=>Math.max(0,Math.min(NFL,Math.floor(Fof(c)-.2)));
const RATE=1.518,REAL=.05;                              /* cycles per second: time-lapse, real time */
const rate=t=>t<.8?.02:t<1.3?RATE*(t-.8)*2:t<13?RATE:t<17?RATE*Math.pow(REAL/RATE,(t-13)/4):REAL;

function scene(base,live,ext,side,words=[234,576]){
  const phone=innerWidth<821,xL=ext[0],xR=ext[1],A='#56C8F0',clear=side||words[1]<60;   /* clear: no words in front of the building */
  const ln=(p,d,o=.5,w=1,fill='none')=>mk(p,'path',{d,style:`stroke:${A};stroke-opacity:${o};stroke-width:${w};fill:${fill};stroke-linecap:round;stroke-linejoin:round`});
  const op=(e,v)=>{v=Math.round(v*50)/50;if(e.__o!==v){e.__o=v;e.style.opacity=v;}};
  const setD=(e,d)=>{if(e.__d!==d){e.__d=d;e.setAttribute('d',d);}};
  /* one wind for everything that hangs, flies or drifts: 0 still, 1 a strong gust */
  const wind=k=>cl(.36+.3*Math.sin(k*.21)+.2*Math.sin(k*.53+1)+.16*Math.sin(k*1.31+2));
  /* ---------- strokes that go soft behind the words ---------- */
  const defs=mk(base,'defs',{});
  const grad=(n,o)=>{const g=mk(defs,'linearGradient',{id:'sq'+n,gradientUnits:'userSpaceOnUse',x1:0,y1:0,x2:0,y2:800});
    (clear?[[0,1],[1,1]]:phone?[[0,1],[.31,1],[.37,.27],[.72,.27],[.78,1],[1,1]]:[[0,1],[.35,1],[.42,.42],[.67,.42],[.73,1],[1,1]]).forEach(([a,k])=>mk(g,'stop',{offset:a,'stop-color':A,'stop-opacity':o*k}));return `url(#sq${n})`;};
  const B=side?1.2:1,S={col:grad('c',.32*B),beam:grad('b',.22*B),slab:grad('s',.44*B),brace:grad('x',.86*B),cage:grad('g',.5*B),form:grad('f',.34*B),wall:grad('w',.28*B),thin:grad('t',.2*B)};
  const gl=(p,s,w,fill='none')=>mk(p,'path',{style:`stroke:${s};stroke-width:${w};fill:${fill};stroke-linejoin:round`});

  /* ---------- the sky: three soft days pass during the time-lapse, then it settles to night ---------- */
  {const g=mk(defs,'linearGradient',{id:'sky',x1:0,y1:0,x2:0,y2:1});[[0,0],[.45,.10],[.82,.34],[1,.55]].forEach(([a,q])=>mk(g,'stop',{offset:a,'stop-color':'#3f8fb8','stop-opacity':q}));
   const h=mk(defs,'radialGradient',{id:'sun'});[[0,.9],[.2,.4],[1,0]].forEach(([a,q])=>mk(h,'stop',{offset:a,'stop-color':'#dff5fd','stop-opacity':q}));}
  const sky=mk(base,'rect',{x:n2(xL-120),y:-320,width:n2(xR-xL+240),height:G+320,style:'fill:url(#sky);stroke:none'}),sun=mk(base,'circle',{r:46,style:'fill:url(#sun);stroke:none'});let day=0;
  const drawSky=c=>{const q=c/6.3;day=c>0&&c<18.9?Math.pow(Math.sin(Math.PI*(q%1)),1.4):0;op(sky,day*.62);op(sun,day*(phone?.35:.6));const a=q%1;sun.setAttribute('cx',n2(mix(xL+30,xR-60,a)));sun.setAttribute('cy',n2(G-110-(side?250:330)*Math.sin(Math.PI*a)));};

  /* ---------- a faint city, far behind ---------- */
  const city=mk(base,'g',{});{const R=i=>{const q=Math.sin(i*78.233+4.1)*43758.5;return q-Math.floor(q);};let d='',w='',x=xL,i=0;
    while(x<xR-8){const b=Math.min(xR-x,24+R(i)*34),far=Math.min(1,Math.abs(x+b/2-XM)/260),h=38+R(i+50)*(phone?70:58+92*far),t=R(i+90);d+=`M${n2(x)} ${G}V${n2(G-h)}`+(t<.25?`h${n2(b*.3)}v-9h${n2(b*.4)}v9h${n2(b*.3)}`:t<.42?`l${n2(b/2)} -10l${n2(b/2)} 10`:t<.55?`h${n2(b/2)}v-16v16h${n2(b/2)}`:`h${n2(b)}`)+`V${G}`;
      for(let q=0;q<5;q++)if(R(i*7+q)>.45)w+=`M${n2(x+4+R(i*3+q)*(b-8))} ${n2(G-10-R(i*5+q*2)*(h-18))}h1.6`;x+=b+R(i+30)*7;i++;}
    ln(city,d,.085,.8,'rgba(86,200,240,.014)');ln(city,w,.2,1.2);}

  /* ---------- the ground, edge to edge ---------- */
  const ground=ln(base,`M${xL} ${G}H${xR}`,.4,1.2),yard=mk(base,'g',{});
  const inR=(a,b)=>a>=xL+4&&b<=xR-4;
  const hoard=(a,b)=>{if(b-a<28)return;let d=`M${a} ${G-25}H${b}`;for(let x=a;x<=b+.1;x+=14)d+=`M${x} ${G}V${G-25}`;ln(yard,d+`M${a} ${G-21}H${b}`,.15,.8);};
  let gate=null;const gx=phone?null:Math.max(xL+58,-430);
  if(gx!==null){hoard(xL+2,gx-14);hoard(gx+48,Math.min(-120,gx+330));
    ln(yard,`M${gx-12} ${G}V${G-19}h11v19M${gx-9} ${G-15}h5v5h-5zM${gx-14} ${G-19}h15`,.42,.9,'#0a1218');      /* guard hut */
    ln(yard,`M${gx+4} ${G}v-12`,.5,1.6);ln(yard,`M${gx+44} ${G}v-9.6M${gx+42.4} ${G-12}v2.4h3.2v-2.4`,.5,1);gate=ln(live,'M0 0H40M8 -1.4v2.8M16 -1.4v2.8M24 -1.4v2.8M32 -1.4v2.8',.6,1);}
  if(inR(-330,-262))ln(yard,`M-330 ${G}v-26h66v26zM-330 ${G-13}h66${[...Array(8)].map((_,i)=>`M${-322+i*8} ${G}v-26`).join('')}`,.24,.8);           /* containers */
  /* floodlights: lit lamps, a soft halo, a beam and a pool of light on the ground */
  const beams=[],lights=[],rad=(id,o)=>{const g=mk(defs,'radialGradient',{id});[[0,o],[.35,o*.42],[1,0]].forEach(([a,q])=>mk(g,'stop',{offset:a,'stop-color':'#c4e8ff','stop-opacity':q}));};rad('fHalo',.75);rad('fPool',.34);
  const flood=(x,h,reach)=>{const y=G-h,d=Math.sign(reach),id='fBeam'+lights.length,g=mk(defs,'linearGradient',{id,gradientUnits:'userSpaceOnUse',x1:x,y1:y,x2:x+reach*.62,y2:G});[[0,.34],[.45,.13],[1,.02]].forEach(([a,q])=>mk(g,'stop',{offset:a,'stop-color':'#c4e8ff','stop-opacity':q}));
    const glow=mk(yard,'g',{});mk(glow,'path',{d:`M${x-8*d} ${y+3}L${x+8*d} ${y-3}L${x+reach} ${G}H${x+18*d}Z`,style:`fill:url(#${id});stroke:none`});mk(glow,'ellipse',{cx:x+reach*.56,cy:G,rx:Math.abs(reach)*.5,ry:5,style:'fill:url(#fPool);stroke:none'});
    ln(yard,`M${x} ${G}V${y+3}M${x-4} ${G}L${x} ${G-12}L${x+4} ${G}`,.45,1);mk(glow,'circle',{cx:x,cy:y,r:26,style:'fill:url(#fHalo);stroke:none'});
    [-6.5,0,6.5].forEach(q=>mk(yard,'rect',{x:x+q-2.7,y:y-2.8,width:5.4,height:5.6,transform:`rotate(${12*d} ${x} ${y})`,style:'fill:#f2fbff;stroke:#8fdcf8;stroke-width:.7'}));lights.push(glow);beams.push([Math.min(x+18*d,x+reach),Math.max(x+18*d,x+reach)]);};
  if(inR(-94,-62))flood(-78,88,185);else flood(xL+13,66,120);
  if(inR(470,500)&&!phone)flood(486,80,-150);if(inR(896,920)&&!phone)flood(908,74,120);

  /* steel yard: bending bench, racks of bar, braces waiting */
  ln(yard,`M330 ${G-9}H374M334 ${G}V${G-9}M370 ${G}V${G-9}M340 ${n2(G-10)}H372M344 ${n2(G-11.1)}H372`,.5,1);
  if(inR(392,430))ln(yard,`M388 ${G}v-16M${phone?426:470} ${G}v-16${[2,4,6,9,11,13].map(h=>`M384 ${G-h}H${phone?431:476}`).join('')}`,.34,.8);
  if(inR(496,650))ln(yard,[512,570,626].map(x=>`M${x} ${G}h4v-2h-4zM${x} ${G-6.6}h4v-2.4h-4z`).join(''),.42,.8,'#0f222c');if(inR(496,650))ln(yard,`M500 ${G-2}h140v-4.6h-140zM506 ${G-9}h140v-4.6h-140zM520 ${G}v-14M626 ${G}v-14`,.42,.9,'#0f222c');
  const E=(a,b)=>inR(a,b)&&!phone;
  if(E(660,704))ln(yard,`M660 ${G}V${G-24}L682 ${G-31}L704 ${G-24}V${G}M666 ${G-1}h9v-4h-9zM676 ${G-1}h9v-4h-9zM686 ${G-1}h9v-4h-9zM671 ${G-6}h9v-4h-9zM681 ${G-6}h9v-4h-9z`,.36,.9);  /* cement store */
  if(E(716,765)){let d='';for(let j=0;j<5;j++)for(let i=0;i<7-(j===4?2:0);i++)d+=`M${718+i*6.4} ${G-1-j*4.2}h5.8v-3.6h-5.8z`;ln(yard,d,.32,.8);}
  let win=null;if(E(812,874)){ln(yard,`M814 ${G-3}v-27h58v27zM812 ${G-30}h62M821 ${G-3}v-18h9v18M818 ${G}v-3M868 ${G}v-3M836 ${G-30}v-5h14v5`,.42,.9,'#0a1218');   /* site office, lights on */
    win=[838,855].map(x=>{const e=ln(yard,`M${x} ${G-22}h12v9h-12zM${x+6} ${G-22}v9`,.6,.9,'rgba(190,232,250,.30)');return e;});}
  if(E(518,642)){ln(yard,`M530 ${G}V${G-32}M630 ${G}V${G-32}M530 ${G-14}L540 ${G}M630 ${G-14}L620 ${G}`,.4,1);ln(yard,`M520 ${G-66}h120v34h-120z`,.6,1.1,'#0c1a22');            /* site board */
    [['GT PRASANTH ARVIND',G-51,8.6,.95,.7],['STRUCTURAL DESIGN ENGINEER',G-40,5.2,.75,.9]].forEach(([t,y,z,o,sp])=>{const e=mk(yard,'text',{x:580,y,'text-anchor':'middle',style:`font:600 ${z}px 'JetBrains Mono',monospace;letter-spacing:${sp*.5}px;fill:#cfeefb;fill-opacity:${o};stroke:none`});e.textContent=t;});}
  const dig=E(912,1046);if(dig)ln(yard,`M912 ${G}L934 ${G-17}L954 ${G}M946 ${n2(G-6.8)}L970 ${G-24}L994 ${G}M926 ${G-5}h.1M934 ${G-9}h.1M964 ${G-10}h.1M972 ${G-15}h.1M980 ${G-6}h.1M956 ${G-7}h.1`,.36,.9);   /* sand and aggregate */
  let flag=null;if(E(812,874)){ln(yard,`M826 ${G-30}V${G-58}`,.55,1);flag=ln(live,'',.8,.9,'rgba(86,200,240,.22)');}
  if(E(640,656))ln(yard,`M650 ${G-13}L645 ${G}M650 ${G-13}L655 ${G}M650 ${G-13}V${G}M647.5 ${G-16.4}h6v3h-6z`,.6,.9);                                              /* the surveyor's level */

  /* ---------- the frame, floor by floor: cage, shutter, pour, props and deck, slab steel, pour ---------- */
  const gB=mk(base,'g',{}),gC=mk(base,'g',{}),gW=mk(base,'g',{}),gX=mk(live,'g',{}),gT=mk(live,'g',{}),gFly=mk(live,'g',{}),gIn=mk(live,'g',{}),gOut=mk(live,'g',{});
  const cageD=(f,h0)=>{const y=lvl(f)-h0;let d='';for(let i=0;i<5;i++){const w=colW(f)-1.4,x=colX(i,f)-w/2;for(let j=0;j<3;j++)d+=`M${x+j*w/2} ${lvl(f)}V${y}`;for(let q=lvl(f)-2.4;q>y;){d+=`M${x} ${n2(q)}h${w}`;const e=lvl(f)-q;q-=e<9||e>FH-13?2.6:5.4;}}return d;};
  const floors=[];
  for(let f=1;f<=NFL;f++){const o={f,u:null,props:gl(gB,S.form,.8),beam:gl(gB,S.beam,.8,'#0a1218'),cage:gl(gC,S.cage,.7),col:gl(gC,S.col,.9,'#0c171e'),form:gl(gC,S.form,1,'rgba(86,200,240,.10)'),slab:gl(gC,S.slab,1.5),steel:gl(gC,S.cage,.8),bs:gl(gC,S.cage,.6),stair:gl(gB,S.thin,.8),rail:gl(gC,S.form,.7),wet:mk(gC,'path',{style:'fill:#9fdcf2;fill-opacity:.7;stroke:none'})};
    const a=lvl(f-1),b=lvl(f)+8.6;let p=`M${X0+3} ${b}H${X1-3}M${X0+3} ${b+2.2}H${X1-3}`;for(let x=X0+9;x<X1-6;x+=8)p+=`M${x} ${b}v2.2`;for(let x=X0+13;x<X1-8;x+=9)if([0,1,2,3,4].every(i=>Math.abs(colX(i,f-1)-x)>5))p+=`M${x} ${a}V${b}M${x-1.5} ${a-.5}h3`;o.props.setAttribute('d',p);
    o.cage.setAttribute('d',cageD(f-1,FH+6));
    let q='';for(let i=0;i<5;i++){const w=colW(f-1)+2.6;q+=`M${colX(i,f-1)-w/2} ${a}V${lvl(f)+8}h${w}V${a}${[5,10,15,20,25].map(q=>`M${n2(colX(i,f-1)-w/2)} ${n2(a-q)}h${n2(w)}`).join('')}M${n2(colX(i,f-1))} ${a}V${n2(lvl(f)+8)}M${n2(colX(i,f-1)-w/2-1.6)} ${n2(a-7.5)}h1.6M${n2(colX(i,f-1)-w/2-1.6)} ${n2(a-17.5)}h1.6`;}o.form.setAttribute('d',q);
    let r=`M${X0-3} ${lvl(f)-2.4}H${X1+3}`;for(let x=X0;x<X1;x+=5)r+=`M${x} ${lvl(f)-3.4}v2`;o.steel.setAttribute('d',r);
    let g=`M${X0+2} ${n2(lvl(f)+2)}H${X1-2}M${X0+2} ${n2(lvl(f)+6.6)}H${X1-2}`;for(let i=0;i<4;i++)for(let x=X0+i*BAY+5;x<X0+(i+1)*BAY-3;x+=(x-X0)%BAY<13||(x-X0)%BAY>26?2.6:5)g+=`M${n2(x)} ${n2(lvl(f)+2)}v4.6`;o.bs.setAttribute('d',g);   /* stirrups closer near the columns */
    {const m=(a+lvl(f))/2,sx=X0+BAY*2+7,ex=X0+BAY*3-9;let t=`M${sx} ${a}`,N=6,dx=(ex-sx)/N,dy=(a-m)/N;for(let i=0;i<N;i++)t+=`v${n2(-dy)}h${n2(dx)}`;const ld=n2(X0+BAY*3-colW(f-1)/2-ex);t+=`h${ld}M${ex} ${n2(m)}`;for(let i=0;i<N;i++)t+=`v${n2(-dy)}h${n2(-dx)}`;o.stair.setAttribute('d',t);}
    let h=`M${X0-3} ${n2(lvl(f)-9)}H${X1+3}M${X0-3} ${n2(lvl(f)-5)}H${X1+3}`;for(let i=0;i<=8;i++)h+=`M${X0-3+i*20.75} ${n2(lvl(f)-.5)}v-9`;o.rail.setAttribute('d',h);
    o.fresh=mk(gC,'path',{style:'fill:#bfeafb;stroke:none'});o.fcol=mk(gC,'path',{style:'fill:#bfeafb;stroke:none'});o.cp=[[gIn,[1,2,3]],[gOut,[0,4]]].map(([p,L])=>{const w=colW(f-1),t=lvl(f)+.9,b=lvl(f-1)-.8,bx=mk(p,'path',{style:'fill:#0c171e;stroke:none'}),ed=gl(p,S.col,.9);L.forEach(i=>{const x=colX(i,f-1)-w/2;bx.setAttribute('d',(bx.getAttribute('d')||'')+`M${n2(x)} ${n2(b)}V${n2(t)}h${w}V${n2(b)}z`);ed.setAttribute('d',(ed.getAttribute('d')||'')+`M${n2(x)} ${n2(b)}V${n2(t)}M${n2(x+w)} ${n2(b)}V${n2(t)}`);});return [bx,ed];}).flat();floors.push(o);}
  const setFloor=(o,u)=>{u=Math.max(-.01,Math.min(8,u));if(o.u===u)return;o.u=u;const f=o.f,a=lvl(f-1),y=lvl(f),w=colW(f-1);
    op(o.cage,u<=0?0:u<1?ss(u/.3):0);op(o.form,ss((u-.3)/.2)*(1-ss((u-.95)/.2)));
    const h=FH*ss((u-.55)/.35);let d='';if(h>.5)for(let i=0;i<5;i++){const x=colX(i,f-1)-w/2;d+=`M${n2(x)} ${n2(a)}V${n2(a-h)}h${w}V${n2(a)}`;}setD(o.col,d);
    op(o.props,ss((u-.85)/.25)*(1-ss((u-5.4)/.5)));
    const b=ss((u-1)/.3);setD(o.beam,b>0?`M${X0} ${n2(y+1)}H${n2(X0+(X1-X0)*b)}V${n2(y+7.5)}H${X0}Z`:'');
    op(o.steel,ss((u-1.2)/.2)*(1-ss((u-1.6)/.25)));
    op(o.bs,ss((u-1.02)/.12)*(1-ss((u-1.5)/.2)));op(o.stair,!side&&f>5&&f<14?0:ss((u-2.4)/.5));op(o.rail,.75*ss((u-1.9)/.3)*(1-ss((u-6.2)/.8)));
    const s=ss((u-1.45)/.35);{const wx=X0-5+(X1-X0+10)*s;setD(o.wet,s>.01&&s<.99?`M${n2(wx-16)} ${n2(y)}Q${n2(wx-5)} ${n2(y-5)} ${n2(wx+3)} ${n2(y)}Z`:'');}op(o.fcol,h>.5?.42*(1-ss((u-.95)/1.5)):0);if(u<2.6)setD(o.fcol,d);op(o.fresh,s>0?.5*(1-ss((u-1.85)/2)):0);if(u<4)setD(o.fresh,s>0?`M${X0} ${n2(y)}H${n2(X0+(X1-X0)*s)}V${n2(y+7.5)}H${X0}Z`:'');
    o.cp.forEach(e=>op(e,u>2.5?1:0));
    setD(o.slab,s>0?`M${X0-5} ${n2(y)}H${n2(X0-5+(X1-X0+10)*s)}`:'');};
  const scaf=[0,1,2,3,4].map(f=>{const a=lvl(f),b=lvl(f+1);return {f,e:gl(gB,S.form,.8)};});scaf.forEach(({f,e})=>{const a=lvl(f),b=lvl(f+1);e.setAttribute('d',`M103 ${a}V${b}M115 ${a}V${b}M103 ${b}H115M103 ${a-8}H115M103 ${a}L115 ${b}M103 ${a-FH/2}H115M115 ${b+5}h5`+(f===4?`M103 ${b}V${b-9}M115 ${b}V${b-9}M103 ${b-8}H115M103 ${b-4.4}H115`:''));});
  /* block walls going up behind the frame on the lower floors, one block at a time */
  const bwOf=(f,b)=>b===3?(X1-colW(f)-1-(X0+126))/6:b?4.9:3.4;
  const walls=[[1,3,5],[2,0,7],[3,1,10]].map(([f,b,at])=>({f,b,at,n:-1,extra:0,e:gl(gW,S.wall,.7,'rgba(86,200,240,.03)')}));
  const serv=[0,1,2,3,4].map(f=>{const y=lvl(f+1)+9,e=gl(gW,S.wall,.8,'#0a1218'),h=x=>`M${x} ${n2(y-1.4)}v2.4`;
    let d=`M132 ${y+1}h64v5.4h-64zM140 ${y+1}v5.4M154 ${y+1}v5.4M168 ${y+1}v5.4M182 ${y+1}v5.4${h(147)}${h(175)}M147 ${y+6.4}l-2 2.4h7l-2 -2.4z`;        /* air duct with a grille */
    const x1=X1-colW(f);d+=`M244 ${y+1}H${x1}v6.8H244zM244 ${y+3.6}H${x1}M244 ${y+5.6}H${x1}M250 ${n2(y-1.4)}V${y+1}M266 ${n2(y-1.4)}V${y+1}`;      /* pipe with the cable tray hung below it, in the end bay only */
    for(let x=248;x<x1-1;x+=4)d+=`M${x} ${y+5.6}v2.2`;e.setAttribute('d',d);return {f,e};});
  const wins=[[0,0],[0,1],[0,3],[1,0],[1,1],[2,1],[2,3],[3,0]].map(([f,b],i)=>{const x=X0+b*BAY+(b?5:15),w=b===3?26:b?30:20,y=lvl(f)-1.2,h=FH-18.6,g=mk(gW,'g',{});gl(g,S.slab,1,'rgba(120,215,250,.07)').setAttribute('d',`M${x} ${y}v${-h}h${w}v${h}z`);gl(g,S.slab,.8).setAttribute('d',`M${x+w/2} ${y}v${-h}M${x} ${y-h*.3}h${w}`);gl(g,S.thin,.8).setAttribute('d',`M${x+3} ${y-h*.45}l7 -8M${x+w/2+3} ${y-h*.42}l7 -9`);return {f,b,x,w,g,i};});
  const mid2=side?[[4,3],[5,0],[6,1],[7,3],[8,0],[9,1],[10,3],[11,0]].map(([f,b])=>{const e=gl(gW,S.wall,.7,'rgba(86,200,240,.03)'),x=X0+b*BAY+(b?6:15),bw=bwOf(f,b),y=lvl(f)-1;let d='';for(let j=0;j<7;j++)for(let i=0;i<6;i++)d+=`M${n2(x+i*bw)} ${n2(y-j*3.6)}h${n2(bw-.4)}v-3.2h-${n2(bw-.4)}z`;
    const q=b===3?1:3,dx=X0+q*BAY+8,cy=lvl(f+1)+10;e.setAttribute('d',d);if(f>4){const q2=gl(gW,S.wall,.7,'#0a1218'),L=q===3?X1-colW(f)-dx+2:26,x0=q===3?dx-2:dx;q2.setAttribute('d',`M${x0} ${cy}h${L}v4.6h${-L}zM${x0+8} ${cy}v4.6M${x0+17} ${cy}v4.6M${x0+4} ${cy-2.4}v2.4M${x0+21} ${cy-2.4}v2.4`);return {f,e,q2};}return {f,e};}):[];
  serv.forEach(q=>gW.appendChild(q.e));
  const setWall=(w,c)=>{const n=Math.floor(Math.max(0,Math.min(c,19)-w.at)*2.4+w.extra);const m=Math.min(42,Math.max(0,n));w.m=m;if(m===w.n)return;w.n=m;let d='';const x=X0+w.b*BAY+(w.b?6:15),bw=bwOf(w.f,w.b),y=lvl(w.f)-1;
    for(let i=0;i<m;i++){const r=Math.floor(i/6);d+=`M${n2(x+(i%6)*bw)} ${n2(y-r*3.6)}h${n2(bw-.4)}v-3.2h-${n2(bw-.4)}z`;}setD(w.e,d);};

  /* ---------- steel braces: the piece the crane brings is the piece that gets fixed ---------- */
  const barD=(L,h=2.3)=>`M${-L/2} ${-h}H${L/2}V${h}H${-L/2}Z`,pieces=[],plates=[];
  const lifts={6:[0,0],9:[0,1],11:[1,0],14:[1,1],17:[2,0],19:[2,1]};
  const plate=(x,y,n,d)=>{const g=mk(gX,'g',{});mk(g,'path',{d,transform:`translate(${x} ${y})`,style:`stroke:${S.brace};fill:#16323f;stroke-width:1`});if(d.startsWith('M-9 0')){}else{const sx=x<XM?1:-1,sy=d.includes('V-13')?-1:1;mk(g,'path',{d:[[-1.6,2.4],[2.4,2.4],[6.4,2.4],[-1.6,6.2],[-1.6,10],[2.8,6.2]].map(([a,b])=>`M${n2(x+a*sx)} ${n2(y+b*sy)}h.01`).join(''),style:'stroke:#dff5fd;stroke-opacity:.75;stroke-width:1.3;stroke-linecap:round'});}plates.push({g,n,x,y});};
  const later=[];
  Object.keys(lifts).map(Number).forEach(n=>{const [t,up]=lifts[n],ya=t?lvl(t*TIER)+4:G-4.8,yb=lvl((t+1)*TIER)+4,ym=(ya+yb)/2,xa=X0+4,xb=X1-4;
    const y0=up?ym:ya,y1=up?yb:ym;
    [[up?XM:xa,y0,up?xb:XM,y1],[up?XM:xb,y0,up?xa:XM,y1]].forEach((q,i)=>{const L=Math.hypot(q[2]-q[0],q[3]-q[1]);let ang=Math.atan2(q[3]-q[1],q[2]-q[0])*180/Math.PI;if(ang<-90)ang+=180;if(ang>90)ang-=180;
      pieces.push({n,i,L,x:(q[0]+q[2])/2,y:(q[1]+q[3])/2,ang,e:mk(gX,'path',{d:`M${n2(q[0])} ${n2(q[1])}`,style:`stroke:${S.brace};fill:#112834;stroke-width:1.1`}),q});});
    later.push(()=>{if(!up){{const b=t?0:4;plate(xa,ya,n,`M-4 ${b}V-13H3L11 -4V${b}Z`);plate(xb,ya,n,`M4 ${b}V-13H-3L-11 -4V${b}Z`);}plate(XM,ym,n,'M-9 0L-5 -8H5L9 0L5 8H-5Z');mk(plates[plates.length-1].g,'path',{d:[[-4,-4],[4,-4],[-4,4],[4,4],[-1.4,-1.8],[1.4,-1.8],[-1.4,1.8],[1.4,1.8]].map(([a,b])=>`M${XM+a} ${n2(ym+b)}h.01`).join(''),style:'stroke:#dff5fd;stroke-opacity:.75;stroke-width:1.3;stroke-linecap:round'});}
      else{{const b=t<2?0:-4;plate(xa,yb,n,`M-4 ${b}V13H3L11 4V${b}Z`);plate(xb,yb,n,`M4 ${b}V13H-3L-11 4V${b}Z`);}}});});
  later.forEach(f=>f());
  pieces.forEach(p=>{const [x0,y0,x1,y1]=p.q,nx=-(y1-y0)/p.L*2.3,ny=(x1-x0)/p.L*2.3;p.e.setAttribute('d',`M${x0+nx} ${y0+ny}L${x1+nx} ${y1+ny}L${x1-nx} ${y1-ny}L${x0-nx} ${y0-ny}Z`);
    p.fly=mk(gFly,'path',{d:barD(p.L),style:`stroke:${A};stroke-opacity:.8;fill:#112834;stroke-width:1.1`});});

  /* the single bright strut, tying the two legs of the top X just below its joint */
  const SY=226,SH=27,strutD=`M${-SH} -1.5H${SH}V1.5H${-SH}Z`,strutG=mk(gX,'g',{});
  [-1,1].forEach(q=>{const lx=XM+q*13.4;mk(strutG,'path',{d:`M${lx-4.5} ${SY-4.5}h9v9h-9z`,style:`stroke:${S.brace};fill:#16323f;stroke-width:1`});});
  mk(strutG,'path',{d:strutD,transform:`translate(${XM} ${SY})`,style:'fill:#7fd4f5;stroke:#7fd4f5;stroke-width:.4'});
  mk(strutG,'path',{d:[-1,1].map(q=>[[-2.6,-3],[2.6,-3],[-2.6,3],[2.6,3]].map(([a,b])=>`M${XM+q*13.4+a} ${SY+b}h.01`).join('')).join(''),style:'stroke:#dff5fd;stroke-opacity:.9;stroke-width:1.2;stroke-linecap:round'});
  const strutFly=mk(gFly,'path',{d:strutD,style:'fill:#7fd4f5;stroke:#7fd4f5;stroke-width:.4'});

  /* ---------- the unfinished top storey: one more column is poured with every bucket that arrives ---------- */
  const stubs=[0,1,2,3,4].map(i=>({i,h:-1,fm:gl(gT,S.form,1,'rgba(86,200,240,.12)'),c:gl(gT,S.col,.9,'#0c171e'),r:ln(gT,'',.6,.8),fr:mk(gT,'path',{style:'fill:#bfeafb;stroke:none'})}));
  /* which top column is being shuttered and poured: 2, 3, 4, then none */
  const pourAt=c=>{const j=POURS.findIndex(p=>c>p-1.3&&c<p+.92);return j<0?-1:2+j;};
  const setStub=(o,h)=>{h=Math.round(h*2)/2;if(o.h===h)return;o.h=h;const w=colW(NFL),x=colX(o.i,NFL)-w/2,y=lvl(NFL);setD(o.c,h?`M${x} ${y}V${y-h}h${w}V${y}`:'');
    let r='';for(let j=0;j<4;j++)r+=`M${n2(x+.4+j*(w-.8)/3)} ${n2(y-h)}v-${11+(j%2)*2.5}`;r+=`M${x-.6} ${n2(y-h-4)}h${w+1.2}M${x-.6} ${n2(y-h-7.5)}h${w+1.2}`;setD(o.r,r);
    setD(o.fm,`M${n2(x-1.6)} ${y}V${y-20.5}h${w+3.2}V${y}M${n2(x-1.6)} ${y-6}h${w+3.2}M${n2(x-1.6)} ${y-13}h${w+3.2}M${n2(x-1.6)} ${y-11}L${n2(x-8)} ${y}`);};

  /* ---------- crane: mast goes up first, then climbs with the building ---------- */
  const MX=305,JL=-12,crane=mk(live,'g',{}),mast=ln(crane,'',.3,.8),head=mk(crane,'g',{}),ties=[4,8,12,16].map(f=>({f,e:ln(crane,`M285 ${lvl(f)}H${MX-4}M285 ${lvl(f)}L${MX-4} ${lvl(f)+7}`,.36,.8)}));
  ln(live,`M${MX-9} ${G}v-5h18v5z`,.45,1,'#0c1a22');
  {let j=`M${JL} 0H352M${JL+6} -7H${MX-3.2}M${JL} 0L${JL+6} -7`;for(let x=JL+6,u=1;x<MX-6;x+=8,u=!u)j+=`M${x} ${u?-7:0}L${x+8} ${u?0:-7}`;ln(head,j,.5,.9);
   ln(head,`M${MX-4} 0L${MX} -36L${MX+4} 0M${MX} -36L95 -7M${MX} -36L346 0`,.42,.8);ln(head,'M333 0h15v14h-15z',.5,.9,'rgba(86,200,240,.14)');ln(head,`M${MX-11.5} 0v2M${MX-6.5} 0v2M${MX-5} 9.6h1.2`,.55,.9);ln(head,`M${MX-13} 2h8v10h-8zM${MX-13} 7h8`  ,.55,.9,'#0c1a22');mk(head,'circle',{cx:MX-9.4,cy:5.4,r:1.5,style:'fill:#dff5fd;fill-opacity:.9;stroke:none'});}
  const lamp=mk(head,'circle',{cx:MX,cy:-38,r:1.7,style:'fill:#dff5fd;stroke:none'});
  const jibY=c=>{const F=Fof(c);let s=4;for(let k=1;k<6;k++)s+=3*ss((F-(k*3-.5))/.5);return lvl(Math.min(NFL,s))-80;};
  let lastJ=null;const setMast=y=>{y=Math.round(y*4)/4;if(y===lastJ)return;lastJ=y;let m=`M${MX-4} ${G}V${y}M${MX+4} ${G}V${y}`;for(let q=G,s=1;q>y+4;q-=10,s=-s)m+=`M${MX-4*s} ${q}L${MX+4*s} ${Math.max(y,q-10)}`;for(let q=G-6;q>y+3;q-=4.4)m+=`M${MX-1.3} ${n2(q)}h2.6`;setD(mast,phone?m.replace(/M[\d.]+ [\d.]+h2\.6/g,''):m+`M${MX-1.3} ${G}V${y+2}M${MX+1.3} ${G}V${y+2}`);};

  /* ---------- hoist and safety net ---------- */
  const rail=ln(live,'',.22,.8),cage=mk(live,'g',{});ln(cage,'M-6.6 0h13.2v-20.6h-13.2zM-6.6 -20.6L6.6 -24L6.6 -20.6M-6.6 -8H-5.4M6.6 -8H5.4',.62,.9,'#0c1a22');mk(cage,'circle',{cx:0,cy:-18.6,r:1.1,style:'fill:#eafaff;stroke:none'});mk(cage,'path',{d:'M-6 0L-2 -19H2L6 0Z',style:'fill:#cfeefb;fill-opacity:.10;stroke:none'});
  const cargo=ln(cage,'',.85,.9,'rgba(86,200,240,.14)');let cargoIs=null;const cageF=mk(live,'g',{});ln(cageF,'M-6.6 0h13.2v-20.6h-13.2z',.7,.9);ln(cageF,'M-6.6 -8.2h13.2M-2.2 0v-8.2M2.2 0v-8.2',.34,.7);
  const door=ln(cageF,'M-6.6 0V-15M-4.9 0V-15M-6.6 -3L-4.9 -6M-6.6 -8L-4.9 -11',.85,.8);
  const net=ln(live,`M${X0-5} 0l-15 -9M${X0-3} -9h-17M${X0-9} -2.4v-6.6M${X0-13} -4.8v-4.2M${X0-17} -7.2v-1.8`,.4,.8);

  const jobs=[],pace=(t,a,b,sp,wait)=>{const T=(b-a)/sp,C=2*(T+wait);t=((t%C)+C)%C;return t<T?[a+sp*t,1,1]:t<T+wait?[b,1,0]:t<2*T+wait?[b-sp*(t-T-wait),-1,1]:[a,-1,0];};
  /* forklift: blocks from the stack to the store and back */
  if(E(700,780)){const g=mk(live,'g',{style:'opacity:.68'});ln(g,'M-9 -4H6V-10H1L-1 -17H-9ZM-9 -17V-4M8 -1V-20M9.6 -1V-20',.62,.9,'#0c1a22');mk(g,'circle',{cx:-4.6,cy:-13.2,r:1.5,style:'fill:#dff5fd;stroke:none'});ln(g,'M-6 -2.4m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0M1 -2.4a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0',.7,.9,'#0a1218');
    const fk=mk(g,'g',{});ln(fk,'M9.6 0H20',.7,1);const pal=ln(fk,'M11 -1h4v-3h-4zM15.4 -1h4v-3h-4zM13 -4.6h4v-3h-4z',.65,.8,'rgba(86,200,240,.12)');
    jobs.push(k=>{const [x,dir,m]=pace(k,704,738,9,2.6);void m;const T=W.trucks.some(T=>T.a<x+20&&T.b>x-20);g.__f=(g.__f===undefined?1:g.__f)+((T?.35:1)-(g.__f===undefined?1:g.__f))*.12;g.style.opacity=n2(.68*g.__f);g.setAttribute('transform',`translate(${n2(x)} ${G}) scale(${dir} 1)`);op(pal,dir>0?0:1);fk.setAttribute('transform',`translate(0 ${n2(-2-1.4*Math.sin(k*.5))})`);});}
  /* excavator working the sand heap */
  if(dig){const g=mk(live,'g',{transform:`translate(1016 ${G})`,style:'opacity:.68'});ln(g,'M-14 -1H14Q17 -3.5 14 -6H-14Q-17 -3.5 -14 -1ZM-10 -3.5h.1M-4 -3.5h.1M2 -3.5h.1M8 -3.5h.1',.62,1,'#0a1218');ln(g,'M-10 -7V-13H-9L-7 -22H2V-13H15V-7ZM-6.6 -14H0V-20H-5.4Z',.62,1,'#0c1a22');mk(g,'circle',{cx:-2.4,cy:-17,r:1.5,style:'fill:#dff5fd;stroke:none'});
    const arm=ln(g,'',.72,1.6),bk=ln(g,'M0 0L-5 1.5L-6 6.5L0 6.5L2 2Z',.7,.9,'#16323f');
    jobs.push(k=>{const u=(k/9)%1,K=[[0,-40,-20,20],[.16,-44,-13,-10],[.34,-34,-8,-70],[.5,-38,-32,-80],[.68,-52,-32,-80],[.8,-54,-28,30],[1,-40,-20,20]];let i=0;while(u>K[i+1][0])i++;const q=ss((u-K[i][0])/(K[i+1][0]-K[i][0])),X=mix(K[i][1],K[i+1][1],q),Y=mix(K[i][2],K[i+1][2],q),R=mix(K[i][3],K[i+1][3],q);
      const px=-6,py=-13,a=32,b=26,dx=X-px,dy=Y-py,D=Math.min(a+b-.5,Math.hypot(dx,dy)),th=Math.atan2(dy,dx),al=Math.acos((a*a+D*D-b*b)/(2*a*D)),ex=px+a*Math.cos(th+al),ey=py+a*Math.sin(th+al);
      arm.setAttribute('d',`M${px} ${py}L${n2(ex)} ${n2(ey)}L${n2(X)} ${n2(Y)}M${px+3} ${py-1}L${n2(mix(px,ex,.6))} ${n2(mix(py,ey,.6))}`);bk.setAttribute('transform',`translate(${n2(X)} ${n2(Y)}) rotate(${n2(R)})`);});}

  /* ---------- trucks: in at the gate on the left, out on the right ---------- */
  const lorries=mk(live,'g',{});
  {const g=mk(defs,'linearGradient',{id:'tBeam',gradientUnits:'userSpaceOnUse',x1:0,y1:0,x2:56,y2:0});[[0,.42],[.4,.14],[1,0]].forEach(([a,q])=>mk(g,'stop',{offset:a,'stop-color':'#c4e8ff','stop-opacity':q}));}
  const fx=(g,len)=>{mk(g,'path',{d:'M0 -9.4L56 -17V-.4H6L0 -6.4Z',style:'fill:url(#tBeam);stroke:none'});mk(g,'circle',{cx:0,cy:-8,r:7,style:'fill:url(#fHalo);stroke:none'});const tail=mk(g,'circle',{cx:-len+3,cy:-10,r:1.3,style:'fill:#dff5fd;stroke:none'}),puff=[0,1,2,3].map(()=>mk(g,'circle',{r:1,style:`fill:${A};fill-opacity:.22;stroke:none`})),dust=[0,1,2,3,4].map(()=>mk(g,'circle',{r:1,style:'fill:#a9d9ee;fill-opacity:.16;stroke:none'}));ln(g,'M-22 -9V-33l-1.6 -1.4',.6,1.2);
    return (k,v)=>{op(tail,k%.9<.45?1:.15);puff.forEach((p,i)=>{const q=(k*.55+i/4)%1;p.setAttribute('cx',n2(-24-q*(3+v*.5)+q*q*(g.__dir||1)*14*wind(k)));p.setAttribute('cy',n2(-35-q*13));p.setAttribute('r',n2(1+q*3.4));op(p,1-q);});dust.forEach((p,i)=>{const q=(k*1.1+i/5)%1;p.setAttribute('cx',n2(-len+8-q*(9+v*.6)+i*3+q*(g.__dir||1)*9*wind(k)));p.setAttribute('cy',n2(-1.4-q*5));p.setAttribute('r',n2(1+q*3.6));op(p,(1-q)*cl(v/14));});};};
  const wheels=(g,xs)=>xs.map(x=>{const w=mk(g,'g',{transform:`translate(${x} -4.6)`});mk(w,'circle',{cx:0,cy:0,r:4.6,style:`fill:#0a1218;stroke:${A};stroke-opacity:.7;stroke-width:1.1`});const s=mk(w,'path',{d:'M-2.6 0H2.6M0 -2.6V2.6',style:`stroke:${A};stroke-opacity:.6;stroke-width:.8`});return s;});
  const cab=g=>{mk(g,'circle',{cx:-11.6,cy:-20,r:1.6,style:'fill:#dff5fd;stroke:none'});ln(g,'M-.4 -9v3',.9,1.4);return ln(g,'M-21 -6V-29H-8L-2 -18L0 -16V-6ZM-17 -26H-9.4L-4.6 -17.6H-17Z',.62,1,'rgba(12,26,34,.85)');};
  const fleet=[0,1].map(()=>{const truck={};
  {const g=mk(lorries,'g',{});cab(g);ln(g,'M-110 -9H-22M-110 -12H-24V-9H-110ZM-108 -12v-7M-26 -12v-7',.6,1,'#0c1a22');
    const bar=ln(g,'M-80 -13.4H-52M-81 -15H-53M-79 -16.6H-51M-80 -18.2H-52M-84 -12v-8M-48 -12v-8',.65,.9),steel=mk(g,'g',{});[0,1].forEach(i=>mk(steel,'path',{d:barD(134),transform:`translate(-66 ${-15-i*5})`,style:`stroke:${A};stroke-opacity:.8;fill:#112834;stroke-width:1`}));
    const sb=mk(g,'path',{d:strutD,transform:'translate(-66 -24)',style:'fill:#7fd4f5;stroke:none'});truck.t={sb,g,w:wheels(g,[-12,-32,-88,-99]),len:112,fx:fx(g,112),bar,steel};}
  {const g=mk(lorries,'g',{});cab(g);ln(g,'M-92 -8H-20',.6,1.6);ln(g,'M-26 -13L-34 -30L-62 -33L-82 -24V-17L-60 -11Z',.65,1,'#0f222c');const st=ln(g,'',.5,.9);ln(g,'M-82 -26L-90 -29M-84 -18L-94 -12L-96 -9M-80 -8V-17M-30 -8V-14',.6,1);truck.k={g,w:wheels(g,[-12,-62,-74]),len:96,fx:fx(g,96),st};}
  {const g=mk(lorries,'g',{});cab(g);ln(g,'M-78 -9H-22M-78 -12H-24M-78 -12v-9M-24 -12v-9M-78 -16H-24',.6,1,'#0c1a22');let d='';for(let r=0;r<2;r++)for(let i=0;i<3;i++)d+=`M${-58+i*5.4} ${-13-r*3.8}h5v-3.3h-5z`;const bl=ln(g,d,.7,.8,'rgba(86,200,240,.12)');truck.b={g,w:wheels(g,[-12,-58,-68]),len:80,fx:fx(g,80),bl};}
    /* the body sits on springs above the wheels: it sinks under a load and dips when braking */
    Object.values(truck).forEach(T=>{const bd=mk(T.g,'g',{}),wh=T.w.map(q=>q.parentNode);[...T.g.children].forEach(e=>{if(e!==bd&&!wh.includes(e))bd.appendChild(e);});T.g.insertBefore(bd,wh[0]);T.bd=bd;T.sag=0;T.pit=0;T.load=0;T.vs=0;});
    return truck;});
  const conc=mk(live,'g',{});live.insertBefore(conc,lorries);
  /* stationary pump, pipeline up the building, and the pulses that run along it */
  const pumpG=mk(conc,'g',{});ln(pumpG,`M77 ${G-13}H88L86 ${G-6}H79ZM88 ${G-11}H102V${G-3}H86M91 ${G-11}v-3h6v3M99 ${G-14}v3`,.7,1,'#0f222c');[84,98].forEach(x=>ln(pumpG,`M${x+2.2} ${G-2.4}a2.2 2.2 0 1 0 -4.4 0a2.2 2.2 0 1 0 4.4 0`,.7,1,'#0a1218'));const piston=ln(pumpG,'',.95,1.5,'none');
  const pipeO=mk(live,'path',{style:`stroke:${S.brace};stroke-width:3.4;fill:none;stroke-linejoin:round`}),pipeI=mk(live,'path',{style:'stroke:#10242e;stroke-width:1.7;fill:none;stroke-linejoin:round'}),clamps=mk(live,'path',{style:`stroke:${S.brace};stroke-width:1.1;fill:none`}),pulse=mk(live,'path',{style:'stroke:#e6f8ff;stroke-width:2.5;fill:none;stroke-linecap:round'});
  [pipeO,pipeI,clamps,pulse].forEach(e=>live.insertBefore(e,conc));
  /* boom pump truck for the first floors */
  const btruck=mk(conc,'g',{transform:`translate(108 ${G})`});cab(btruck);ln(btruck,'M-96 -9H-22M-96 -12.5H-23V-9H-96ZM-92 -9L-97 0h4M-34 -9L-30 0h4M-96 -12.5L-98 -17H-88L-90 -12.5M-34 -12.5V-17H-20V-12.5',.65,1,'#0c1a22');wheels(btruck,[-12,-66,-78]);
  /* folding arms */
  const armOf=(ws)=>{const g=mk(live,'g',{}),seg=ws.map(w=>[mk(g,'path',{style:`stroke:${A};stroke-opacity:.9;stroke-width:${w};fill:none;stroke-linecap:round`}),mk(g,'path',{style:`stroke:#10242e;stroke-width:${n2(w-1.3)};fill:none;stroke-linecap:round`})]),pin=mk(g,'path',{style:'stroke:#e6f8ff;stroke-width:1.9;fill:none;stroke-linecap:round'}),hose=mk(g,'path',{style:`stroke:${A};stroke-opacity:.95;stroke-width:2;fill:none;stroke-linecap:round`});return {g,seg,pin,hose};};
  const reach=(p0,tgt,lens,seed)=>{const p=[p0,...seed];const N=lens.length;for(let it=0;it<18;it++){p[N]=tgt.slice();for(let i=N-1;i>=0;i--){const dx=p[i][0]-p[i+1][0],dy=p[i][1]-p[i+1][1],D=Math.hypot(dx,dy)||1;p[i]=[p[i+1][0]+dx*lens[i]/D,p[i+1][1]+dy*lens[i]/D];}p[0]=p0.slice();for(let i=0;i<N;i++){const dx=p[i+1][0]-p[i][0],dy=p[i+1][1]-p[i][1],D=Math.hypot(dx,dy)||1;p[i+1]=[p[i][0]+dx*lens[i]/D,p[i][1]+dy*lens[i]/D];}}return p;};
  /* e: 0 folded, 1 at the target. Every joint turns, so the arm unfolds instead of fading in */
  const poseArm=(arm,p0,tgt,lens,seed,fold,e,hang)=>{const q=reach(p0,tgt,lens,seed),pts=[p0.slice()];for(let i=0;i<lens.length;i++){const a=Math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0]);const back=fold[i]>1,a1=back&&a>Math.PI/2?a-2*Math.PI:a,f0=back?-Math.PI:0,en=[ss((e-.24)/.4),ss(e/.5),ss((e-.45)/.55),ss((e-.45)/.4)][i],b=f0+(a1-f0)*en,l=pts[i];pts.push([l[0]+Math.cos(b)*lens[i],l[1]+Math.sin(b)*lens[i]+(1-e)*(i<3?-2.3:0)]);}
    arm.seg.forEach((s2,i)=>s2.forEach(z=>z.setAttribute('d',`M${n2(pts[i][0])} ${n2(pts[i][1])}L${n2(pts[i+1][0])} ${n2(pts[i+1][1])}`)));arm.pin.setAttribute('d',pts.slice(0,-1).map(z=>`M${n2(z[0])} ${n2(z[1])}h.01`).join(''));const t=pts[pts.length-1];S0.low=Math.max(...pts.map(z=>z[1]));S0.high=Math.min(...pts.map(z=>z[1]));{const q=W.k-(W.offAt===undefined?-99:W.offAt),sw=W.flow?.35*Math.sin(W.k*23):q<9?3.6*Math.exp(-q*.5)*Math.sin(q*3.1):0,w=(wind(W.k)-.36)*1.6*Math.sin(W.k*1.3)*(W.real?1:0);arm.hose.setAttribute('d',`M${n2(t[0])} ${n2(t[1])}q${n2(1.2*(1-e)*4)} ${n2(hang*.5)} ${n2(sw+(W.flow?0:w))} ${n2(hang-Math.abs(sw)*.2)}`);}return t;};
  const armA=armOf([4.4,3.8,3.2,2.6]),armB=armOf([4.2,3.6,3,2.4]),boomMast=mk(live,'g',{});live.insertBefore(boomMast,armB.g);ln(boomMast,'M-3 0V30M3 0V30M-3 0L3 7.5L-3 15L3 22.5L-3 30M-6 30H6M-5 0H5',.8,1,'none');
  const flowD=ln(live,'',.95,1.5),washD=ln(live,'',.8,.9);
  fleet.forEach(q=>conc.appendChild(q.k.g));
  const streak=ln(live,'',.55,1.1);live.insertBefore(streak,lorries);
  const PARK=112,inX=xL-30,outX=xR+140;
  const trips=c=>{const a=[];for(let n=Math.max(LAPSE,Math.floor(c)-1);n<=Math.floor(c)+1;n++)if(c>n-.4&&c<n+1.6&&kind(n)!=='-')a.push([n,n,kind(n)]);return a;};

  /* ================= people: jointed figures that act out small scripts =================
     A pose is [hipX, hipUp, lean, nearFootX, nearFootUp, farFootX, farFootUp, nearHandX, nearHandUp, farHandX, farHandUp, headTilt].
     Knees and elbows are solved from it, and every change of pose is eased, so nobody snaps or glides. */
  const SCALE=1.06,men=mk(live,'g',{}),menB=mk(live,'g',{}),crew=[],TORSO=5.6;
  const sh=(hx,hy,l)=>[hx+TORSO*Math.sin(l),hy+TORSO*Math.cos(l)];
  const P=(hx,hy,l,nf,ff,nh,fh,tilt=0)=>{const s=sh(hx,hy,l);nh=nh||[s[0]+.9,s[1]-5.5];fh=fh||[s[0]-.7,s[1]-5.5];return [hx,hy,l,nf[0],nf[1],ff[0],ff[1],nh[0],nh[1],fh[0],fh[1],tilt];};
  const joint=(ax,ay,bx,by,a,b,q)=>{let dx=bx-ax,dy=by-ay,D=Math.hypot(dx,dy)||.01;const M=a+b-.02;if(D>M){dx*=M/D;dy*=M/D;D=M;}const m=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-m*m));return [ax+dx*m/D+q*dy*h/D,ay+dy*m/D-q*dx*h/D,ax+dx,ay+dy];};
  /* ---- pose library ---- */
  const FT=[[1.3,0],[-1.2,0]];
  const idle=(t,nh,fh,tilt=0,l=.03)=>P(.12*Math.sin(t*.9),7.25+.06*Math.sin(t*1.7),l,FT[0],FT[1],nh,fh,tilt);
  const STR=11.4;
  const gait=(d,o={})=>{const f=p=>{p=((p%1)+1)%1;return p<.6?[3.35-6.7*p/.6,p>.48?(p-.48)*7:0]:(q=>[-3.35+6.7*ss(q),.84*(1-q)+1.9*Math.sin(Math.PI*q)])((p-.6)/.4);};const p=d/STR,n=f(p),q=f(p+.5),l=o.lean===undefined?.1:o.lean,s=sh(0,6.95,l),a=Math.sin(p*6.283);
    const nh=o.nh?[s[0]+o.nh[0],s[1]+o.nh[1]]:[s[0]-a*3.1+.7,s[1]-5.2+Math.abs(a)*.7],fh=o.fh?[s[0]+o.fh[0],s[1]+o.fh[1]]:[s[0]+a*3.1+.7,s[1]-5.2+Math.abs(a)*.7];
    return P(0,6.95-.28*Math.cos(p*12.566),l,n,q,nh,fh,o.tilt||0);};
  const HOLD={panel:{lean:-.04,nh:[3,-3.4],fh:[2.4,-5.2]},trowelm:{lean:.16,nh:[3.4,-4.6],fh:[3,-4.8]},long:{lean:-.05,nh:[2.6,.7],fh:[-1,-4.6]},sbars:{lean:-.06,nh:[2.6,.7],fh:[-1,-4.6]},bars:{lean:-.06,nh:[2.6,.7],fh:[-1,-4.6]},plank:{lean:-.04,nh:[2.4,.7],fh:[-1,-4.6]},block:{lean:-.13,nh:[3.4,-3.6],fh:[3.2,-3.8]},stack:{lean:-.2,nh:[3.6,-5],fh:[3.2,-5.2]},barrow:{lean:.24,nh:[2.4,-5.2],fh:[2,-5.2]},paper:{lean:.06,nh:[3.2,-2.4]},roll:{lean:.05,nh:[2,-3]}};
  const squat=t=>{const w=Math.sin(t*7)*.5,q=Math.sin(t*3.1)*.5;return P(-1.9,3.1+.12*Math.sin(t*1.3),.72,[1.5,0],[-.8,.2],[4.6+w,1.7+q],[5.2-w*.6,1.3],.35);};
  const kneel=(nh,fh,l=.32,tilt=.25)=>P(-.6,3.95,l,[2.7,0],[-4.4,.35],nh,fh,tilt);
  const stoop=(r,h=.9)=>{const k=ss(r);return P(-1.5*k,mix(7.25,5.7,k),mix(.03,1.38,k),[1.5,0],[-1.4,0],[mix(1,4.8,k),mix(7.4,h,k)],[mix(-.6,4.2,k),mix(7.4,h,k)],.2*k);};
  const wipe=t=>idle(t,[2.4,14.6+.3*Math.sin(t*6)],null,-.1),drink=t=>idle(t,[2.7,14.2],[-1.4,8],-.42,-.08),point=(t,up=1)=>idle(t,[6.4,11.6+up*2.2+.2*Math.sin(t*3)],[-1.6,8.2],-.12*up),wave=t=>idle(t,[2.6+1.7*Math.sin(t*7),18.4],null,-.35),hips=t=>idle(t,[1.6,8.1],[-1.6,8.1],-.18),talk=t=>idle(t,[3.4+Math.sin(t*2.7),10.6+1.5*Math.sin(t*1.9)],[-.8,7.5],.05*Math.sin(t*1.3)),up=t=>idle(t,null,null,-.45,-.05);
  const sit=(t,cup)=>P(0,4.3,-.04,[4.4,0],[3.6,0],cup?[2.5,12.2]:[3.7,8.2],[2.6,6.1],cup?-.3:0);

  /* ---- what is in their hands ---- */
  const blockAt=(x,y)=>`M${n2(x-2.4)} ${n2(-y+1.6)}h4.9v-3.2h-4.9z`;
  const flex=(x0,x1,y,a,q=1)=>{const b=q*(.8+.5*Math.sin((a.dist||0)*1.1+x0)*(a.going?1:.15));return `M${n2(x0)} ${n2(y+b)}Q${n2((x0+x1)/2)} ${n2(y-b)} ${n2(x1)} ${n2(y+b)}`;};
  const TOOL={sbars:(s,h,a)=>flex(s[0]-8,s[0]+9,-s[1]-1.1,a,.5)+flex(s[0]-8.6,s[0]+8.4,-s[1]-2.1,a,.5)+flex(s[0]-7.6,s[0]+9.4,-s[1]-3,a,.5),bars:(s,h,a)=>flex(s[0]-12,s[0]+14,-s[1]-1.1,a)+flex(s[0]-13,s[0]+13,-s[1]-2.1,a)+flex(s[0]-11.5,s[0]+14.5,-s[1]-3,a),plank:(s,h,a)=>flex(s[0]-8,s[0]+10,-s[1]-.8,a)+flex(s[0]-8,s[0]+10,-s[1]-2.3,a),stack:(s,h)=>blockAt(h[0]+.4,h[1])+blockAt(h[0]+.4,h[1]+3.6)+blockAt(h[0]+.4,h[1]+7.2),block:(s,h)=>blockAt(h[0]+.6,h[1]),
    barrow:(s,h,a)=>{const q=a.tip||0,c=Math.cos(q),w=Math.sin(q),X=12.6,Y=-1.9,R=(x,y)=>`${n2(X+(x-X)*c-(y-Y)*w)} ${n2(Y+(x-X)*w+(y-Y)*c)}`;return `M${R(2.2,-7.4)}L${R(7,-5.8)}L${R(14.6,-5.8)}L${R(12.4,-2)}L${R(8,-2)}L${R(7,-5.8)}M${n2(X+1.6)} ${Y}a1.6 1.6 0 1 0 -3.2 0a1.6 1.6 0 1 0 3.2 0`;},
    hammer:(s,h,a)=>{const r=a.swing||0;return `M${n2(h[0])} ${n2(-h[1])}l${n2(3.2*Math.cos(r))} ${n2(-3.2*Math.sin(r))}m${n2(-1.2*Math.sin(r))} ${n2(-1.2*Math.cos(r))}l${n2(2.4*Math.sin(r))} ${n2(2.4*Math.cos(r))}`;},
    trowel:(s,h)=>`M${n2(h[0])} ${n2(-h[1])}l1.2 .5l2.6 -.9v1.5z`,rake:(s,h,a)=>`M${n2(h[0]-2)} ${n2(-h[1]-1.5)}L${n2(h[0]+6)} -.4M${n2(h[0]+4.6)} -.3h3`,cup:(s,h)=>`M${n2(h[0]+.2)} ${n2(-h[1]-.9)}h1.7v1.9h-1.7z`,bottle:(s,h)=>`M${n2(h[0])} ${n2(-h[1])}l-1.4 -2.2`,panel:(s,h,a)=>{const x=h[0]-.6,y=-h[1]+(a.pdy||0);return `M${n2(x)} ${n2(y-6)}h6.4v12h-6.4zM${n2(x)} ${n2(y-2)}h6.4M${n2(x)} ${n2(y+2)}h6.4M${n2(x+3.2)} ${n2(y-6)}v12`;},trowelm:(s,h,a)=>{const t=(W.k*26)%2<1?1:-1;return `M${n2(h[0])} ${n2(-h[1])}L${n2(h[0]+7)} -3.4M${n2(h[0]+4.6)} -3.4h4.8v-2.6h-4.8zM${n2(h[0]+2)} -1.1h10M${n2(h[0]+3)} -2.4a4 1.4 0 0 1 8 0M${n2(h[0]+7-3*t)} -.4h2`;},vib:(s,h)=>`M${n2(h[0])} ${n2(-h[1])}L${n2(h[0]+3)} -25.6L${n2(h[0]+5.4)} -23M${n2(h[0])} ${n2(-h[1])}Q${n2(h[0]-3)} -4 -6 -.6H-12`,long:(s,h,a)=>flex(-33,s[0]+5,-s[1]-.8,a,1.6)+flex(-34,s[0]+4,-s[1]-1.9,a,1.6)+flex(-32,s[0]+5,-s[1]-3,a,1.6),rod:(s,h)=>`M${n2(h[0])} ${n2(-h[1]-3)}V${n2(-h[1]+7)}`,drill:(s,h)=>`M${n2(h[0]-1)} ${n2(-h[1])}h3v1.8M${n2(h[0]+2)} ${n2(-h[1])}h2.6`,paper:(s,h)=>`M${n2(h[0]-.6)} ${n2(-h[1]+.8)}l5 -1.6l.8 -4l-5 1.5z`,roll:(s,h)=>`M${n2(h[0]-.2)} ${n2(-h[1]+2.4)}l.9 -7.4h1.3l-.9 7.4z`,torch:(s,h)=>`M${n2(h[0])} ${n2(-h[1])}l3 .7`,radio:(s,h)=>`M${n2(h[0])} ${n2(-h[1]-1)}v2.2M${n2(h[0]+.5)} ${n2(-h[1]-1)}v-1.8`};

  const quiet=a=>!side&&a.y<lvl(5.5)&&a.y>lvl(13);
  let t=0,c=-.6,k=0;
  const flat=a=>{const q=(G-a.y)/FH;return Math.abs(q-Math.round(q))<.02;};
  const holdAt=(a,t,tilt=0,l=.03)=>{const h=HOLD[a.tool],q=sh(0,7.25,l);return h?idle(t,[q[0]+h.nh[0],q[1]+h.nh[1]],h.fh?[q[0]+h.fh[0],q[1]+h.fh[1]]:null,tilt,l):idle(t,null,null,tilt,l);};
  const note=q=>{W.log=W.log||{};W.log[q]=(W.log[q]||0)+1;};
  const react=(a,dt)=>{const o=a.o,cool=(q,T)=>W.k-(a.cool[q]===undefined?-99:a.cool[q])>T;let look=0,guard=0,back=0;
    const free=W.real&&a.vis&&!o.hold&&!a.welding&&!a.aside&&flat(a)&&!(a.x>282&&a.x<302)&&!lift.queue.some(q=>q.a===a)&&!lift.inside.some(q=>q.a===a);
    const cr=W.cr,dx=a.x-cr.hx,under=W.real&&cr.on&&cr.cross&&deckUp(a)&&Math.abs(dx)<21;
    const near=W.trucks.find(T=>T.v>6&&a.y>G-2&&a.x>T.a-(T.dir<0?34:8)&&a.x<T.b+(T.dir>0?34:8));
    let stop=false;
    if(a.re){const e=a.re;e.t+=dt;stop=true;
      if(e.q==='load'){back=(dx>0?1:-1)*4;a.t=P(-.9,7.1,-.1,[1.7,0],[-2.5,0],holdAt(a,0,0,-.1).slice(7,9),null,-.42);a.snap=10;if(!under&&e.t>.7||e.t>3)a.re=null;}
      else if(e.q==='truck'){if(near)a.dir=(near.a+near.b)/2>a.x?1:-1;a.t=holdAt(a,W.k,-.1,-.02);a.snap=10;if(!near&&e.t>.8||e.t>9)a.re=null;}
      else{const w=e.w;a.dir=w.x>a.x?1:-1;const nod=t=>t>1.3&&t<2.9?.24*Math.max(0,Math.sin(t*5.6)):0;a.t=o.boss?(q=>idle(q,a.tool==='paper'?[4.1,11.2]:null,[4.4+1.1*Math.sin(q*2.6),11+1.3*Math.sin(q*1.9)],.05))(e.t):holdAt(a,e.t,nod(e.t));a.snap=9;if(e.t>3.4)a.re=null;}
      if(!a.re){a.cool[e.q]=W.k;a.dir=e.d;stop=false;}}
    else if(free){
      if(under&&cool('load',6)){a.re={q:'load',t:0,d:a.dir};note('load');stop=true;}
      else if(near&&a.going&&cool('truck',5)){a.re={q:'truck',t:0,d:a.dir};note('truck');stop=true;}
      else if(o.boss&&a.y<G-5&&!deckUp(a)&&!a.going&&cool('talk',12)){const w=crew.find(b=>b!==a&&b.ok&&!b.o.boss&&!b.re&&Math.abs(b.y-a.y)<2&&Math.abs(b.x-a.x)>9&&Math.abs(b.x-a.x)<36&&W.k-(b.cool.talk===undefined?-99:b.cool.talk)>35);if(w){a.re={q:'talk',t:0,d:a.dir,w};w.re={q:'talk',t:0,d:w.dir,w:a};note('talk');stop=true;}}}
    a.ok=free&&!a.re;
    if(!a.re){if(W.real&&cr.on&&cr.cross&&deckUp(a)&&Math.abs(dx)<50&&!a.going&&!o.hold)look=-.3;else if(near&&!a.going)look=-.14;}
    if(!o.spark&&!o.shield&&(W.sparks||[]).some(([x,y])=>Math.abs(x-a.x)<27&&a.y-y>-6&&a.y-y<30)){guard=1;if(!a.g1)note('sparks');}a.g1=guard;
    const e=Math.min(1,dt*7);a.lk+=(look-a.lk)*e;a.gd+=(guard-a.gd)*e;if(back&&a.y<G-6)back=Math.max(X0+1-a.x,Math.min(X1+2-a.x,back));if(a.x>283&&a.x<301)back=a.bk=0;a.bk+=(back-a.bk)*Math.min(1,dt*5);return stop;};
  let ids=0;const frontB=mk(live,'g',{}),front=mk(live,'g',{}),midB=mk(live,'g',{}),mid=mk(live,'g',{});live.insertBefore(midB,lorries);live.insertBefore(mid,lorries);live.insertBefore(men,conc);const person=(o)=>{const g=mk(o.front?front:o.mid?mid:o.row?menB:men,'g',{}),solid=mk(g,'g',{}),halo=mk(solid,'path',{style:'stroke:#0d1c25;stroke-width:1.05;fill:none;stroke-linecap:round;stroke-linejoin:round'}),haloB=mk(solid,'path',{style:'stroke:#0d1c25;stroke-width:2.7;fill:none;stroke-linecap:round'}),haloH=mk(solid,'circle',{r:1.4,style:'fill:#0d1c25;stroke:none'}),inn=mk(g,'g',{}),L=(w,op0,c=A)=>mk(inn,'path',{style:`stroke:${c};stroke-opacity:${op0};stroke-width:${w};fill:none;stroke-linecap:round;stroke-linejoin:round`});
    const far=L(1.25,.46),body=L(3,.95,o.boss?'#cfeefb':'#6fd0f4'),vest=L(1,.85,'#eafaff'),belt=L(1.1,.9,'#0c1a22'),tool=L(.95,.85,'#a9e6fb'),near=L(1.35,.92,'#7fd4f5'),head=mk(inn,'g',{});tool.style.fill='rgba(86,200,240,.16)';
    mk(head,'circle',{cx:.15,cy:.1,r:1.45,style:'fill:#9fdcf2;fill-opacity:.75;stroke:none'});mk(head,'path',{d:'M-2.1 -.4A2.15 2.3 0 0 1 2.1 -.4H3.1V.05H-2.1Z',style:`fill:${o.boss?'#ffffff':'#8fdcf8'};stroke:none`});
    const mask=o.shield?mk(head,'path',{d:'M.4 -.5H2.7L2.3 2.4L.6 2Z',style:'fill:#0c1a22;stroke:#a9e6fb;stroke-width:.5'}):null;
    const rope=o.harness?mk(men,'path',{style:`stroke:${A};stroke-opacity:.5;stroke-width:.6;fill:none`}):null;
    const dim=o.far?.6:1,a={id:ids++,z:0,zt:0,g,o,x:0,y:G,dir:1,vis:1,tool:null,dist:0,snap:9};
    a.init=()=>{a.ox=0;a.x=o.x;a.y=G;a.dir=o.dir||1;a.vis=o.n===undefined?1:0;a.tool=null;a.tip=0;a.swing=0;a.f=0;a.dist=0;a.z=a.zt=0;a.force=null;a.fd=1;a.welding=false;a.mq=0;a.lane=a.lane0;a.tr=o.row||0;a.rz=a.tr;a.going=a.aside=false;a.gave=0;a.t=idle(0);a.p=a.t.slice();a.want=null;a.ack=false;a.upright=false;a.re=null;a.cool={};a.lk=a.gd=a.bk=0;a.light=0;a.slow=1;a.ok=false;a.g1=0;a.pile=null;a.free=false;a.it=o.script(a);a.it.next();};
    a.sim=dt=>{if(o.n!==undefined&&!a.free){a.f=Math.max(0,NFL-o.n);a.y=lvl(Math.max(0,W.fl-o.n));a.vis=o.n?cl((W.fl-o.n+1.6)*.75):1;}if(!react(a,dt))a.it.next(dt);else a.going=false;a.mq+=((a.welding?1:0)-a.mq)*Math.min(1,dt*7);a.z+=(a.zt-a.z)*Math.min(1,dt*7);const q=1-Math.exp(-dt*a.snap);const hm=95*dt;for(let i=0;i<12;i++){let d=(a.t[i]-a.p[i])*q;if(i>6&&i<11)d=Math.max(-hm,Math.min(hm,d));a.p[i]+=d;}};
    /* how much light falls on this person: floodlight beams on the ground, work lamps on the floors, daylight in the time-lapse */
    a.lit=()=>{const X=a.x+(a.ox||0);let q=0;if(a.y>G-3)beams.forEach(([m,n])=>{q=Math.max(q,Math.min(ss((X-m+8)/16),ss((n+8-X)/16)));});else if(deckUp(a))q=.8;else lamps.forEach(l=>{if(l.o>.3&&Math.abs(l.ly-a.y)<4)q=Math.max(q,1-ss((Math.abs(X-l.lx)-7)/20));});return Math.max(q,day);};
    a.draw=()=>{const lt=a.lit();a.lum=(a.lum===undefined?lt:a.lum+(lt-a.lum)*.12);op(g,a.vis);op(solid,cl(a.fd*1.7-.7));op(inn,a.fd*Math.min(1,dim*(dim<1?.78+.55*a.lum:.84+.16*a.lum))*(1-.27*a.rz)*(quiet(a)?.55:1));if(rope)op(rope,a.vis);if(!a.vis)return;const p=a.p.slice(),s=sh(p[0],p[1],p[2]);p[11]+=a.lk+a.gd*.3;if(a.gd>.02&&!HOLD[a.tool]){p[7]=mix(p[7],s[0]+2.7,a.gd);p[8]=mix(p[8],s[1]+3,a.gd);}const hx=p[0],hy=-p[1],sx=s[0],sy=-s[1];
      const n=joint(hx,hy,p[3],-p[4],3.75,3.75,1),f=joint(hx,hy,p[5],-p[6],3.75,3.75,1),u=joint(sx,sy+.3,p[7],-p[8],3,3.1,-1),v=joint(sx,sy+.3,p[9],-p[10],3,3.1,-1);
      g.setAttribute('transform',`translate(${n2(a.x+(a.ox||0)+a.bk)} ${n2(a.y-.9+a.z)}) scale(${n2(a.dir*SCALE*(1-.08*a.rz))} ${n2(SCALE*(1-.08*a.rz))})`);
      far.setAttribute('d',`M${n2(hx)} ${n2(hy)}L${n2(f[0])} ${n2(f[1])}L${n2(f[2])} ${n2(f[3])}h1.3M${n2(sx)} ${n2(sy+.3)}L${n2(v[0])} ${n2(v[1])}L${n2(v[2])} ${n2(v[3])}`);
      near.setAttribute('d',`M${n2(hx)} ${n2(hy)}L${n2(n[0])} ${n2(n[1])}L${n2(n[2])} ${n2(n[3])}h1.4M${n2(sx)} ${n2(sy+.3)}L${n2(u[0])} ${n2(u[1])}L${n2(u[2])} ${n2(u[3])}`);
      setD(halo,`M${n2(f[2])} ${n2(f[3])}L${n2(f[0])} ${n2(f[1])}L${n2(hx)} ${n2(hy)}L${n2(n[0])} ${n2(n[1])}L${n2(n[2])} ${n2(n[3])}M${n2(v[2])} ${n2(v[3])}L${n2(v[0])} ${n2(v[1])}L${n2(sx)} ${n2(sy+.3)}L${n2(u[0])} ${n2(u[1])}L${n2(u[2])} ${n2(u[3])}`);
      const X=(q)=>n2(mix(hx,sx,q)),Y=(q)=>n2(mix(hy,sy,q)),cx=Math.cos(p[2])*1.3,cy=Math.sin(p[2])*1.3;{const d=`M${X(.08)} ${Y(.08)}L${X(.86)} ${Y(.86)}`;body.setAttribute('d',d);haloB.setAttribute('d',d);}
      vest.setAttribute('d',`M${n2(mix(hx,sx,.45)-cx)} ${n2(mix(hy,sy,.45)-cy)}L${n2(mix(hx,sx,.45)+cx)} ${n2(mix(hy,sy,.45)+cy)}`);belt.setAttribute('d',`M${n2(hx-cx)} ${n2(hy-cy)}L${n2(hx+cx)} ${n2(hy+cy)}`);
      const hl=p[2]*.55+p[11];haloH.setAttribute('cx',n2(sx+2.35*Math.sin(hl)));haloH.setAttribute('cy',n2(sy-2.35*Math.cos(hl)));head.setAttribute('transform',`translate(${n2(sx+2.35*Math.sin(hl))} ${n2(sy-2.35*Math.cos(hl))}) rotate(${n2(hl*57.3)})`);
      if(mask)mask.setAttribute('transform',`translate(${n2(-.9*(1-a.mq))} ${n2(.9*(1-a.mq))}) rotate(${n2(-74*(1-a.mq))} -.6 -.7)`);setD(tool,a.tool?TOOL[a.tool](s,[u[2],-u[3]],a):'');tool.setAttribute('transform',a.upright?`translate(0 4.4) rotate(-80 ${n2(sx+2)} ${n2(sy)})`:'');
      if(rope){const ax=o.harness,ay=a.y-9,bx=a.x+(a.ox||0)+a.bk+a.dir*(sx-1.4)*SCALE,by=a.y+(sy+2)*SCALE;setD(rope,`M${ax} ${n2(ay)}Q${n2((ax+bx)/2)} ${n2(Math.max(ay,by)+4)} ${n2(bx)} ${n2(by)}`);}};
    a.rowed=true;a.lane=o.front?[front,frontB]:o.mid?[mid,midB]:[men,menB];a.lane0=a.lane;crew.push(a);return a;};

  /* ---- small actions the scripts are made of ---- */
  const face=(a,x)=>{if(Math.abs(x-a.x)>.2)a.dir=x>a.x?1:-1;};
  function* act(a,T,fn,snap=9){let t=0;a.snap=snap;while(t<T){t+=yield;a.t=fn(t);}}
  function* walk(a,x,o={}){if(!o.lift&&a.y<G-6)x=Math.max(X0+1,Math.min(X1+2,x));if(!o.lift&&!o.exact&&!o.pair&&a.y<G-6&&flat(a)&&!deckUp(a)&&W.real){const f=Math.round((G-a.y)/FH),w=colW(f)/2+3.2;if((a.force!==null?a.force:a.o.row||0)===1)[1,2,3].forEach(i=>{const d=x-colX(i,f);if(Math.abs(d)<w)x=colX(i,f)+(d<0?-w:w);});x=Math.max(X0+colW(f)+3.2,Math.min(X1-colW(f)-3.2,x));}
    const v=(o.v||9)*(o.crew||o.pair||o.lift?1:({barrow:.92,bars:.84,sbars:.86,block:.86,stack:.66,panel:.9}[a.tool]||(a.light>W.k?1.16:1)));face(a,x);a.snap=16;let far=Math.abs(x-a.x),gone=0;while(gone<far){const dt=yield;if(o.stop&&o.stop()){a.going=false;a.zt=0;return;}if(!o.crew&&deckUp(a)&&closed()&&!inZone(a.x)&&inZone(a.x+a.dir*2)){a.going=false;a.t=idle(W.k,a.tool&&HOLD[a.tool]?[sh(0,7.25,.03)[0]+HOLD[a.tool].nh[0],sh(0,7.25,.03)[1]+HOLD[a.tool].nh[1]]:null,null,-.3);continue;}const s=Math.min(far-gone,v*dt*Math.min(1,.35+gone/3,.35+(far-gone)/3));gone+=Math.max(s,.02);a.x+=a.dir*s;a.dist+=s*(o.back?-1:1);a.t=gait(a.dist,HOLD[a.tool]||o);a.going=true;
}a.going=false;a.zt=0;a.x=x;a.snap=9;a.t=a.tool&&HOLD[a.tool]?idle(0,[sh(0,7.25,.03)[0]+HOLD[a.tool].nh[0],sh(0,7.25,.03)[1]+HOLD[a.tool].nh[1]],null):idle(0);}
  function* pick(a,what,h=.9){const f0=a.force,ins=a.y<G-6&&!deckUp(a);if(ins)a.force=1;yield* act(a,.8,t=>stoop(t/.7,h),14);yield* act(a,.3,()=>stoop(1,h));a.tool=what;yield* act(a,.8,t=>stoop(1-t/.8,mix(h,8,ss(t/.8))),14);if(ins)a.force=f0;}
  function* put(a,h=.9){const f0=a.force,ins=a.y<G-6&&!deckUp(a);if(ins)a.force=1;yield* act(a,.9,t=>stoop(t/.8,mix(8,h,ss(t/.8))),14);a.tool=null;yield* act(a,.7,t=>stoop(1-t/.7,h),14);yield* act(a,.7,t=>P(.5*Math.sin(Math.PI*cl(t/.7)),7.3,-.2*Math.sin(Math.PI*cl(t/.7)),FT[0],FT[1],[-.2,8.6],[-1.4,8.6],-.12));a.light=W.k+4;if(ins)a.force=f0;}
  function* breather(a,i){const k=i%4;if(k===0)yield* act(a,2.2,wipe);else if(k===1){a.tool='bottle';yield* act(a,2.6,drink);a.tool=null;}else if(k===2)yield* act(a,2.4,hips);else yield* act(a,2,t=>idle(t,null,null,.25*Math.sin(t*2)));}
  function* admire(a){const d=a.dir,x0=a.x,x1=Math.max(X0+1,Math.min(X1+2,x0-d*6)),n=Math.abs(x1-x0);note('admire');yield* act(a,1,t=>{const q=ss(t/.95);a.x=mix(x0,x1,q);return gait(-n*q);},14);a.x=x1;a.dir=d;yield* act(a,1.1,t=>hips(t));yield* act(a,1.1,t=>idle(t,[1.6,8.1],[-1.6,8.1],.2*Math.max(0,Math.sin(t*6))));}
  function* trip(a,f,x,c0,c1,o={}){const x0=a.x,f0=a.f||0,df=f-f0;a.free=true;let px=a.x,py=a.y;
    const at=q=>{if(!df)return [mix(x0,x,ss(q)),lvl(f),0];if(q<.24)return [mix(x0,213,ss(q/.24)),lvl(f0),0];if(q>.76)return [mix(213,x,ss((q-.76)/.24)),lvl(f),0];const p=(q-.24)/.52*Math.abs(df),n=Math.min(Math.abs(df)-1,Math.floor(p)),e=p-n;return [213+16*Math.sin(Math.PI*cl(e)),lvl(f0+Math.sign(df)*(n+cl(e))),1];};
    while(W.c<c1){yield;const [X,Y,up]=at(Math.pow(cl((W.c-c0)/(c1-c0)),o.ease||1)),dx=X-px,d=Math.abs(dx)+Math.abs(Y-py)*.6;a.x=X;a.y=Y;a.force=up?1:null;if(o.lane&&Math.abs(X-x0)>22)a.lane=[men,menB];
      if(d>.02){a.dist+=Math.min(d,2.4);if(Math.abs(dx)>.02)a.dir=dx>0?1:-1;a.t=gait(a.dist,HOLD[a.tool]||{});a.going=true;}else{a.going=false;a.t=holdAt(a,W.k);}a.snap=22;px=X;py=Y;}
    a.x=x;a.f=f;a.y=lvl(f);a.force=null;a.going=false;a.t=holdAt(a,0);a.snap=9;}
  function* until(a,test,fn,max=60){let t=0;while(!test()&&t<max){t+=yield;a.t=fn(t);}}

  /* ---- stairs: feet land on the real treads, with a turn at the half landing ---- */
  const SX=X0+BAY*2+7,EX=X0+BAY*3-9,TR=(EX-SX)/6,RI=FH/12;
  function* flight(a,x0,y0,dx,goUp){a.dir=(goUp?dx:-dx)>0?1:-1;a.snap=26;const X=i=>x0+dx*(cl(i/6)*6-.5),Y=i=>y0-RI*Math.max(0,Math.min(6,i));let s=0;const at=q=>goUp?q:6-q;
    while(s<6){s=Math.min(6,s+(yield)*(a.tool?1.45:1.8));const i=Math.min(5,Math.floor(s)),q=ss(s-i),bx=mix(X(at(i)),X(at(i+1)),s-i),b=goUp?s-.55:s-.1,by=mix(Y(at(Math.max(0,Math.floor(b)))),Y(at(Math.max(0,Math.floor(b))+1)),Math.max(0,b)-Math.max(0,Math.floor(b)));a.x=bx;a.y=by;
      const mv=[mix(X(at(Math.max(0,i-1))),X(at(i+1)),q),mix(Y(at(Math.max(0,i-1))),Y(at(i+1)),q)-2.3*Math.sin(Math.PI*q)],pl=[X(at(i)),Y(at(i))],loc=w=>[(w[0]-bx)*a.dir/SCALE,(by-w[1])/SCALE],nf=i%2?loc(mv):loc(pl),ff=i%2?loc(pl):loc(mv),h=HOLD[a.tool]||{},l=goUp?.24:.02,S=sh(.3,6.5,l),w=Math.sin(s*3.14)*2;
      a.t=P(.3,6.5,l,nf,ff,h.nh?[S[0]+h.nh[0],S[1]+h.nh[1]]:[S[0]+1.4+w,S[1]-4.6],h.fh?[S[0]+h.fh[0],S[1]+h.fh[1]]:[S[0]+1.4-w,S[1]-4.6],goUp?-.1:.22);}}
  const onFlight=(g,d)=>{const L=W.st[g]||[];return L.some(q=>q.d!==d||q.t===null||W.k-q.t<4.5);};
  function* giveWay(a,g,d){if(onFlight(g,d)){note('stairs');yield* walk(a,SX-16);a.dir=1;yield* until(a,()=>!onFlight(g,d),t=>t%5>2.6?holdAt(a,t,-.35):holdAt(a,t),1e9);}(W.st[g]=W.st[g]||[]).push({a,d,t:null});}
  const climbs=(a,g)=>{const q=(W.st[g]||[]).find(q=>q.a===a);if(q)q.t=W.k;};
  function* stairs(a,floors){a.free=true;for(let n=Math.abs(floors);n>0;n--){const gap=floors>0?a.f:a.f-1,sgn=Math.sign(floors);if(floors>0){if(a.f===NFL-1&&W.real)yield* until(a,()=>W.u>.6&&W.u<.72&&W.kd!=='k'||W.kd==='k'&&W.u>.53&&W.u<.72,t=>t%6>3?up(t):hips(t),1e9);const y=lvl(a.f);yield* giveWay(a,gap,1);yield* walk(a,SX-2,{exact:1});climbs(a,gap);a.force=1;yield* flight(a,SX,y,TR,true);a.y=y-FH/2;yield* walk(a,EX+3);yield* walk(a,EX+TR/2);yield* flight(a,EX,y-FH/2,-TR,true);a.f++;}
      else{const y=lvl(a.f-1);yield* giveWay(a,gap,-1);yield* walk(a,SX+TR/2,{exact:1});climbs(a,gap);a.force=1;yield* flight(a,EX,y-FH/2,-TR,false);a.y=y-FH/2;yield* walk(a,EX+3);yield* walk(a,EX-TR/2);yield* flight(a,SX,y,TR,false);a.f--;}a.y=lvl(a.f);W.st[gap]=W.st[gap].filter(q=>q.a!==a);a.force=null;void sgn;}}

  /* ---- the lift: it is called, it stops, the gate opens, people step out before others step in ---- */
  const lift={};
  const liftInit=()=>{Object.assign(lift,{y:0,gate:0,inside:[],queue:[],busy:false});lift.it=liftRun();lift.it.next();};
  function* liftGate(v){while(Math.abs(lift.gate-v)>.01){const dt=yield;lift.gate+=Math.sign(v-lift.gate)*Math.min(Math.abs(v-lift.gate),dt*1.7);}}
  function* liftRun(){while(!W.real){const dt=yield;void dt;const top=Math.max(0,Math.min(17,Math.floor(W.fl)-1)),st=[0,.3,.85,1,.3],q=W.k/5.5,i=Math.floor(q)%5;lift.y=mix(Math.round(st[i]*top),Math.round(st[(i+1)%5]*top),ss((q%1-.32)/.68));}
    lift.busy=true;while(true){let call=lift.inside[0]?lift.inside[0].to:lift.queue[0]?lift.queue[0].f:null;if(call===null){yield;continue;}
      /* on the way it also stops for people going the same way, if there is room */
      if(lift.inside.length){const d=Math.sign(call-lift.y),I=lift.inside,room=r=>I.some(q=>q.load)||r.load?I.length<2&&!(r.load&&I.some(q=>q.load)):I.length<4,on=I.map(q=>q.to).concat(lift.queue.filter(r=>Math.sign(r.to-r.f)===d&&room(r)).map(r=>r.f)).filter(f=>(f-lift.y)*d>-.01&&(call-f)*d>=0);if(on.length&&d)call=on.reduce((a,b)=>Math.abs(b-lift.y)<Math.abs(a-lift.y)?b:a);}
      const from=lift.y,far=Math.abs(call-from),T=.9+far/1.25;let t=0;while(t<T&&far>.01){t+=yield;lift.y=mix(from,call,ss(t/T));}lift.y=call;if(far>.01)lift.stop=.35;yield* liftGate(1);
      for(const r of lift.inside.filter(r=>r.to===call)){r.go=true;while(lift.inside.includes(r))yield;}
      /* up to four people; one load at a time, and never more than two people with it */
      while(true){const I=lift.inside,r=lift.queue.find(r=>r.f===call&&(I.some(q=>q.load)||r.load?I.length<2&&!(r.load&&I.some(q=>q.load)):I.length<4));if(!r)break;lift.queue.splice(lift.queue.indexOf(r),1);
        const S4=r.load||I.some(q=>q.load)?[[289.9,0],[294.6,0]]:[[296.6,1],[291.4,1],[294,0],[288.9,0]];r.slot=S4.find(q=>!I.some(p=>Math.abs(p.slot[0]-q[0])<2))||S4[S4.length-1];lift.inside.push(r);W.most=Math.max(W.most||0,lift.inside.length);r.board=true;while(!r.seated)yield;}
      yield* liftGate(0);if(lift.inside.length===1)lift.inside[0].a.force=0;}}
  function* ride(a,to){a.free=true;const r={a,f:a.f,to,load:['sbars','block','stack'].includes(a.tool)?a.tool:null};const spot=()=>266-7*Math.max(0,lift.queue.filter(q=>q.f===a.f).indexOf(r));yield* walk(a,a.x>286?268:spot());a.dir=1;const had=a.tool==='paper';a.upright=a.tool==='sbars';yield* act(a,.6,t=>idle(t,[4,11],null));if(had)a.tool='roll';lift.queue.push(r);
    let n=0;yield* until(a,()=>r.board,t=>{n=t;const here=Math.abs(lift.y-r.f)<.02&&lift.gate>.05,out=here&&lift.inside.some(q=>q.go||q.to===r.f&&!q.board0),want=out?spot()-7:spot(),g=want-a.x;if(Math.abs(g)>.1){a.x+=Math.sign(g)*Math.min(Math.abs(g),.05*9*(out?1:.7));a.dist+=.3*Math.sign(g);}a.force=out?1:null;if(out&&!r.told){r.told=1;note('lift');}
      const h=a.tool==='roll'?[2.1,10.4]:null;return Math.abs(g)>.4?gait(a.dist,HOLD[a.tool]||{}):lift.y<r.f-.02&&lift.y>r.f-5&&!here?idle(t,h,null,.3,.1):lift.y>r.f+.02&&!here?idle(t,h,null,-.45,-.04):t%9>6.5&&!a.tool?hips(t):idle(t,h);},1e9);void n;
    a.force=r.slot[1];yield* walk(a,r.slot[0],{lift:1,pair:1});a.dir=-1;if(r.load){/* the load goes down at the back */if(r.load==='sbars'){yield* act(a,.6,t=>idle(t,[3,13],null));a.tool=null;a.upright=false;}else{a.dir=1;yield* act(a,.9,t=>stoop(t/.8,mix(8,1.4,ss(t/.8))),14);a.tool=null;}cargoIs=r.load;a.dir=-1;yield* act(a,.5,()=>idle(0));}a.upright=a.tool==='sbars';r.seated=true;a.t=idle(0);
    let t=0;while(!r.go){t+=yield;a.y=lvl(lift.y);a.t=idle(t,a.tool==='roll'?[2.1,10.4]:null,r.load==='sbars'?[-3,12.4]:null);}a.y=lvl(to);a.f=to;if(r.load){if(r.load!=='sbars'){a.dir=1;yield* act(a,.7,t=>stoop(t/.6,1.4),14);cargoIs=null;a.tool=r.load;yield* act(a,.7,t=>stoop(1-t/.6,mix(1.4,8,ss(t/.6))),14);}else{yield* act(a,.4,t=>idle(t,null,[-3,12.4]));cargoIs=null;a.tool=r.load;}}a.upright=a.tool==='sbars';yield* walk(a,281,{lift:1,pair:1});a.upright=false;a.force=null;yield* walk(a,256);if(had)a.tool='paper';lift.inside.splice(lift.inside.indexOf(r),1);}

  /* ================= who does what ================= */
  const W={c:-.6,k:0,F:0,fl:0,u:0,kd:'r',n:0,dropX:190,real:false,gate:0,wp:[],fit:0,fitting:0,col:-1,flow:0,open:0,wash:0},loadNear=()=>W.u>.36&&W.u<.62&&'rb'.includes(W.kd),
    /* nobody walks under a load: the landing zone is closed while something hangs over it */
    closed=()=>W.real&&'rb'.includes(W.kd)&&W.u>.02&&W.u<.61,inZone=x=>x>W.dropX-24&&x<W.dropX+24,deckUp=a=>Math.abs(a.y-lvl(NFL))<3;
  const pickX=inR(384,484)?378:Math.min(372,xR-46);
  /* steel fixers: squat, tie, shuffle along; stand and watch when a load passes over */
  const fixerScript=(x0,x1)=>function*(a){yield;let i=0;while(true){for(let x=x0;x<=x1;x+=5){yield* act(a,3.4,squat);if(a.want)yield* take(a);if(loadNear()&&W.real)yield* until(a,()=>!loadNear(),up);yield* act(a,.7,t=>{a.x=mix(x,Math.min(x1,x+5),ss(t/.7));const p=squat(t);p[4]=1.4*Math.sin(Math.PI*cl(t/.7));return p;},14);}yield* breather(a,i++);yield* walk(a,x0,{v:6});a.dir=o1(a);}};
  const o1=a=>a.o.dir||1;
  function* take(a){const r=a.want;face(a,r.x);yield* act(a,.9,()=>idle(0,[5.6,11],[5,10.4]));a.ack=true;yield* act(a,.7,()=>idle(0,[5.6,11],[5,10.4]));a.tool='sbars';yield* act(a,.9,t=>idle(t,[2.8,13.6],null));yield* put(a);piles.fix.n=Math.min(4,piles.fix.n+2);a.want=null;a.ack=false;a.dir=o1(a);}
  const fixA=person({x:122,n:0,dir:1,harness:128,script:fixerScript(121,127)});
  /* power trowel: finishes the slab in passes, and leaves the landing zone before every lift */
  person({row:1,x:200,n:0,script:function*(a){yield;let i=0;const off=()=>W.real&&('rb'.includes(W.kd)&&W.u>.08&&W.u<.62||kind(W.n+1)==='k'&&W.u>.66||W.kd==='k'&&W.u<.6||'rb'.includes(W.kd)||kind(W.n-1)!=='k'&&W.kd!=='k');while(true){if(off()){a.tool=null;yield* walk(a,146,{v:15,crew:1,pair:1});a.dir=1;if(off()){a.tool='rake';yield* act(a,5,t=>{const q=Math.sin(t*2.6);return P(q*.5,6.9,.26+.08*q,[2.2,0],[-2.2,0],[4+q*1.6,7.8],[2+q*1.6,9.2],.18);});a.tool=null;yield* act(a,2.5,t=>t>1.4?up(t):hips(t));}yield* breather(a,i++);continue;}
      yield* walk(a,196,{v:10,stop:off});if(off())continue;a.tool='trowelm';for(const x of [234,198,230,196]){if(off())break;yield* walk(a,x,{v:6,stop:off});}a.tool=null;if(!off())yield* breather(a,i++);}}});
  /* signaller with a radio */
  person({hold:1,x:157,n:0,script:function*(a){yield;a.tool='radio';while(true){const busy=W.u>.28&&W.u<.66,t=W.k;a.dir=W.u<.47&&W.u>.1?-1:1;yield* act(a,.3,()=>busy?P(0,7,.0,[1.9,0],[-1.8,0],[3+1.5*Math.cos(t*3.2+0),17.6+1.4*Math.sin(t*3.2)],[2.2,13.4],-.35):W.real&&t%14>11?wave(t):idle(t,[2.3,13.6],null,.02),12);}}});
  /* two men land every load, and turn into the pour crew when the boom comes out: one on the hose, one on the vibrator */
  [-1,1].forEach((q,i)=>person({hold:1,x:q<0?168:244,n:0,dir:-q,script:function*(a){yield;let j=i;const home=q<0?168:244,soon=()=>W.real&&(kind(W.n+1)==='k'&&W.u>.85||W.kd==='k'&&W.u<.3);while(true){
      if(soon()){const cx=colX(W.col,NFL),K=()=>W.kd==='k',vib=q>0,sd=W.col===2?1:-1;yield* walk(a,cx+sd*(vib?11:26),{v:13,crew:1,pair:1});a.dir=-sd;a.tool=vib?'vib':'radio';yield* until(a,()=>K()&&W.u>.19,t=>vib?idle(t,[3.6,15],null,-.1):idle(t,[3.6,11.4],[2.8,11],-.3),60);
        yield* until(a,()=>!K()||W.u>.51,t=>vib?P(-.2,7.1,.05,[2,0],[-2.2,0],[3.6+.12*Math.sin(t*46),16.4+.7*Math.sin(t*1.6)],[2.4,13.6],-.35):P(0,7.2,.02,[1.6,0],[-1.6,0],[3.6,11.4+.3*Math.sin(t*3)],[2.8,11],-.32+.1*Math.sin(t*.9)),60);a.tool=null;
        if(vib){a.tool='hammer';yield* act(a,2.4,t=>{const z=Math.abs(Math.sin(t*5));a.swing=-.3+z;return idle(t,[4.4+z,9.5],null,.05,.1);},20);a.tool=null;}else yield* act(a,1.6,wave);yield* walk(a,home,{v:8});a.dir=-q;}
      else if('rb'.includes(W.kd)&&W.u>(W.real?.1:.28)&&W.u<.6){const w=W.kd==='r'?20:16;yield* walk(a,W.dropX+q*(w+11),{v:13,crew:1,pair:1});a.dir=-q;yield* until(a,()=>W.u>.545||W.u<.1,up,30);yield* walk(a,W.dropX+q*(w-1),{v:10,crew:1,pair:1});a.dir=-q;yield* until(a,()=>W.u>.61||W.u<.1,t=>P(-.4,6.7,.3,[2.8,0],[-2.8,0],[5,10+.4*Math.sin(t*4)],[4.8,8.4],-.05),30);if(W.kd==='r'&&W.real)yield* act(a,2,t=>stoop(Math.sin(Math.min(1,t/2)*Math.PI)*1.3));yield* walk(a,home,{v:9});a.dir=-q;}
      else if(W.real&&j++%3===0)yield* breather(a,j);else yield* act(a,1.2,W.real?talk:t=>idle(t));}}}));
  /* carpenter: hammers under the props; later fetches planks from the floor below by the stairs */
  const hammering=function*(a,T){a.tool='hammer';yield* act(a,T,t=>{const s=Math.abs(Math.sin(t*4.4));a.swing=mix(-.5,1.5,s);return kneel([3.6-.8*s,8.4+4.6*s],[4.8,7.4],.3+.1*(1-s),-.05);},22);a.tool=null;};
  let stepLadder=null;const HATCH=173;let passing=null;
  /* aluminium panels: struck on the floor below, handed up through the slab opening, stacked for the next form */
  const lower=person({row:1,x:148,n:1,script:function*(a){yield;let i=0;while(!W.real){yield* hammering(a,2.6);yield* walk(a,a.x>165?146:176);}
    while(true){yield* walk(a,i%2?146:150);yield* hammering(a,4.5);yield* pick(a,'panel',5);yield* walk(a,HATCH-3);a.dir=1;passing='ready';yield* act(a,1.4,t=>idle(t,[3.4,mix(9,18.6,ss(t/1.2))],[2.6,mix(8,18.2,ss(t/1.2))],-.4));yield* until(a,()=>passing==='taken',t=>idle(t,[3.4,18.6],[2.6,18.2],-.4),40);a.tool=null;passing=null;yield* act(a,1.2,t=>idle(t,[2,14],null,-.2));yield* breather(a,i++);}}});void lower;
  /* small stacks on the floors and by the lift; every piece carried away leaves its stack */
  const piles={barA:{x:148,f:13,n:4,max:4,t:'r'},barB:{x:180,f:14,n:1,max:4,t:'r'},blkA:{x:170,f:12,n:5,max:6,t:'b'},blkB:{x:256,f:14,n:2,max:6,t:'b'},yard:{x:322,f:0,n:8,max:8,t:'b'},wall:{x:0,f:-1,n:5,max:5,t:'b'},fix:{x:131,f:18,n:2,max:4,t:'s'}};
  const pileN=JSON.stringify(Object.fromEntries(Object.entries(piles).map(([q,p])=>[q,p.n])));
  Object.values(piles).forEach(p=>{p.e=ln(live,'',.6,.8,p.t==='b'?'rgba(86,200,240,.10)':'none');live.insertBefore(p.e,men);});
  const drawPiles=()=>Object.values(piles).forEach(p=>{const on=W.real&&p.f>=0&&!(phone&&/^(barA|barB|blkA|blkB)$/.test(p.k));op(p.e,on?1:0);if(on)setD(p.e,Array.from({length:p.n},(_,i)=>p.k==='yard'?`M${n2(p.x-5+(i%2)*5+(Math.floor(i/2)%2?.7:0))} ${n2(G-1-Math.floor(i/2)*3.6)}h4.5v-3.2h-4.5z`:p.t==='b'?`M${n2(p.x-6+(i%3)*5+(i>2&&i<6?2.5:0)-(i>5?-5:0))} ${n2(lvl(p.f)-1-Math.floor(i/3)*3.6)}h4.5v-3.2h-4.5z`:p.t==='s'?`M${p.x-7+i%2} ${n2(lvl(p.f)-1-i*1.3)}h13`:`M${p.x-13+i%2} ${n2(lvl(p.f)-1-i*1.7)}h26`).join(''));});
  Object.keys(piles).forEach(q=>{piles[q].k=q;});
  const stackD=ln(live,'',.75,1.3),hatchD=ln(live,`M168 ${lvl(NFL)-1}v-2.2h10.5v2.2`,.6,.9);live.insertBefore(stackD,men);live.insertBefore(hatchD,men);
  const stack={n:0};person({row:1,x:HATCH+4,n:0,dir:-1,script:function*(a){yield;let i=0;stack.n=0;while(true){a.dir=-1;if(passing!=='ready'){if(W.real&&i++%4===3)yield* breather(a,i>>2);else yield* act(a,1,W.real?hips:t=>idle(t));continue;}
      yield* act(a,1.2,t=>stoop(t/1,.6),12);a.tool='panel';a.pdy=13;passing='taken';lower.tool=null;yield* act(a,1.4,t=>{a.pdy=13*(1-ss(t/1.2));return stoop(1-t/1.3,mix(.6,8,ss(t/1.3)));},14);a.pdy=0;yield* walk(a,HATCH+7,{v:6,crew:1});a.dir=1;yield* put(a,5);stack.n=stack.n%4+1;yield* walk(a,HATCH+4,{v:6,crew:1});}}});
  /* barrow: push, tip, wheel it back */
  person({x:200,n:3,script:function*(a){yield;let i=0;while(true){a.tool='barrow';yield* walk(a,248,{v:8});yield* act(a,2.2,t=>{const q=Math.sin(Math.min(1,t/2.2)*Math.PI);a.tip=.75*q;const p=gait(0,HOLD.barrow);p[8]=8+4.4*q;p[10]=8+4.4*q;p[2]=.24+.2*q;return p;});a.tip=0;yield* walk(a,150,{v:8.5});if(W.real){a.tool=null;yield* breather(a,i++);}}}});
  /* mason: bends for a block, lays it, taps it level: the wall really grows */
  const mason=person({row:1,x:316,dir:-1,script:function*(a){yield;let i=0;a.f=0;yield* trip(a,3,X0+BAY+17,2,5.6);a.free=true;
    const spot=w=>{const i=w.m%6,c=X0+w.b*BAY+(w.b?6:15)+(i+.5)*bwOf(w.f,w.b);return [i<3?c+5.8:c-5.8,i<3?-1:1];};while(true){const w=walls.filter(q=>q.m<42).pop();if(!w){yield* breather(a,i++);if(W.real)yield* walk(a,[150,182,222,258][(i*3)%4],{v:7});continue;}
      if(!W.real){a.f=w.f;a.y=lvl(w.f);{const X=spot(w)[0];if(Math.abs(X-a.x)>.3)yield* act(a,.25,t=>{a.x+=(X-a.x)*.3;return stoop(.5);},12);}a.dir=spot(w)[1];yield* act(a,.5,t=>stoop(.5+.5*Math.sin(W.k*3)),12);continue;}
      if(a.f!==w.f)yield* stairs(a,w.f-a.f);
      const px=w.b?X0+w.b*BAY-13:X0+54,row=()=>Math.floor(w.m/6);if(piles.wall.f!==w.f||piles.wall.x!==px-4){piles.wall.f=w.f;piles.wall.x=px-4;}a.pile=[px-4,w.f];
      if(piles.wall.n<1){/* the stack is empty: down by the lift for more */yield* until(a,()=>piles.yard.n>2,hips,1e9);yield* ride(a,0);yield* walk(a,314);yield* pick(a,'stack');piles.yard.n-=3;yield* ride(a,w.f);yield* walk(a,px);yield* put(a);piles.wall.n=3;yield* act(a,1.4,hips);}
      yield* walk(a,px);yield* pick(a,'block');piles.wall.n--;{const q=spot(w);yield* walk(a,q[0]);a.dir=q[1];}const h=2+row()*3.6;yield* act(a,1.1,t=>{const q=ss(t/1),r=h<7?ss(t)*(1-h/9):0;return P(-1.2*r,mix(7.2,5.9,r),mix(.05,1.15,r),[1.7,0],[-1.4,0],[mix(3.4,5.4,q),mix(9,h,q)],[mix(3.2,5,q),mix(9,h,q)],.15);},12);
      w.extra++;a.tool='trowel';yield* act(a,1.5,t=>{const r=h<7?1-h/9:0;return P(-1.2*r,mix(7.2,5.9,r),mix(.08,1.1,r),[1.7,0],[-1.4,0],[5.2,h+2.6+1.5*Math.abs(Math.sin(t*6))],[4,h+3.4],.15);},24);a.tool=null;if(++i%6===0)yield* admire(a);}}});
  /* engineer in the white helmet: rides up, walks two floors by stairs, checks, comes down three, rides back */
  const reading=t=>idle(t,[4.1,11.2],[3.4,11.8],.22,.1);
  person({x:226,n:3,boss:1,dir:-1,script:function*(a){yield;a.tool='paper';while(!W.real){yield* act(a,2,reading);yield* walk(a,a.x>205?190:236,{v:7});}
    while(true){yield* act(a,4,reading);yield* stairs(a,2);yield* walk(a,190,{v:8});a.dir=1;yield* act(a,3,reading);yield* act(a,2.6,point);yield* act(a,2,talk);yield* stairs(a,-3);yield* walk(a,170,{v:7});yield* act(a,3,t=>point(t,.2));yield* ride(a,0);yield* walk(a,214,{v:7});yield* act(a,5,reading);yield* ride(a,15);yield* walk(a,196,{v:7});}}});
  /* the runner: picks up bars in the yard, takes the lift to the top, hands them to the steel fixer */
  person({row:1,x:pickX,script:function*(a){yield;let i=0;while(!W.real){a.dir=-1;yield* pick(a,'bars');yield* walk(a,pickX-28);yield* put(a);yield* walk(a,pickX);}
    while(true){yield* walk(a,pickX);a.dir=-1;yield* pick(a,'sbars');yield* ride(a,18);yield* walk(a,Math.min(281,fixA.x+11));a.dir=-1;a.force=0;fixA.want=a;yield* until(a,()=>fixA.ack,t=>idle(t,[2.8,13.6],null),14);yield* act(a,.8,()=>idle(0,[5.6,11],[5,10.4]));a.tool=null;yield* act(a,2,talk);a.force=null;yield* breather(a,i++);yield* ride(a,0);}}});
  if(!phone){
    /* carries bars one floor up by the stairs */
    person({x:150,n:5,script:function*(a){yield;let i=0;while(!W.real){a.tool='bars';yield* walk(a,a.x>200?140:256);}if(a.tool)yield* put(a);while(true){yield* walk(a,146);yield* until(a,()=>piles.barA.n>0,t=>t%8>5?hips(t):idle(t),1e9);yield* pick(a,'bars');piles.barA.n--;yield* stairs(a,1);yield* walk(a,176);yield* put(a);piles.barB.n=Math.min(4,piles.barB.n+1);yield* breather(a,i++);yield* stairs(a,-1);}}});
    /* helper: lift down to twelve, two floors up by stairs, lift back to seventeen */
    person({row:1,x:230,n:1,dir:-1,script:function*(a){yield;let i=1;while(!W.real){yield* walk(a,a.x>225?204:246);yield* act(a,1,idle);}while(true){yield* hammering(a,4);yield* ride(a,12);yield* walk(a,168);yield* act(a,2.5,hips);yield* until(a,()=>piles.blkA.n>0,t=>t%8>5?hips(t):idle(t),1e9);yield* pick(a,'block');piles.blkA.n--;yield* stairs(a,2);yield* walk(a,247);a.dir=1;yield* put(a);piles.blkB.n=Math.min(6,piles.blkB.n+1);yield* breather(a,i++);yield* ride(a,17);yield* walk(a,232);}}});
  }
  /* window fitter: measures, sets the frame, drills it in; the glass line grows from the ground up */
  person({x:264,dir:-1,script:function*(a){yield;let i=0;a.f=0;if(W.c<19)yield* trip(a,0,140,16.6,19);else{a.free=true;a.x=140;a.f=wins[W.fit]?wins[W.fit].f:0;a.y=lvl(a.f);}while(true){const w=wins[W.fit];if(!w){yield* breather(a,i++);yield* walk(a,130+(i*47)%120);continue;}
      if(a.f!==w.f)yield* stairs(a,w.f-a.f);yield* walk(a,w.x+w.w/2-6);a.dir=1;yield* act(a,2,t=>idle(t,[5.2,8+7*Math.abs(Math.sin(t*1.2))],[4.6,6],-.1));yield* act(a,2.2,t=>{W.fitting=cl(t/2);return P(-.3,6.9,.16,[2.2,0],[-2,0],[5.6,14],[5.4,7]);});W.fitting=1;a.tool='drill';for(const h of [15,9,4]){yield* act(a,1.5,t=>h>6?P(0,7.1,.1,[2,0],[-1.8,0],[5.2+.1*Math.sin(t*50),h],[3.4,h-1.5],h>12?-.25:.05):kneel([5+.1*Math.sin(t*50),h],[3.6,h+1]));}a.tool=null;W.fit++;W.fitting=0;yield* admire(a);if(i++%2)yield* breather(a,i>>1);}}});
  /* safety officer: walks the floors, checks harnesses and rails, makes notes */
  if(!phone)person({x:206,n:4,boss:1,script:function*(a){yield;a.tool='paper';while(!W.real){yield* act(a,1.6,reading);yield* walk(a,a.x>210?160:250,{v:7});}
    while(true){yield* stairs(a,3);yield* walk(a,250,{v:7});yield* act(a,2.6,t=>point(t,-.4));yield* act(a,2,reading);yield* stairs(a,-1);yield* walk(a,254,{v:7});a.dir=1;yield* act(a,2.4,t=>P(-.5,6.6,.35,[2.4,0],[-2,0],[5.6,8+Math.sin(t*3)],null,.1));yield* act(a,2.4,reading);yield* stairs(a,-1);yield* walk(a,160,{v:7});yield* act(a,2,point);yield* stairs(a,-1);yield* walk(a,240,{v:7});yield* act(a,3,reading);}}});
  /* concrete test corner: rod the slump cone, lift it off, measure, write it down */
  let slump=null;if(gx!==null&&inR(-66,-30)&&!phone){ln(yard,`M-59 ${G-.8}h12M-42 ${G}v-4.4h4.4v4.4M-37 ${G}v-4.4h4.4v4.4M-39.6 ${G-4.8}v-4.4h4.4v4.4`,.6,.9,'rgba(86,200,240,.10)');const cone=ln(live,'M-2.6 0L-1.3 -6.4H1.3L2.6 0ZM-2 -3h-1.4M2 -3h1.4',.8,.9,'#16323f'),mud=ln(live,'',.7,.9,'rgba(160,220,242,.25)');slump={cone,mud,y:0,h:0,x:-53};
    person({far:1,x:-62,script:function*(a){yield;let i=0;while(true){a.dir=1;yield* walk(a,-62);a.dir=1;slump.y=0;slump.h=0;a.tool='rod';yield* act(a,5,t=>P(-.8,6.2,.5,[2,0],[-2,0],[7.6,10.6+1.7*Math.sin(t*5)],[6.8,11.6+1.7*Math.sin(t*5)],.2),20);a.tool=null;yield* act(a,2.6,t=>{const q=ss((t-.6)/1.8);slump.y=11*q;slump.h=q;return P(-1.2*(1-q),mix(5.6,7,q),mix(1,.2,q),[2,0],[-1.8,0],[8.2,mix(4,14,q)],[7.4,mix(4,14,q)],.1);},14);yield* act(a,2.4,t=>{slump.y=11-11*ss(t/1.4);slump.dx=6*ss(t/1.4);return P(-1.4,5.4,1.1,[2,0],[-1.6,0],[8,5],[7,5],.2);});a.tool='paper';yield* act(a,4,reading);a.tool=null;yield* breather(a,i++);slump.dx=0;}}});}
  if(side){
    /* plasterer, floor 7: long strokes up the finished wall, back to the board for more */
    person({row:1,x:248,script:function*(a){yield;let i=0;a.f=0;yield* trip(a,7,249,4.5,15.6);while(true){for(const x of [249,256,263]){yield* walk(a,x,{v:6});a.dir=1;a.tool='trowel';yield* act(a,5.4,t=>{const q=(1-Math.cos(t*2.3))/2,b=1-q;return P(-.5*b,mix(5.9,7.2,q),mix(.5,.05,q),[2,0],[-1.8,0],[5.2,mix(3.6,17.6,q)],[2.6,mix(6,11,q)],mix(.1,-.25,q));},16);a.tool=null;}yield* act(a,2.4,t=>stoop(Math.sin(Math.min(1,t/2.3)*Math.PI),2));yield* admire(a);if(i++%2)yield* breather(a,i>>1);}}});
    /* electrician, floor 10: up on a small step, fixing the tray under the slab */
    const step=ln(live,`M171 ${lvl(10)-1}L174 ${lvl(10)-8}H183L186 ${lvl(10)-1}M172.6 ${lvl(10)-4.4}H184.4`,.55,.9);live.insertBefore(step,men);stepLadder=step;
    person({row:1,x:186,script:function*(a){yield;let i=0;a.f=0;yield* trip(a,10,178,5.5,18.2);while(true){a.y=lvl(10);yield* walk(a,178,{v:6});a.dir=i%2?-1:1;yield* act(a,.8,t=>{a.y=lvl(10)-7.4*ss(t/.7);return P(0,7,.1,[1.2,0],[-1,1.5*Math.sin(Math.PI*cl(t/.7))],null,null);},14);a.tool='drill';yield* act(a,7,t=>P(0,7.2,-.04,[1.2,0],[-1.2,0],[2.6+.1*Math.sin(t*48),18.4],[1.2,17],-.5));a.tool=null;yield* act(a,.8,t=>{a.y=lvl(10)-7.4*(1-ss(t/.7));return P(0,7,.1,[1.2,0],[-1,1.5*Math.sin(Math.PI*cl(t/.7))],null,null);},14);a.y=lvl(10);yield* walk(a,i%2?166:192,{v:7});yield* act(a,2.2,t=>stoop(Math.sin(Math.min(1,t/2.1)*Math.PI),3));yield* breather(a,i++);}}});
  }
  /* where the two of them stand for every joint: at a foot plate they kneel, at a head plate they reach up, at the strut they stand */
  const JOBS=Object.keys(lifts).map(Number).map(n=>{const [t,up]=lifts[n];return {n,p:[-1,1].map(q=>{const jx=q<0?X0+4:X1-4;return up?{x:jx-q*3,y:lvl((t+1)*TIER)+17,f:(t+1)*TIER-1,px:jx-q*10.6,d:q,h:17.9}:{x:jx-q*11,y:lvl(t*TIER)-3.4,f:t*TIER,px:jx-q*19.4,d:q,h:3.2};})};}).concat([{n:18,p:[-1,1].map(q=>({x:XM+q*18,y:SY,f:14,px:XM+q*25.4,d:-q,h:11.4}))}]).sort((a,b)=>a.n-b.n);
  [0,1,2,3].forEach(z=>{const i=z%2,crewB=z>1,mine=JOBS.filter(J=>[9,14,18].includes(J.n)===crewB);person({x:crewB?(i?232:172):i?258:142,shield:1,script:function*(a){yield;a.free=true;a.f=0;let from=crewB?3:5.1;const J0=[front,frontB];
    if(W.c>=20.2){a.vis=0;while(true)yield;}
    for(const J of mine){const p=J.p[i],arrive=J.n+(J.n===19?.4:.5);if(W.c>J.n+.97){a.x=p.px;a.f=p.f;a.y=lvl(p.f);from=J.n+.97;continue;}
      a.tool=null;a.welding=false;yield* trip(a,p.f,p.px,from,arrive,{lane:1,ease:J.n===19?2.4:1});a.dir=p.d;a.tool='torch';
      const near=()=>W.c<J.n+.97;while(near()){yield;a.dir=p.d;a.lane=J0;a.force=0;a.welding=W.c>J.n+.57&&W.c<J.n+.955;const h=p.h+.15*Math.sin(W.k*9);a.snap=14;
        a.t=!a.welding?(p.h<6?kneel([3,8],[2.4,6.4],.12,-.25):idle(W.k,[3,9.4],null,-.4)):p.h<6?kneel([4.8,h],[4,h-1.2]):p.h>14?P(.2,7.2,-.02,[1.7,0],[-1.7,0],[4.2,h],[3,h-1.8],-.42):P(0,6.9,.12,[1.9,0],[-1.8,0],[4.6,h],[3.6,h-1.4],.15);}
      a.welding=false;from=J.n+.97;}
    /* the steel is finished: mask up, a look at the work, a word, then down in the lift and off the site */
    a.force=0;yield* act(a,1.2,t=>idle(t,[3,9.4],null,-.35));a.tool=null;yield* act(a,1.6,hips);a.force=null;yield* walk(a,i?232:160,{v:6});a.lane=[men,menB];face(a,200);yield* act(a,2.6,i?t=>idle(t):talk);yield* act(a,1.2,i?talk:wipe);
    yield* ride(a,0);yield* walk(a,xR+36,{v:10.5});a.vis=0;while(true)yield;}});});

  /* ---- on the ground ---- */
  const rigger=person({hold:1,x:-20,front:1,script:function*(a){yield;let i=0;while(true){const last=W.u>.7,kn=kind(last?W.n+1:W.n),px=idles(kn)?-22:PICK[kn]-64;const X=Math.max(xL+9,px),hook=W.u<.09||W.u>.955;
      if(Math.abs(a.x-X)>3&&!hook)yield* walk(a,X,{v:9});a.dir=1;if(hook&&!idles(kn))yield* act(a,.5,t=>P(-.6,6.4,.42,[2.6,0],[-2,0],[5,12+Math.sin(W.k*5)],[5,10],-.25),12);else if(W.u<.3)yield* act(a,.6,()=>wave(W.k));else if(W.real&&i++%6===0)yield* breather(a,i/6|0);else yield* act(a,.8,t=>up(W.k));}}});
  void rigger;
  /* pump operator: works the lever, and washes the pump out after the last pour */
  person({hold:1,x:69,mid:1,script:function*(a){yield;let i=0,washed=false;while(true){a.dir=1;if(W.c>=DONE&&!washed){washed=true;W.wash=1;yield* act(a,12,t=>P(-.2,6.9,.14,[2.2,0],[-2,0],[5.4,9.6+1.6*Math.sin(t*2)],[4.2,9],.1));W.wash=0;}
      else if(W.flow)yield* act(a,.4,()=>P(.2,7,.2,[2.2,0],[-2,0],[6.4,10.6+.5*Math.sin(W.k*6)],[4,9.4],.05),12);else if(W.real&&i++%5===4)yield* breather(a,i/5|0);else yield* act(a,1.4,t=>idle(t,W.kd==='k'?[2.3,13.6]:null));}}});
  /* bar bender: pulls the lever, then cuts with sparks */
  person({far:1,hold:1,spark:1,x:346,script:function*(a){yield;let i=0;while(true){a.dir=1;yield* until(a,()=>(W.k+3)%9<2.2,t=>{const s=Math.sin(t*2);return P(s*.7,6.9,.3+.16*s,[2.4,0],[-2.2,0],[5+s*1.5,10.6+s],[4.4+s,10],.15);},8);yield* until(a,()=>(W.k+3)%9>=2.2,()=>P(-.8,6.4,.62,[2.6,0],[-2.2,0],[7.2,9.6],[6.4,10.4],.2),3);if(W.real&&++i%3===0)yield* breather(a,i/3);}}});
  /* driver: climbs down, watches the unloading, climbs back in */
  person({hold:1,x:98,front:1,script:function*(a){a.vis=0;yield;while(true){a.vis=0;yield;const t=trips(W.c).find(([p,,q])=>p>=PLAN.length&&'rb'.includes(q)&&W.c>=p-.03&&W.c<p+.1);if(!W.real||!t)continue;const out=t[1]+.33;a.x=97;a.y=G-7.5;a.dir=-1;a.vis=1;
      a.vis=.02;yield* act(a,1.2,s=>{a.vis=Math.max(.02,cl(s/.35));const q=ss(s/1.1);a.y=G-7.5*(1-q);return P(0,6.6-1.6*Math.sin(Math.PI*q),.1,[1.4,-1.2*(1-q)],[-1,2.4*(1-q)],[2.4,mix(17,9,q)],[1.6,mix(15,8,q)],.2);},16);a.y=G;yield* walk(a,82,{v:8});a.dir=-1;yield* until(a,()=>W.c>out,s=>s%12>8.6?point(s):s%12>5?hips(s):up(s),60);yield* walk(a,97,{v:11});a.dir=1;yield* act(a,1.1,s=>{a.vis=Math.max(.02,1-cl((s-.75)/.3));const q=ss(s);a.y=G-7.5*q;return P(0,6.6,.2,[1.8,2.6*(1-q)],[-.8,-1*(1-q)],[2.6,16],[2,14],-.1);},16);}}});
  if(gx!==null)person({hold:1,x:gx-20,script:function*(a){yield;let i=0;while(true){a.dir=1;if(W.gate)yield* act(a,.4,()=>P(0,7.2,0,[1.4,0],[-1.2,0],[5.6+Math.sin(W.k*6),13],null,-.05),12);else if(i++%5===4)yield* breather(a,i/5|0);else yield* act(a,1.4,idle);}}});
  if(!phone){
    /* two people carry one long bundle, in step */
    if(inR(384,484)){const L=person({far:1,x:438,script:function*(a){yield;while(true){yield* walk(a,438,{pair:1});a.dir=-1;yield* until(a,()=>!W.real||W.u>.24&&W.u<.46&&!W.trucks.some(T=>T.b>350&&T.a<500),t=>t%9<4?talk(t):hips(t),1e9);yield* act(a,.6,t=>idle(t,[4,11],null));yield* act(a,.9,t=>stoop(t/.8,4),14);a.tool='long';yield* act(a,1,t=>stoop(1-t/.9,mix(4,8,ss(t))),14);yield* walk(a,394,{pair:1,v:7.5});yield* act(a,.9,t=>stoop(t/.8,9),14);a.tool=null;yield* act(a,.8,t=>stoop(1-t/.8,9),14);yield* act(a,1.6,talk);}}});
      person({hold:1,far:1,x:466,script:function*(a){yield;let d=0,px=L.x;a.snap=16;while(true){const dt=yield;void dt;const m=Math.abs(L.x-px);d+=m;px=L.x;a.x=L.x+28;a.y=L.y;a.dir=L.dir;a.t=m>.004?gait(d+STR/2,L.tool?HOLD.long:{}):L.t.slice();}}});}
    if(inR(530,632))person({far:1,x:560,script:function*(a){yield;let i=0;while(true){yield* walk(a,530+(i*37)%95,{v:8});yield* act(a,2.2,t=>stoop(Math.sin(Math.min(1,t/2.2)*Math.PI)*.9,5));yield* breather(a,i++);}}});
    if(E(636,656)){person({far:1,x:640,script:function*(a){yield;while(true){a.dir=1;yield* act(a,6,t=>P(-1.6,6.5,.42+.02*Math.sin(t),[1.6,0],[-2.8,0],[4.6,13],[4,11.4],-.25));yield* act(a,2,t=>wave(t));yield* act(a,2.4,reading);}}});}
    if(E(878,898)){person({hold:1,far:1,x:880,boss:1,script:function*(a){yield;a.tool='paper';a.dir=1;while(true){yield* act(a,5,reading);yield* act(a,2.4,t=>point(t,.6));}}});person({hold:1,far:1,x:894,dir:-1,script:function*(a){yield;a.dir=-1;while(true){yield* act(a,3,talk);yield* act(a,2.6,t=>idle(t,[5.4,11.4],null,.2,.14));yield* act(a,2,hips);}}});}
    /* tea by the office: come over, sit, drink, go back */
    if(E(782,808)){ln(yard,`M784 ${G-4.4}H806M787 ${G}v-4.4M803 ${G}v-4.4`,.5,1.1);[0,1].forEach(i=>person({hold:1,far:1,x:790+i*11,dir:i?-1:1,script:function*(a){yield;while(true){const seat=787+i*15;yield* walk(a,seat,{v:7});a.dir=i?-1:1;a.tool='cup';yield* act(a,36+i*9,t=>sit(t,(t+i*3)%7>4.6),7);a.tool=null;yield* act(a,1.4,hips);yield* walk(a,i?824:772,{v:8});yield* act(a,9,t=>t%9<4?hips(t):talk(t));}}}));}
  }
  /* the site dog: trots about, sits, wags */
  const dog={g:mk(live,'g',{}),x:0,d:1};dog.far=ln(dog.g,'',.45,1);dog.b=ln(dog.g,'M-3.6 -5.2H2.6',.9,2.6);dog.near=ln(dog.g,'',.9,1.1);dog.h=ln(dog.g,'',.95,1.3);dog.t=ln(dog.g,'',.9,1);
  const dogA=phone?xR-46:535,dogB=phone?xR-14:628;
  const DG={};live.insertBefore(dog.g,lorries);
  const dogSim=dt=>{const truck=W.trucks.find(T=>T.v>5&&DG.x>T.a-70&&DG.x<T.b+70&&(T.dir>0?DG.x>T.a-30:DG.x<T.b+30)),prey=birds.find(b=>b.st==='sit'&&b.pl==='grd'&&!phone);let v=0,to=null;DG.t+=dt;
    if(truck){const mid=(truck.a+truck.b)/2;if(DG.m!=='watch'){DG.m='watch';DG.t=0;DG.to=Math.max(dogA-14,Math.min(dogB+8,DG.x+truck.dir*13));}if(DG.t<1.1){to=DG.to;v=22;}else DG.dir=mid>DG.x?1:-1;DG.z=-1.6;}
    else if(prey&&W.real&&prey.t>5.5){DG.m='chase';to=prey.x-(DG.x<prey.x?6:-6);v=46;}
    else{if(DG.m!=='trot'){DG.m='trot';DG.t=0;DG.rest=2.5;}if(DG.rest>0)DG.rest-=dt;else{to=DG.goal;v=17;if(Math.abs(DG.x-DG.goal)<1){DG.goal=DG.goal===dogB?dogA:dogB;DG.rest=8;to=null;}}DG.z=0;}
    const go=to!==null&&Math.abs(to-DG.x)>.6;if(go){DG.dir=to>DG.x?1:-1;const s=Math.min(Math.abs(to-DG.x),v*dt);DG.x+=DG.dir*s;DG.gait+=s*.53;}DG.run=go?1:0;DG.zz+=((DG.z||0)-DG.zz)*Math.min(1,dt*6);};
  const drawDog=k=>{const x=DG.x,dir=DG.dir,m=DG.run,s=m?0:1,gk=k,q=DG.gait,l=(p,o)=>m?`M${o} -4.6L${n2(o+1.7*Math.sin(q+p))} ${n2(-Math.max(0,Math.cos(q+p))*1.1)}`:'';dog.g.setAttribute('transform',`translate(${n2(x)} ${n2(G-.6+DG.zz)}) scale(${dir} 1)`);void gk;
    dog.near.setAttribute('d',s?'M2 -5.4V0h1M-3 -1.6L-.6 -.4h1.6':l(0,2.2)+l(3.1,-3.2));dog.far.setAttribute('d',s?'M1 -5V0h1':l(3.1,1.6)+l(0,-2.6));setD(dog.b,s?'M-2.8 -2.4L1.8 -7':'M-3.4 -5.4H2.6');const y=s?(DG.m==='watch'?-9.6:-8.6):-7.2+.3*Math.sin(q*2),hx=s?2.6:4.2;dog.h.setAttribute('d',`M${n2(hx-1.4)} ${n2(y+1.8)}L${n2(hx)} ${n2(y)}h2.4M${n2(hx-.2)} ${n2(y-.4)}l-1 1.4`);dog.t.setAttribute('d',s?`M-3.4 -1.4q-2 ${n2(.6*Math.sin(k*13)*(DG.m==='watch'?.1:1))} -3 ${n2(-1.6+1.4*Math.sin(k*13)*(DG.m==='watch'?.1:1))}`:`M-3.8 -5.8q-1.6 -.6 -2.2 ${n2(-2.4+.9*Math.sin(k*11))}`);};
  /* birds: they sit on the arm and move with it, look up when the trolley comes near, take off one after another,
     circle, and settle somewhere calm; now and then the flock leaves for a while */
  const FL={t:0,stay:3,hop:25,last:'',log:{}};let seed=7;const rB=()=>{seed=seed*16807%2147483647;return seed/2147483647;},any=L=>L[Math.floor(rB()*L.length)];
  const birds=[0,1,2,3].map(i=>({i,e:ln(live,'',.85,1),st:'gone',pl:'away',to:'away',sx:0,x:xR+80,y:0,d:-1,t:0}));
  const local=(x,y)=>{const q=-W.cr.bend*Math.PI/180,dx=x-MX;return [MX+dx*Math.cos(q)-y*Math.sin(q),W.J+dx*Math.sin(q)+y*Math.cos(q)];};
  const spotOf=(b,pl)=>pl==='jib'?local(b.sx,-7):pl==='cw'?local(b.sx,0):pl==='roof'?[b.sx,G-(b.sx>835&&b.sx<851?35:30)]:pl==='grd'?[b.sx,G]:[xR+70+b.i*22,W.J-50-b.i*12];
  const canLand=()=>W.real&&W.cr.x<150&&(W.u>.78||W.u<.05||W.kd==='k'&&W.u<.8);
  /* a new place to sit every time, sometimes spread out, sometimes close together */
  const seat=(b,pl)=>{if(pl==='away')return 0;const [lo,w]={jib:[248,46],cw:[315,32],roof:[816,54],grd:[499,27]}[pl],T=birds.filter(q=>q!==b&&q.to===pl).flatMap(q=>q.st==='walk'?[q.sx,q.wx]:[q.sx]);let gap=pl==='cw'?6.4:rB()<.3?5.4:8.6;for(let n=0;n<30;n++){const x=lo+rB()*w;if(T.every(q=>Math.abs(q-x)>gap)&&!(pl==='roof'&&(Math.abs(x-826)<3||Math.abs(x-835.5)<2.5||Math.abs(x-850.5)<2.5)))return x;gap*=.985;}let bx=lo,bd=-1;for(let x=lo;x<=lo+w;x+=.5){const d=Math.min(99,...T.map(q=>Math.abs(q-x)));if(d>bd){bd=d;bx=x;}}return bx;};
  const calm=()=>{const L=['cw'];if(E(812,874))L.push('roof','roof');if(E(530,632)&&!W.trucks.some(T=>T.v>5))L.push('grd','grd');return any(L);};
  const go=(b,pl,o={})=>{b.to=pl;if(!o.same)b.sx=seat(b,pl);b.sty=o.sty||any(['circle','circle','wide','straight']);b.R=b.sty==='wide'?38+rB()*16:16+rB()*14;b.turnTo=rB()<.5?1:-1;b.ang=o.ang;b.dur=o.T;b.look=o.look===undefined?.45+rB()*.3:o.look;b.lift=8+rB()*16;
    if(b.st==='fly'){b.p0=[b.x,b.y];b.t=0;}else{b.st=b.st==='gone'?'wait':'alert';b.t=-(o.delay||0);}};
  const stroll=(b,x,delay)=>{b.st='walk';b.t=-delay;b.wx=x;};
  const startle=(L,where)=>{const tx=W.cr.x,D=[...L].sort((a,b)=>Math.abs(a.x-tx)-Math.abs(b.x-tx)),far=Math.min(...L.map(b=>b.sx)),M=['scatter','order'];if(where==='jib'){M.push('swoop','swoop');if(far>252)M.push('shuffle','shuffle');if(L.length>2)M.push('split');}
    let m=any(M);while(m===FL.last)m=any(M);FL.last=m;FL.log[m]=(FL.log[m]||0)+1;FL.t=0;FL.hop=14+rB()*16;const to=where==='jib'?(rB()<.26?'away':calm()):any(E(812,874)?['cw','roof']:['cw']);FL.stay=to==='away'?16+rB()*18:rB()<.2?60+rB()*50:7+rB()*15;
    const inwards=Q=>[...Q].sort((a,b)=>b.sx-a.sx).forEach((b,i)=>stroll(b,297-i*(5.6+rB()*1.6)-rB()*1.5,rB()*.5));
    const oneByOne=Q=>{let t=0;const wait=rB()<.4?Q.length-1:-1;Q.forEach((b,i)=>{go(b,to,{delay:t+(i===wait?.9:0)});t+=.15+rB()*.45;});};
    if(m==='scatter'){FL.meet=[mix(D[0].x,340,rB()),W.J-20-rB()*30+(where==='jib'?0:60)];const a0=rB()*1.2;D.forEach((b,i)=>go(b,to,{sty:'burst',delay:rB()*.14,look:.1+rB()*.12,ang:-2.9+a0*.5+i*.86}));}
    else if(m==='order')oneByOne(rB()<.65?D:[...D].sort(()=>rB()-.5));
    else if(m==='swoop'){let t=0;D.forEach(b=>{go(b,'jib',{same:1,sty:'swoop',delay:t,look:.3+rB()*.2,T:Math.max(5.4,(.85-W.u)*20-t-.5)});t+=.12+rB()*.3;});}
    else if(m==='split'){oneByOne(D.slice(0,2));inwards(D.slice(2));}
    else inwards(D);};
  const birdSim=dt=>{if(!W.real)return;FL.t+=dt;birds.forEach(b=>{if(b.pl==='jib'&&b.st==='sit'&&b.to==='jib'){const o=birds.find(q=>q.i<b.i&&q.st==='sit'&&q.pl==='jib'&&Math.abs(q.sx-b.sx)<4.6);if(o)stroll(b,b.sx>=o.sx&&o.sx<291||o.sx<254?o.sx+6:o.sx-6,0);}});
    const near=W.cr.x>184&&W.u>.3&&W.u<.8&&!idles(W.kd),still=b=>b.st==='sit'||b.st==='walk';
    if(near){const L=birds.filter(b=>b.pl==='jib'&&still(b)&&b.seen!==W.n);if(L.length){L.forEach(b=>{b.seen=W.n;});startle(L,'jib');}birds.forEach(b=>{if(b.st==='fly'&&b.to==='jib'&&b.sty!=='swoop')go(b,'cw',{sty:'circle'});});}
    {const L=birds.filter(b=>b.pl==='grd'&&b.st==='sit');if(L.length&&(DG.m==='chase'&&Math.abs(DG.x-513)<25||crew.some(a=>a.vis&&a.going&&a.y>G-2&&a.x>494&&a.x<527)||W.trucks.some(T=>T.v>5&&T.b>470&&T.a<550)))startle(L,'grd');}
    const off=birds.filter(b=>b.to!=='jib'),set=off.length&&off.every(b=>b.st==='sit'||b.st==='gone');
    if(set&&FL.t>FL.stay&&canLand()){const G2=off.length>2&&rB()<.28?off.slice(0,2):off;let t=0;[...G2].sort(()=>rB()-.5).forEach(b=>{go(b,'jib',{delay:t,look:.1});t+=rB()*.8;});FL.t=0;FL.stay=6+rB()*14;}
    else if(set&&FL.t>FL.hop&&FL.stay-FL.t>12){FL.hop=FL.t+14+rB()*18;const p=calm();off.filter(()=>rB()<.75).forEach(b=>{if(b.pl!==p&&b.pl!=='away')go(b,p,{delay:rB()*1.6});});}
    birds.forEach(b=>{b.t+=dt;
      if(b.st==='sit'){[b.x,b.y]=spotOf(b,b.pl);b.busy=Math.max(0,(b.busy||0)-dt);if(b.t>b.turn){b.turn=b.t+1.4+rB()*4;const q=rB();if(q<.4)b.d=-b.d;else if(q<.72)b.busy=1.4+rB()*1.6;else if(b.pl!=='cw'&&b.pl!=='roof'){const x=b.sx+(rB()<.5?-1:1)*(3+rB()*5),[lo,hi]=b.pl==='jib'?[248,297]:[499,526];if(x>lo&&x<hi&&birds.every(o=>o===b||o.to!==b.pl||o.st!=='walk'&&Math.abs(o.sx-x)>5&&(o.sx-b.sx)*(o.sx-x)>0))stroll(b,x,0);}}
        b.flap=Math.max(0,(b.flap||0)-dt*1.6);if((b.pl==='jib'||b.pl==='cw')&&Math.abs(W.cr.bend-(b.bend||0))>.16||wind(k)>.86&&rB()<dt*1.5)b.flap=1;b.bend=W.cr.bend;}
      else if(b.st==='walk'){if(b.t>0){const g=b.wx-b.sx;b.d=g>0?1:-1;b.sx+=Math.sign(g)*Math.min(Math.abs(g),dt*10);if(Math.abs(b.wx-b.sx)<.05){b.st='sit';b.t=0;b.turn=2+rB()*3;b.busy=0;if(near)b.d=-1;}}[b.x,b.y]=spotOf(b,b.pl);}
      else if(b.st==='wait'){if(b.t>0){b.st='fly';b.t=0;b.p0=[xR+70+b.i*22,W.J-50-b.i*12-rB()*40];b.x=b.p0[0];b.y=b.p0[1];}}
      else if(b.st==='alert'){if(b.pl!==b.to&&b.t<0||b.t<b.look){const s0=b.sx;if(b.hx===undefined)b.hx=b.x;void s0;}if(b.t>b.look){b.st='fly';b.t=0;b.p0=[b.x,b.y];}}
      else if(b.st==='fly'){const p=spotOf(b,b.to),[x0,y0]=b.p0,D=Math.hypot(p[0]-x0,p[1]-y0),loop=b.to==='away'||D>420||b.sty==='straight'?0:1;let T,q,px=b.x,py=b.y;
        if(b.sty==='swoop'){T=b.dur;q=cl(b.t/T);const s=b.turnTo;b.x=mix(x0,p[0],ss(q))+(1-Math.cos(6.283*q))*(34+b.i*5)+18*s*Math.sin(12.566*q)*Math.sin(Math.PI*q);b.y=mix(y0,p[1],ss(q))+(36+b.i*4)*Math.pow(Math.sin(Math.PI*Math.min(1,q*1.08)),.8)*(1-ss((q-.93)/.07))-9*Math.sin(18.85*q)*Math.sin(Math.PI*q);}
        else if(b.sty==='burst'){T=Math.max(4,D/72+1.8);q=cl(b.t/T);const e=1-Math.pow(1-q,1.6),m=1-e,A=[x0+Math.cos(b.ang)*150,y0+Math.sin(b.ang)*105],M=FL.meet||p;b.x=m*m*m*x0+3*m*m*e*A[0]+3*m*e*e*mix(M[0],p[0],.4)+e*e*e*p[0];b.y=m*m*m*y0+3*m*m*e*A[1]+3*m*e*e*(Math.min(M[1],p[1]-26))+e*e*e*p[1];}
        else{T=Math.max(1.3,D/86+loop*(b.sty==='wide'?3.7:2.1));q=cl(b.t/T);const e=ss(q)*.7+q*.3;b.x=mix(x0,p[0],e)+loop*b.turnTo*b.R*Math.sin(6.283*q)*Math.sin(Math.PI*q);b.y=mix(y0,p[1],e)-(b.lift+Math.min(24,D*.09))*Math.sin(Math.PI*q)-loop*b.R*.35*(1-Math.cos(6.283*q));}
        if(Math.abs(b.x-px)>.01)b.d=b.x>px?1:-1;b.up=q<.12||q>.9?1:0;b.glide=!b.up&&(b.y-py>-.05*dt*60&&Math.sin(b.t*1.7+b.i*2)>-.2);
        if(q>=1){b.pl=b.to;b.st=b.to==='away'?'gone':'sit';b.t=0;b.turn=.8+rB()*3;b.busy=0;b.flap=.8;}}});};
  const drawBirds=(k,on)=>birds.forEach((b,i)=>{const v=on&&b.st!=='gone'&&b.st!=='wait';op(b.e,v?1:0);if(!v)return;const {x,y,d}=b,q=(a,z)=>`${n2(x+a*d)} ${n2(y+z)}`;
    if(b.st==='fly'){const w=b.glide?-.35+.12*Math.sin(k*3+i):Math.sin(k*(b.up?24:15)+i*2)*(b.up?1.25:1);b.e.setAttribute('d',`M${n2(x-4)} ${n2(y-2.4*w)}Q${n2(x-1.6)} ${n2(y-1.6*w-1)} ${n2(x)} ${n2(y)}Q${n2(x+1.6)} ${n2(y-1.6*w-1)} ${n2(x+4)} ${n2(y-2.4*w)}M${q(-1.6,.5)}L${q(1.8,-.2)}`);return;}
    const al=b.st==='alert'&&b.t>-.35,wk=b.st==='walk'&&b.t>0,j=al&&b.t>0?-2.2*Math.sin(Math.PI*cl(b.t/.4)):wk?-.8*Math.abs(Math.sin(k*9+i)):0,h=al?-2.3:wk?-1.4:b.st==='sit'&&b.busy>0?(b.pl==='grd'?1:.9+.5*Math.sin(k*11+i)):b.pl==='grd'&&(k*1.1+i*.7)%4<1.6&&Math.sin(k*9+i)>0?1:k*1.3%3+i*.4<.5?.2:-1.2,f=b.flap>0||al&&b.t>.35;
    b.e.setAttribute('d',`M${q(-1.8,j-1.4)}Q${q(-.2,j-3)} ${q(1.2,j-2)}L${q(2.4,j-2+h)}L${q(3.4,j-1.7+h)}M${q(-1.8,j-1.4)}L${q(-3.4,j-.7)}M${q(0,j-.8)}V${n2(y+(j<-.4?j+.4:0))}`+(f?`M${q(-.4,j-2.2)}L${q(-2.2,j-4.4-1.6*Math.sin(k*26))}M${q(.4,j-2.2)}L${q(2,j-4.6-1.6*Math.sin(k*26))}`:''));});
  const liveInit=()=>{cargoIs=null;W.most=0;W.st={};W.log={};W.sparks=[];Object.assign(DG,{x:dogA,dir:1,m:'trot',t:0,to:dogA,goal:dogB,rest:0,run:0,gait:0,z:0,zz:0});Object.assign(FL,{t:0,stay:2,hop:25,last:'',log:{}});seed=7;birds.forEach(b=>{b.st='gone';b.pl=b.to='away';b.t=0;b.seen=-1;b.busy=b.flap=0;});W.trucks=[];W.offAt=undefined;W.flowWas=0;W.flagK=undefined;const q=JSON.parse(pileN);Object.keys(q).forEach(n=>{piles[n].n=q[n];});piles.wall.f=-1;lamps.forEach(q=>{q.a=q.w=0;});stock.last=-1;};
  /* stock: deliveries fill the stacks, work empties them */
  const stock={last:-1,t:0},stockSim=dt=>{if(!W.real)return;stock.t+=dt;const id=W.n;if(W.u>.62&&stock.last!==id){stock.last=id;if(W.kd==='r')piles.barA.n=Math.min(4,piles.barA.n+2);if(W.kd==='b'){piles.blkA.n=Math.min(6,piles.blkA.n+3);piles.yard.n=Math.min(8,piles.yard.n+3);}}
    if(stock.t>27){stock.t=0;['barB','blkB','fix'].forEach(q=>{if(piles[q].n>0)piles[q].n--;});}};
  /* work lamps: hung under the slab where somebody is working */
  const lamps=[[1,158],[2,206],[3,244],...(phone?[]:[[5,150],[4,232]])].map(([n,x])=>({n,x})).concat([{who:'mason'},{who:'fit'},...(side?[{at:7,x:252},{at:10,x:176}]:[])]).map(q=>{const g=mk(live,'g',{});live.insertBefore(g,men);mk(g,'circle',{r:19,cy:3,style:'fill:url(#fHalo);fill-opacity:.62;stroke:none'});mk(g,'path',{d:`M-4 1L-15 ${n2(FH-17)}H15L4 1Z`,style:'fill:#c4e8ff;fill-opacity:.055;stroke:none'});ln(g,'M0 -4V0M-2.4 1.6A2.4 2.4 0 0 1 2.4 1.6Z',.8,.9,'#eafaff');return Object.assign(q,{g});});
  const drawLamps=(k)=>lamps.forEach((q,i)=>{let f,x=q.x,on=1;if(q.who==='mason'){f=mason.f;x=mason.pile?mason.pile[0]+14:0;on=W.real&&mason.pile&&mason.y===lvl(f)?1:0;}else if(q.who==='fit'){const w=wins[Math.min(W.fit,wins.length-1)];f=w.f;x=w.x+w.w/2;on=W.real?1:0;}else if(q.at){f=q.at;on=W.F>q.at+8?1:0;}else{f=W.fl-q.n;on=cl((f+.4)*2);f=Math.max(0,f);}
    if(q.x===undefined&&x)q.sx=x;q.o=(q.o||0)+(on-(q.o||0))*.12;op(q.g,q.o*(.94+.06*Math.sin(k*2.3+i*2)));q.lx=q.sx||x;q.ly=lvl(f);q.g.setAttribute('transform',`translate(${n2(q.lx)} ${n2(lvl(f+1)+12)}) rotate(${n2(q.a||0)} 0 -4)`);});
  const lampSim=dt=>lamps.forEach(q=>{q.a=q.a||0;q.w=q.w||0;if(W.real&&q.ly!==undefined){crew.forEach(a=>{const d=a.x-q.lx;if(a.vis&&a.going&&Math.abs(a.y-q.ly)<3&&Math.abs(d)<5)q.w+=a.dir*-26*dt;});if(lift.stop>0&&q.lx>225&&Math.abs(lvl(lift.y)-q.ly)<3)q.w+=60*dt;q.w+=(wind(k)-.36)*3*Math.sin(k*1.7+q.lx)*dt;}q.w+=(-q.a*9-q.w*.55)*dt;q.a=Math.max(-13,Math.min(13,q.a+q.w*dt));});

  /* what is far stays quiet, what matters is strong */
  [...yard.children].forEach(e=>{const d=e.getAttribute('d')||'';if(e.tagName==='path'&&!d.startsWith('M520')&&!d.startsWith('M530'))e.style.strokeOpacity=n2(+e.style.strokeOpacity*.74);});
  crane.querySelectorAll('path').forEach(e=>{e.style.strokeOpacity=n2(Math.min(.95,+e.style.strokeOpacity*1.4));});
  if(!clear){const g=mk(defs,'linearGradient',{id:'veil',x1:0,y1:0,x2:0,y2:1});[[0,0],[.09,.6],[.9,.6],[1,0]].forEach(([a,q])=>mk(g,'stop',{offset:a,'stop-color':'#07090d','stop-opacity':q}));
    mk(live,'rect',{x:n2(xL-120),y:n2(words[0]),width:n2(xR-xL+240),height:n2(words[1]-words[0]),style:'fill:url(#veil);stroke:none'});}
  /* back to front: what stands on the floors, back row, inner columns, front row, outer columns, lift cage, braces, then the pipe and the trucks */
  [dog.g,menB,gIn,gT,men,gOut,cageF,gX,gFly].forEach(e=>live.insertBefore(e,pipeO));
  crew.forEach(a=>a.init());
  const sense=(cc,kk)=>{const F=Fof(cc),n=Math.max(0,Math.floor(cc));let fl=0;for(let f=1;f<=NFL;f++)fl+=ss((F-f-.2)/.3);const kd=kind(n);Object.assign(W,{c:cc,k:kk,F,fl,n,u:Math.max(0,cc-n),kd,col:pourAt(cc),dropX:{x:XM,s:XM,r:220,b:220,m:140}[kd]||46,real:cc>=LAPSE});
    /* the pump: when is the arm out, when does concrete run */
    {const u=W.u,lift=!idles(kd);if(cc>=LAPSE){W.flow=kd==='k'&&u>.2&&u<.5?1:0;W.open=n===LAPSE?1-ss(u/.06):kd==='k'?ss((u-.02)/.15)-ss((u-.53)/.17):0;}
      else{W.flow=cc>0&&u>.69&&u<.95?1:0;W.open=n===0?ss((u-.58)/.1):n===4?1-ss((u-.96)/.04):n<5?1:lift?Math.max(1-ss(u/.06),ss((u-.61)/.07))*(n===5&&u<.6?0:1):1;}}
    if(W.flowWas&&!W.flow)W.offAt=kk;W.flowWas=W.flow;craneAt(cc,kk,cl((t-16)/3));
    };
  const hidden=(a,x=a.x)=>{if(a.y>G-1||Math.abs(a.y-lvl(NFL))<3||W.F<NFL&&a.y<lvl(W.fl-3))return false;const f=Math.round((G-a.y)/FH);return [1,2,3].some(i=>Math.abs(x-colX(i,f))<colW(f)/2+3);};
  const rows=dt=>crew.forEach(a=>{if(!a.rowed)return;const near=crew.filter(b=>b!==a&&b.rowed&&b.vis&&Math.abs(b.y-a.y)<3&&Math.abs(b.x-a.x)<17),base=a.force!==null?a.force:a.o.row||0;let to=base;
    if(a.force===null&&a.vis){const gives=b=>b.force!==null||(a.going!==b.going?a.going:a.id>b.id),close=(b,d)=>{const x=b.x-a.x;return Math.abs(x)<(a.going&&x*a.dir>0&&(b.going?b.dir!==a.dir:true)?16:d);},full=r=>near.some(b=>b.tr===r&&close(b,8)),busy=near.some(b=>b.tr===base&&(gives(b)||a.tr!==base)&&close(b,a.tr===base?8:10.5));
      if(busy)to=1-base;if(to!==base&&near.some(b=>b.tr===to&&Math.abs(b.x-a.x)<7)&&!(near.some(b=>b.tr===base&&Math.abs(b.x-a.x)<7)))to=base;void full;}
    a.tr=to;a.rz+=(a.tr-a.rz)*Math.min(1,dt*7);const g=a.lane[a.rz>.5?1:0];if(a.g.parentNode!==g&&(!hidden(a)||Math.abs(a.rz-a.tr)<.02&&!a.going))g.appendChild(a.g);});
  const inFront=(p,q)=>!!(q.compareDocumentPosition(p)&4);      /* p is drawn over q */
  const fades=dt=>{const V=crew.filter(a=>a.vis),X=a=>a.x+(a.bk||0);
    V.forEach(a=>{let to=1;const wide=a.fd<.97?8.6:7.4;
      if(V.some(b=>b!==a&&Math.abs(X(b)-X(a))<wide&&Math.abs(b.y-a.y)<13&&inFront(b.g,a.g)))to=a.x>283&&a.x<301&&a.y<=G?.62:.34;
      if(a.y>G-12&&W.trucks.some(T=>T.el&&X(a)>T.a-2&&X(a)<T.b+2&&inFront(T.el,a.g)))to=Math.min(to,.5);
      a.fd+=(to-a.fd)*Math.min(1,dt*8);});
    let d=1;if(V.some(b=>b.y>G-2&&Math.abs(b.x-DG.x)<7))d=.36;if(W.trucks.some(T=>DG.x>T.a-3&&DG.x<T.b+3))d=.45;DG.fd=(DG.fd===undefined?1:DG.fd)+(d-(DG.fd===undefined?1:DG.fd))*Math.min(1,dt*8);};
  const simulate=dt=>{for(let d=dt;d>0;d-=.05){const q=Math.min(.05,d);lift.it.next(q);lift.stop=Math.max(0,(lift.stop||0)-q);dogSim(q);birdSim(q);lampSim(q);stockSim(q);crew.forEach(a=>{a.sim(q);a.push=0;});
    rows(q);fades(q);}};

  /* ---------- rope, hook and loads ---------- */
  const rope=ln(live,'',.6,.9),trol=ln(live,'M-5 0h10v3h-10z',.7,.9,'#112834'),hang=mk(live,'g',{});ln(hang,'M0 0V3M-1.8 3a1.8 1.8 0 1 0 3.6 0',.75,1);
  const load={r:mk(hang,'g',{}),k:mk(hang,'g',{}),b:mk(hang,'g',{}),x:mk(hang,'g',{})};
  load.r.s=ln(load.r,'',.6,.8);ln(load.r,'M-14 13H14M-15 14.7H13M-13 16.4H15M-14 18.1H14M-9 13v5.4M9 13v5.4',.75,.9);
  {const m=mk(hang,'g',{});load.m=m;ln(m,'M0 5L-20 12M0 5L20 12',.6,.8);ln(m,'M-22 12H22M-20 15H18M-18 18H16',.85,2.4);}
  {load.b.s=ln(load.b,'',.6,.8);let d='';for(let r=0;r<2;r++)for(let i=0;i<3;i++)d+=`M${-8+i*5.4} ${11+r*3.8}h5v3.3h-5z`;ln(load.b,d+'M-9 19H9',.7,.8,'rgba(86,200,240,.12)');}
  ln(load.x,'M0 5L-34 11M0 5L34 11',.6,.8);

  const heap={r:ln(live,'',.65,.9),b:ln(live,'',.6,.8)};
  heap.b.style.fill='#0e1c25';live.insertBefore(heap.r,men);live.insertBefore(heap.b,men);
  /* ---------- weld sparks ---------- */
  const spark=mk(live,'path',{style:'stroke:#dff5fd;stroke-width:.9;fill:none;stroke-linecap:round'}),rnd=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s);};

  const seg=(u,a,b)=>{const q=cl((u-a)/(b-a));return q*q*q*(q*(q*6-15)+10);};let flSmooth=0;
  let level=0,tickN=0;const S0={load:[0,0,0,0],arm:0,wet:0,mixer:false,bay:[]};let a0=0,b0=0;
  const craneAt=(c,k,slow)=>{const F=Fof(c),n=Math.max(0,Math.floor(c)),u=Math.max(0,c-n),kd=kind(n),nx=kind(n+1),J=mix(G-8,jibY(c),ss((c+.55)/.5)),real=c>=LAPSE;
    const isX=kd==='x',isS=kd==='s',dropX=W.dropX,low=q=>idles(q)?J+14:LOW[q],dropY=isS?SY-13:isX?pieces.find(p=>p.n===n).y-14:lvl(deckAt(n+.54))-(kd==='m'?50:20),up=J+14,P0=PICK[kd],P1=PICK[nx];
    let x=P0+(dropX-P0)*seg(u,.33,.47);const w0=real?.66:.6,w1=real?.79:.67;if(u>w0)x=mix(dropX,P1,seg(u,w0,w1));
    /* lowered fast, held just above the deck, then set down softly; the slings go slack before anyone unhooks */
    const down=real?.9*seg(u,.45,.528)+.1*ss((u-.534)/.026):seg(u,.45,.55);
    let y=u<.47?mix(low(kd),up,seg(u,.08,.33)):u<w0?mix(up,dropY,down-(real?seg(u,.61,.66):seg(u,.565,.6))):mix(up,low(nx),seg(u,w1,.97));if(u>=.45&&u<.47)y=mix(up,dropY,down);if(idles(kd)&&u<w0)y=up;
    const slack=real&&(kd==='r'||kd==='b')?2.6*ss((u-.562)/.018)*(1-ss((u-.6)/.012)):0,gust=(wind(k)-.36)*Math.sin(k*1.1)*1.1;
    const tt=u*20,sw=(q,a)=>q>0?Math.exp(-q*.7)*Math.sin(q*2.6)*a:0,free=Math.min(1,60/Math.max(1,y-J))*(1-ss(slack)),r=(1.5*(sw(tt-6.6,2.2)-sw(tt-9.2,2)-sw(tt-13.2,2)+sw(tt-15.6,1.6))+gust)*Math.PI/180*free*slow;
    const pull=idles(kd)?0:seg(u,.05,.12)-seg(u,.55,.62),bend=(pull+.10*pull*Math.sin(tt*3.1)*Math.exp(-Math.max(0,tt-1.6)*.6)*slow)*.55,Jx=J+Math.max(0,MX-x)*Math.tan(bend*Math.PI/180);
    const L=Math.max(4,y-Jx-3)+slack,hx=x-Math.sin(r)*L,hy=Jx+3+Math.cos(r)*L;
    W.J=J;W.cr={x,Jx,bend,hx,hy,slack,on:!idles(kd)&&u>.05&&u<.6,rise:u>.08&&u<.33,cross:u>.33&&u<.47};};
  function draw(c,k,slow){
    const F=Fof(c),n=Math.max(0,Math.floor(c)),u=Math.max(0,c-n),kd=kind(n),nx=kind(n+1),deck=deckAt(c);
    /* crews ride up with the deck, quickly but not in a jump */
    let fl=0;for(let f=1;f<=NFL;f++)fl+=ss((F-f-.2)/.3);
    const d={c,F,fl,gate:0};
    const setup=cl((c+.6)/.12);ground.setAttribute('d',`M${n2(mix(XM,xL,setup))} ${G}H${n2(mix(XM,xR,setup))}`);op(yard,cl((c+.56)/.2));op(city,cl((c+.6)/.3));[men,menB,front,frontB,mid,midB].forEach(q=>op(q,cl((c+.45)/.2)));
    floors.forEach(o=>setFloor(o,F-(o.f-1)));walls.forEach(w=>setWall(w,c));
    const poured=i=>{const j=[2,3].indexOf(i);return j<0?1:cl((c-POURS[j]-.2)/.3);};const ci=pourAt(c);
    op(gT,ss((F-18.95)/.3));stubs.forEach(o=>{setStub(o,20*poured(o.i));op(o.fm,o.i===ci?1:0);const j=[2,3].indexOf(o.i),age=j<0?9:c-POURS[j]-.2;if(age>0&&age<4){const w=colW(NFL),x=colX(o.i,NFL)-w/2,h=20*poured(o.i);setD(o.fr,`M${x} ${lvl(NFL)}v${n2(-h)}h${w}v${n2(h)}z`);}op(o.fr,age>0&&age<4?.6*(1-ss(age/3)):0);});
    drawSky(c);
    /* crane */
    const J=W.J;setMast(J);op(crane,cl((c+.5)/.12));ties.forEach(t=>op(t.e,ss((F-t.f-1)/.6)));op(lamp,k%2<1?.95:.2);
    const isX=kd==='x',isS=kd==='s';
    const {x,Jx,bend,hx,hy,slack}=W.cr,ready=cl((c+.1)/.1),bow=slack*.5;head.setAttribute('transform',`translate(0 ${n2(J)}) rotate(${(-bend).toFixed(3)} ${MX} 0)`);
    trol.setAttribute('transform',`translate(${n2(x)} ${n2(Jx)})`);rope.setAttribute('d',`M${n2(x-1.2)} ${n2(Jx+3)}Q${n2((x+hx)/2-1-bow*2)} ${n2(mix(Jx,hy,.6))} ${n2(hx-.8)} ${n2(hy)}M${n2(x+1.2)} ${n2(Jx+3)}Q${n2((x+hx)/2+1-bow)} ${n2(mix(Jx,hy,.6))} ${n2(hx+.8)} ${n2(hy)}`);hang.setAttribute('transform',`translate(${n2(hx)} ${n2(hy)})`);
    op(rope,ready);op(trol,ready);op(hang,ready);
    [['r',9,13],['b',8,11]].forEach(([q,a,b])=>{load[q].setAttribute('transform',`translate(0 ${n2(-slack)})`);setD(load[q].s,[-1,1].map(e=>`M0 ${n2(5+slack)}Q${n2(e*(a/2+slack*1.5))} ${n2((5+b)/2+slack*1.5)} ${e*a} ${b}`).join(''));});
    const on=u>.05&&u<.6?1:0;op(load.r,kd==='r'?on:0);op(load.b,kd==='b'?on:0);op(load.x,(isX||isS)&&u>.05&&u<.56?1:0);load.x.setAttribute('transform',isS?'scale(.62 1)':'');op(load.m,kd==='m'?on:0);S0.load=[hx,hy,!idles(kd)&&u>.05&&u<.6?1:0,u];
    /* delivered steel and blocks are used up over the next lift */
    ['r','b'].forEach(q=>{const mine=kd===q&&u>=.6,prev=kind(n-1)===q&&n>0;const v=mine?1:prev?1-cl(u/.46):0;op(heap[q],v>0?1:0);if(v)setD(heap[q],q==='r'?['M206 -1H234','M205 -2.7H233','M207 -4.4H235','M206 -6.1H234'].slice(0,Math.ceil(v*4)).join(''):[0,1,2,3,4,5].slice(0,Math.ceil(v*6)).map(i=>`M${n2(200+i%3*5.4)} ${n2(-1-(i>2?3.8:0))}h5v-3.3h-5z`).join(''));if(v)heap[q].setAttribute('transform',`translate(${q==='r'?0:12} ${n2(lvl(fl))})`);});
    /* braces: carried flat, then swung out into place and fixed */
    pieces.forEach(p=>{const fixed=c>=p.n+.64;op(p.e,fixed?1:0);const fly=p.n===n&&u>.05&&!fixed;op(p.fly,fly?1:0);
      if(fly){const o=seg(u,.54,.64);p.fly.setAttribute('transform',`translate(${n2(mix(hx,p.x,o))} ${n2(mix(hy+13+p.i*5,p.y,o))}) rotate(${n2(p.ang*o)})`);}});
    {const fx=c>=18.6;op(strutG,fx?1:0);const fly=isS&&u>.05&&!fx;op(strutFly,fly?1:0);if(fly)strutFly.setAttribute('transform',`translate(${n2(hx)} ${n2(hy+13)})`);}
    serv.forEach(q=>op(q.e,ss((F-q.f-6.5)/1.2)));wins.forEach(q=>op(q.g,q.i<W.fit?1:q.i===W.fit?W.fitting:0));
    mid2.forEach(q=>{const v=.9*ss((F-q.f-7.6)/1.2);op(q.e,v);if(q.q2)op(q.q2,v);});
    scaf.forEach(q=>op(q.e,ss((F-q.f-4)/.6)));
    if(win){op(win[0],1);op(win[1],k%37<30?1:.35);}
    plates.forEach(p=>op(p.g,ss((c-p.n-.62)/.05)));
    let sd='';const J1=u>.63&&u<.95?JOBS.find(q=>q.n===n):null,weld=J1?J1.p:[];
    const pt=weld.map((p,i)=>[p.x,p.y,i]);if((k+3)%9<2.2&&c>0)pt.push([366,G-11,9]);
    pt.forEach(([px,py,i])=>{const f=Math.floor(k*14);if(rnd(f+i*7)>.25)for(let j=0;j<6;j++){const a=rnd(f*3+j+i*11)*6.28,l=3+rnd(f+j*5+i)*7;sd+=`M${n2(px+Math.cos(a)*2)} ${n2(py+Math.sin(a)*2)}L${n2(px+Math.cos(a)*l)} ${n2(py+Math.sin(a)*l+1.5)}`;}});setD(spark,sd);W.sparks=pt;
    /* trucks */
    let blur=null,tv=1,kv=1;W.gate=0;W.trucks=[];const seen={},bay=[],turn=(T,pos,dir)=>{T.g.setAttribute('transform',`translate(${n2(pos)} ${G}) scale(${dir} 1)`);const v=T.pk!==undefined&&k>T.pk?Math.abs(pos-T.pp)/Math.max(.01,k-T.pk):0;const dk=Math.min(.1,Math.max(0,k-(T.pk||0))),fwd=dk>0&&Math.abs(pos-(T.pp===undefined?pos:T.pp))<20?v:0,ac=dk>0?(fwd-T.vs)/dk:0;T.vs+=(fwd-T.vs)*Math.min(1,dk*4);const e=Math.min(1,dk*5);T.pit+=(Math.max(-1.1,Math.min(1.5,-ac*.022))-T.pit)*e;T.sag+=(1.3*T.load-T.sag)*Math.min(1,dk*2.4);T.g.__dir=dir;T.bd.setAttribute('transform',`translate(0 ${n2(T.sag)}) rotate(${n2(T.pit)} ${-T.len*.6} -5)`);T.v=Math.min(60,v);T.pos=dir>0?[pos-T.len,pos]:[pos,pos+T.len];T.dir=dir;T.pp=pos;T.pk=k;if(level<1)T.fx(k,T.v);T.w.forEach(q=>q.setAttribute('transform',`rotate(${n2(pos*dir/4.6*57.3%360)})`));},
      drum=T=>{let q='';for(let i=0;i<4;i++){const w=((k*.45+i/4)%1),xx=-32-w*46;q+=`M${n2(xx)} ${n2(-13+Math.max(-1,(w-.6)*-8))}Q${n2(xx-5)} -22 ${n2(xx-1)} ${n2(-30+Math.abs(w-.45)*9)}`;}setD(T.st,q);};
    if(c<LAPSE){                                        /* time-lapse: trucks appear and are gone, as they do in a real one */
      const lift=!idles(kd)&&u<.5&&c>0,mix1=c>.6&&!lift&&(n<5||u>.56||idles(kd));const inn=lift?ss(u/.12):idles(kd)?1:ss((u-.56)/.12),out=lift?ss((u-.38)/.12):!idles(kind(n+1))&&kind(n+1)?ss((u-.94)/.06):0,off=(lift?-190*(1-inn)+230*out:-190*(1-inn)-210*out),vis=Math.min(1,inn*1.6)*(1-out);if(lift){const T=fleet[1].t;turn(T,PARK+off,1);blur=[PARK+off-108,vis*(inn<1||out>0?1:0)];tv=vis;op(T.bar,kd==='r'&&u<.05?1:0);op(T.steel,(kd==='x'||kd==='m')&&u<.05?1:0);op(T.sb,kd==='s'&&u<.05?1:0);seen.t1=1;}
      if(mix1){const T=fleet[1].k;turn(T,(n<5?-86:-18)+(n<5?0:off),-1);if(n>=5){blur=[-18+off+(out>0?100:-40),vis*(inn<1||out>0?1:0)];kv=vis;}drum(T);seen.k1=1;}}
    else trips(c).forEach(([p,,kk])=>{const key=kk==='k'?'k':kk==='b'?'b':'t',fi=p%2,T=fleet[fi][key];seen[key+fi]=1;let a,b;
      if(key==='k'){const a=cl((c-p+.26)/.24),z=cl((c-p-.54)/.24),far=Math.min(inX,-190)-110,pos=c<p+.54?mix(far,-18,1-Math.pow(1-a,2)):mix(-18,far,z*z);turn(T,pos,-1);T.load=1-cl((c-p-.2)/.3);drum(T);a0=pos;b0=pos+96;if(z>=1)seen[key+fi]=0;}
      else{const fast=kind(p-1)==='k',a=p===LAPSE?1:fast?cl((c-p+.23)/.2):cl((c-p+.36)/.32),z=cl((c-p-.52)/1.04),pos=mix(Math.min(inX,-190),PARK,1-Math.pow(1-a,2.2))+1140*z*z;turn(T,pos,1);T.load=c<p+.07?1:0;a0=pos-T.len;b0=pos;
        if(key==='t'){op(T.bar,kk==='r'&&c<p+.05?1:0);op(T.steel,kk==='x'&&c<p+.05?1:0);op(T.sb,0);}else op(T.bl,c<p+.05?1:0);}
      if(seen[key+fi])W.trucks.push({a:a0,b:b0,v:T.v,dir:T.dir,el:T.g});bay.push([p,kk,a0,b0]);if(gx!==null&&b0>gx-20&&a0<gx+44){d.gate=1;W.gate=1;}});
    [0,1].forEach(i=>['t','k','b'].forEach(q=>op(fleet[i][q].g,seen[q+i]?(q==='t'?tv:q==='k'?kv:1):0)));setD(streak,blur&&blur[1]>0?[-26,-19,-12,-6].map((h,i)=>`M${n2(blur[0]-20-i*9)} ${G+h}h${46+i*8}`).join(''):'');op(streak,blur?blur[1]*.6:0);
    /* pump, pipeline, arms */
    {const by=c>=4.97,deckY=lvl(fl),top=deckY-30,slab=cl((F-n-.45)/.35),e=W.open;op(btruck,ss((c-.5)/.08)*(1-ss((c-4.97)/.04)));op(armA.g,c>.55&&c<5?1:0);{const T=W.trucks.find(T=>T.a<100&&T.b>78&&inFront(T.el,pumpG));pumpG.__f=(pumpG.__f===undefined?1:pumpG.__f)+((T?.32:1)-(pumpG.__f===undefined?1:pumpG.__f))*.12;op(pumpG,by?pumpG.__f:0);}
      const lapse=c<LAPSE,tx=lapse?(n===0?mix(124,276,cl((u-.7)/.25)):Math.max(n<5?0:150,X0-3+(X1-X0+4)*ss(slab))):colX(Math.max(2,W.col),NFL),ty=lapse?lvl(Math.min(n,NFL))-(n===0?36:13):lvl(NFL)-33;
      if(c>.55&&c<5)poseArm(armA,[84,G-17],[tx,ty],[100,82,70,50],[[78,G-117],[mix(84,tx,.35),Math.min(ty,G-60)-80],[mix(84,tx,.8),ty-52],[tx,ty]],[Math.PI,0,Math.PI,0],e,11);
      const has=c>=5.6;op(boomMast,has?1:0);op(armB.g,has?.72+.28*e:0);let tip=null;if(has){boomMast.setAttribute('transform',`translate(140 ${n2(top)})`);const lens=[45,41,35,20],b=[140,top-1],D=Math.hypot(tx-140,ty-b[1]),h=l=>Math.sqrt(Math.max(9,l*l-D*D/16));
        tip=poseArm(armB,b,[tx,ty],lens,[[mix(140,tx,.25),b[1]-h(43)],[mix(140,tx,.5),mix(b[1],ty,.5)+2],[mix(140,tx,.78),ty-h(30)],[tx,ty]],[0,Math.PI,0,Math.PI],e,11);S0.arm=e;}
      const wet=W.flow&&e>.9;setD(flowD,wet?`M${n2(tx-.8)} ${n2(ty+11)}V${n2(ty+13+(k*20)%2)}M${n2(tx+.8)} ${n2(ty+11)}V${n2(ty+13.6-(k*17)%2)}M${n2(tx-2.4+(k*9)%2)} ${n2(ty+13.4)}h.1M${n2(tx+2.2-(k*7)%2)} ${n2(ty+13)}h.1`:'');
      const pd=by?`M102 ${G-4}H131V${n2(deckY-3)}${has?'H140':''}`:'';setD(pipeO,pd);setD(pipeI,pd);{const j=by&&wet?.42*Math.sin(k*31)*Math.max(0,Math.sin(k*8)):0;[pipeO,pipeI,clamps,pulse].forEach(e=>{if(e.__j!==j){e.__j=j;e.setAttribute('transform',`translate(${n2(j)} ${n2(j*.4)})`);}});pumpG.setAttribute('transform',`translate(0 ${n2(j*.6)})`);}let cd='';if(by)for(let f=1;f<=Math.floor(fl);f++)cd+=`M128 ${n2(lvl(f)+4)}h6`;setD(clamps,phone?'':cd);
      let pp='';if(by&&wet){const H=G-4-(deckY-3),T=29+H+9;for(let q=(k*85)%46;q<T;q+=46){const [x,y]=q<29?[102+q,G-4]:q<29+H?[131,G-4-(q-29)]:[131+q-29-H,deckY-3];pp+=`M${n2(x)} ${n2(y)}${q>29&&q<29+H?'v-5':'h4'}`;}}setD(pulse,pp);
      setD(piston,by?`M91 ${G-7}h${n2(4+(wet?3*Math.sin(k*8):0))}`:'');S0.wet=wet?1:0;S0.mixer=!!(seen.k0||seen.k1);S0.bay=bay;
      let wd='';if(W.wash)for(let i=0;i<9;i++){const q=(k*1.7+i/9)%1;wd+=`M${n2(76+q*15)} ${n2(G-10-7*q+15*q*q+(i%3))}l1.4 ${n2(.6+q)}`;}setD(washD,wd);}
    if(gate){op(gate,cl((c+.56)/.2));gate.__a=(gate.__a||0)+(d.gate-(gate.__a||0))*.12;gate.setAttribute('transform',`translate(${gx+4} ${G-11}) rotate(${n2(-78*gate.__a)})`);}
    /* lift and landing */
    const hTop=Math.max(0,Math.min(NFL,Math.floor(fl)));setD(rail,`M287 ${G}V${n2(lvl(hTop)-26)}M298 ${G}V${n2(lvl(hTop)-26)}M285.6 ${n2(lvl(hTop)-26)}H299.4`);op(rail,cl(fl-1)*(phone?.5:1));op(cage,cl(fl-1)*(!side&&lift.y>5&&lift.y<12.5?.4:1));[cage,cageF].forEach(e=>e.setAttribute('transform',`translate(292.6 ${n2(lvl(lift.y)-.4)})`));op(cageF,cage.__o);setD(cargo,cargoIs==='sbars'?'M3.4 0L4.4 -17M4.4 0L5.2 -17.4M5.4 0L5.8 -16.6':cargoIs?[0,1,2].slice(0,cargoIs==='stack'?3:1).map(i=>`M1.4 ${n2(-.4-i*3.6)}h4.9v-3.2h-4.9z`).join(''):'');door.setAttribute('transform',`translate(0 ${n2(-14*lift.gate)}) scale(1 ${n2(1-.75*lift.gate)})`);
    net.setAttribute('transform',`translate(0 ${n2(lvl(Math.max(1,Math.floor(fl+.02)-2)))})`);op(net,fl>=3?1:0);
    lights.forEach((q,i)=>op(q,cl((c+.35)/.1)*(k%23>22.6&&i===0?.75:1)*(1-.72*day)));
    drawPiles();
    setD(stackD,stack.n&&W.real?Array.from({length:stack.n},(_,i)=>`M${180} ${n2(lvl(NFL)-1.4-i*1.7)}h11`).join(''):'');op(hatchD,W.real?1:0);
    if(stepLadder)op(stepLadder,F>18?1:0);
    crew.forEach((a,i)=>{if(level<1||!a.o.far||(tickN+i)%2)a.draw();});drawLamps(k);drawDog(k);op(dog.g,cl((c+.45)/.2)*(DG.fd===undefined?1:DG.fd));drawBirds(k,slow>.5&&level<1?1:0);
    if(flag){let u0='',v0='';const g=wind(k),w=1.5+1.15*g;W.flagA=(W.flagA||0)+(2.4+3.4*g)*Math.max(0,Math.min(.1,k-(W.flagK||k)));W.flagK=k;for(let i=0;i<=6;i++){const y=(.7+.8*g)*Math.sin(W.flagA*1.6-i*.9)*(i/6)+(1-g)*7*(i/6)*(i/6);u0+=`${i?'L':'M'}${n2(826+i*w)} ${n2(G-58+y)}`;v0=`L${n2(826+i*w)} ${n2(G-49+y)}`+v0;}flag.setAttribute('d',u0+v0+'Z');}
    if(slump){slump.cone.setAttribute('transform',`translate(${n2(slump.x+(slump.dx||0))} ${n2(G-1-slump.y)})`);setD(slump.mud,slump.h>.1?`M${slump.x-2.8-slump.h} ${G-1}Q${slump.x-1.6} ${n2(G-1-5.6+1.6*slump.h)} ${slump.x} ${n2(G-1-5.8+1.4*slump.h)}Q${slump.x+1.6} ${n2(G-1-5.6+1.6*slump.h)} ${slump.x+2.8+slump.h} ${G-1}Z`:'');}
    jobs.forEach(j=>j(k,d));
  }
  /* clock: t = seconds since the start, c = lifts, k = how fast people and wheels move (never more than 2.5x) */
  const step=dt=>{t+=dt;let r=rate(t);c+=r*dt;const dk=dt*Math.min(2.5,Math.max(1,rate(t)/REAL));k+=dk;sense(c,k);simulate(dk);};
  const start=()=>{t=0;c=-.6;k=0;walls.forEach(w=>{w.extra=0;});mason.pile=null;W.fit=0;W.fitting=0;W.wash=0;passing=null;sense(c,k);liveInit();liftInit();crew.forEach(a=>a.init());};start();
  return {
    tick(dt){step(dt);tickN++;if(t<2.2)live.style.opacity=n2(ss((t-.5)/1.3));else if(live.style.opacity!=='1')live.style.opacity='1';if(level<2||tickN%2)draw(c,k,cl((t-16)/3));},
    lit(){live.style.opacity='1';},
    easier(){if(level<2){level++;city.style.display='none';fleet.forEach(f=>['t','k','b'].forEach(q=>f[q].g.querySelectorAll('circle[r="1"]').forEach(e=>{e.style.display='none';})));lamps.forEach(q=>{const h=q.g.querySelector('circle');if(level>1&&h)h.style.display='none';});}return level;},
    state(){return [t,c,k,walls.map(w=>w.extra),W.fit,Object.fromEntries(Object.entries(piles).map(([q,p])=>[q,p.n]))];},
    restore(v){t=v[0];c=v[1];k=v[2];if(v[3])v[3].forEach((q,i)=>{walls[i].extra=q;});W.fit=v[4]||0;sense(c,k);liveInit();liftInit();crew.forEach(a=>a.init());if(v[5])Object.keys(v[5]).forEach(n=>{piles[n].n=v[5][n];});simulate(.4);draw(c,k,cl((t-16)/3));},
    reset(){start();draw(c,k,0);},
    seek(T){start();while(t<T)step(1/30);draw(c,k,cl((t-16)/3));return {t:+t.toFixed(1),c:+c.toFixed(2),lift:+lift.y.toFixed(1),inside:lift.inside.length,queue:lift.queue.length};},
    on(T){const e=t+T;while(t<e)step(1/30);draw(c,k,cl((t-16)/3));return {t:+t.toFixed(1),lift:+lift.y.toFixed(1),gate:+lift.gate.toFixed(1),inside:lift.inside.length,queue:lift.queue.length,u:+W.u.toFixed(2),kd:W.kd,n:W.n};},
    probe(){return {...S0,most:W.most,cargo:cargoIs,riders:lift.inside.length,loads:lift.inside.filter(q=>q.load).length,log:W.log,birds:birds.map(b=>b.st+':'+b.pl),bxy:birds.map(b=>[b.x,b.y,b.st,b.pl,b.sx]),modes:FL.log,mode:FL.last,dog:DG.m,cr:W.cr,heap:Math.max(+heap.r.__o||0,+heap.b.__o||0),open:W.open,flow:W.flow,col:W.col,F:W.F,fl:W.fl,real:W.real,n:W.n,u:W.u,kd:W.kd,dropX:W.dropX};},
    crew
  };
}
return scene;
})();
