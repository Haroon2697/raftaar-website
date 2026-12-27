const fallback=()=>{document.body.classList.add('no3d');const l=document.getElementById('load');if(l)l.remove()};
window.createImageBitmap=undefined;
const T=THREE,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion: reduce)').matches,$=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
let lenis;if(!still&&window.Lenis){lenis=new Lenis({lerp:.07,wheelMultiplier:.7});const r=t=>{lenis.raf(t);requestAnimationFrame(r)};requestAnimationFrame(r)}
const go=y=>lenis?lenis.scrollTo(y,{duration:1.6}):scrollTo(0,y);
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();go($(a.getAttribute('href')).getBoundingClientRect().top+scrollY)});
const ticks=['Start','Stitching','Mesh','Midnight','Beach','Street','Choose'].map((n,i)=>{const b=$('#rail').appendChild(document.createElement('button'));b.setAttribute('aria-label',n);b.onclick=()=>go(i*1.8*innerHeight);return b});
let ren;try{ren=new T.WebGLRenderer({canvas:$('#gl'),antialias:true})}catch(e){fallback();throw e}ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.outputEncoding=T.sRGBEncoding;ren.autoClear=false;ren.localClippingEnabled=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);cam.position.z=18;
scene.add(new T.HemisphereLight(0xdfe6f2,0x14110f,.62));
for(const[c,x,y,z,i]of[[0xfff1e0,-6,8,6,1.55],[0xbcd0ff,7,3,-5,1.1],[0xffffff,3,0,9,.3]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
// dark studio: one softbox from upper left and a pool of light on the floor
const BU={r:{value:1},pool:{value:new T.Vector2()},tint:{value:new T.Color()},a:{value:new T.Vector3()},b:{value:new T.Vector3()},f:{value:0},ga:{value:0},gb:{value:0}},bgScene=new T.Scene(),bgCam=new T.Camera();
bgScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:BU,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform float r,f,ga,gb;uniform vec2 pool;uniform vec3 tint,a,b;varying vec2 v;
void main(){vec2 p=(v-.5)*vec2(r,1.);float e=f*1.16-.08+(v.x-.5)*.16*sin(f*3.14159);bool nx=v.y<e&&f>0.;vec3 c=nx?b:a;
vec2 g=abs(fract(p*9.)-.5);c+=(nx?gb:ga)*(1.-smoothstep(.006,.014,.5-max(g.x,g.y)))*.09;
c*=1.-.2*smoothstep(-.05,-.4,p.y);
vec2 k=p-vec2(-.42*r,.62);float al=dot(k,normalize(vec2(.62,-.78))),ac=dot(k,normalize(vec2(.78,.62)));
float beam=exp(-pow(ac/(.1+al*.34),2.))*smoothstep(0.,.3,al)*exp(-al*1.35);c+=vec3(.2,.19,.18)*beam*(1.-c*.7);
vec2 q=(p-pool)*vec2(1.,3.4);c+=(vec3(.1)+tint*.08)*exp(-dot(q,q)*5.)*(1.-c*.6);
c*=1.-.3*dot(p/vec2(r,1.),p/vec2(r,1.));gl_FragColor=vec4(c+(fract(sin(dot(v,vec2(12.9,78.2)))*43758.5)-.5)/255.,1.);}`})));
let pct=0;const count=setInterval(()=>{pct+=(94-pct)*.08;$('#load').textContent=Math.round(pct)},60);
const U={g:{value:0},w:{value:-99}};
const genie=m=>{m.onBeforeCompile=s=>{s.uniforms.w=U.w;s.fragmentShader='uniform float w;\n'+s.fragmentShader.replace('#include <dithering_fragment>','float b=exp(-pow((-vViewPosition.x+vViewPosition.y*.5-w)*1.6,2.));gl_FragColor.rgb+=b*(gl_FragColor.rgb*.4+.05);')};return m};
const bytes=Uint8Array.from(atob(window.SHOE_GLB),c=>c.charCodeAt(0));
new T.GLTFLoader().parse(bytes.buffer,'',async gltf=>{
 const meshes=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>o.isMesh&&meshes.push(o));
 const names=['midnight','beach','street'],shoes=[];
 for(let v=0;v<3;v++){const g=new T.Group(),inner=new T.Group();
  const prims=gltf.parser.json.meshes.flatMap(m=>m.primitives);
  for(const[n,o]of meshes.entries()){const x=(prims[n].extensions||{}).KHR_materials_variants;let mat=o.material;
   const hit=x&&x.mappings.find(q=>q.variants.includes(v));if(hit){const tmp=new T.Mesh(o.geometry,await gltf.parser.getDependency('material',hit.material));gltf.parser.assignFinalMaterial(tmp);mat=tmp.material}
   const m=new T.Mesh(o.geometry,genie(mat.clone()));m.applyMatrix4(o.matrixWorld);inner.add(m)}
  const box=new T.Box3().setFromObject(inner),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3()),k=7/Math.max(size.x,size.z);
  inner.position.copy(mid).multiplyScalar(-k);inner.scale.setScalar(k);const turn=new T.Group();turn.add(inner);if(size.z>size.x)turn.rotation.y=Math.PI/2;g.add(turn);g.userData={inner,turn};scene.add(g);shoes.push(g)}

 const planes=[0,1,2].map(()=>new T.Plane(new T.Vector3(-1,0,0),100)),wireP=new T.Plane(new T.Vector3(1,0,0),-100),wires=[];
 shoes.forEach((g,v)=>g.userData.inner.children.forEach(m=>{m.material.clippingPlanes=[planes[v]];if(!v){const w=m.clone();w.material=new T.MeshBasicMaterial({color:0x9fc4ff,wireframe:true,transparent:true,opacity:.22,clippingPlanes:[wireP]});wires.push(w)}}));
 wires.forEach(w=>shoes[0].userData.inner.add(w));
 const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
 const shadow=new T.Mesh(new T.PlaneGeometry(7.5,1.1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvas(256,256,g=>{const q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(0,0,0,.9)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256)})}));scene.add(shadow);
 const words=[[0,'RAFTAAR','#6b6e76','#1c1e22'],[3,'MIDNIGHT','#ffffff','#5b7fd6']].map(([i,text,c1,c2])=>{const w=new T.Mesh(new T.PlaneGeometry(20,5.86),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));w.position.z=-7;w.visible=false;scene.add(w);
  document.fonts.load('500px Anton').catch(()=>{}).then(()=>{w.material.map=canvas(2048,600,g=>{g.font='500px Anton,Impact,sans-serif';g.textAlign='center';const q=g.createLinearGradient(0,60,0,500);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.translate(1024,480);g.scale(2040/g.measureText(text).width,1);g.fillText(text,0,0)});w.material.needsUpdate=true;w.visible=true});return{w,i}});
 const BG=['#101114','#e6e1d8','#14161a','#0c2370','#e9c3ba','#c51f30','#101114'].map(h=>new T.Vector3(...[1,3,5].map(n=>parseInt(h.substr(n,2),16)/255)));
 let pick=0,prev=0,swapAt=-1e9,spin=0,vel=0,drag=null,s=0,mx=0;
 const btns=all('.sw button');btns.forEach((b,n)=>b.onclick=()=>{if(n===pick)return;prev=pick;pick=n;swapAt=performance.now();btns.forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('.play').onpointerdown=e=>drag=e.clientX;addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;if(drag!==null){vel=(e.clientX-drag)*.01;drag=e.clientX}});
 const size=()=>{ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
 const spots=all('.spot'),anchors=[[-3,.5,0],[-1.5,1.05,.4],[.4,.55,.5]].map(a=>new T.Vector3(...a)),v3=new T.Vector3();
 const tints=['#3b6ea8','#3b6ea8','#3b6ea8','#1f6fb0','#c98b8b','#e0334c','#1f6fb0'].map(c=>new T.Color(c)),pickTint=[tints[3],tints[4],tints[5]];
 // side (share of half width), height, tilt x, turn y, lean z, scale
 const K=[[0,.1,.18,-.45,.2,1.3],[.42,-.1,.42,1.1,-.08,1.28],[0,-.5,.04,0,0,1.18],[0,.3,.18,-.45,.14,1.15],[-.42,0,.18,.45,-.1,1.05],[.34,.6,.2,-.6,.3,1.2],[0,1.05,.16,-.45,.06,.74]];
 clearInterval(count);$('#load').textContent='100';setTimeout(()=>$('#load').classList.add('done'),300);
 const tick=now=>{const p=scrollY/innerHeight,n=Math.min(6,Math.floor(p/1.8)),raw=Math.min(6,n+cl(p-n*1.8-.8));s+=(raw-s)*(still?1:.07);
  const i=Math.min(5,Math.floor(s)),f=s-i,e=f*f*(3-2*f),a=K[i].map((v,j)=>v+(K[i+1][j]-v)*e),halfW=Math.tan(.2618)*18*cam.aspect,nar=cam.aspect<.9,fit=nar?Math.min(1,halfW/4.6):Math.min(1,halfW/8.2),time=still?0:now/1000;
  const near=q=>cl((1-Math.abs(s-q))*1.6),h0=near(0),play=cl((s-5.5)*2),sp=cl((now-swapAt)/1100);
  const q=s>5.5?0:[3.5,4.5].find(b=>Math.abs(s-b)<.4)||0,swap=q?true:s>5.5&&sp<1,from=q?q-3.5:prev,to=q?q-2.5:pick,m=q?cl((s-q+.4)/.8):sp,ez=m*m*(3-2*m);
  const cur=swap?to:s>5.5?pick:s<3.5?0:s<4.5?1:2;
  spin+=vel;vel*=.92;if(!play)spin*=.9;
  const x=nar?0:a[0]*halfW,y=(nar?(play?1.3:1.1-.3*h0):a[1])+Math.sin(time*.9)*.07*(h0+play),sc=a[5]*fit*(nar?1-.2*h0:1);
  const calm=Math.max(near(1),near(2)),rx=a[2],ry=a[3]+mx*.25*(1-calm)+near(1)*(cl((p-1.8)/.8)-.5)*.4+play*(spin+time*.2),rz=a[4];
  shoes.forEach((g,v)=>{g.visible=v===cur||(swap&&v===from);g.position.set(x,y,0);g.rotation.set(rx,ry,rz);g.scale.setScalar(sc)});
  planes.forEach(pl=>{pl.normal.x=-1;pl.constant=100});
  if(swap){shoes[to].rotation.y+=ez*Math.PI*2;shoes[from].rotation.y+=ez*Math.PI*2;const edge=x+(ez*9-4.5)*sc;planes[to].constant=edge;planes[from].normal.x=1;planes[from].constant=-edge}
  const scanning=near(2)>0&&s<2.99,edge=scanning?x+(cl((p-3.55)/.85)*8.6-4.3)*sc:100;if(scanning)planes[0].constant=edge;wireP.constant=-edge;wires.forEach(w=>w.visible=scanning);
  shadow.material.opacity=.85*(1-near(1));shadow.position.set(x,y-1.75*sc,-1);shadow.scale.setScalar(sc);
  words.forEach(({w,i})=>{w.position.y=.9+(s-i)*13.4;w.scale.set(13.4*cam.aspect/20*.96,nar?.7:1,1)});
  const bi=raw>=6?6:Math.floor(raw);BU.a.value.copy(BG[bi]);BU.b.value.copy(BG[Math.min(6,bi+1)]);BU.f.value=raw-bi;BU.ga.value=bi===2?1:0;BU.gb.value=bi===1?1:0;
  U.w.value=h0>.9&&!still?(time%7)*5-10:-99;
  shoes[cur].updateMatrixWorld();spots.forEach((el,j)=>{v3.copy(anchors[j]);shoes[cur].localToWorld(v3).project(cam);el.style.opacity=cl(1-Math.abs(s-1)*5);el.style.transform=`translate(${(v3.x+1)*innerWidth/2}px,${(1-v3.y)*innerHeight/2}px)`});
  ticks.forEach((b,j)=>b.classList.toggle('on',j===Math.round(s)));
  v3.set(x,y-1.75*sc,0).project(cam);BU.pool.value.set(v3.x*cam.aspect/2,v3.y/2);BU.r.value=cam.aspect;BU.tint.value.copy(s>5.5?pickTint[pick]:tints[i]).lerp(tints[i+1],s>5.5?0:e);
  const past=$('.after').getBoundingClientRect().top<=0;$('#rail').style.display=past?'none':'';
  if(!past){ren.clear();ren.render(bgScene,bgCam);ren.clearDepth();ren.render(scene,cam)}window.ready=true;requestAnimationFrame(tick)};requestAnimationFrame(tick)
},e=>{clearInterval(count);fallback();console.error(e)});

// buying section, filled from js/config.js
(()=>{const C=window.SHOP,q=x=>document.querySelector(x),names=['Midnight','Beach','Street'];let size='',colour=0;
q('#price').textContent=C.price||'Price to be announced';
C.sizes.forEach(n=>{const b=q('#sizes').appendChild(document.createElement('button'));b.textContent=n;b.setAttribute('aria-pressed','false');b.onclick=()=>{size=n;[...q('#sizes').children].forEach(x=>x.setAttribute('aria-pressed',x===b));draw()}});
document.querySelectorAll('.sw button').forEach((b,i)=>b.addEventListener('click',()=>{colour=i;draw()}));
for(const k of['delivery','returns','payment','materials','fit','care'])q('#'+k).textContent=C[k]||'To be added';
function draw(){q('#picked').textContent=names[colour]+(size?', size '+size:'');const o=q('#order');
 o.textContent=!C.whatsapp?'Ordering opens soon':size?'Order on WhatsApp':'Choose a size';
 if(C.whatsapp&&size){o.href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent('I would like to order RAFTAAR 01, '+names[colour]+', size '+size);o.target='_blank';o.rel='noopener'}else o.removeAttribute('href')}draw()})();
