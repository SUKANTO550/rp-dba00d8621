// The card before the song: a letter floats down, opens, and the card inside says who the song is for.
//   showGift(stage, {play, close})   play runs inside her tap, so the video may start with its sound
const LINE1="Some songs say it better than I can.",LINE2="This one’s for you.",PLAY="Play",LATER="Maybe later";
const FONT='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'; // Dancing Script (SIL Open Font License), only the letters of LINE2: change that line and this needs new letters
const PETAL='M0 0C-13-8-11-25-2-27Q0-24 2-27C11-25 13-8 0 0Z';
const bloom=(x,y,s,r,a,b,n=5)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${Array.from({length:n},(_,i)=>`<path d="${PETAL}" fill="${i%2?a:b}" transform="rotate(${i*360/n})"/>`).join('')}<circle r="5" fill="#f3b94e"/><circle r="2.2" fill="#fff3c9"/></g>`;
const star=(x,y,r,o=1)=>`<path opacity="${o}" fill="#e9ad3f" d="M${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;return(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1);}).join('L')}Z"/>`;
const loose=(x,y,s,r,c)=>`<path d="${PETAL}" fill="${c}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
const svg=(w,h,inner,cls)=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
// a corner of the card: a twig with two flowers, turned for each corner
const twig=`<path d="M8 74C10 40 34 14 78 8" fill="none" stroke="#8aa07a" stroke-width="2"/><path d="M13 52q12-1 15 8q-11 2-15-8zM48 18q-1 12 9 15q2-11-9-15z" fill="#a9bd93"/>${bloom(26,27,.62,10,'#f59abb','#ffc4d6')}${bloom(62,13,.36,40,'#ee5f97','#f78db3')}${bloom(12,66,.34,-20,'#ee5f97','#f78db3')}`;
const CSS=`@font-face{font-family:GiftScript;src:url(data:font/woff2;base64,${FONT}) format('woff2')}
.gift{position:absolute;inset:0;z-index:20;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#262b55;text-align:center;perspective:1100px}
.gift *{box-sizing:border-box}
.g-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#1b2556a8,#0a0f2ad9);animation:gIn .7s both}
.g-card{position:absolute;left:50%;top:50%;width:330px;height:400px;margin:-200px 0 0 -165px;z-index:5;border-radius:16px;background:#fff8ea;box-shadow:0 18px 50px #00000073;animation:gCard 3.1s cubic-bezier(.3,0,.2,1) both}
.g-art{position:absolute;left:0;top:0;pointer-events:none}
.g-top{position:absolute;left:125px;top:52px;animation:gBloom 1s 2.7s cubic-bezier(.2,1.6,.4,1) both}
.g-1{position:absolute;left:44px;right:44px;top:142px;margin:0;font-size:20px;line-height:1.4;animation:gUp .9s 3s both}
.g-2{position:absolute;left:0;right:0;top:206px;margin:0;font:700 41px/1.2 GiftScript,Georgia,serif;color:#d13a77;animation:gUp 1s 3.7s both}
.g-play{position:absolute;left:85px;top:276px;width:160px;height:54px;border:0;border-radius:27px;background:#d13a77;color:#fff;font:700 20px/1 Georgia,serif;cursor:pointer;box-shadow:0 0 0 4px #fff8ea,0 0 0 5.5px #e9ad3f;animation:gUp .7s 4.5s both}
.g-play svg{vertical-align:-2px;margin-right:9px}
.g-later{position:absolute;left:105px;top:340px;width:120px;height:44px;border:0;background:none;color:#6d6880;font:400 15px/1 Georgia,serif;cursor:pointer;animation:gUp .7s 4.9s both}
.gift button:focus-visible{outline:3px solid #262b55;outline-offset:3px}
.g-env{position:absolute;left:50%;top:50%;width:290px;height:196px;margin:-98px 0 0 -145px;opacity:0;pointer-events:none}
.g-back{z-index:1}.g-front{z-index:3}
.g-back,.g-front,.g-flapbox{animation:gEnv 3s both}
.g-flapbox{z-index:4;animation:gEnv 3s both,gLayer 3s step-end both}
.g-flap{position:absolute;left:0;top:0;transform-origin:50% 0;animation:gFlap .6s 1.15s ease-in-out both}
.g-seal{position:absolute;left:113px;top:80px;animation:gSeal .45s .95s ease-in both}
.g-fly{position:absolute;left:50%;top:50%;z-index:6;pointer-events:none}
.gift.bye{pointer-events:none}.gift.bye .g-dim{animation:gOut 1s both}.gift.bye .g-card{animation:gBye .7s ease-in both}.gift.bye .g-env{display:none}
@keyframes gIn{from{opacity:0}}@keyframes gOut{to{opacity:0}}
@keyframes gUp{from{opacity:0;visibility:hidden;transform:translateY(12px)}}
@keyframes gBloom{from{opacity:0;transform:scale(.1) rotate(-160deg)}}
@keyframes gEnv{0%{opacity:0;transform:translate(-46px,-70vh) rotate(-13deg)}12%{opacity:1}16%{transform:translate(26px,-22vh) rotate(8deg)}28%{opacity:1;transform:none}70%{opacity:1;transform:none}96%,100%{opacity:0;transform:translateY(46vh) rotate(3deg)}}
@keyframes gLayer{0%{z-index:4}48%{z-index:1}100%{z-index:1}}
@keyframes gFlap{from{transform:rotateX(0)}to{transform:rotateX(180deg)}}
@keyframes gSeal{to{opacity:0;transform:scale(1.7) rotate(50deg)}}
@keyframes gCard{0%,51%{opacity:0;z-index:2;transform:translateY(8px) scale(.42)}52%{opacity:1;z-index:2;transform:translateY(8px) scale(.42)}73%{opacity:1;z-index:2;transform:translateY(-150px) scale(.42)}74%{z-index:5}100%{opacity:1;z-index:5;transform:none}}
@keyframes gBye{to{opacity:0;transform:translateY(-30px) scale(1.08)}}
.gift.now *{animation-duration:.01s!important;animation-delay:0s!important}
@media (max-height:430px){.g-card{zoom:.8}}
@media (prefers-reduced-motion:reduce){.gift *{animation-duration:.01s!important;animation-delay:0s!important}.g-fly{display:none}}`;
export const giftHTML=()=>`<div class="g-dim"></div>
<div class="g-env g-back">${svg(290,196,`<rect width="290" height="196" rx="12" fill="#c9587f"/>`,'')}</div>
<div class="g-env g-front">${svg(290,196,`<path d="M0 14L145 116L290 14V184Q290 196 278 196H12Q0 196 0 184Z" fill="#f2a3bc"/><path d="M4 193L122 100M286 193L168 100" stroke="#dd7f9e" stroke-width="2"/>`,'')}</div>
<div class="g-env g-flapbox"><div class="g-flap">${svg(290,122,`<path d="M10 0H280Q290 2 284 11L156 112Q145 120 134 112L6 11Q0 2 10 0Z" fill="#ee8fae" stroke="#dd7f9e" stroke-width="1.5"/>`,'')}</div><div class="g-seal">${svg(64,64,bloom(32,32,1.05,0,'#fff0c4','#ffe099'),'')}</div></div>
<div class="g-card">${svg(330,400,`<rect x="11" y="11" width="308" height="378" rx="10" fill="none" stroke="#e9ad3f" stroke-width="1.6"/><rect x="16" y="16" width="298" height="368" rx="7" fill="none" stroke="#f1cf8d" stroke-width=".8"/><g>${twig}</g><g transform="translate(330 0) scale(-1 1)">${twig}</g><g transform="translate(0 400) scale(1 -1)">${twig}</g><g transform="translate(330 400) scale(-1 -1)">${twig}</g>${star(112,46,5)}${star(218,46,5)}${star(92,108,3.6,.8)}${star(240,104,4.2,.8)}${star(40,190,3.6,.7)}${star(292,204,4,.7)}${star(46,262,4,.7)}${star(286,268,3.4,.7)}${loose(66,120,.42,60,'#f9b3ca')}${loose(262,128,.38,-70,'#ffd7e2')}${loose(58,310,.4,120,'#ffd7e2')}${loose(276,316,.42,-120,'#f9b3ca')}`,'g-art')}
<div class="g-top">${svg(80,80,bloom(40,40,1.12,0,'#ee5f97','#f78db3',8)+bloom(40,40,.66,22,'#ffc4d6','#ffdfe9',8),'')}</div>
<p class="g-1">${LINE1.replace(" better","<br>better")}</p><p class="g-2">${LINE2}</p>
<button class="g-play"><svg width="15" height="17" viewBox="0 0 15 17" aria-hidden="true"><path d="M1 1.6Q1 0 2.6 .8L14 7.5Q15 8.5 14 9.5L2.6 16.2Q1 17 1 15.4Z" fill="#fff"/></svg>${PLAY}</button>
<button class="g-later">${LATER}</button></div>`;
export const giftCSS=CSS;
export function showGift(stage,{play=()=>{},close=()=>{}}={}){
  if(!document.getElementById('giftCSS')){const s=document.createElement('style');s.id='giftCSS';s.textContent=CSS;document.head.appendChild(s);}
  const box=document.createElement('div');box.className='gift';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',LINE1+' '+LINE2);box.innerHTML=giftHTML();stage.appendChild(box);
  let done=false;const q=s=>box.querySelector(s),timers=[];
  const burst=(n,up)=>{if(!box.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    for(let i=0;i<n;i++){const d=document.createElement('div');d.className='g-fly';d.innerHTML=svg(30,30,`<path d="${PETAL}" transform="translate(15 27)" fill="${['#f78db3','#ffc4d6','#ffe099','#ee5f97'][i%4]}"/>`,'');box.appendChild(d);
      const a=Math.random()*6.283,r=120+Math.random()*190,x=Math.cos(a)*r,y=Math.sin(a)*r*.8-up,s=.5+Math.random()*.7,t=Math.random()*360;
      d.animate([{opacity:0,transform:`translate(-15px,${-up-15}px) scale(.2) rotate(${t}deg)`},{opacity:1,offset:.15},{opacity:1,transform:`translate(${x}px,${y}px) scale(${s}) rotate(${t+160}deg)`,offset:.45,easing:'ease-in'},{opacity:0,transform:`translate(${x*1.15}px,${y+260}px) scale(${s}) rotate(${t+420}deg)`}],{duration:2600+Math.random()*1400,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=()=>d.remove();}};
  const end=f=>{if(done)return;done=true;timers.forEach(clearTimeout);removeEventListener('keydown',key);f();burst(16,0);box.classList.add('bye');setTimeout(()=>box.remove(),1050);};
  const key=e=>{if(e.key==='Escape')end(close);};addEventListener('keydown',key);
  timers.push(setTimeout(()=>burst(18,70),1650),setTimeout(()=>{if(document.activeElement===document.body||!stage.contains(document.activeElement))q('.g-play').focus({preventScroll:true});},5200));
  q('.g-play').onclick=e=>{e.stopPropagation();end(play);};q('.g-later').onclick=e=>{e.stopPropagation();end(close);};
  const t0=performance.now();box.onclick=()=>{if(performance.now()-t0>500)box.classList.add('now');}; // an impatient tap opens it at once
  return()=>{done=true;timers.forEach(clearTimeout);removeEventListener('keydown',key);box.remove();};}
