// The 30 days as clear cases holding layered cut-paper numbers, moved by one number: t, the day in front (0 to 29).
import * as T from './three.module.js';
const PAL={ // floor first is the glow; the last is the top sheet
  start:['#ffc05a','#ffa04f','#f97d48','#ee5a50','#d63a5d','#b02462','#84195c','#5b1450'],
  tour:['#ffd9a0','#ffb07a','#ff8568','#f65b6a','#d93a77','#a82878','#772069','#4c1752'],
  sell:['#ffd0dd','#ffa3bf','#fb74a3','#e64a8b','#bf2f7c','#93226f','#6b1b61','#47164f'],
  gym:['#e9c9ff','#cf9cf5','#b374e6','#9553cf','#783db3','#5e2f97','#48257b','#351b5e'],
  shop:['#ffb9a0','#ff8d74','#f2614f','#d53f45','#ab2b45','#842142','#61193d','#431336'],
  real:['#fff0cf','#ffd48f','#ffb45e','#f58c43','#d96440','#b04243','#822c46','#561c42'],
  mile:['#4a1450','#6d1a58','#96205f','#bf2f60','#e04a58','#f47350','#fb984e','#ffb95c']};
const kind=n=>[8,15,21,30].includes(n)?'mile':n<3?'start':n<9?'tour':n<11?'sell':n<16?'gym':n<22?'shop':n<25?'real':'sell';
const mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
export async function spin(canvas,{onDay,onFrame,still}){
  const covers=await(await fetch(new URL('covers.json',import.meta.url))).json();
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80);
  // reflections come from a small dark room with a few soft lamps
  const room=new T.Scene();room.background=new T.Color('#12040f');
  for(const[x,y,z,w,h,c,p]of[[-7,6,5,5,9,'#ffd9c0',5],[8,3,4,1.2,12,'#ff9ad0',7],[0,10,0,12,3,'#fff',4],[3,-8,6,10,2,'#ff7a4f',2]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(p),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
  const env=new T.PMREMGenerator(R).fromScene(room,.02).texture;
  scene.add(new T.HemisphereLight('#fff0ec','#7a2a5c',1.9));
  const sun=new T.DirectionalLight('#fff3e6',2.5);sun.position.set(-6,7.5,11);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<760?1024:2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:1,far:32});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=3;scene.add(sun);
  const rr=(w,h,r,s=new T.Shape())=>{const x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
  const ex=(s,d,b=0)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:6});
  const W=4.72,H=4.3,D=.84,ringS=rr(W,H,.12);ringS.holes.push(rr(W-.2,H-.2,.06,new T.Path()));
  const G={tray:ex(rr(W-.12,H-.12,.08),.06,.01),ring:ex(ringS,D-.08,.03),lid:ex(rr(W,H,.12),.03,.02),spine:new T.BoxGeometry(.3,4,.5),hit:new T.BoxGeometry(W,H,D)};
  {const p=[],n=[];for(let k=-9;k<10;k++){const b=new T.BoxGeometry(.05,.05,.52).toNonIndexed(),q=b.attributes.position.array;for(let i=0;i<q.length;i+=3)p.push(q[i],q[i+1]+k*.2,q[i+2]);n.push(...b.attributes.normal.array)}G.ribs=new T.BufferGeometry();G.ribs.setAttribute('position',new T.Float32BufferAttribute(p,3));G.ribs.setAttribute('normal',new T.Float32BufferAttribute(n,3))}
  const M={paper:new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),tray:new T.MeshStandardMaterial({color:'#2a0a2e',roughness:.5}),
    clear:new T.MeshPhysicalMaterial({color:'#c9558f',transparent:true,opacity:.26,roughness:.12,envMap:env,envMapIntensity:2.2,depthWrite:false}),
    glare:new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}),
    spine:new T.MeshStandardMaterial({color:'#1d0621',roughness:.4,envMap:env,envMapIntensity:.3}),hit:new T.MeshBasicMaterial({visible:false})};
  // the shine on each lid is a pair of soft diagonal bands that slide as the case turns
  const cv=document.createElement('canvas');cv.width=512;cv.height=8;const cx=cv.getContext('2d'),gr=cx.createLinearGradient(0,0,512,0);for(const[p,a]of[[0,0],[.36,0],[.4,.2],[.52,.13],[.54,0],[.58,0],[.6,.14],[.64,.1],[.655,0],[1,0]])gr.addColorStop(p,`rgba(255,232,240,${a})`);cx.fillStyle='#000';cx.fillRect(0,0,512,8);cx.fillStyle=gr;cx.fillRect(0,0,512,8);
  const shine=new T.CanvasTexture(cv);shine.colorSpace=T.SRGBColorSpace;const lidGeo=()=>{const g=new T.PlaneGeometry(W-.1,H-.1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.62+u.getY(i)*.34,.5);return g};G.lid=lidGeo();
  const paper=(layers,pal)=>{const pos=[],nor=[],col=[],c=new T.Color(),n=layers.length,t=.082;
    const add=(g,z,hex)=>{c.set(hex);const p=g.attributes.position.array,q=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]+z);nor.push(q[i],q[i+1],q[i+2]);col.push(c.r,c.g,c.b)}g.dispose()};
    const ring=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));return o};
    add(ex(rr(4,4,.01),.03),0,pal[0]);
    // layers arrive top sheet first
    layers.forEach((polys,i)=>polys.forEach(([o,...holes])=>{const s=new T.Shape(ring(o));s.holes=holes.map(h=>new T.Path(ring(h)));const g=ex(s,.056);add(g.index?g.toNonIndexed():g,.05+(n-1-i)*t,pal[n-i])}));
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g};
  const cases=[],hits=[];
  const make=i=>{const g=new T.Group(),k=kind(i+1),add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
    add(G.tray,M.tray,0,0,-.42);const p=add(paper(covers[i],PAL[k]),M.paper,.2,0,-.34);p.castShadow=p.receiveShadow=true;
    add(G.spine,M.spine,-W/2+.27,0,-.08);add(G.ribs,M.tray,-W/2+.43,0,-.08);
    const a=add(G.ring,M.clear,0,0,-.38),gm=M.glare.clone(),b=add(G.lid,gm,0,0,.44);gm.map=shine.clone();g.userData.map=gm.map;a.renderOrder=2;b.renderOrder=3;const h=add(G.hit,M.hit,0,0,0);h.userData.i=i;hits.push(h);scene.add(g);cases[i]=g};
  let t=0,goal=0,u=0,ug=0,w=1,h=1,phone=false,lift=0,alive=false,raf=0,mx=0,my=0,tx=0,ty=0,shown=-1,was=0,need=true;
  const size=()=>{w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.setSize(w,h,false);phone=w<760;cam.aspect=w/h;const vh=2*Math.tan(Math.PI/12);const need=phone?5.5:9.6;cam.position.set(0,0,Math.max(phone?0:15.4,need/(vh*cam.aspect)));cam.updateProjectionMatrix();lift=phone?cam.position.z*vh*.13:.75;wake()};
  const P=new T.Vector3,E=new T.Euler,Q=new T.Quaternion,Y=new T.Quaternion,TQ=new T.Quaternion().setFromEuler(new T.Euler(.66,0,-.07)),tp=new T.Vector3;
  const TP=()=>phone?tp.set(.25,1.6,0):tp.set(1.45,.55,0);
  // where a case sits when it is d places from the front: past ones swing up and out to the left, coming ones fall away to the right
  const place=(g,d,time)=>{const a=Math.abs(d),e=ease(Math.min(a,1)),o=Math.max(0,a-1),q=phone?.74:1;let x,y,z,ry,rx=.0,rz;
    if(d<0){x=-(3.75*e+o*1.75)*q;y=.1*e+o*.42;z=-1.2*e-o*.35;ry=1.02*e+Math.min(o*.05,.25);rz=-.17*e-o*.02;rx=.05*e}
    else{x=(3.75*e+o*1.28)*q;y=-.5*e-o*.42;z=-1.3*e-o*1.25;ry=-.98*e+Math.min(o*.035,.3);rz=-.13*e-o*.025;rx=-.06*e}
    const f=1-e;g.position.set(x,y+lift+(still?0:Math.sin(time*.0011+d)*.05),z+f*.4);
    g.rotation.set(rx+f*(-.07+ty*.22),ry+f*(-.2+tx*.38),rz+f*.035);g.userData.map.offset.x=g.rotation.y*.55+g.rotation.x*.3+.12;const i=d+t,k=ease(Math.max(0,Math.min(1,u*1.75-Math.min(i,14)*.05)));if(k<1){
      const sc=phone?.62:.86,an=-.4+i*.085+(still?0:Math.sin(time*.00035+i*.05)*.07)+u*1.1;P.set(0,-i*.93*sc,0).applyQuaternion(TQ).add(TP());
      Q.setFromEuler(E.set(-Math.PI/2,0,0)).premultiply(Y.setFromEuler(E.set(0,an,0))).premultiply(TQ);
      const arc=Math.sin(k*Math.PI);g.position.lerpVectors(P,g.position.clone(),k);g.position.z+=arc*1.2;g.quaternion.slerpQuaternions(Q,g.quaternion.clone(),k);g.scale.setScalar(mix(sc,1,k))}else g.scale.setScalar(1);
    g.visible=k<.97||a<(phone?6:12)};
  const frame=time=>{raf=0;const dt=Math.min(50,time-was||16);was=time;const k=still?1:1-Math.exp(-dt*.009);t+=(goal-t)*k;if(Math.abs(goal-t)<.0004)t=goal;u+=(ug-u)*(still?1:1-Math.exp(-dt*.011));if(Math.abs(ug-u)<.0004)u=ug;tx+=(mx-tx)*(1-Math.exp(-dt*.006));ty+=(my-ty)*(1-Math.exp(-dt*.006));
    const order=[...Array(30).keys()].sort((a,b)=>Math.abs(a-t)-Math.abs(b-t));let made=0;for(const i of order){if(!cases[i]&&(u<1||Math.abs(i-t)<12)&&made<2){make(i);made++}}
    cases.forEach((g,i)=>place(g,i-t,time));sun.shadow.needsUpdate=true;R.render(scene,cam);const n=Math.round(t);if(n!==shown){shown=n;onDay(n)}onFrame?.(u);
    if(alive&&(!still||made||t!==goal||u!==ug))raf=requestAnimationFrame(frame)};
  const wake=()=>{if(alive&&!raf){was=0;raf=requestAnimationFrame(frame)}};
  const ro=new ResizeObserver(size);ro.observe(canvas);const io=new IntersectionObserver(([e])=>{alive=e.isIntersecting;wake()},{rootMargin:'200px'});io.observe(canvas);
  const ray=new T.Raycaster(),pick=e=>{const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const f=ray.intersectObjects(hits.filter(h=>h.parent.visible))[0];return f?f.object.userData.i:-1};
  return{hero(v){ug=v;wake()},get ready(){return cases.filter(Boolean).length},snap(i){u=ug=1;t=goal=i;frame(0);cases.forEach((g,k)=>g.visible=k===i);R.render(scene,cam);return canvas.toDataURL()},set(v){goal=Math.max(0,Math.min(29,v));wake()},get t(){return t},pick,look(x,y){mx=x;my=y;wake()},stop(){alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();R.dispose()}};
}
