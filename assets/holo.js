/* Holograms. "Projects" (#proekti): every project as a see-through screen with depth (drag to turn, tap to open the project's
   pop-up, full screen with wheel or two fingers to come closer). "Digital solutions" (#digital): dots that build a shape for
   each service. Plain WebGL + CSS 3D, no libraries. Starts only when the sections are close to the screen.
   Data comes from #h-data in the page (tools/build.py, from content/projects.json). Styles: assets/holo.css. */
(function(){'use strict';
const sec=document.getElementById('proekti');if(!sec||!document.getElementById('h-data'))return;
const T=JSON.parse(document.getElementById('h-data').textContent),root=document.documentElement,mq=matchMedia('(prefers-reduced-motion:reduce)');
let calm=false;const setCalm=()=>{calm=mq.matches||root.classList.contains('a11y-motion')};setCalm();new MutationObserver(setCalm).observe(root,{attributes:true,attributeFilter:['class']});
const src=p=>/^(https?:|data:)/.test(p)?p:(root.dataset.base||'')+p;
const start=()=>{
const P=1200,GX=200,GY=125,N=GX*GY,$=i=>document.getElementById('h-'+i);
const rgb=()=>[.91,.745,.5];
/* point field: morphs between two sets of points; same perspective as the CSS picture so both line up */
function Field(stage,o){
 const cv=stage.querySelector('canvas'),gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return null;
 const vs=`attribute vec3 a,b,ca,cb,r;uniform vec2 S,O;uniform vec4 R;uniform float Q,T,Z,D,H,M,time,A;varying vec4 c;
 void main(){vec3 p,k;float s=1.;
 if(D>.5){float f=fract(time*(.05+r.x*.07)+r.y);float w=mix(.12,.5,f);p=vec3((r.z-.5)*2.*w*M*1.2,H*(1.-f),(r.x-.5)*160.);p.x+=sin(time+r.y*40.)*8.;k=vec3(0.);c=vec4(1.,1.,1.,sin(f*3.14)*.75);s=.9+r.x;}
 else{float q=smoothstep(r.x*.34,r.x*.34+.66,T),e=sin(q*3.1416);p=mix(a,b,q);p+=(r-.5)*vec3(240.,190.,460.)*e;p.y+=e*70.*(r.z-.2);p.xy+=sin(time*1.3+r.yx*30.)*.7;c=vec4(mix(ca,cb,q),A);
 p.z+=Q;float x=p.x*R.x+p.z*R.y,z=-p.x*R.y+p.z*R.x;float y=p.y*R.z-z*R.w;z=p.y*R.w+z*R.z;p=vec3(x,y,z-Q);}
 float g=${P}./(${P}.-p.z);vec2 v=p.xy*g+O;gl_Position=vec4(v.x/S.x*2.-1.,1.-v.y/S.y*2.,0.,1.);gl_PointSize=max(1.,Z*g*s);}`;
 const fs=`precision highp float;varying vec4 c;uniform vec3 tint;uniform float D,K;void main(){vec2 d=gl_PointCoord-.5;float m=1.-smoothstep(.2,.5,length(d));vec3 l=vec3(dot(c.rgb,vec3(.3,.59,.11)));vec3 q=D>.5?tint:mix(c.rgb,l*tint*1.35,K);float al=m*c.a;gl_FragColor=vec4(q*al,al*.0);}`;
 const pr=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)});gl.linkProgram(pr);gl.useProgram(pr);
 const U=n=>gl.getUniformLocation(pr,n),u={};['S','O','R','T','Z','D','H','M','time','A','Q','tint','K'].forEach(n=>u[n]=U(n));
 const buf={};const put=(n,d)=>{buf[n]=buf[n]||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf[n]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)}};
 const rn=new Float32Array(N*3).map(Math.random),p0=new Float32Array(N*3),c0=new Float32Array(N*3).fill(.7);put('r',rn);
 let cur={p:p0,c:c0},W=1,Hh=1,dp=1,t0=0,T=1,vis=false,raf=0,want=1,A=1,fin=null,last=0;const me={rx:0,ry:0,tx:0,ty:0,cy:0,tint:rgb(),K:0,size:2};
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 me.size0=()=>{W=stage.clientWidth;Hh=stage.clientHeight;dp=Math.min(devicePixelRatio||1,1.5);cv.width=W*dp;cv.height=Hh*dp;gl.viewport(0,0,cv.width,cv.height);if(o.onsize)o.onsize(W,Hh)};
 me.to=(nx,done)=>{put('a',cur.p);put('ca',cur.c);put('b',nx.p);put('cb',nx.c);cur=nx;t0=performance.now();T=0;want=A=1;fin=done;kick()};
 me.swap=nx=>{cur=nx;put('b',nx.p);put('cb',nx.c)};me.alpha=v=>want=v;
 me.base=()=>{for(let i=0;i<N;i++){p0[i*3]=(rn[i*3]-.5)*170;p0[i*3+1]=o.floor(Hh);p0[i*3+2]=(rn[i*3+1]-.5)*80}};
 const fr=now=>{raf=0;if(!vis)return;if(calm)T=1;else T=Math.min(1,(now-t0)/1500);if(T>=1&&fin){const f=fin;fin=null;f()}
  const dt=Math.min(50,now-last);last=now;A+=(want-A)*Math.min(1,dt/130);me.rx+=(me.tx-me.rx)*(calm?1:Math.min(1,dt/(o.own?55:140)));me.ry+=(me.ty-me.ry)*(calm?1:Math.min(1,dt/(o.own?55:140)));
  const sway=o.spin&&!calm?Math.sin(now/2600)*.42:Math.sin(now/2300)*(calm||me.still?0:.05),ry=me.ry+sway;if(o.pose)o.pose(me.rx,ry);
  gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(u.S,W,Hh);gl.uniform2f(u.O,W/2,Hh/2+o.cy);gl.uniform4f(u.R,Math.cos(ry),Math.sin(ry),Math.cos(me.rx),Math.sin(me.rx));
  gl.uniform1f(u.T,T);gl.uniform1f(u.Q,me.axis||0);gl.uniform1f(u.Z,me.size*dp);gl.uniform1f(u.time,calm?0:now/1000);gl.uniform1f(u.A,A);gl.uniform3fv(u.tint,me.tint);gl.uniform1f(u.K,me.K);gl.uniform1f(u.M,Math.min(W,900));
  gl.uniform1f(u.D,0);if(A>.01)gl.drawArrays(gl.POINTS,0,N);
  if(!calm){gl.uniform1f(u.D,1);gl.uniform2f(u.O,W/2,o.floor(Hh)+Hh/2+o.cy-Hh*.72);gl.uniform1f(u.H,Hh*.72);gl.uniform1f(u.Z,2.2*dp);gl.drawArrays(gl.POINTS,0,150)}
  if(!calm||T<1||A>.02&&want<.5)raf=requestAnimationFrame(fr)};
 const kick=()=>{if(!raf&&vis)raf=requestAnimationFrame(fr)};me.kick=kick;
 new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!vis){vis=true;t0+=performance.now()-last;last=performance.now();if(me.first){me.first();me.first=null}kick()}else vis=v},{threshold:.1}).observe(stage);
 last=performance.now();me.size0();new ResizeObserver(()=>{me.size0();kick()}).observe(stage);
 if(!o.own)stage.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect();me.ty=((e.clientX-b.left)/b.width-.5)*.5;me.tx=-((e.clientY-b.top)/b.height-.5)*.26});if(!o.own)stage.addEventListener('pointerleave',()=>{me.tx=me.ty=0});
 return me}

const FN=T.slides,own=p=>!!(p.holo&&p.holo.app);let ap=0; /* own: drawn here as the client app; ap: which of its screens is shown */
/* app screens: 1120x700, every part has its own depth (z); content texts are blurred, only general words stay readable */
const E=(c,x,y,w,h,z,t='',st='',at='')=>`<div class="${c}" ${at} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--z:${z}px;${st}">${t}</div>`;
const DEFS='<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#f7b267"/><stop offset=".55" stop-color="#e9785f"/><stop offset="1" stop-color="#6b4a6e"/></linearGradient><linearGradient id="b" x2="1" y2="1"><stop stop-color="#e9e2d3"/><stop offset="1" stop-color="#b9a888"/></linearGradient><linearGradient id="c" x2="0" y2="1"><stop stop-color="#8fb7c9"/><stop offset="1" stop-color="#dfe9e4"/></linearGradient><linearGradient id="d" x2="1"><stop stop-color="#5d7f5a"/><stop offset=".45" stop-color="#a9c99a"/><stop offset="1" stop-color="#4c6b4a"/></linearGradient><radialGradient id="e"><stop stop-color="#fff6d8"/><stop offset="1" stop-color="#ffd58a"/></radialGradient><linearGradient id="f" x2="1" y2="1"><stop stop-color="#38445a"/><stop offset="1" stop-color="#7b6b93"/></linearGradient></defs>';
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${DEFS}</svg>`);
const pics=[ // little scenes standing in for photos
'<rect width="160" height="100" fill="url(#a)"/><circle cx="104" cy="50" r="15" fill="url(#e)"/><path d="M0 62Q40 54 80 62T160 60V100H0Z" fill="#4d3a5c"/><path d="M84 66H126M90 73H118M97 80H112" stroke="#ffd58a" stroke-width="2.4" opacity=".75"/><path d="M0 78Q30 66 58 80T120 92L122 100H0Z" fill="#2f2540"/>',
'<rect width="160" height="100" fill="url(#b)"/><rect y="72" width="160" height="28" fill="#9b7a55"/><ellipse cx="80" cy="83" rx="36" ry="6" fill="#6f5338"/><path d="M52 40H106V60Q106 80 79 80T52 60Z" fill="#fbf7ee"/><path d="M106 46Q124 46 121 58T104 66" fill="none" stroke="#fbf7ee" stroke-width="6"/><ellipse cx="79" cy="40" rx="27" ry="6.5" fill="#6b4228"/><path d="M70 30Q64 22 71 15M84 30Q78 21 86 13" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>',
'<rect width="160" height="100" fill="url(#c)"/><path d="M0 74L38 30L62 58L92 20L132 62L160 44V100H0Z" fill="#6d8a93"/><path d="M92 20L106 35L95 40L86 33L80 38ZM38 30L48 42L38 46L30 40Z" fill="#fff"/><path d="M0 84Q40 66 86 82T160 76V100H0Z" fill="#55714f"/>',
'<rect width="160" height="100" fill="#efe6d6"/><rect y="78" width="160" height="22" fill="#d5c2a3"/><path d="M58 60H102L97 90H63Z" fill="#c2714f"/><rect x="55" y="54" width="50" height="9" rx="2" fill="#d98a66"/><path d="M80 56Q42 50 40 18Q72 22 80 56Q82 10 112 8Q116 40 80 56Q98 30 126 34Q118 58 80 56" fill="url(#d)"/>',
'<rect width="160" height="100" fill="url(#f)"/><rect x="44" y="26" width="30" height="58" rx="6" fill="#f1c27a"/><rect x="51" y="14" width="16" height="13" rx="2" fill="#fff1d6"/><rect x="48" y="44" width="22" height="22" rx="2" fill="#fff8ea"/><rect x="86" y="42" width="34" height="42" rx="5" fill="#e98f6a"/><rect x="84" y="36" width="38" height="10" rx="3" fill="#fff1d6"/><ellipse cx="84" cy="87" rx="50" ry="4" fill="#20283a" opacity=".6"/>'];
const play='<circle cx="80" cy="50" r="19" fill="rgba(20,18,14,.62)"/><path d="M74 40L92 50L74 60Z" fill="#fff"/>';
const im=(k,x,y,w,h,z,v)=>E('im',x,y,w,h,z,`<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">${pics[k%5]}${v?play:''}</svg>`);
const ic=(p,x,y,s,z,c='')=>`<svg class="ln ${c}" viewBox="0 0 24 24" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;--z:${z}px;stroke-width:1.7"><path d="${p}"/></svg>`;
const I=['M4 6H20V20H4ZM4 10H20M8 3V7M16 3V7','M5 13L10 18L20 7','M5 20V12M12 20V5M19 20V9'];
const NM=['Съдържание','Преглед','Стратегия'],LO=['Нова публикация за седмицата','Кратко видео с подсказка','Въпрос към читателите','Снимка от работния ден','Покана за събитие','Напомняне за края на месеца'];
const bl=(x,y,w,z,t,c='')=>E('bl '+c,x,y,w,c.includes('s')?20:25,z,t),chip=(x,y,w,z,t,c)=>E('chip '+c,x,y,w,26,z,t);
const shell=(a,act,right='')=>E('pl',0,0,1120,700,0)+E('tb',0,0,1120,40,2)+E('lg',14,9,22,22,6,'')+bl(46,11,150,6,'Име на програмата','s')
 +ic('M5 12H19',1000,12,16,6)+ic('M5 5H19V19H5Z',1040,12,16,6)+ic('M6 6L18 18M18 6L6 18',1080,12,16,6)+E('sb',0,40,186,660,3)
 +NM.map((n,i)=>E('mi'+(i===a?' a':''),12,58+i*50,162,42,i===a?20:10,'',"",`data-go="${i}"`)+ic(I[i],24,69+i*50,20,i===a?26:14,i===a?'dk':'')+E('mt'+(i===a?' dk':''),54,68+i*50,116,24,i===a?26:14,n)).join('')
 +E('bdg',153,119,19,20,30,'3')+E('av',22,640,36,36,12,'')+bl(68,642,100,12,'Иван Петров')+bl(68,664,80,12,'собственик','s')
 +E('tt',210,54,322,38,14,['Седмицата','За одобрение','Общ преглед'][a])+E('se',540,58,270,36,10)+ic('M10 4A6 6 0 1 0 10 16A6 6 0 0 0 10 4ZM15 15L20 20',552,67,18,14)+bl(582,66,150,14,'Търсене по име','s')+right+E('bt y',966,57,130,38,26,act);
const cube=(x,h,z,D,i)=>`<div class="bar3" style="left:${x}px;top:${596-h}px;width:40px;height:${h}px;--z:${z}px;--i:${i}"><i style="inset:0;transform:translateZ(${D/2}px)"></i><i class="l" style="left:${20-D/2}px;top:0;width:${D}px;height:${h}px;transform:translateX(-20px) rotateY(90deg)"></i><i class="r" style="left:${20-D/2}px;top:0;width:${D}px;height:${h}px;transform:translateX(20px) rotateY(90deg)"></i><i class="t" style="left:0;top:${-D/2}px;width:40px;height:${D}px;transform:rotateX(90deg)"></i></div>`;
let appr=0;
const S=[()=>{const X=i=>262+i*120;let h=shell(0,'+ Ново',E('sg',828,58,122,36,10,'<b>Седмица</b><span>Месец</span>'));
 ['Пон','Вт','Ср','Чет','Пет','Съб','Нед'].forEach((d,i)=>{h+=E('cl'+(i===3?' td':''),X(i),108,114,576,i===3?7:4)+E('dy'+(i===3?' on':''),X(i),114,114,24,12,d+' <b>'+(21+i)+'</b>')});
 ['09:00','12:00','15:00','18:00'].forEach((t,i)=>{h+=E('hr',204,150+i*132,52,20,8,t)+E('gl2',262,160+i*132,834,1,6)});
 [[0,0,0,'g'],[0,2,1,'b'],[1,1,2,'g'],[2,0,3,'g'],[2,3,4,'b'],[3,1,1,'o',1],[4,0,4,'b'],[4,2,0,'w'],[5,1,3,'w'],[6,2,2,'w'],[1,3,0,'g'],[3,3,3,'b']].forEach(([c,r,k,s,hi],i)=>{const z=hi?84:20+(i%3)*8,y=164+r*132;
  h+=E('ev '+s+(hi?' hi':''),X(c)+4,y,106,122,z,'','','data-go="1"')+im(k,X(c)+11,y+7,93,56,z+6,i%4===1)+E('tm',X(c)+12,y+67,50,18,z+6,['Пост','Видео','Снимка','Пост'][r])+bl(X(c)+12,y+86,90,z+6,LO[i%6],'s')+bl(X(c)+12,y+102,66,z+6,LO[(i+2)%6],'s')});
 return h+E('now',618,408,122,2,96)+E('hdot w',612,403,12,12,96)},
()=>{let h=shell(1,'+ Ново',E('sg',828,58,122,36,10,`<b>Чакат ${3-appr%3}</b><span>Готови</span>`));const k=appr%3;
 h+=E('px',208,112,530,572,26)+E('av',228,128,40,40,36)+bl(280,128,200,36,'Име на страницата')+bl(280,152,120,36,'четвъртък, 19:00','s')+im([1,4,0][k],228,182,490,284,42,k===1)+bl(228,482,480,38,'Първият ред на публикацията, който чака')+bl(228,512,470,38,'и още един ред текст за пример','s')+bl(228,536,360,38,'и трети ред','s')+E('fl',212,568,522,1,30)
 +E('bt y',228,592,230,56,86,'✓ Одобрявам','','data-ok="1"')+E('bt n',474,592,244,56,66,'Искам промяна','','data-ok="1"');
 for(let i=0;i<4;i++){const d=i<k,y=112+i*98;h+=E('rw'+(i===k?' hi':''),756,y,340,90,i===k?48:18)+im([1,4,0,3][i],768,y+12,100,66,i===k?56:24)+bl(882,y+16,150,i===k?56:24,LO[i])+(d?chip(882,y+48,92,28,'Одобрено','g'):chip(882,y+48,70,i===k?58:26,'Чака','o'))}
 h+=E('px',756,508,340,176,20)+E('mt',774,520,200,24,28,'Бележки');[0,1].forEach(i=>{h+=E('av',774,554+i*44,30,30,30,'',i?'background:#7b6b93':'')+E('bb',814,552+i*44,264,36,26)+bl(826,560+i*44,220,32,LO[i+2],'s')});return h+E('inp',774,642,304,30,28)},
()=>{let h=shell(2,'Изтегли',E('sg',828,58,122,36,10,'<b>7 дни</b><span>30 дни</span>'));[['Видяха','M0 30L20 24L40 27L60 14L80 18L100 4'],['Харесаха','M0 26L20 28L40 16L60 20L80 8L100 10'],['Поръчаха','M0 32L20 26L40 22L60 18L80 10L100 3']].forEach(([t,p],i)=>{const x=208+i*300;h+=E('px'+(i===2?' hi':''),x,112,288,112,22+i*10)+E('mt',x+18,122,130,22,32+i*10,t)+E('bl xl',x+18,146,140,50,32+i*10,['1 248','3 516','872'][i])+chip(x+18,192,58,34+i*10,'▲','g')+`<svg class="ln" viewBox="0 0 100 36" style="left:${x+164}px;top:138px;width:108px;height:60px;--z:${34+i*10}px;stroke-width:2"><path d="${p}"/></svg>`});
 h+=E('px',208,240,570,444,10)+E('mt',228,252,240,24,20,'По дни');[0,1,2,3].forEach(i=>h+=E('gl2',262,596-i*86,500,1,14)+bl(222,586-i*86,34,16,String(i*50),'s'));[104,150,122,196,168,232,268].forEach((v,i)=>{h+=cube(278+i*69,v,46,38,i)+E('dy',268+i*69,616,60,22,30,['Пон','Вт','Ср','Чет','Пет','Съб','Нед'][i])});
 h+=E('px',796,240,300,444,26)+E('mt',814,252,200,24,34,'Накратко')+`<svg class="ln dn" viewBox="0 0 200 200" style="left:856px;top:292px;width:180px;height:180px;--z:48px;stroke-width:26"><circle cx="100" cy="100" r="78" pathLength="100" stroke="#e8be80" stroke-dasharray="52 100" transform="rotate(-90 100 100)"/><circle cx="100" cy="100" r="78" pathLength="100" stroke="#7fc095" stroke-dasharray="28 100" transform="rotate(100 100 100)"/><circle cx="100" cy="100" r="78" pathLength="100" stroke="#83aede" stroke-dasharray="16 100" transform="rotate(204 100 100)"/></svg>`;
 [0,1,2].forEach(i=>h+=E('hdot',818,502+i*54,14,14,36,'',`box-shadow:none;background:${['#e8be80','#7fc095','#83aede'][i]}`)+bl(844,496+i*54,130,36,LO[i])+E('pg',844,524+i*54,232,8,36,`<i style="width:${[86,52,30][i]}%"></i>`));return h}];
/* a website as layers of light: the page behind, phones in front of it (project.holo; without it the main picture is used) */
const shot=(u,x,y,w,h,z,c='')=>E('shot '+c,x,y,w,h,z,`<img src="${src(u)}" alt="" draggable="false">`);
const web=p=>{const h=p.holo||{};if(h.tiles)return h.tiles.slice(0,6).map((u,i)=>shot(u,18+i%3*368,14+(i/3|0)*344,346,326,[30,95,50,110,20,80][i])).join('');
 return E('pl',20,20,1080,660,0)+E('tb',20,20,1080,40,2)+[0,1,2].map(i=>E('hdot',40+i*22,35,10,10,4,'',`box-shadow:none;background:${['#ee8a4a','#e8be80','#7fc095'][i]}`)).join('')+E('se',360,29,400,22,4)+shot(h.main||p.th,32,68,1056,600,10)+(h.phones||[]).map(f=>shot(...f,'ph')).join('')};
const pic=$('pic');pic.innerHTML='<div class="face"></div>';const faces=[...pic.children];
/* small parts that lie almost flat on a panel are drawn inside it: about a third of the layers, same look */
const BOX='.pl,.sb,.px,.rw,.ev,.cl,.mi,.se,.bb',flatten=h=>{const t=document.createElement('div');t.innerHTML=h;const n=v=>parseFloat(v)||0,Z=e=>n(e.style.getPropertyValue('--z')),R=e=>[n(e.style.left),n(e.style.top),n(e.style.width),n(e.style.height)],all=[...t.children],pos=new Map(all.map(e=>[e,[...R(e),Z(e)]])),box=all.filter(e=>e.matches(BOX));
 const up=e=>e.matches('.hi,.bt,.bar3,.now,.dn,.mi.a')||e.matches('.hdot')&&Z(e)>60;
 all.slice().reverse().forEach(e=>{if(up(e)||e.matches('.pl,.px'))return;const [x,y,w,q,z]=pos.get(e);let to=null,tz=-1;for(const c of box){if(c===e||all.indexOf(c)>all.indexOf(e))continue;const [X,Y,W,H,C]=pos.get(c);if(x>=X-1&&y>=Y-1&&x+w<=X+W+1&&y+q<=Y+H+1&&z-C<=15&&z>=C&&C>=tz){to=c;tz=C}}
  if(to){const [X,Y]=pos.get(to),L=to.matches('.ev')?4:to.matches('.sb,.cl,.mi')?0:to.matches('.pl')?1.5:1;e.style.left=x-X-L+'px';e.style.top=y-Y-(to.matches('.ev')?1:L)+'px';e.classList.add('in0');to.prepend(e)}});return t};
/* the screens are written in Bulgarian; other languages swap the words */
const say=t=>{if(T.words){const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const v=n.nodeValue,k=v.trim().replace(/\d+$/,'').trim();if(T.words[k])n.nodeValue=v.replace(k,T.words[k])}}return t.innerHTML};
const memo={},paint=(i,quiet)=>{const app=own(FN[i]),k=app?ap+':'+(ap===1?appr%3:0):'s'+i,h=`<div class="scr${quiet?' q':''}">${memo[k]=memo[k]||(app?say(flatten(S[ap]())):web(FN[i]))}${E('ln2',0,0,1120,700,40)}</div>`;faces.forEach(f=>f.innerHTML=h)};
/* A: rotate, zoom, slides */
if(/[?&]flat/.test(location.search)){root.classList.add('h-flat');document.body.replaceChildren(sec,document.body.lastElementChild);sec.replaceChildren(pic);window.flat=(i,a)=>{ap=a||0;paint(i,1)};return} /* only for tools/build_holo.py */
const A=$('A'),cone=A.querySelector('.cone'),dl=$('dl');let F=null,pw=640,ph=400,at=0,tok=0,z=1,zt=1,ox=0,oy=0,oxt=0,oyt=0,mvT=0,ready=false;
const imgs=FN.map(p=>{const i=new Image;i.src=src(p.th);return i}); /* small pictures: the dots take their places and colours from them */
const sample=im=>{const c=document.createElement('canvas');c.width=GX;c.height=GY;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,im.naturalWidth,Math.min(im.naturalHeight,im.naturalWidth/1.6),0,0,GX,GY);const d=x.getImageData(0,0,GX,GY).data,p=new Float32Array(N*3),q=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=((i%GX+.5)/GX-.5)*pw;p[i*3+1]=(((i/GX|0)+.5)/GY-.5)*ph;for(let k=0;k<3;k++)q[i*3+k]=Math.min(1,d[i*4+k]/222)}return{p,c:q}};
const pose=(rx,ry)=>{const f=calm?1:.16;z+=(zt-z)*f;ox+=(oxt-ox)*f;oy+=(oyt-oy)*f;const s=pw/1120*z;pic.style.transform=`translate(-50%,-50%) translate(${ox}px,${oy}px) scale3d(${s},${s},${s}) rotateX(${rx}rad) rotateY(${ry}rad)`;cone.style.opacity=Math.max(0,1.4-z*.55)};
F=Field(A,{own:1,cy:-46,floor:h=>h/2+46-62-(dl.open?112:28),pose,onsize:(w,h)=>{const big=dl.open;pw=Math.min(w*(w<700?.9:big?.7:.85),(h-(big?250:140))*1.6,big?1150:760);ph=pw/1.6;cone.style.width=pw*1.1+'px';cone.style.height=h-82-(big?112:28)+'px';if(F){F.size=pw/GX*1.1;if(ready&&imgs[at].complete&&imgs[at].naturalWidth)F.swap(sample(imgs[at]))}}});
if(!F)setTimeout(()=>{const w=A.clientWidth;pw=Math.min(w*.9,760);pose(0,0)});
const M=F||{tx:0,ty:0,kick:()=>pose(M.tx,M.ty)};
const moved=()=>{pic.classList.add('mv');clearTimeout(mvT);mvT=setTimeout(()=>{if(M.still||calm)pic.classList.remove('mv')},500);M.kick()};
const zoom=(v,cx=0,cy=0)=>{const n=Math.max(.7,Math.min(3.2,v)),k=n/zt;oxt=cx-(cx-oxt)*k;oyt=cy-(cy-oyt)*k;zt=n;if(n<=1)oxt=oyt=0;const lx=pw*n/2,ly=ph*n/2;oxt=Math.max(-lx,Math.min(lx,oxt));oyt=Math.max(-ly,Math.min(ly,oyt));moved()};
const reset=()=>{const t=Math.PI*2;if(M.ry!==undefined)M.ry-=Math.round(M.ry/t)*t;vel=0;M.tx=M.ty=0;zt=1;oxt=oyt=0;M.still=false;moved()};
const show=(i,keep)=>{at=(i+FN.length)%FN.length;const k=++tok,f=FN[at];ap=keep?ap:0;const x=$('tx');x.querySelector('.tst').textContent=f.kind;x.querySelector('h3').textContent=f.t;x.querySelector('p').textContent=f.x;x.querySelector('a').href='#p-'+f.slug;$('dt').textContent=f.t;
 const row=$('row'),cur=row.children[at];[...row.children].forEach((b,j)=>b.setAttribute('aria-current',j===at));if(k>1&&row.scrollWidth>row.clientWidth)row.scrollTo({left:cur.offsetLeft-row.clientWidth/2+cur.offsetWidth/2,behavior:calm?'auto':'smooth'});
 (f.holo?[f.holo.main,...(f.holo.tiles||[]),...(f.holo.phones||[]).map(q=>q[0])]:[]).filter(Boolean).forEach(u=>{new Image().src=src(u)});$('ct').textContent=(at+1)+' / '+FN.length;if(!keep){pic.classList.remove('on');reset()}
 if(keep){tok++;paint(at);return}const fin=()=>{if(k!==tok)return;paint(at);pic.classList.add('on');if(F)F.alpha(0)};
 if(!F||calm||!imgs[at])return setTimeout(fin,calm?0:250);imgs[at].decode().catch(()=>0).then(()=>{if(k!==tok)return;ready=true;F.to(sample(imgs[at]),fin)}).catch(fin)};
/* the project's pop-up with its slider (openCase in assets/site.js) */
const open=()=>{const s=FN[at].slug;if(dl.open)dl.close();if(window.kodevaCase)window.kodevaCase(s)};
const onPic=e=>{const r=pic.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
$('tx').addEventListener('click',e=>{if(e.target.closest('a')){e.preventDefault();open()}});
[...$('row').children].forEach((b,i)=>b.onclick=()=>{if(i!==at)show(i)});
const flt=[...sec.querySelectorAll('.flt button')];
flt.forEach(b=>b.onclick=()=>{flt.forEach(x=>x.setAttribute('aria-pressed',x===b));const v=b.dataset.v,c=[...$('row').children];c.forEach((x,i)=>x.hidden=!!v&&(v==='app')!==!!FN[i].app);if(c[at].hidden)show(c.findIndex(x=>!x.hidden))});
const step=d=>{const c=$('row').children;let i=at;do i=(i+d+FN.length)%FN.length;while(c[i].hidden);if(i!==at)show(i)};$('nx').onclick=()=>step(1);$('pv').onclick=()=>step(-1);$('zi').onclick=()=>zoom(zt*1.3,oxt?0:0);$('zo').onclick=()=>zoom(zt/1.3);$('z0').onclick=reset;
const pt=new Map;let g0=null,vel=0,dist=0;
A.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;pt.set(e.pointerId,{x:e.clientX,y:e.clientY});try{A.setPointerCapture(e.pointerId)}catch(_){}A.classList.add('drag');M.still=true;g0=null;vel=0;if(pt.size===1)dist=0});
A.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
 dist+=Math.abs(dx)+Math.abs(dy);if(pt.size===1){M.ty+=dx*.0065;vel=vel*.6+dx*.0065*.4;if(dl.open||e.pointerType==='mouse')M.tx=Math.max(-1.1,Math.min(1.1,M.tx-dy*.006));moved()}
 else if(dl.open){const [a,b]=[...pt.values()],r=A.getBoundingClientRect(),D=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2-r.left-r.width/2,cy=(a.y+b.y)/2-r.top-r.height/2+46;if(g0){oxt+=cx-g0.cx;oyt+=cy-g0.cy;zoom(zt*D/g0.D,cx,cy)}g0={D,cx,cy}}});
const spin=()=>{if(Math.abs(vel)<.0015||pt.size||calm)return;M.ty+=vel;vel*=.94;moved();requestAnimationFrame(spin)}; /* keeps turning a little after you let go */
const press=e=>{const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest('[data-go],[data-ok]');if(!b||!pic.contains(b))return; /* the program inside works: menu and buttons */
 if(b.dataset.ok){appr++;paint(at,1);return}const g=+b.dataset.go;if(g!==ap){ap=g;paint(at)}};
const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);if(e.type==='pointerup'){if(dist<7){if(dl.open&&own(FN[at]))press(e)}else if(e.pointerType)spin()}g0=null;if(!pt.size)A.classList.remove('drag')};['pointerup','pointercancel','lostpointercapture'].forEach(t=>A.addEventListener(t,up));
A.addEventListener('wheel',e=>{if(!dl.open)return;e.preventDefault();const r=A.getBoundingClientRect();zoom(zt*Math.exp(-e.deltaY*(e.deltaMode?.04:.0014)),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2+46)},{passive:false});
A.addEventListener('click',e=>{if(dist<7&&!e.target.closest('button')&&!(dl.open&&own(FN[at]))&&onPic(e))open()});
A.addEventListener('dblclick',e=>{if(!e.target.closest('button'))reset()});
A.addEventListener('keydown',e=>{const k={ArrowLeft:()=>M.ty-=.25,ArrowRight:()=>M.ty+=.25,ArrowUp:()=>M.tx=Math.min(1.1,M.tx+.2),ArrowDown:()=>M.tx=Math.max(-1.1,M.tx-.2),'+':()=>zoom(zt*1.2),'=':()=>zoom(zt*1.2),'-':()=>zoom(zt/1.2),'0':reset,Enter:open}[e.key];if(k&&e.target===A){e.preventDefault();M.still=true;k();moved()}});
/* full screen: the same stage moves into the dialog */
const tip=A.querySelector('.tip'),nav=$('nav'),navHome=nav.parentNode,X='<svg viewBox="0 0 24 24"><path d="M6 6L18 18M18 6L6 18"/></svg>',O=$('full').innerHTML,touch=matchMedia('(hover:none)').matches;
$('full').onclick=()=>{if(dl.open)return dl.close();dl.append(A,nav);dl.showModal();document.documentElement.style.overflow='hidden';$('full').innerHTML=X;$('full').setAttribute('aria-label',T.close);tip.textContent=touch?T.tipTouch:T.tipMouse;reset();A.focus({preventScroll:true})};
dl.addEventListener('close',()=>{$('home').append(A);navHome.append(nav);document.documentElement.style.overflow='';$('full').innerHTML=O;$('full').setAttribute('aria-label',T.full);tip.textContent=T.tip;reset()});
if(F){F.K=.25;F.size0();F.base();F.first=()=>show(0)}else show(0);
/* B: service shapes made of points */
const B=$('B'),sh={};let bs=300;
const D={desk:x=>{x.strokeRect(20,34,200,126);x.beginPath();x.moveTo(20,62);x.lineTo(220,62);x.moveTo(92,206);x.lineTo(148,206);x.moveTo(120,160);x.lineTo(120,206);x.moveTo(46,86);x.lineTo(96,86);x.moveTo(46,108);x.lineTo(96,108);x.moveTo(46,130);x.lineTo(80,130);x.stroke();x.fillRect(122,116,16,24);x.fillRect(146,98,16,42);x.fillRect(170,82,16,58);[36,50,64].forEach(a=>{x.beginPath();x.arc(a,48,4,0,7);x.fill()})},
grid:x=>{x.strokeRect(24,34,192,172);x.beginPath();[77,120,163].forEach(y=>{x.moveTo(24,y);x.lineTo(216,y)});x.moveTo(82,34);x.lineTo(82,206);x.stroke();[98,141,184].forEach((y,i)=>{x.fillRect(98,y-6,[96,62,80][i],12);x.beginPath();x.moveTo(42,y);x.lineTo(50,y+9);x.lineTo(65,y-9);x.stroke()});x.fillRect(98,49,70,13)},
chat:x=>{x.beginPath();x.moveTo(48,14);x.lineTo(134,14);x.lineTo(178,58);x.lineTo(178,120);x.moveTo(120,214);x.lineTo(48,214);x.lineTo(48,14);x.moveTo(134,14);x.lineTo(134,58);x.lineTo(178,58);x.moveTo(72,90);x.lineTo(150,90);x.moveTo(72,118);x.lineTo(132,118);x.moveTo(72,146);x.lineTo(112,146);x.stroke();const s=(X,Y,r)=>{x.beginPath();x.moveTo(X,Y-r);x.quadraticCurveTo(X,Y,X+r,Y);x.quadraticCurveTo(X,Y,X,Y+r);x.quadraticCurveTo(X,Y,X-r,Y);x.quadraticCurveTo(X,Y,X,Y-r);x.fill()};s(172,176,48);s(212,122,20)},
gear:x=>{x.save();x.translate(120,120);for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.fillRect(-13,-104,26,30)}x.beginPath();x.arc(0,0,74,0,7);x.stroke();x.restore();x.beginPath();x.moveTo(88,122);x.lineTo(111,145);x.lineTo(155,97);x.stroke()},
link:x=>{const q=[[120,34],[204,96],[172,196],[68,196],[36,96]];q.forEach(a=>{x.beginPath();x.moveTo(120,122);x.lineTo(...a);x.stroke()});q.forEach(a=>{x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(...a,22,0,7);x.fill();x.restore();x.beginPath();x.arc(...a,20,0,7);x.stroke()});x.beginPath();x.arc(120,122,30,0,7);x.fill()}};
const shape=k=>{const c=document.createElement('canvas');c.width=c.height=240;const x=c.getContext('2d',{willReadFrequently:true});x.lineWidth=7;x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#fff';D[k](x);const d=x.getImageData(0,0,240,240).data,on=[];for(let i=0;i<57600;i++)if(d[i*4+3]>120)on.push(i);
 const p=new Float32Array(N*3),q=new Float32Array(N*3);for(let i=0;i<N;i++){const j=on[Math.random()*on.length|0],f=Math.random(),z=f<.42?1:f<.84?-1:Math.random()*2-1;p[i*3]=((j%240+Math.random())/240-.5)*bs;p[i*3+1]=((j/240|0)+Math.random()-120)/240*bs;p[i*3+2]=z*bs*.055;const l=z===1?.62:.26;q[i*3]=q[i*3+1]=q[i*3+2]=l*(.6+Math.random()*.6)}return{p,c:q}};
let sel=0,G=null;G=Field(B,{cy:-40,spin:1,floor:h=>h/2+40-62,onsize:(w,h)=>{bs=Math.min(w*.74,h-170);const c=B.querySelector('.cone');c.style.width=bs*1.3+'px';c.style.height=h-82+'px';if(G)G.swap(shape(KEY[sel]))}});
const ul=$('sv'),KEY=['desk','grid','chat','gear','link'];[...ul.children].forEach((l,i)=>l.firstElementChild.onclick=()=>pick(i));
const pick=i=>{sel=i;[...ul.children].forEach((l,j)=>{l.classList.toggle('o',j===i);l.firstElementChild.setAttribute('aria-expanded',j===i)});if(G)G.to(shape(KEY[i]))};
if(G){G.K=1;G.size=1.7;G.size0();G.base();G.first=()=>pick(0)}else pick(0);
};
const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();start()}},{rootMargin:'500px 0px'});/[?&]flat/.test(location.search)?start():[sec,document.getElementById('digital')].forEach(s=>s&&io.observe(s));
})();
