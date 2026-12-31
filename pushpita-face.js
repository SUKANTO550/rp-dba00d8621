// ================================================================================================
// Pushpita's head: the face and hair that Sukanto shaped and painted in Clay shaper.
// The shape, the paint and the layers of the eyes are in pushpita-head-data.js. The eyeballs turn inside the painted
// outline of the eye, the lids close over them, and the mouth and brows move the skin itself. The neck is built here.
// Units = drawing units, middle of the drawing (200,210) = (0,0), y up, z toward the viewer.
// ================================================================================================
import {HEAD} from './pushpita-face-data.js';
export function makePushpitaHead(THREE,opt={}){
// every look: how far the lids close, brows (up, stern, sad), mouth (smile, frown, open, pucker, press, aside, puff), where she looks, blush, redness
const LOOKS={
  normal:{smile:.1,blush:.5},blink:{shut:.98,smile:.1,blush:.5},read:{shut:.44,gy:-.012,smile:.08,blush:.5},sweet:{up:.35,smile:.45,blush:.85},
  happy:{up:.5,smile:1,open:.22,blush:.7},love:{shut:.98,up:.9,smile:1,blush:1.15},laugh:{shut:.19,up:.8,smile:1.1,open:.62,blush:.8},
  firm:{shut:.38,stern:1,press:.5,frown:.85,blush:.35,red:.18},
  puff:{shut:.19,stern:.65,pucker:.45,puff:1,blush:.95,red:.10},
  scold:{shut:.15,stern:1.1,open:.42,frown:1.15,smile:-.2,blush:.3,red:.36},
  aside:{shut:.38,stern:.8,aside:.8,press:.3,frown:.75,blush:.6,red:.14,gx:.05},
  shylaugh:{shut:.98,up:.7,smile:.75,blush:1.15},shy:{shut:.98,up:.7,smile:.5,blush:1.15},kiss:{shut:.98,up:.6,pucker:1,blush:1.15},ouch:{shut:.98,sad:.8,open:.3,frown:.5,blush:.5},
  sad:{shut:.19,sad:1,frown:.8,gy:-.008,blush:.4},pout:{shut:.19,sad:.8,pucker:.7,frown:.35,blush:.8},huff:{shut:.38,stern:.6,aside:.5,press:.2,frown:.45,blush:.5,red:.08,gx:.03}};
const KEYS=['shut','up','stern','sad','smile','frown','open','pucker','press','aside','puff','gx','gy','blush','red'];
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const I16=s=>new Int16Array(bytes(s).buffer),U16=s=>new Uint16Array(bytes(s).buffer),I8=s=>new Int8Array(bytes(s).buffer);
const K=130,LOW=10,OFF=V3(0,12-LOW,-46);   // face units -> drawing units. LOW: how much lower the head sits, for a short neck
const LIFT=10,SHIFT=34,TILT=.21715312564920192,SKIN='#f7cbac',HAIR='#221817';
const SUN=V3(...(opt.sun||[4,10,8])).normalize();   // the room light
const LIGHT=`uniform vec3 sun;float sq(float v){return v*v;}
  // soft key light + sky fill; skin turns warm (not grey) in shadow
  vec3 skinLight(vec3 N,vec3 L,float ao){float d=dot(N,L),k=smoothstep(-.55,.95,d);
    vec3 c=mix(vec3(.47,.27,.235),vec3(1.06,1.02,.99),k);
    c+=vec3(.07,.055,.05)*(N.y*.5+.5);
    return c*mix(vec3(.50,.29,.25),vec3(1.),ao);}
  float gloss(vec3 N,vec3 L,float p){return pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),p);}
  vec3 toSun(){return normalize((viewMatrix*vec4(sun,0.)).xyz);}
  vec3 lin(vec3 c){return pow(c,vec3(2.2));}`;
const OUT=`
  #include <colorspace_fragment>
  }`;
// how the skin moves. r = the resting place in face units, low = 1 below the line between the lips
const MOVE=`uniform float up,stern,sad,smile,frown,open,pucker,press,aside,puff;const vec3 SEAM=vec3(${HEAD.seam.map(v=>v.toFixed(5)).join(',')});
  float sq(float v){return v*v;}float seamAt(float x){return SEAM.x+(SEAM.y-SEAM.x)*pow(min(abs(x)/SEAM.z,1.),2.2);}
  float bell(float a,float b){return exp(-a*a-b*b);}
  vec3 moved(vec3 r,vec3 n,float low){vec3 d=vec3(0.);float ax=abs(r.x),sx=sign(r.x),front=smoothstep(.12,.42,r.z),s=r.y-seamAt(r.x);
    // brows
    float b=smoothstep(.055,.13,r.y)*(1.-smoothstep(.26,.50,r.y))*front*(1.-smoothstep(.55,.66,ax)),inn=exp(-sq((ax-.10)/.15)),out1=exp(-sq((ax-.45)/.17));
    b*=smoothstep(.012,.066,ax);d.y+=b*(up*.045+stern*(.022*out1-.045*inn)+sad*(.045*inn-.02*out1));d.x-=sx*b*stern*.018*inn;
    // jaw and lips
    float gap=pow(max(0.,1.-sq(ax/(SEAM.z*.93))),.55),wide=1.-smoothstep(.22,.60,ax);
    if(low>.5)d.y-=open*.155*mix(gap,wide,smoothstep(0.,.13,-s))*front;else d.y+=open*.022*gap*exp(-sq(s/.06))*front;
    float c=bell((ax-SEAM.z)/.10,(r.y-SEAM.y)/.10)*front,m=bell(r.x/.24,(r.y-SEAM.x)/.12)*front;
    d.x+=sx*c*smile*.034;d.y+=c*(smile*.040-frown*.036);d.z-=c*smile*.014;
    d.y+=smile*.018*bell((ax-.33)/.13,(r.y+.33)/.12)*front;
    d.x-=r.x*pucker*.36*m;d.z+=pucker*.040*m;d.y-=s*press*.38*m*step(-.11,s);
    d.x+=aside*.042*m;d.y+=aside*.018*bell((r.x-SEAM.z)/.10,(r.y-SEAM.y)/.10)*front;
    d+=n*puff*.055*bell((ax-.33)/.15,(r.y+.47)/.15)*front;
    return r+d;}
  vec3 toHead(vec3 p){return p*${K}.+vec3(${OFF.x.toFixed(1)},${OFF.y.toFixed(1)},${OFF.z.toFixed(1)});}`;

// ---------------- pictures ----------------
let TEX=null;
function pictures(){if(TEX)return TEX;const T={},wait=[];
  for(const k in HEAD.img){const t=T[k]=new THREE.Texture();t.flipY=false;t.premultiplyAlpha=k==='still'||k==='eyes'||k==='iris';t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=k==='norm'?1:4;
    const im=new Image();wait.push(new Promise(ok=>{im.onload=()=>{t.image=im;t.needsUpdate=true;ok();};im.onerror=()=>ok();}));im.src='data:image/webp;base64,'+HEAD.img[k];}
  T.ready=Promise.all(wait);return TEX=T;}

function buildHead(){
  const T=pictures(),st={},u={};for(const k of KEYS)st[k]=0;st.blush=.5;
  for(const k of['up','stern','sad','smile','frown','open','pucker','press','aside','puff','blush','heat'])u[k]={value:0};
  const S=HEAD.sheet,E=HEAD.eye,CW=1/E.cols,CH=1/E.rows,f1=v=>v.toFixed(6),un=s=>Float32Array.from(I16(s),v=>v/HEAD.sc);
  Object.assign(u,{sun:{value:SUN},base:{value:T.base},norm:{value:T.norm},still:{value:T.still},eyes:{value:T.eyes},iris:{value:T.iris},frame:{value:new THREE.Vector3(0,0,0)},look:{value:new THREE.Vector2(0,0)},on:{value:0},skinC:{value:new THREE.Color(SKIN)}});
  T.ready.then(()=>{u.on.value=1;});
  const attr=(g,n,a,k,norm)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,norm));
  // the face
  const g=new THREE.BufferGeometry(),pos=un(HEAD.pos);g.setIndex(new THREE.BufferAttribute(U16(HEAD.idx),1));attr(g,'rest',pos,3);
  {const p=new Float32Array(pos.length);for(let i=0;i<p.length;i+=3){p[i]=pos[i]*K+OFF.x;p[i+1]=pos[i+1]*K+OFF.y;p[i+2]=pos[i+2]*K+OFF.z;}attr(g,'position',p,3);}
  attr(g,'normal',Float32Array.from(I8(HEAD.nor),v=>v/127),3);attr(g,'uv',U16(HEAD.uv),2,true);attr(g,'low',Float32Array.from(bytes(HEAD.low)),1);
  const skin=new THREE.ShaderMaterial({uniforms:u,vertexShader:`attribute vec3 rest;attribute float low;varying vec3 vR;varying vec2 vUv;${MOVE}
    void main(){vUv=uv;vR=rest;gl_Position=projectionMatrix*modelViewMatrix*vec4(toHead(moved(rest,normal,low)),1.);}`,
  fragmentShader:`uniform mat3 normalMatrix;uniform sampler2D base,norm,still,eyes,iris;uniform vec3 frame,skinC;uniform vec2 look;uniform float blush,heat,on;varying vec3 vR;varying vec2 vUv;${LIGHT}
    vec4 cell(float n,vec2 q){float c=mod(n,${E.cols}.),r=floor(n/${E.cols}.+.001);return texture2D(eyes,vec2((c+q.x)*${f1(CW)},(r+q.y)*${f1(CH)}));}
    void main(){vec3 n0=normalize(texture2D(norm,vUv).rgb*2.-1.);n0=normalize(mix(normalize(vR),n0,on));vec3 N=normalize(normalMatrix*n0),L=toSun();float ax=abs(vR.x);
      vec3 c=texture2D(base,vUv).rgb;float f=smoothstep(.02,.22,n0.z);
      // the paint that stays: brows, cheeks, lips, the color of the lids
      vec2 q=vec2((vR.x-(${f1(S[0])}))/${f1(S[2])},((${f1(S[1]+S[3])})-vR.y)/${f1(S[3])});vec4 p=texture2D(still,q);float in1=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.)*f;c=p.rgb*in1+c*(1.-p.a*in1);
      // the eye: ball and lid, then the iris inside the outline, then lines and lashes
      vec2 e=vec2((ax-${f1(E.cell[0])})/${f1(E.cell[1]-E.cell[0])},(${f1(E.cell[3])}-vR.y)/${f1(E.cell[3]-E.cell[2])});float in2=step(.004,e.x)*step(e.x,.996)*step(.004,e.y)*step(e.y,.996)*f;e=clamp(e,.004,.996);
      vec4 back=mix(cell(frame.x*3.,e),cell(frame.y*3.,e),frame.z),lines=mix(cell(frame.x*3.+1.,e),cell(frame.y*3.+1.,e),frame.z);float ball=mix(cell(frame.x*3.+2.,e).a,cell(frame.y*3.+2.,e).a,frame.z)*in2;
      c=back.rgb*in2+c*(1.-back.a*in2);
      vec2 w=vec2(vR.x-sign(vR.x)*${f1(E.mid[0])}-look.x,${f1(E.mid[1])}+look.y-vR.y)/${f1(2.2*E.r)}+.5;vec4 i=texture2D(iris,clamp(w,0.,1.))*ball*step(0.,w.x)*step(w.x,1.)*step(0.,w.y)*step(w.y,1.);c=i.rgb+c*(1.-i.a);
      c=lines.rgb*in2+c*(1.-lines.a*in2);
      c=lin(mix(vec3(.969,.796,.675),c,on));
      float skin1=1.-ball;
      float ear=smoothstep(.50,.60,ax)*(1.-smoothstep(.10,.24,abs(vR.y+.16)))*(1.-smoothstep(.0,.12,vR.z)),nose=exp(-sq(ax/.115)-sq((vR.y+.30)/.13))*f,cheek=exp(-sq((ax-.37)/.175)-sq((vR.y+.30)/.135))*smoothstep(0.,.3,vR.z);
      c=mix(c,vec3(.93,.155,.018),clamp(max(max(cheek,.85*nose),.9*ear),0.,1.)*heat*.80*skin1*smoothstep(.02,.25,c.r));
      c=mix(c,vec3(.86,.20,.22),clamp(blush-.5,0.,.8)*.55*exp(-sq((ax-.40)/.13)-sq((vR.y+.31)/.10))*f*skin1);
      float d=smoothstep(-.6,.9,dot(N,L));vec3 col=c*mix(skinLight(N,L,1.),vec3(.74+.34*d),ball);
      col+=vec3(.045)*gloss(N,L,14.)*skin1;col+=c*vec3(.12,.06,.05)*pow(1.-max(N.z,0.),2.5)*skin1;
      gl_FragColor=vec4(col,1.);${OUT}`});
  const face=new THREE.Mesh(g,skin);
  // the inside of the mouth, right behind the lips: seen only when they part
  const gp=new THREE.BufferGeometry(),pp=un(HEAD.pocket);gp.setIndex(new THREE.BufferAttribute(U16(HEAD.pocketIdx),1));attr(gp,'position',pp,3);
  const mouth=new THREE.Mesh(gp,new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:`varying vec3 vR;${MOVE}
    void main(){vR=position;vec3 p=position;p.x+=aside*.042;p.x*=1.-.3*pucker;p.y+=open*.012;gl_Position=projectionMatrix*modelViewMatrix*vec4(toHead(p),1.);}`,
  fragmentShader:`uniform vec3 sun;varying vec3 vR;void main(){float s=vR.y-(${HEAD.seam[0].toFixed(4)});float w=abs(vR.x);if(w>.212||s<-.21)discard;
      vec3 c=mix(vec3(.30,.030,.045),vec3(.075,.008,.014),smoothstep(-.02,-.09,s));                       // dark behind the teeth
      float t=smoothstep(-.050-.10*w*w,-.044-.10*w*w,s);vec3 ivory=vec3(.90,.87,.82)*(1.-.75*smoothstep(.06,.19,w));  // upper teeth
      c=mix(c,ivory,t);float tongue=1.-smoothstep(.9,1.,length(vec2(vR.x/.11,(s+.135)/.055)));c=mix(c,vec3(.62,.13,.17)*(.7+.5*smoothstep(-.19,-.09,s)),tongue);
      gl_FragColor=vec4(c,1.);${OUT}`}));
  // the hair, as he shaped it
  const gh=new THREE.BufferGeometry(),hp=un(HEAD.hpos);for(let i=0;i<hp.length;i+=3){hp[i]=hp[i]*K+OFF.x;hp[i+1]=hp[i+1]*K+OFF.y;hp[i+2]=hp[i+2]*K+OFF.z;}
  gh.setIndex(new THREE.BufferAttribute(U16(HEAD.hidx),1));attr(gh,'position',hp,3);attr(gh,'normal',Float32Array.from(I8(HEAD.hnor),v=>v/127),3);
  const hair=new THREE.Group();hair.add(new THREE.Mesh(gh,new THREE.ShaderMaterial({uniforms:{sun:u.sun,c:{value:new THREE.Color(HAIR)}},vertexShader:`varying vec3 vN;void main(){vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 c;varying vec3 vN;${LIGHT}void main(){vec3 N=normalize(vN),L=toSun();float d=smoothstep(-.5,.9,dot(N,L));vec3 col=c*(.42+.95*d)+vec3(.050,.042,.046)*gloss(N,L,9.)*d+vec3(.060,.054,.060)*gloss(N,L,46.);col+=vec3(.012,.010,.013)*pow(1.-max(N.z,0.),3.);gl_FragColor=vec4(col,1.);${OUT}`})));
  // her neck: from inside the head down into the collar. nk = how much a ring stays with the body while the head turns
  const NA=40,ROWS=[[-24,-58,36,33,0],[-50,-60,35,33,0],[-72,-62,33.5,32,0],[-86,-63,32.3,31.7,.12],[-99,-64,32,32,.38],[-111,-65,32.2,33,.68],[-122,-65.5,33.4,34.2,.92],[-138,-66,37,37,1],[-150,-66,40,40,1]],np=[],nn=[],nk=[],ni=[];
  {const at=t=>{const i=Math.min(ROWS.length-2,Math.floor(t)),v=t-i,q=k=>ROWS[clamp(k,0,ROWS.length-1)];return [0,1,2,3,4].map(j=>{const a=q(i-1)[j],b=q(i)[j],c=q(i+1)[j],d=q(i+2)[j];return .5*(2*b+(c-a)*v+(2*a-5*b+4*c-d)*v*v+(3*b-a-3*c+d)*v*v*v);});},NR=28;
    for(let r=0;r<=NR;r++){const [y,z,rx,rz,k]=at(r/NR*(ROWS.length-1));for(let a=0;a<=NA;a++){const t=a/NA*Math.PI*2,c=Math.sin(t),s=Math.cos(t);np.push(c*rx,y,z+s*rz);nn.push(c,.05,s);nk.push(clamp(k,0,1));if(r<NR&&a<NA){const o=r*(NA+1)+a;ni.push(o,o+NA+1,o+1,o+1,o+NA+1,o+NA+2);}}}}
  const gn=new THREE.BufferGeometry();gn.setIndex(ni);gn.setAttribute('position',new THREE.Float32BufferAttribute(np,3));gn.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));gn.setAttribute('nk',new THREE.Float32BufferAttribute(nk,1));
  const nu={sun:u.sun,red:u.heat,skinC:u.skinC,neckM:{value:new THREE.Matrix4()}};
  const neck=new THREE.Mesh(gn,new THREE.ShaderMaterial({uniforms:nu,vertexShader:`uniform mat4 neckM;attribute float nk;varying vec3 vN,vP;void main(){vP=position;vN=normalMatrix*mix(normal,(neckM*vec4(normal,0.)).xyz,nk);gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(position,(neckM*vec4(position,1.)).xyz,nk),1.);}`,
    fragmentShader:`uniform vec3 skinC;uniform float red;varying vec3 vN,vP;${LIGHT}void main(){vec3 N=normalize(vN),L=toSun();float ao=mix(.42,1.,smoothstep(-84.,-122.,vP.y));   // the jaw's own shadow, softest at the collar
      vec3 c=mix(skinC,vec3(.86,.09,.09),red*.0);gl_FragColor=vec4(c*skinLight(N,L,ao),1.);${OUT}`}));
  const head=new THREE.Group(),inner=new THREE.Group();inner.position.set(0,LIFT,SHIFT);head.add(inner);inner.add(face,mouth,neck,hair);head.rotation.order='YXZ';
  for(const m of[face,mouth,neck])m.frustumCulled=false;

  // ---------------- looks, eased from one to the next ----------------
  let want='normal',yaw0=0,down0=0;const api={};   // api.heat = how angry she is, 0 to 1 (home sets it)
  const SH=E.shut;function lids(){const l=clamp((down0-.10)/.45,0,1),s=clamp(Math.max(st.shut,.43*l*l*(3-2*l)),0,SH[SH.length-1]);let i=0;while(i<SH.length-2&&SH[i+1]<s)i++;const t=(s-SH[i])/(SH[i+1]-SH[i]);u.frame.value.set(i,i+1,clamp(t,0,1));}
  // the eyeballs turn smoothly with the head and lead it a little, always inside the painted outline
  const PG=E.paints[0];
  function gaze(){const y=clamp(yaw0/80,-1,1);u.look.value.set(PG.gx+Math.sign(y)*.072*Math.pow(Math.abs(y),1.15)+st.gx,PG.gy-.012*Math.abs(y)-.020*down0+st.gy);}
  function tick(dt){const L=LOOKS[want]||LOOKS.normal;for(const k of KEYS){const t=L[k]||0,d=t-st[k];st[k]=Math.abs(d)<.0005?t:st[k]+d*Math.min(1,dt*(k==='shut'?26:k==='blush'||k==='red'?8:14));if(u[k])u[k].value=st[k];}mouth.visible=st.open>.01;const h=api.heat==null?st.red*1.6:api.heat;u.heat.value+=(clamp(h,0,1)-u.heat.value)*Math.min(1,dt*6);lids();gaze();seat();}
  // keep the foot of the neck in the collar, whatever the head does (body = the object the collar belongs to)
  const M1=new THREE.Matrix4(),M2=new THREE.Matrix4(),M3=new THREE.Matrix4(),p1=V3(0,0,0),q1=new THREE.Quaternion(),s1=V3(1,1,1);let foot=null;
  function seat(){M1.identity();for(let o=api.body?head.parent:null;o&&o!==api.body;o=o.parent){o.updateMatrix();M1.premultiply(o.matrix);}
    if(!foot||foot.b!==api.body){M1.decompose(p1,q1,s1);foot={b:api.body,m:new THREE.Matrix4().compose(api.body?p1:V3(0,0,0),new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),api.body?-TILT:0),s1)};}
    head.updateMatrix();M1.multiply(head.matrix);
    M2.makeTranslation(0,LIFT,SHIFT);M3.makeTranslation(0,-LIFT,-SHIFT);nu.neckM.value.copy(M3).multiply(M1.invert()).multiply(foot.m).multiply(M2);}
  // turn (degrees) and look down (0..1): she turns and nods on the top of her neck, toward the back of the head
  const PV=V3(0,-50-LOW,-30);
  function set(yaw,down){yaw0=yaw;down0=down||0;head.rotation.set(down0*18*Math.PI/180,yaw*Math.PI/180,0);head.position.copy(PV).sub(p1.copy(PV).applyEuler(head.rotation));gaze();seat();}
  function setLook(k,atOnce){want=k;if(atOnce){const L=LOOKS[k]||LOOKS.normal;for(const q of KEYS)st[q]=L[q]||0;tick(0);}}
  set(0,0);setLook('normal',true);
  return Object.assign(api,{head,face,mouth,hair,neck,set,setLook,tick,load:()=>T.ready,look:()=>want});}
return {build:buildHead,LOOKS};
}
