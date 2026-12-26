// ================================================================================================
// Pushpita's head, built on real human anatomy.
// The shape starts from the average head of ICT-FaceKit (USC Institute for Creative Technologies, MIT licence, see
// LICENSE-ICT-FaceKit.txt), reshaped to her cartoon proportions. The numbers are in pushpita-head-data.js.
// Real parts: eyeballs behind eyelids, lashes, lips with teeth behind them, ears, hair combed into a bun.
// Units = drawing units, middle of the drawing (200,210) = (0,0), y up, z toward the viewer.
// ================================================================================================
import {HEAD} from './pushpita-head-data.js';
export function makePushpitaHead(THREE,opt={}){
const COL={skin:'#f6d2bd',hair:'#1a1214',line:'#1a1010',brow:'#2a1a18',lipTop:'#c41e2e',lipLow:'#d63345',lid:'#f0989a',blush:'#f2828c'};
// every look: eyes, brows, mouth (names of the shapes in the data), blush and redness
const LOOKS={
  normal:{brows:['up',.2],mouth:['smile',.05],blush:.5}, blink:{eyes:'blink',brows:['up',.2],mouth:['smile',.05],blush:.5}, read:{eyes:'half',blush:.5}, sweet:{brows:['up',.35],blush:.85,mouth:['smile',.14]},
  happy:{eyes:'squint',brows:['up',.5],mouth:'smile',blush:.6}, love:{eyes:'shy',brows:['up',1],mouth:'smile',blush:1.15}, laugh:{eyes:'squint',brows:['up',.8],mouth:'laugh',blush:.8},
  // cross, four ways: a firm look, puffed cheeks, telling you off, not talking to you (her brows keep their own shape)
  firm:{eyes:'firm',brows:'stern',mouth:'press',blush:.35,red:.18},
  puff:{eyes:['firm',.8],brows:['stern',.7],mouth:'puffpout',blush:.95,red:.10},
  scold:{eyes:'firm',brows:'stern2',mouth:'scold',blush:.3,red:.36},
  aside:{eyes:'firm2',brows:'stern',mouth:'aside',blush:.6,red:.14,gaze:9},
  shylaugh:{eyes:'shy',brows:['up',.7],mouth:['smile',.18],blush:1.15},
  shy:{eyes:'shy',brows:['up',.7],mouth:['smile',.18],blush:1.15}, kiss:{eyes:'shy',brows:['up',.6],mouth:'pucker',blush:1.15}, ouch:{eyes:'ouch',brows:'ouch',mouth:'ouch',blush:.5},
  sad:{eyes:'sad',brows:'sad',mouth:'sad',blush:.4}, pout:{eyes:'sad',brows:['sad',.8],mouth:'pout',blush:.8}, huff:{eyes:['firm2',.6],brows:['stern',.6],mouth:['aside',.55],blush:.5,red:.08,gaze:5}};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const I16=s=>new Int16Array(bytes(s).buffer),U16=s=>new Uint16Array(bytes(s).buffer),I8=s=>new Int8Array(bytes(s).buffer);
const cent=s=>Float32Array.from(I16(s),v=>v/100);

// ---------------- light and materials ----------------
const SUN=V3(...(opt.sun||[4,10,8])).normalize();   // the room light
const VERT=`varying vec3 vP,vN;varying vec2 vUv;void main(){vUv=uv;vP=position;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const LIGHT=`uniform vec3 sun;
  // soft key light + sky fill; skin turns warm (not grey) in shadow
  vec3 skinLight(vec3 N,vec3 L,float ao){float d=dot(N,L),k=smoothstep(-.55,.95,d);
    vec3 c=mix(vec3(.47,.27,.235),vec3(1.06,1.02,.99),k);
    c+=vec3(.07,.055,.05)*(N.y*.5+.5);
    return c*mix(vec3(.50,.29,.25),vec3(1.),ao);}
  float gloss(vec3 N,vec3 L,float p){return pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),p);}
  vec3 toSun(){return normalize((viewMatrix*vec4(sun,0.)).xyz);}`;
const OUT=`
  #include <colorspace_fragment>
  }`;
const mat=(uniforms,fs,extra)=>new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign({sun:{value:SUN}},uniforms),vertexShader:VERT,fragmentShader:`varying vec3 vP,vN;varying vec2 vUv;${LIGHT}\n${fs}${OUT}`},extra||{}));
const C=c=>({value:new THREE.Color(c)});
const plain=(col,shine,p)=>mat({c:C(col)},`uniform vec3 c;void main(){vec3 N=normalize(vN),L=toSun();gl_FragColor=vec4(c*(.42+.78*smoothstep(-.5,.9,dot(N,L)))+vec3(${shine})*gloss(N,L,${p}.),1.);`);
const skinPlain=col=>mat({c:C(col)},`uniform vec3 c;void main(){vec3 N=normalize(vN),L=toSun();gl_FragColor=vec4(c*skinLight(N,L,1.),1.);`);
const HAIRFN=`
  float h1(float n){return fract(sin(n*127.1)*43758.5453);}
  float nz(float x){float i=floor(x),f=x-i;return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
  // f = across the strands, T = along them: fine strands with a soft band of sheen
  vec3 hairCol(vec3 base,vec3 N,vec3 T,float f,vec3 L,float ao){
    float st=nz(f*190.)*.5+nz(f*71.+7.)*.5;vec3 H=normalize(L+vec3(0.,0.,1.));
    float th=dot(T,H)+(st-.5)*.20,s=sqrt(max(0.,1.-th*th)),lit=smoothstep(-.45,.9,dot(N,L));
    vec3 c=base*(.45+.75*lit)*(.72+.56*st);
    c+=vec3(.024,.019,.021)*pow(s,8.)*lit*(.4+1.2*st);
    c+=vec3(.12,.10,.112)*pow(s,48.)*lit*lit*(.1+1.3*st*st);
    c+=vec3(.014,.012,.016)*pow(1.-max(N.z,0.),3.);
    return c*ao;}`;
// hair sheets: uv.x across the strands, uv.y along them; tangents come from the surface itself
const hairMat=(k)=>{const m=mat({c:C(COL.hair)},`uniform vec3 c;varying vec3 vT;${HAIRFN}
  void main(){vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),L=toSun();float ao=mix(.55,1.,smoothstep(0.,.05,vUv.x));gl_FragColor=vec4(hairCol(c,N,normalize(vT),vUv.x*${k}.,L,ao),1.);`,{side:THREE.DoubleSide});
  m.vertexShader=`attribute vec3 along;varying vec3 vP,vN,vT;varying vec2 vUv;void main(){vUv=uv;vP=position;vN=normalMatrix*normal;vT=normalMatrix*along;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;return m;};

// paint for the front of the face, 200 x 200 units: red = brows (hair by hair along the drawn brow), green = upper lip, blue = lower lip.
// The face shapes under it do the moving
function paint(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.globalCompositeOperation='lighter';
  const sx=5.12,X=x=>(x+100)*sx,Y=y=>(100-y)*sx;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  {const E=HEAD.lipEdge,poly=(a,b,col)=>{g.fillStyle=col;g.beginPath();a.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));[...b].reverse().forEach(p=>g.lineTo(X(p[0]),Y(p[1])));g.closePath();g.fill();};
    g.filter='blur(1.6px)';const bow=E.uo.map(([x,y])=>[x,y+.3*Math.exp(-(((Math.abs(x)-9)/4)**2))-.3*Math.exp(-((x/3)**2))]);poly(bow,E.ui,'#0f0');poly(E.ui,E.lo,'#00f');g.filter='none';}
  const top=[[-10.5,34.8],[-22,37.2],[-40,39.4],[-55,37.2],[-68,28]],bot=[[-10.5,27.4],[-22,29.2],[-40,31.4],[-54,31.2],[-68,28]];
  const at=(P,t)=>{const f=t*(P.length-1),i=Math.min(P.length-2,f|0),u=f-i,q=k=>P[clamp(k,0,P.length-1)];return [0,1].map(j=>{const a=q(i-1)[j],b=q(i)[j],d=q(i+1)[j],e=q(i+2)[j];return .5*(2*b+(d-a)*u+(2*a-5*b+4*d-e)*u*u+(3*b-a-3*d+e)*u*u*u);});};
  for(const s of[1,-1]){const W=p=>[X(s*p[0]),Y(p[1])];
    g.fillStyle='#f00';g.filter='blur(2.2px)';g.beginPath();for(let i=0;i<=40;i++){const p=W(at(top,i/40));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);}for(let i=40;i>=0;i--){const p=W(at(bot,i/40));g.lineTo(p[0],p[1]);}g.closePath();g.fill();g.filter='none';
    g.lineCap='round';for(let i=0;i<170;i++){const t=Math.pow(rnd(),.9)*.97,h=rnd(),a=at(top,t),b=at(bot,t),p=[b[0]+(a[0]-b[0])*h,b[1]+(a[1]-b[1])*h],e=at(h>.5?top:bot,Math.min(1,t+.09)),q=[p[0]+(e[0]-p[0])*.8,p[1]+(e[1]-p[1])*.45+1.2*(1-t)];
      g.strokeStyle=`rgba(255,0,0,${(.35+.5*rnd()).toFixed(2)})`;g.lineWidth=2.2+1.6*rnd();g.beginPath();g.moveTo(...W(p));g.lineTo(...W(q));g.stroke();}}
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;}

const skinMat=tex=>{const m=mat({skin:C(COL.skin),hair:C(COL.hair),brow:C(COL.brow),lipT:C(COL.lipTop),lipL:C(COL.lipLow),lidC:C(COL.lid),blushC:C(COL.blush),paint:{value:tex},blush:{value:.5},red:{value:0},open:{value:0}},
  `uniform vec3 skin,hair,brow,lipT,lipL,lidC,blushC;uniform sampler2D paint;uniform float blush,red,open;varying vec3 vR;varying vec4 vM;varying float vA;
  void main(){vec3 N=normalize(vN),L=toSun();float ax=abs(vR.x),front=smoothstep(-6.,14.,vR.z);
    vec3 c=skin;
    float g=clamp((vR.y+110.)/220.,0.,1.);                                   // red with anger, strongest on the forehead
    c=mix(c,mix(vec3(.93,.12,.11),vec3(.80,.06,.06),g),red*mix(.62,.72,g));
    float b=exp(-pow((ax-51.)/19.5,2.)-pow((vR.y+33.)/15.,2.));               // blush on the cheekbones, a touch on the nose
    c=mix(c,blushC,clamp(blush,0.,1.3)*(.62*b+.16*exp(-pow(ax/12.,2.)-pow((vR.y+31.)/9.,2.)))*front);
    c=mix(c,lidC,min(vM.z*1.25,1.)*.5*front);c=mix(c,vec3(.012,.006,.006),smoothstep(.84,.90,vM.z)*front);                                            // eye shadow on the lids
    vec3 q=texture2D(paint,vec2((vR.x+100.)/200.,(vR.y+100.)/200.)).rgb*front;
    c=mix(c,brow,q.r*mix(.55,1.,smoothstep(9.,18.,ax)));
    float lip=clamp(max(max(q.g,q.b),q.g+q.b)*step(30.,vR.z)+smoothstep(.2,.7,vM.x),0.,1.);vec3 lc=mix(lipL,lipT,smoothstep(.3,.7,vM.y));
    c=mix(c,lc,lip);
    float ear=smoothstep(74.5,80.,ax)*step(-52.,vR.y)*(1.-smoothstep(-25.,-15.,vR.z)),ao=mix(vA,vA*vA*vA,ear);  // deeper shade in the folds of the ear
    c=mix(c,c*vec3(1.,.80,.76),ear*(1.-vA));
    vec3 col=c*skinLight(N,L,ao);
    col+=mix(vec3(.050),vec3(.26,.20,.20),lip)*gloss(N,L,mix(14.,36.,lip))*ao;
    col+=c*vec3(.12,.06,.05)*pow(1.-max(N.z,0.),2.5)*ao;                      // soft light through the edge of the skin
    col=mix(col,hair*(.5+.5*smoothstep(-.5,.9,dot(N,L))),smoothstep(.35,.65,vM.w));
    gl_FragColor=vec4(col,1.);`);
  m.uniforms.neckM={value:new THREE.Matrix4()};
  // nk = how much a point of the neck stays with the body while the head turns
  m.vertexShader=`uniform mat4 neckM;attribute float nk;attribute vec3 rest;attribute vec4 mask;attribute float ao;varying vec3 vP,vN,vR;varying vec4 vM;varying float vA;varying vec2 vUv;
  void main(){vUv=uv;vP=position;vR=rest;vM=mask;vA=ao;vN=normalMatrix*mix(normal,(neckM*vec4(normal,0.)).xyz,nk);gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(position,(neckM*vec4(position,1.)).xyz,nk),1.);}`;return m;};
const innerMat=()=>{const m=mat({},`varying float vK;void main(){vec3 N=normalize(vN),L=toSun();float deep=smoothstep(0.,46.,vP.z);
    vec3 c=vK>.5?vec3(.93,.90,.86):vec3(.30,.022,.035);float d=smoothstep(-.8,.9,dot(N,L));
    gl_FragColor=vec4(c*(vK>.5?(.55+.5*d)*mix(.35,1.,deep)*mix(1.,.12,smoothstep(9.,19.,abs(vP.x))):(.35+.5*d)*mix(.25,1.,deep))+vec3(.12)*gloss(N,L,30.)*step(.5,vK),1.);`,{side:THREE.DoubleSide});
  m.vertexShader=`attribute float kind;varying float vK;varying vec3 vP,vN;varying vec2 vUv;void main(){vUv=uv;vK=kind;vP=position;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;return m;};
const eyeMat=()=>{const m=mat({iris:C('#4a2c1a'),rim:C('#1c0f0a'),lid:{value:21},side:{value:1}},`uniform vec3 iris,rim;uniform float lid,side;varying vec3 vE;varying vec3 vH;
  void main(){vec3 N=normalize(vN),L=toSun(),p=normalize(vP);float r=acos(clamp(p.z,-1.,1.))*30.;float a=atan(p.y,p.x);
    vec3 white=vec3(.93,.90,.885);white=mix(white,vec3(.86,.60,.56),smoothstep(17.,24.,vE.x*side)*.7);                      // pinker in the inner corner
    float k=.94;r/=k;float fib=.5+.5*sin(a*46.+sin(a*17.)*2.);
    vec3 i=mix(iris*1.9,iris*.75,smoothstep(5.,13.,r))*(.82+.3*fib)*(1.+.9*smoothstep(2.,-12.,p.y*30./k));
    i=mix(i,rim,smoothstep(12.2,14.6,r));i=mix(vec3(.012,.006,.004),i,smoothstep(6.2,7.4,r));
    vec3 c=mix(i,white,smoothstep(14.2,15.3,r));
    float d=smoothstep(-.6,.9,dot(N,L));c*=.62+.42*d;
    float sh=smoothstep(lid-11.,lid+1.,vE.y);c*=mix(vec3(1.),vec3(.42,.34,.34),sh);                                       // shadow of the upper lid
    c*=1.-.28*smoothstep(15.,25.,abs(vE.x));
    vec3 g=normalize(vec3(side*-.15,.20,1.));                                                                             // bright window in the eye
    vec2 w=vec2(p.x*30./k-side*4.6,p.y*30./k-5.6);c=mix(c,vec3(1.),1.-smoothstep(3.3,4.3,length(w)));
    vec2 w2=vec2(p.x*30./k+side*4.5,p.y*30./k+6.);c=mix(c,vec3(1.),.5*(1.-smoothstep(1.2,2.2,length(w2))));
    c+=vec3(.25)*gloss(N,L,90.);
    gl_FragColor=vec4(c,1.);`);
  m.vertexShader=`uniform mat4 turn;varying vec3 vP,vN,vE,vH;varying vec2 vUv;void main(){vUv=uv;vP=position;vE=(turn*vec4(position,1.)).xyz;vH=vE;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  m.uniforms.turn={value:new THREE.Matrix4()};return m;};

// smooth normals of an indexed mesh, written in place
function normals(p,ix,n){n.fill(0);for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    n[a]+=x;n[a+1]+=y;n[a+2]+=z;n[b]+=x;n[b+1]+=y;n[b+2]+=z;n[c]+=x;n[c+1]+=y;n[c+2]+=z;}
  for(let i=0;i<n.length;i+=3){const q=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=q;n[i+1]/=q;n[i+2]/=q;}}

let DATA=null;
function data(){if(DATA)return DATA;const D={},pos=cent(HEAD.pos),ipos=cent(HEAD.ipos);
  for(const k in HEAD.d){const e=HEAD.d[k];D[k]={i:U16(e.i),v:cent(e.v),w:e.w?Float32Array.from(I8(e.w),v=>v*e.s):null};}
  return DATA={pos,idx:U16(HEAD.idx),ipos,iidx:U16(HEAD.iidx),D};}

function buildHead(){
  const {pos,idx,ipos,iidx,D}=data(),n=HEAD.n,P=pos.slice(),Nn=new Float32Array(n*3),IP=ipos.slice(),IN=new Float32Array(HEAD.ni*3);
  const f8=s=>Float32Array.from(bytes(s),v=>v/255),lip=f8(HEAD.lip),up=f8(HEAD.up),lid=f8(HEAD.lid),und=f8(HEAD.under),ao=HEAD.ao?f8(HEAD.ao):new Float32Array(n).fill(1);
  const M=new Float32Array(n*4);for(let i=0;i<n;i++){M[i*4]=lip[i];M[i*4+1]=up[i];M[i*4+2]=lid[i];M[i*4+3]=und[i];}
  const dyn=a=>{const b=new THREE.BufferAttribute(a,3);b.setUsage(THREE.DynamicDrawUsage);return b;};
  const g=new THREE.BufferGeometry();g.setIndex(new THREE.BufferAttribute(idx,1));g.setAttribute('position',dyn(P));g.setAttribute('normal',dyn(Nn));g.setAttribute('rest',new THREE.BufferAttribute(pos,3));
  g.setAttribute('mask',new THREE.BufferAttribute(M,4));g.setAttribute('ao',new THREE.BufferAttribute(ao,1));g.setAttribute('nk',new THREE.BufferAttribute(f8(HEAD.nk),1));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
  const skin=skinMat(paint()),face=new THREE.Mesh(g,skin);
  const kinds=bytes(HEAD.ikind),keep=[];for(let i=0;i<iidx.length;i+=3)if(!kinds[iidx[i]])keep.push(iidx[i],iidx[i+1],iidx[i+2]);const socket=new Uint16Array(keep);
  const gi=new THREE.BufferGeometry();gi.setIndex(new THREE.BufferAttribute(socket,1));gi.setAttribute('position',dyn(IP));gi.setAttribute('normal',dyn(IN));gi.setAttribute('kind',new THREE.BufferAttribute(Float32Array.from(bytes(HEAD.ikind),v=>v?1:0),1));gi.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(HEAD.ni*2),2));
  const mouth=new THREE.Mesh(gi,innerMat());
  // the dark of the mouth behind the teeth, and a tongue; both follow the jaw
  const dark=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),mat({},`void main(){float k=smoothstep(.1,1.,vP.z);gl_FragColor=vec4(mix(vec3(.035,.004,.006),vec3(.11,.012,.018),k),1.);`)),tongue=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),mat({},`void main(){vec3 N=normalize(vN);float d=smoothstep(-.4,1.,dot(N,toSun())),m=smoothstep(.0,.35,abs(vP.x));gl_FragColor=vec4(vec3(.52,.085,.10)*(.35+.5*d)*mix(.72,1.,m)+vec3(.05)*gloss(N,toSun(),24.),1.);`));
  // the inside of the cheeks, seen past the teeth when she turns with her mouth open
  const liningM=mat({},`varying vec3 vR;void main(){if(vR.y>-30.||vR.y<-94.||vR.z<-75.)discard;gl_FragColor=vec4(.085,.010,.015,1.);`,{side:THREE.BackSide});
  liningM.vertexShader=`attribute vec3 rest;varying vec3 vP,vN,vR;varying vec2 vUv;void main(){vUv=uv;vP=position;vR=rest;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const lining=new THREE.Mesh(g,liningM);
  // her teeth: a full, even set on one smooth arch; the lower row follows the jaw
  const teethM=mat({},`void main(){vec3 N=normalize(vN);float d=smoothstep(-.7,.9,dot(N,toSun())),s=smoothstep(10.,31.,abs(vP.x));gl_FragColor=vec4(vec3(.94,.915,.875)*(.60+.45*d)*mix(vec3(1.),vec3(.50,.40,.38),s)+vec3(.10)*gloss(N,toSun(),30.),1.);`);
  const row=(W,yEdge,rise,H,z0,up)=>{const p=[],ix=[];let a=0;const arch=q=>{let x=0,l=0;while(l<q){const x1=x+.1,dz=z0*0+(-19*(Math.pow(x1/32,2.3)-Math.pow(x/32,2.3)));l+=Math.hypot(.1,dz);x=x1;}return [x,z0-19*Math.pow(x/32,2.3)];};
    for(const w of W){const m=a+w/2,[cx,cz]=arch(m),[x1,z1]=arch(m+.6),t=Math.atan2(cz-z1,x1-cx);a+=w;
      for(const s of[1,-1]){const g0=new THREE.SphereGeometry(1,16,12),q=g0.attributes.position,b=p.length/3,e=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);
        for(let i=0;i<q.count;i++){let u=e(q.getX(i),.34)*w*.505,v=e(q.getY(i),.36),n=e(q.getZ(i),.7)*3.2;u*=1-.10*(v*up>0?0:1)*0-.07*(v*up>0?v*up:0);
          const yy=yEdge+rise*Math.pow(cx/30,2)+up*(H/2)+v*H/2,xx=cx+u*Math.cos(t)+n*Math.sin(t),zz=cz-u*Math.sin(t)+n*Math.cos(t);p.push(s*xx,yy,zz);}
        const id=g0.index.array;for(let i=0;i<id.length;i+=3)s>0?ix.push(b+id[i],b+id[i+1],b+id[i+2]):ix.push(b+id[i],b+id[i+2],b+id[i+1]);}}
    const o=new THREE.BufferGeometry();o.setIndex(ix);o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));o.computeVertexNormals();return new THREE.Mesh(o,teethM);};
  const teethU=row([8.6,7.4,7.4,7,7,7.4],-68.2,8.5,13,48.5,1),teethL=row([6.2,6.4,6.8,6.8,7,7.4],-69.2,2.5,-0+13,44.8,-1);
  const lowTooth=bytes(HEAD.ikind).indexOf(2);
  // eyeballs
  const [EX,EY,EZ,ER]=HEAD.eye,eyes=[],balls=new THREE.Group();
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(ER,40,28),eyeMat());e.position.set(s*EX,EY,EZ);e.material.uniforms.side.value=-s;balls.add(e);eyes.push(e);}
  // lashes: a liner along the upper lid that ends in a small wing, curved lashes on it, a fine line along the lower lid
  const line=plain(COL.line,.05,20),SIDES=6,LASH=[.26,.36,.46,.56,.66,.75,.83,.91],lashes=[];
  const cols=(rows,k)=>{const ix=[];for(let r=0;r<rows-1;r++)for(let j=0;j<k;j++){const a=r*k+j,b=r*k+(j+1)%k;ix.push(a,a+k,b,b,a+k,b+k);}return ix;};
  for(let e=0;e<2;e++){const lids=e?HEAD.lidL:HEAD.lidR,U=e?lids[0]:lids[0],rowsU=U.length+3,rowsL=lids[1].length,R=5,nv=(rowsU+rowsL+LASH.length*R)*SIDES,ix=[];
    let o=0;const add=(rows)=>{for(const q of cols(rows,SIDES))ix.push(q+o);o+=rows*SIDES;};add(rowsU);add(rowsL);for(const _ of LASH)add(R);
    const q=new THREE.BufferGeometry(),p=new Float32Array(nv*3),nn=new Float32Array(nv*3);q.setIndex(ix);q.setAttribute('position',dyn(p));q.setAttribute('normal',dyn(nn));q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nv*2),2));
    const m=new THREE.Mesh(q,line);m.frustumCulled=false;lashes.push({m,p,nn,ix,U,Lo:lids[1],s:e?1:-1,rowsU,rowsL,R});}
  const at=(i,v)=>v.set(P[i*3],P[i*3+1],P[i*3+2]),nat=(i,v)=>v.set(Nn[i*3],Nn[i*3+1],Nn[i*3+2]);
  const a0=V3(0,0,0),b0=V3(0,0,0),t0=V3(0,0,0),u0=V3(0,0,0),w0=V3(0,0,0);
  function tube(L,row,pts,rad){for(let r=0;r<pts.length;r++){t0.copy(pts[Math.min(pts.length-1,r+1)]).sub(pts[Math.max(0,r-1)]).normalize();u0.set(0,0,1);u0.addScaledVector(t0,-u0.dot(t0)).normalize();w0.crossVectors(t0,u0);
      for(let j=0;j<SIDES;j++){const a=j/SIDES*Math.PI*2,k=((row+r)*SIDES+j)*3,c=Math.cos(a)*rad[r],s=Math.sin(a)*rad[r];for(const [d,x] of [[0,'x'],[1,'y'],[2,'z']])L.p[k+d]=pts[r][x]+u0[x]*c*.8+w0[x]*s;}}}
  // closed eyes: five longer lashes on a thicker line; cl eases from the open style to the closed one so nothing jumps
  const SHUT=[.30,.45,.60,.74,.87],mixn=(a,b,k)=>a+(b-a)*k;
  function doLashes(open){const cl=sm(1-open*2);for(const L of lashes){const s=L.s,pts=[],rad=[],nU=L.U.length; // the list runs from the outer corner to the inner one
      const o=at(L.U[0],V3(0,0,0)),o2=at(L.U[2],V3(0,0,0));
      for(const [x,y,z,r] of [[12,7,-9,.13],[8,4.4,-4.8,.75],[3.9,1.9,-1.4,1.35]]){pts.push(V3(o.x+s*x,o.y+y*(.45+.55*open),o.z+z+1.5));rad.push(r);}
      for(let i=0;i<nU;i++){const p=at(L.U[i],V3(0,0,0)),t=i/(nU-1);p.z+=2.4+2.4*(1-open)+2.4*cl;p.y+=.8+1.9*cl*Math.max(0,W.m_smile||0)*Math.sqrt(Math.max(0,Math.sin(Math.PI*t)));pts.push(p);rad.push(.45+mixn(1.15,1.75,cl)*Math.pow(Math.sin(Math.PI*Math.min(1,(1-t)*.72+.02)),.8));}
      tube(L,0,pts,rad);let row=L.rowsU;
      tube(L,row,L.Lo.map(i=>{const p=at(i,V3(0,0,0));p.z+=.5;return p;}),L.Lo.map((_,i)=>(1-cl)*(.45*Math.sin(Math.PI*i/(L.rowsL-1))+.05)+.001));row+=L.rowsL;
      LASH.forEach((t0_,k)=>{const extra=k>=5,t=extra?t0_:mixn(t0_,SHUT[k],cl);const f=(1-t)*(nU-1),i=Math.min(nU-2,f|0),p=at(L.U[i],a0).clone().lerp(at(L.U[i+1],b0),f-i);p.z+=1.8+2.4*(1-open);
        const out=(p.x-s*EX)/24,len=mixn(6.0+2.8*Math.max(0,out*s),extra?.01:7.6+3*Math.max(0,out*s),cl),dir=V3(out*.75,(open*1.45-.55)*.95,.75).normalize(),q=[],rr=[];
        for(let j=0;j<L.R;j++){const v=j/(L.R-1);q.push(V3(p.x+dir.x*len*v,p.y+dir.y*len*v+(open>.4?2.2:-1.2)*v*v,p.z+dir.z*len*v-1.6*v*v));rr.push(mixn(.7,extra?0:1.2,cl)*(1-v)+(extra?.06*(1-cl):.06));}
        tube(L,row,q,rr);row+=L.R;});
      normals(L.p,L.ix,L.nn);const ga=L.m.geometry.attributes;ga.position.needsUpdate=ga.normal.needsUpdate=true;}}
  // jewellery and bindi ride on points of the skin
  const gold=plain('#d9a93a',.75,30),red=plain('#c9281f',.6,44),pin=new THREE.Mesh(new THREE.SphereGeometry(1.8,16,12),gold),bindi=new THREE.Mesh(new THREE.SphereGeometry(3.5,24,14),plain('#d01c2a',.35,30));bindi.scale.set(1,1,.38);
  const ears=new THREE.Group();
  HEAD.lobe.forEach((i,k)=>{const s=k?1:-1,e=new THREE.Group();at(i,e.position);e.position.x+=s*3.2;e.position.y-=1;e.position.z+=1.5;const put=(q,m,y)=>{const o=new THREE.Mesh(q,m);o.position.y=y;e.add(o);return o;};
    put(new THREE.SphereGeometry(3.9,18,12),gold,-2);const cap=put(new THREE.SphereGeometry(2.1,12,8),gold,-7);cap.scale.y=.7;
    put(new THREE.LatheGeometry(new THREE.SplineCurve([[.01,-9.5],[2.6,-8.6],[4.4,-5.6],[4.4,-2.4],[2.8,2.4],[1.2,6.4],[.01,8.4]].map(p=>new THREE.Vector2(p[0],p[1]))).getPoints(20),20),red,-15.5);ears.add(e);});
  // hair
  const hair=new THREE.Group(),{nu,nv}=HEAD.hair,hp=cent(HEAD.hair.pos),hm=hairMat(1);
  for(const s of[1,-1]){const p=new Float32Array(nu*nv*3),al=new Float32Array(nu*nv*3),uv=new Float32Array(nu*nv*2),ix=[];
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=i*nv+j,q=k*3;p[q]=s*hp[q];p[q+1]=hp[q+1];p[q+2]=hp[q+2];const a=(i*nv+Math.min(nv-1,j+1))*3,b=(i*nv+Math.max(0,j-1))*3;al[q]=s*(hp[a]-hp[b]);al[q+1]=hp[a+1]-hp[b+1];al[q+2]=hp[a+2]-hp[b+2];uv[k*2]=i/(nu-1)+(s>0?0:.0001);uv[k*2+1]=j/(nv-1);
      if(i<nu-1&&j<nv-1){const c=k+nv;if(s>0)ix.push(k,c,k+1,k+1,c,c+1);else ix.push(k,k+1,c,k+1,c+1,c);}}
    const q=new THREE.BufferGeometry();q.setIndex(ix);q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('along',new THREE.BufferAttribute(al,3));q.setAttribute('uv',new THREE.BufferAttribute(uv,2));q.computeVertexNormals();hair.add(new THREE.Mesh(q,hm));}
  // bun: a thick coil of hair
  {const NA=72,NB=28,p=[],al=[],uv=[],ix=[];for(let i=0;i<=NA;i++)for(let j=0;j<=NB;j++){const a=i/NA*Math.PI*2,b=(j/NB)*Math.PI,sw=a+b*1.5,c=.94+.07*Math.pow(Math.abs(Math.sin(sw*1.5)),.7),r=Math.sin(b);
      p.push(Math.cos(a)*r*74*c,Math.sin(a)*r*42*c-82,-Math.cos(b)*36*c*-1-138);const d=.05,a2=a+d*3,b2=b-d*2;al.push(Math.cos(a2)*Math.sin(b2)*80-Math.cos(a)*r*80,Math.sin(a2)*Math.sin(b2)*40-Math.sin(a)*r*40,Math.cos(b2)*36-Math.cos(b)*36);uv.push(.1+sw/(Math.PI*2)*.35+b*.02,j/NB);
      if(i<NA&&j<NB){const k=i*(NB+1)+j;ix.push(k,k+1,k+NB+1,k+1,k+NB+2,k+NB+1);}}
    const q=new THREE.BufferGeometry();q.setIndex(ix);q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('along',new THREE.Float32BufferAttribute(al,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.computeVertexNormals();
    const bun=new THREE.Mesh(q,hm);hair.add(bun);}
  const strands=new THREE.Group(),sm1=plain('#1c1315',.06,18);
  HEAD.curls.forEach((c,k)=>{for(const s of[-1,1]){const cu=new THREE.CatmullRomCurve3(c.filter((_,i)=>i%3===0||i===c.length-1).map(p=>V3(-s*p[0]*1,p[1],p[2]))),tg=new THREE.TubeGeometry(cu,70,k?.8:1.35,7,false),tp=tg.attributes.position,v=V3(0,0,0);
    for(let i=0;i<=70;i++){const q=cu.getPointAt(i/70),f=(.12+.88*Math.min(1,(70-i)/18))*(.35+.65*Math.min(1,i/12));for(let j=0;j<=7;j++){const o=i*8+j;v.fromBufferAttribute(tp,o).sub(q).multiplyScalar(f).add(q);tp.setXYZ(o,v.x,v.y,v.z);}}
    strands.add(new THREE.Mesh(tg,sm1));}});
  const head=new THREE.Group(),inner=new THREE.Group();inner.position.set(0,HEAD.lift,HEAD.shift);head.add(inner);inner.add(face,mouth,lining,dark,tongue,teethU,teethL,balls,...lashes.map(l=>l.m),pin,bindi,ears,hair,strands);head.rotation.order='YXZ';
  for(const m of[face,mouth,lining])m.frustumCulled=false;

  // ---------------- expressions: real shapes, eased from one to the next ----------------
  const W={},now={blush:.5,red:0,gaze:0};for(const k in D)W[k]=0;let want='normal',dirty=true,gx=0,gy=0;
  const target=k=>{const L=LOOKS[k]||LOOKS.normal,t={};for(const [p,n] of [['e_','eyes'],['b_','brows'],['m_','mouth']])if(L[n]){const [a,w]=Array.isArray(L[n])?L[n]:[L[n],1];t[p+a]=w;}return t;};
  let T=target('normal');
  function apply(){P.set(pos);IP.set(ipos);for(const k in W){const w=W[k];if(w<1e-3)continue;const d=D[k],ii=d.i,v=d.v;for(let q=0,j=0;q<ii.length;q++,j+=3){const o=ii[q]*3;P[o]+=v[j]*w;P[o+1]+=v[j+1]*w;P[o+2]+=v[j+2]*w;}if(d.w){const u=d.w;for(let j=0;j<u.length;j++)IP[j]+=u[j]*w;}}
    normals(P,idx,Nn);normals(IP,iidx,IN);for(const q of[g,gi])q.attributes.position.needsUpdate=q.attributes.normal.needsUpdate=true;
    {const dy=lowTooth<0?0:Math.min(0,IP[lowTooth*3+1]-ipos[lowTooth*3+1]);dark.position.set(0,-64+dy*.45,5);dark.scale.set(42,17-dy*.55,26);{const o=lowTooth*3;teethL.position.set(0,dy*.93,Math.min(0,(IP[o+2]-ipos[o+2])*.9));}tongue.position.set(0,-79+dy*.92,26);tongue.scale.set(13.5,6.5,15);}
    let shut=0;for(const k of['blink','shy','smile','ouch'])shut+=W['e_'+k]||0;const half=(W.e_half||0)*.45+(W.e_squint||0)*.9+(W.e_sad||0)*.25;doLashes(clamp(1-shut-half*.5,0,1));
    balls.visible=shut<.97;const mid=lashes[0].U[lashes[0].U.length>>1];eyes.forEach(e=>{e.material.uniforms.lid.value=P[mid*3+1]-EY;});
    at(HEAD.pin,pin.position).addScaledVector(nat(HEAD.pin,a0),.9);at(HEAD.bindi,bindi.position);bindi.position.z+=.3;}
  // call every frame; the shape is only rebuilt while something moves
  function tick(dt){let mv=dirty;for(const k in W){const t=T[k]||0,d=t-W[k];if(Math.abs(d)<.002){if(W[k]!==t){W[k]=t;mv=true;}continue;}W[k]+=d*Math.min(1,dt*(k[0]==='e'?26:14));mv=true;}
    const L=LOOKS[want]||LOOKS.normal;for(const k of['blush','red','gaze'])now[k]+=((L[k]||0)-now[k])*Math.min(1,dt*8);skin.uniforms.blush.value=now.blush;skin.uniforms.red.value=now.red;
    if(mv){dirty=false;apply();}seat();}
  // keep the foot of the neck in the collar, whatever the head does (body = the object the collar belongs to)
  const M1=new THREE.Matrix4(),M2=new THREE.Matrix4(),M3=new THREE.Matrix4(),p1=V3(0,0,0),q1=new THREE.Quaternion(),s1=V3(1,1,1);let foot=null;const api={};
  function seat(){M1.identity();for(let o=api.body?head.parent:null;o&&o!==api.body;o=o.parent){o.updateMatrix();M1.premultiply(o.matrix);}
    if(!foot||foot.b!==api.body){M1.decompose(p1,q1,s1);foot={b:api.body,m:new THREE.Matrix4().compose(api.body?p1:V3(0,0,0),new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),api.body?-HEAD.tilt:0),s1)};}
    head.updateMatrix();M1.multiply(head.matrix);
    M2.makeTranslation(0,HEAD.lift,HEAD.shift);M3.makeTranslation(0,-HEAD.lift,-HEAD.shift);skin.uniforms.neckM.value.copy(M3).multiply(M1.invert()).multiply(foot.m).multiply(M2);}
  // turn (degrees) and look down (0..1). The eyes lead the turn
  // she turns and nods on the top of her neck, which sits toward the back of the head
  const PV=V3(0,-50,-30);
  function set(yaw,down){head.rotation.set((down||0)*18*Math.PI/180,yaw*Math.PI/180,0);head.position.copy(PV).sub(p1.copy(PV).applyEuler(head.rotation));const k=clamp(yaw/55,-1,1);gx=11*Math.sign(k)*Math.pow(Math.abs(k),.8)+now.gaze;gy=-5*(down||0);
    for(const e of eyes){e.rotation.set(-gy/ER,gx/ER,0);e.updateMatrix();e.material.uniforms.turn.value.extractRotation(e.matrix);}seat();}
  function setLook(k,atOnce){want=k;T=target(k);if(atOnce){for(const q in W)W[q]=T[q]||0;const L=LOOKS[k];now.blush=L.blush||0;now.red=L.red||0;now.gaze=L.gaze||0;dirty=true;tick(0);}}
  set(0,0);setLook('normal',true);
  return Object.assign(api,{head,face,mouth,balls,ears,hair,strands,pin,set,setLook,tick,load:()=>Promise.resolve(),look:()=>want});}
return {build:buildHead,LOOKS};
}
