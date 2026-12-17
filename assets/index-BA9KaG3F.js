(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e={3:{k:3,name:`3n + 1`,badge:`3 → 1 conjecture`,badgeColor:`255, 180, 94`,accent:`255, 180, 94`,copy:`Shortcut form: even n → n/2, odd n → (3n + 1)/2. Every positive integer tested so far eventually reaches 1, but the conjecture is still unproven.`,numerator:[`4z + 1 − (2z + 1) cos(πz)`]},5:{k:5,name:`5n + 1`,badge:`Extra cycles + divergence`,badgeColor:`111, 224, 192`,accent:`111, 224, 192`,copy:`Shortcut form: even n → n/2, odd n → (5n + 1)/2. Extra cycles appear and some orbits grow without bound.`,numerator:[`6z + 1 − (4z + 1) cos(πz)`]}},t=[{name:`Ember`,swatch:`linear-gradient(135deg, #ffe8a3 0%, #f0713a 38%, #9b2c5c 66%, #101735 100%)`,gradient:`linear-gradient(to right, #05060d 0%, #2b1b69 20%, #b02f72 40%, #ff7a3d 60%, #ffd36e 80%, #fff6d6 100%)`},{name:`Tidal`,swatch:`linear-gradient(135deg, #f6fffa 0%, #a8f2d8 36%, #38c4a6 62%, #0d7882 82%, #09284f 100%)`,gradient:`linear-gradient(to right, #03070f 0%, #09284f 20%, #0d7882 40%, #38c4a6 60%, #a8f2d8 80%, #f6fffa 100%)`},{name:`Orchid`,swatch:`linear-gradient(135deg, #fff1d1 0%, #ff9978 36%, #e3457a 62%, #8f2594 82%, #33175d 100%)`,gradient:`linear-gradient(to right, #060512 0%, #33175d 20%, #8f2594 40%, #e3457a 60%, #ff9978 80%, #fff1d1 100%)`}],n=`#version 300 es
precision highp float;

out vec4 outColor;

uniform vec2 u_res;
uniform vec2 u_center;
uniform float u_viewH;
uniform int u_k;
uniform int u_maxIter;
uniform int u_palette;

const float PI = 3.141592653589793;
const float BAILOUT = ${100 .toFixed(1)};
const float BAILOUT_SQ = ${1e4.toFixed(1)};

vec2 cmul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
}

// Stop between gradient stops so color bands stay smooth.
vec3 gradient(float t, vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4, vec3 c5) {
  t = clamp(t, 0.0, 1.0) * 5.0;
  float i = floor(t);
  float f = smoothstep(0.0, 1.0, fract(t));
  vec3 a = c0;
  vec3 b = c1;
  if (i > 0.5) { a = c1; b = c2; }
  if (i > 1.5) { a = c2; b = c3; }
  if (i > 2.5) { a = c3; b = c4; }
  if (i > 3.5) { a = c4; b = c5; }
  return mix(a, b, f);
}

vec3 palette(float t, int id) {
  if (id == 1) {
    return gradient(t,
      vec3(0.012, 0.027, 0.059),
      vec3(0.035, 0.157, 0.310),
      vec3(0.051, 0.470, 0.510),
      vec3(0.220, 0.769, 0.651),
      vec3(0.659, 0.949, 0.847),
      vec3(0.965, 1.000, 0.980));
  }
  if (id == 2) {
    return gradient(t,
      vec3(0.024, 0.020, 0.071),
      vec3(0.200, 0.090, 0.365),
      vec3(0.560, 0.145, 0.580),
      vec3(0.890, 0.270, 0.480),
      vec3(1.000, 0.600, 0.470),
      vec3(1.000, 0.945, 0.820));
  }
  return gradient(t,
    vec3(0.020, 0.024, 0.051),
    vec3(0.169, 0.106, 0.412),
    vec3(0.690, 0.184, 0.447),
    vec3(1.000, 0.478, 0.239),
    vec3(1.000, 0.827, 0.431),
    vec3(1.000, 0.965, 0.839));
}

void main() {
  // gl_FragCoord is measured from the bottom-left, so +p.y points up on screen.
  vec2 p = gl_FragCoord.xy - 0.5 * u_res;
  vec2 z = u_center + p * (u_viewH / u_res.y);
  float k = float(u_k);
  float lim = float(u_maxIter);

  float smoothStep = lim;
  bool escaped = false;

  for (int i = 0; i < 512; i++) {
    if (i >= u_maxIter) break;

    float r2 = dot(z, z);
    if (r2 > BAILOUT_SQ) {
      float lz = 0.5 * log(max(r2, 1.000001));
      float over = log(max(lz / log(BAILOUT), 1.0)) / log(2.0);
      smoothStep = max(0.0, float(i) + 1.0 - over);
      escaped = true;
      break;
    }

    // cos(PI * z) = cos(PI*x) cosh(PI*y) - i sin(PI*x) sinh(PI*y)
    float ay = clamp(PI * z.y, -20.0, 20.0);
    vec2 c = vec2(cos(PI * z.x) * cosh(ay), -sin(PI * z.x) * sinh(ay));

    // f(z) = ((k+1)z + 1 - ((k-1)z + 1) cos(PI z)) / 4
    vec2 a = (k + 1.0) * z + vec2(1.0, 0.0);
    vec2 b = (k - 1.0) * z + vec2(1.0, 0.0);
    z = 0.25 * (a - cmul(b, c));

    // Keep runaway iterates from turning into NaN.
    if (!(dot(z, z) < 1.0e30)) {
      smoothStep = max(0.0, float(i));
      escaped = true;
      break;
    }
  }

  vec3 col;
  if (!escaped) {
    // Still bounded at the step limit: a quiet ink island.
    col = vec3(0.014, 0.018, 0.040);
  } else {
    // Almost all points escape within a few steps, so spread the 0..64 range
    // over the full gradient. This stays independent of the step limit.
    float t = clamp(log(1.0 + smoothStep) / log(65.0), 0.0, 1.0);
    col = palette(t, u_palette);
  }

  // Soft vignette keeps attention near the middle while the UI sits at the edges.
  vec2 uv = gl_FragCoord.xy / u_res - 0.5;
  float vig = smoothstep(0.92, 0.28, length(uv * vec2(0.95, 1.08)));
  col *= mix(0.74, 1.0, vig);

  outColor = vec4(col, 1.0);
}
`,r=`#version 300 es
in vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;function i(e,t,n){let r=Math.max(-20,Math.min(20,Math.PI*n)),i=Math.cos(Math.PI*t)*Math.cosh(r),a=-Math.sin(Math.PI*t)*Math.sinh(r),o=(e+1)*t+1,s=(e+1)*n,c=(e-1)*t+1,l=(e-1)*n;return[.25*(o-(c*i-l*a)),.25*(s-(c*a+l*i))]}function a(e,t,n,r){let a=t,o=n;for(let t=0;t<r;t++){let n=a*a+o*o;if(!Number.isFinite(n)||n>1e4)return{escaped:!0,steps:t};[a,o]=i(e,a,o)}return{escaped:!1,steps:r}}var o=e=>document.getElementById(e),s=o(`fractal-canvas`),c=o(`fallback`),l=document.querySelector(`.dock`),u=o(`system-card`),d=o(`regime-badge`),f=o(`mode-copy`),ee=o(`formula-num`),p=o(`depth`),te=o(`depth-value`),ne=o(`cursor-value`),m=o(`orbit-value`),re=o(`zoom-level`),ie=o(`hint`),ae=o(`legend-bar`),oe=o(`drawer-scale-bar`),h=o(`palette-btn`),se=o(`palette-swatch`),ce=o(`palette-label`),g=o(`info-btn`),_=o(`info-drawer`),v=o(`drawer-backdrop`),y=o(`drawer-close`),le=5e-4,ue=60,de=6e5,et=28e5,b=window.matchMedia(`(prefers-reduced-motion: reduce)`),x=1,S=1,C={k:3,center:{x:0,y:0},viewH:10,maxIter:256,palette:0},w=null;function tt(){let e=s.getBoundingClientRect();x=Math.max(1,e.width||window.innerWidth),S=Math.max(1,e.height||window.innerHeight)}function T(){let e=x/S,t=e>=1.05?10:Math.min(24,10*(1.05/e)**.72),n=t/S,r=l?l.getBoundingClientRect():null,i=r&&r.height>0?r.top:S-Math.min(S*.4,320),a=e<1.25?86:96,o=(a+Math.max(a+80,i))/2;return{x:0,y:-(S/2-o)*n,viewH:t}}function E(e){return Math.min(ue,Math.max(le,e))}function D(e,t,n=C.center,r=C.viewH){let i=r/S;return{x:n.x+(e-x*.5)*i,y:n.y-(t-S*.5)*i}}function O(e,t,n){let r=n/S;return{x:(e-x*.5)*r,y:-(t-S*.5)*r}}function k(e){let t=s.getBoundingClientRect();return{x:e.clientX-t.left,y:e.clientY-t.top}}function A(){let e=Math.min(window.devicePixelRatio||1,2),t=Math.sqrt(et/(x*S));return Math.max(.2,Math.min(e,t,2))}function j(e){if(!w)return;let{gl:t,program:n,vao:r,u:i}=w,a=Math.max(1,Math.round(x*e)),o=Math.max(1,Math.round(S*e));(s.width!==a||s.height!==o)&&(s.width=a,s.height=o),t.viewport(0,0,a,o),t.useProgram(n),t.bindVertexArray(r),t.uniform2f(i.res,a,o),t.uniform2f(i.center,C.center.x,C.center.y),t.uniform1f(i.viewH,C.viewH),t.uniform1i(i.k,C.k),t.uniform1i(i.maxIter,C.maxIter),t.uniform1i(i.palette,C.palette),t.drawArrays(t.TRIANGLES,0,3)}var M=0,N=0;function nt(e=150){w&&(window.clearTimeout(N),N=window.setTimeout(()=>{N=0,M&&=(window.cancelAnimationFrame(M),0),j(A())},e))}function P(e=190){w&&(M||=window.requestAnimationFrame(()=>{M=0,j(function(){let e=A(),t=Math.sqrt(de/(x*S));return Math.max(.18,Math.min(e,t))}())}),nt(e))}var F=null;function rt(e,t){let n=Math.abs(e).toFixed(t),r=Number(n)===0;return{text:n,negative:e<0&&!r}}function it(e,t){let n=C.viewH/S,r=Math.min(8,Math.max(2,Math.ceil(-Math.log10(Math.max(n*2,1e-12))))),i=rt(e,r),a=rt(t,r);return`${i.negative?`−`:``}${i.text} ${a.negative?`−`:`+`} ${a.text}i`}function I(e,t){if(!Number.isFinite(e)||!Number.isFinite(t))return;let n=D(e,t);ne.textContent=it(n.x,n.y);let r=a(C.k,n.x,n.y,C.maxIter);m.textContent=r.escaped?r.steps===0?`escapes immediately`:`escapes · ${r.steps} ${r.steps===1?`step`:`steps`}`:`bounded · ${C.maxIter} steps`,m.classList.toggle(`is-bounded`,!r.escaped)}function L(){F&&I(F.x,F.y)}function R(){let e=T().viewH/C.viewH,t;t=e>=1e4?e.toExponential(1).replace(`+`,``)+`×`:e>=100?Math.round(e).toLocaleString(`en-US`)+`×`:e>=.1?e.toFixed(1)+`×`:e.toFixed(2)+`×`,re.textContent=t}var z=0;function B(){z&&=(window.cancelAnimationFrame(z),0)}function at(e,t,n){B();let r=D(e,t),i=E(C.viewH*n);if(i===C.viewH)return;C.viewH=i;let a=O(e,t,i);C.center.x=r.x-a.x,C.center.y=r.y-a.y,R(),P(),L()}function V(e,t,{duration:n=360,anchor:r=null}={}){B();let i=E(t),a={x:C.center.x,y:C.center.y},o=C.viewH,s=b.matches?0:n,c=r?D(r.x,r.y):null;if(s===0){C.viewH=i,C.center.x=e.x,C.center.y=e.y,R(),j(A()),L();return}let l=performance.now(),u=t=>{let n=Math.min(1,(t-l)/s),d=1-(1-n)**3,f=o*(i/o)**+d;if(C.viewH=f,c&&r){let e=O(r.x,r.y,f);C.center.x=c.x-e.x,C.center.y=c.y-e.y}else C.center.x=a.x+(e.x-a.x)*d,C.center.y=a.y+(e.y-a.y)*d;R(),P(160),n<1?z=window.requestAnimationFrame(u):(z=0,C.viewH=i,c||(C.center.x=e.x,C.center.y=e.y),R(),j(A()),L())};z=window.requestAnimationFrame(u)}function H(e){q();let t=E(C.viewH*e);t!==C.viewH&&V({x:C.center.x,y:C.center.y},t,{duration:230,anchor:{x:x*.5,y:S*.5}})}function U(){q();let e=T();V({x:e.x,y:e.y},e.viewH,{duration:680})}var W=new Map,G=null,K=null;function q(){ie.classList.add(`is-hidden`)}function ot(e){let t=k(e);B(),q();try{s.setPointerCapture(e.pointerId)}catch{}if(W.set(e.pointerId,t),F=t,W.size===1)G={id:e.pointerId,startX:t.x,startY:t.y,moved:!1},K=null,s.classList.add(`is-dragging`);else if(W.size===2){G=null;let e=[...W.values()],t=(e[0].x+e[1].x)/2,n=(e[0].y+e[1].y)/2;K={dist:Math.max(1,Math.hypot(e[0].x-e[1].x,e[0].y-e[1].y)),startH:C.viewH,anchor:D(t,n)},s.classList.remove(`is-dragging`)}I(t.x,t.y)}function st(e){if(!W.has(e.pointerId))return;let t=k(e),n=W.get(e.pointerId);if(W.set(e.pointerId,t),F=t,W.size===1&&G&&G.id===e.pointerId){let e=t.x-n.x,r=t.y-n.y;if(e!==0||r!==0){!G.moved&&Math.hypot(t.x-G.startX,t.y-G.startY)>3&&(G.moved=!0);let n=C.viewH/S;C.center.x-=e*n,C.center.y+=r*n,P(170)}}else if(W.size===2&&K){let e=[...W.values()],t=(e[0].x+e[1].x)/2,n=(e[0].y+e[1].y)/2,r=Math.max(1,Math.hypot(e[0].x-e[1].x,e[0].y-e[1].y)),i=E(K.startH*K.dist/r);C.viewH=i;let a=O(t,n,i);C.center.x=K.anchor.x-a.x,C.center.y=K.anchor.y-a.y,P(170)}R(),I(t.x,t.y)}function J(e){if(W.has(e.pointerId)){W.delete(e.pointerId);try{s.releasePointerCapture(e.pointerId)}catch{}if(W.size===1){let[e,t]=[...W.entries()][0];G={id:e,startX:t.x,startY:t.y,moved:!0},K=null}else W.size===0&&(K=G=null,s.classList.remove(`is-dragging`),nt(110))}}function ct(e){if(e.pointerType===`touch`||W.size>0)return;let t=k(e);F=t,I(t.x,t.y)}var Y=0;function lt(t,{instant:n=!1}={}){let r=e[t];r&&(C.k=t,document.querySelectorAll(`.mode-btn`).forEach(e=>{e.setAttribute(`aria-pressed`,String(Number(e.dataset.k)===t))}),u.style.setProperty(`--mode-accent`,r.accent),d.textContent=r.badge,d.style.color=`rgb(${r.badgeColor})`,d.style.borderColor=`rgba(${r.badgeColor}, 0.24)`,d.style.background=`rgba(${r.badgeColor}, 0.1)`,ee.textContent=r.numerator[0],window.clearTimeout(Y),n||b.matches?(f.textContent=r.copy,f.classList.remove(`is-swapping`)):(f.classList.add(`is-swapping`),Y=window.setTimeout(()=>{f.textContent=r.copy,f.classList.remove(`is-swapping`)},110)))}function X(t){e[t]&&C.k!==t&&(q(),lt(t),L(),P(150))}function ut(e){C.palette=e;let n=t[e];ce.textContent=n.name,se.style.background=n.swatch,h.setAttribute(`aria-label`,`Change color palette. Current palette: ${n.name}`),h.title=`Change color palette (P)`,ae&&(ae.style.background=n.gradient),oe&&(oe.style.background=n.gradient)}function dt(){q(),ut((C.palette+1)%t.length),P(150)}function en(){let e=Number(p.min),t=Number(p.max),n=(Number(p.value)-e)/(t-e)*100;p.style.setProperty(`--fill`,`${n}%`)}var Z=null;function Q(){return _.classList.contains(`is-open`)}function tn(){Q()||(q(),Z=document.activeElement,_.inert=!1,_.setAttribute(`aria-hidden`,`false`),v.setAttribute(`aria-hidden`,`false`),v.classList.add(`is-open`),g.setAttribute(`aria-expanded`,`true`),window.requestAnimationFrame(()=>{_.classList.add(`is-open`),y.focus({preventScroll:!0})}))}function $(){if(!Q())return;_.classList.remove(`is-open`),v.classList.remove(`is-open`),_.setAttribute(`aria-hidden`,`true`),v.setAttribute(`aria-hidden`,`true`),g.setAttribute(`aria-expanded`,`false`),_.inert=!0;let e=Z&&document.contains(Z)&&Z!==document.body?Z:g;typeof e.focus==`function`&&e.focus({preventScroll:!0})}function nn(e){if(e.key!==`Tab`)return;let t=[..._.querySelectorAll(`button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])`)].filter(e=>!e.disabled&&e.offsetParent!==null);if(t.length===0)return;let n=t[0],r=t[t.length-1];e.shiftKey&&document.activeElement===n?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),n.focus())}{tt();let e=T();C.center={x:e.x,y:e.y},C.viewH=e.viewH,document.querySelectorAll(`.mode-btn`).forEach(e=>{e.addEventListener(`click`,()=>X(Number(e.dataset.k)))}),h.addEventListener(`click`,dt),o(`zoom-in-btn`).addEventListener(`click`,()=>H(.66)),o(`zoom-out-btn`).addEventListener(`click`,()=>H(1.5)),o(`reset-btn`).addEventListener(`click`,U),p.addEventListener(`input`,function(){C.maxIter=Number(p.value),te.textContent=`${C.maxIter} steps`,en(),L(),P(170),q()}),g.addEventListener(`click`,()=>{Q()?$():tn()}),y.addEventListener(`click`,$),v.addEventListener(`click`,$),window.addEventListener(`keydown`,e=>{if(Q())e.key===`Escape`?(e.preventDefault(),$()):nn(e);else if(!(e.metaKey||e.ctrlKey||e.altKey)&&!(document.activeElement===p&&[`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`,`PageUp`,`PageDown`].includes(e.key)))switch(e.key){case`+`:case`=`:e.preventDefault(),H(.66);break;case`-`:case`_`:e.preventDefault(),H(1.5);break;case`0`:case`r`:case`R`:e.preventDefault(),U();break;case`1`:e.repeat||X(3);break;case`2`:e.repeat||X(5);break;case`p`:case`P`:e.repeat||dt();break;case`i`:case`I`:case`?`:e.preventDefault(),e.repeat||tn()}}),window.addEventListener(`resize`,()=>{tt(),B(),R(),P(120)}),window.setTimeout(q,12e3),ut(0),lt(3,{instant:!0}),en(),R(),(w=function(){let e=null;try{e=s.getContext(`webgl2`,{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:`high-performance`,preserveDrawingBuffer:!1})}catch{e=null}if(!e)return null;let t=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`Shader compile failed: ${t}`)}return r};try{let i=t(e.VERTEX_SHADER,r),a=t(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(`Program link failed: ${e.getProgramInfoLog(o)}`);let s=e.createVertexArray();e.bindVertexArray(s);let c=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let l=e.getAttribLocation(o,`a_position`);return e.enableVertexAttribArray(l),e.vertexAttribPointer(l,2,e.FLOAT,!1,0,0),{gl:e,program:o,vao:s,u:{res:e.getUniformLocation(o,`u_res`),center:e.getUniformLocation(o,`u_center`),viewH:e.getUniformLocation(o,`u_viewH`),k:e.getUniformLocation(o,`u_k`),maxIter:e.getUniformLocation(o,`u_maxIter`),palette:e.getUniformLocation(o,`u_palette`)}}}catch(e){return console.error(e),null}}())?(s.addEventListener(`pointerdown`,e=>{(e.pointerType!==`mouse`||e.button===0)&&ot(e)}),s.addEventListener(`pointermove`,e=>{W.has(e.pointerId)?st(e):ct(e)}),s.addEventListener(`pointerup`,J),s.addEventListener(`pointercancel`,J),s.addEventListener(`pointerleave`,()=>{W.size===0&&s.classList.remove(`is-dragging`)}),s.addEventListener(`wheel`,function(e){e.preventDefault(),B(),q();let t=k(e);F=t;let n=e.deltaMode===1?16:e.deltaMode===2?S:1,r=Math.max(-360,Math.min(360,e.deltaY*n)),i=Math.exp(r*.00155);at(t.x,t.y,i),I(t.x,t.y)},{passive:!1}),s.addEventListener(`dblclick`,function(e){e.preventDefault(),B(),q();let t=k(e);F=t;let n=E(C.viewH*.5);if(n===C.viewH)return;let r=D(t.x,t.y),i=O(t.x,t.y,n);V({x:r.x-i.x,y:r.y-i.y},n,{duration:540,anchor:t})}),s.addEventListener(`contextmenu`,e=>e.preventDefault()),j(A()),window.requestAnimationFrame(()=>{window.requestAnimationFrame(()=>s.classList.add(`is-ready`))})):(c.hidden=!1,c.querySelector(`strong`).textContent=`This fractal needs WebGL 2.`,c.querySelector(`span`).textContent=`Please open this page in a current version of Chrome, Firefox, Edge or Safari with hardware acceleration turned on.`)}