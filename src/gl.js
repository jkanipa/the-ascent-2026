// ───────────────────────────────────────────────────────────────────────────
//  GL WORLD — GPU-generated heightmap, ray-marched massif, sea of clouds, sky.
//  The heightmap is generated on the GPU once, read back to the CPU, so the
//  2D overlay can place camps and ropes exactly on the rendered surface.
// ───────────────────────────────────────────────────────────────────────────
const EXT = 16.0;          // heightmap covers x,z in [-EXT, EXT]
const HM = 2048;           // heightmap resolution

const GEN_FS = `#version 300 es
precision highp float;
uniform float uExt; uniform float uN;
out vec4 o;
float hash(vec2 p){ p=50.0*fract(p*0.3183099+vec2(0.71,0.113)); return -1.0+2.0*fract(p.x*p.y*(p.x+p.y)); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float ridged(vec2 p){ float s=0., a=0.5, w=1.; mat2 R=mat2(1.6,-1.2,1.2,1.6);
  for(int i=0;i<12;i++){ float n=1.0-abs(n2(p)); n*=n; n*=w; w=clamp(n*1.7,0.,1.); s+=n*a; a*=0.52; p=R*p+vec2(3.1,1.7); } return s; }
float fbm(vec2 p){ float s=0., a=0.5; mat2 R=mat2(1.6,-1.2,1.2,1.6); for(int i=0;i<6;i++){ s+=a*n2(p); a*=0.5; p=R*p; } return s; }
float smax(float a,float b,float k){ float h=clamp(0.5+0.5*(b-a)/k,0.,1.); return mix(a,b,h)+k*h*(1.-h); }
float tri(vec2 q,float rot){ float m=-1e9; for(int i=0;i<3;i++){ float an=rot+6.2831853*float(i)/3.; m=max(m,dot(q,vec2(cos(an),sin(an)))); } return m; }
float peak(vec2 p, vec2 c, float h, float s, float rot, float tw){ vec2 q=p-c; float d=mix(length(q), tri(q,rot)*1.6, tw); return h*exp(-pow(max(d,0.)/s,1.18)); }
void main(){
  vec2 uv = gl_FragCoord.xy/uN; vec2 p = (uv*2.-1.)*uExt;
  vec2 w = p + 0.55*vec2(fbm(p*0.22+3.1), fbm(p*0.22-7.7));
  // ranges: low-frequency ridged multifractal
  float rg = 0.; { float a=0.5, wt=1.; vec2 q=w*0.17+vec2(5.3,1.1); mat2 R=mat2(1.6,-1.2,1.2,1.6);
    for(int i=0;i<6;i++){ float n=1.0-abs(n2(q)); n*=n; n*=wt; wt=clamp(n*1.8,0.,1.); rg+=n*a; a*=0.5; q=R*q; } }
  float ranges = 3.1*pow(rg,1.45) * smoothstep(2.0,6.5,length(p-vec2(-0.5,0.8)));
  float m = peak(w, vec2(0.0,0.0), 4.35, 2.3, 0.35, 0.62);           // the summit
  m = smax(m, peak(w, vec2(0.95,2.15), 3.55, 1.7, 1.2, 0.55), 0.55);  // south neighbour (Camp 3 face)
  m = smax(m, peak(w, vec2(-2.35,1.3), 3.0, 1.5, 0.7, 0.5), 0.55);    // west shoulder
  m = smax(m, 2.55*exp(-pow(abs(w.y-1.7+0.25*w.x)/0.6,1.5))*smoothstep(3.4,0.6,abs(w.x+0.5)), 0.45); // connecting wall
  m = smax(m, ranges, 0.7);
  float r = ridged(w*0.75);
  float mask = smoothstep(0.15, 2.8, m);
  float h = m*0.9 + (r-0.45)*(0.16+0.85*mask);
  // glacier valley floor (the south approach): flatten and keep it low
  float vall = smoothstep(1.8,0.0,abs(p.x+2.9-0.35*(p.y-5.0)))*smoothstep(1.5,4.2,p.y)*smoothstep(13.0,9.0,p.y);
  h = mix(h, 0.10+0.05*fbm(p*2.3)+0.04*r, vall*0.88);
  h = smax(h, 0.06+0.04*fbm(p*1.7), 0.25);
  float edge = smoothstep(uExt*0.97, uExt*0.72, max(abs(p.x),abs(p.y)));
  h = mix(-0.3, h, edge);
  o = vec4(h,0,0,1);
}`;

const VS = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0,1); }`;

const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT;
uniform vec3 uCam, uTgt; uniform float uFl;
uniform vec3 uSun; uniform float uDay, uStorm, uFlash, uCloudH, uCloud, uExpo, uFog, uStars, uGlow;
uniform vec3 uGlowP; uniform vec3 uGlowC;
uniform sampler2D uH; uniform float uExt;
out vec4 o;
float hash(vec2 p){ p=50.0*fract(p*0.3183099+vec2(0.71,0.113)); return -1.0+2.0*fract(p.x*p.y*(p.x+p.y)); }
float h3(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float s=0., a=0.5; mat2 R=mat2(1.6,-1.2,1.2,1.6); for(int i=0;i<5;i++){ s+=a*n2(p); a*=0.5; p=R*p; } return s; }
float crag(vec2 p){ float s=0., a=0.5; mat2 R=mat2(1.6,-1.2,1.2,1.6); for(int i=0;i<3;i++){ s+=a*(1.0-abs(n2(p))); a*=0.5; p=R*p; } return s; }
float H(vec2 xz){ return texture(uH, xz/(2.*uExt)+0.5).r; }
float det(vec2 xz){ return 0.010*(n2(xz*22.)+0.5*n2(xz*47.)) ; }
float Hd(vec2 xz){ return H(xz)+det(xz); }

vec3 skyCol(vec3 rd){
  float y = max(rd.y,0.0);
  vec3 nightTop=vec3(0.006,0.010,0.028), nightHor=vec3(0.030,0.045,0.085);
  vec3 dawnTop=vec3(0.035,0.060,0.150), dawnHor=vec3(0.95,0.50,0.24);
  vec3 dayTop=vec3(0.10,0.22,0.48), dayHor=vec3(0.75,0.72,0.70);
  float d1=smoothstep(0.0,0.55,uDay), d2=smoothstep(0.55,1.0,uDay);
  vec3 top=mix(mix(nightTop,dawnTop,d1),dayTop,d2), hor=mix(mix(nightHor,dawnHor,d1),dayHor,d2);
  vec3 c = mix(hor, top, 1.0-exp(-y*7.0));
  float sd = max(dot(rd,uSun),0.0);
  vec3 sunTint = mix(vec3(1.0,0.55,0.25), vec3(1.0,0.85,0.6), d2);
  c += sunTint*(pow(sd,8.0)*0.35 + pow(sd,64.0)*0.6)*smoothstep(-0.15,0.1,uSun.y)*d1;
  c += vec3(1.0,0.86,0.62)*smoothstep(0.99955,0.9998,sd)*2.6*smoothstep(-0.05,0.05,uSun.y+rd.y*0.0);
  // stars
  if(uStars>0.0){ vec3 q=rd*420.0; vec3 cell=floor(q); float s=h3(cell); float s2=h3(cell+7.3);
    vec3 f=fract(q)-0.5; float d=length(f);
    float star = step(0.9935,s)*smoothstep(0.35,0.0,d)*(0.4+0.6*s2);
    c += vec3(0.85,0.9,1.0)*star*uStars*smoothstep(0.0,0.15,rd.y)*1.6;
    float band = exp(-pow(dot(rd,normalize(vec3(0.5,0.35,-0.8)))/0.18,2.0));       // faint galaxy
    c += vec3(0.05,0.06,0.09)*band*uStars*(0.6+0.8*fbm(rd.xz*9.0+rd.y*3.0));
  }
  // storm
  c = mix(c, vec3(0.035,0.042,0.055)+vec3(0.6,0.7,0.9)*uFlash*0.3, uStorm*0.9);
  return c;
}
float shadow(vec3 ro, vec3 rd){
  float res=1.0, t=0.02;
  for(int i=0;i<40;i++){ vec3 p=ro+rd*t; float h=p.y-H(p.xz); res=min(res, 10.0*h/t); if(res<0.001||p.y>4.6) break; t+=clamp(h*0.8,0.02,0.35); }
  return clamp(res,0.0,1.0);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;
  vec3 fw=normalize(uTgt-uCam), rt=normalize(cross(fw,vec3(0,1,0))), up=cross(rt,fw);
  vec3 rd=normalize(uv.x*rt+uv.y*up+uFl*fw), ro=uCam;
  float tmax=60.0, t=0.01; bool hit=false;
  // ray march the heightmap
  for(int i=0;i<260;i++){
    vec3 p=ro+rd*t; float h=p.y-H(p.xz);
    if(h<0.0006*t){ hit=true; break; }
    if(t>tmax || (p.y>4.8 && rd.y>0.0)) break;
    t += max(h*0.32, 0.0010*t+0.0012);
  }
  if(hit){ float a=t-0.02, b=t; for(int k=0;k<6;k++){ float m=0.5*(a+b); vec3 p=ro+rd*m; if(p.y-H(p.xz)<0.0) b=m; else a=m; } t=b; }
  vec3 col; vec3 sunC = mix(vec3(0.20,0.28,0.48)*0.55, mix(vec3(1.75,1.12,0.66), vec3(1.7,1.55,1.32), smoothstep(0.6,1.0,uDay)), smoothstep(0.1,0.5,uDay));
  sunC *= (1.0-0.85*uStorm);
  vec3 skyA = mix(vec3(0.10,0.14,0.26), vec3(0.32,0.42,0.62), smoothstep(0.2,1.0,uDay))*(1.0-0.5*uStorm) + vec3(0.5,0.6,0.8)*uFlash*0.5;
  if(hit){
    vec3 p=ro+rd*t;
    float e=0.0085+0.0004*t;
    vec3 n=normalize(vec3(Hd(p.xz-vec2(e,0))-Hd(p.xz+vec2(e,0)), 2.0*e, Hd(p.xz-vec2(0,e))-Hd(p.xz+vec2(0,e))));
    // big-scale normal for snow placement
    float E=0.05; vec3 nb=normalize(vec3(H(p.xz-vec2(E,0))-H(p.xz+vec2(E,0)), 2.0*E, H(p.xz-vec2(0,E))-H(p.xz+vec2(0,E))));
    float cav = clamp(1.0 + 3.5*(p.y - 0.25*(H(p.xz+vec2(0.12,0))+H(p.xz-vec2(0.12,0))+H(p.xz+vec2(0,0.12))+H(p.xz-vec2(0,0.12)))), 0.3, 1.25);
    // crags: sharp ridged detail on steep rock, so faces read as broken stone, not clay
    float steep = 1.0 - smoothstep(0.55, 0.85, nb.y);
    { float ce=0.004; vec2 q=p.xz*34.0+vec2(p.y*9.0,0.0);
      float c0=crag(q), cx=crag(q+vec2(ce*34.0,0)), cz=crag(q+vec2(0,ce*34.0));
      vec3 cn = vec3(c0-cx, 0.0, c0-cz)*1.7; cn.y = 0.0;
      n = normalize(n + cn*steep); }
    float snowN = fbm(p.xz*3.0)*0.35;
    float snow = smoothstep(0.47+snowN, 0.70+snowN, nb.y*0.5+n.y*0.5) * smoothstep(0.15, 0.6, p.y + snowN);
    snow = max(snow, smoothstep(0.25,0.12,p.y)*0.85);  // glacier
    // strata: horizontal bands in the rock, one warm band high on the summit pyramid
    float band = n2(vec2(p.y*26.0 + 1.5*n2(p.xz*2.0), 0.5));
    vec3 rock = mix(vec3(0.034,0.036,0.041), vec3(0.090,0.084,0.080), smoothstep(-0.3,0.3,fbm(p.xz*6.0)+0.35*band));
    rock = mix(rock, vec3(0.13,0.105,0.075), smoothstep(0.10,0.0,abs(p.y-3.25-0.1*n2(p.xz*4.0)))*0.8);
    vec3 alb = mix(rock, vec3(0.86,0.90,0.97), snow);
    float sh = shadow(p+n*0.004, uSun);
    float dif = clamp(dot(n,uSun),0.0,1.0);
    float wrap = clamp((dot(n,uSun)+0.25)/1.25,0.0,1.0);
    vec3 lin = sunC*mix(dif,wrap,snow*0.5)*sh*1.25;
    lin += skyA*(0.45+0.55*n.y)*cav*0.9;
    lin += vec3(0.25,0.22,0.2)*clamp(-n.y*0.5+0.2,0.0,1.0)*0.15;  // bounce
    col = alb*lin;
    // snow glints
    vec3 hv=normalize(uSun-rd); float sp=pow(clamp(dot(n,hv),0.0,1.0),60.0);
    float gl = step(0.985, h3(floor(p*900.0)));
    col += sunC*sp*snow*sh*(0.25+gl*5.0)*0.5;
    // local warm glow (camp fire / camp lights)
    if(uGlow>0.0){ float dg=length(p-uGlowP); col += alb*uGlowC*uGlow*0.08/(dg*dg+0.004); }
  } else {
    col = skyCol(rd);
  }
  // atmosphere
  float tt = hit ? t : tmax;
  vec3 fogC = mix(skyCol(normalize(vec3(rd.x,0.02,rd.z))), vec3(0.08,0.09,0.11), uStorm*0.6);
  float dens = uFog*(1.0+4.0*uStorm);
  float fogA = 1.0-exp(-tt*dens*exp(-max(ro.y,0.0)*0.18)*(hit?1.0:0.35));
  col = mix(col, fogC, clamp(fogA,0.0,1.0)*(hit?1.0:0.0));
  // sea of clouds (a plane with fbm density)
  if(uCloud>0.0){
    float tc = (uCloudH-ro.y)/rd.y;
    if(tc>0.0 && (!hit || tc<t) && tc<tmax){
      vec3 pc=ro+rd*tc; vec2 q=pc.xz*0.35+vec2(uT*0.012,uT*0.004);
      float d = fbm(q)+0.5*fbm(q*2.7-uT*0.01);
      float dens2 = smoothstep(-0.1,0.55,d)*uCloud*(hit?smoothstep(0.0,0.6,t-tc):1.0);
      float lit = 0.55+0.45*smoothstep(0.0,0.6,d);
      vec3 cc = mix(skyA*0.9, sunC*0.55+skyA*0.35, lit);
      cc += vec3(1.0,0.75,0.5)*pow(max(dot(rd,uSun),0.0),6.0)*0.6*smoothstep(0.1,0.6,uDay);
      cc += vec3(0.6,0.7,0.9)*uFlash*0.35;
      float fadeD = exp(-tc*0.045);
      col = mix(col, mix(fogC,cc,fadeD), dens2*(rd.y<0.0?1.0:0.85));
    }
  }
  // lightning flash fills everything a little
  col += vec3(0.5,0.6,0.85)*uFlash*0.04;
  // grade: exposure, filmic, split tone
  col *= uExpo;
  col = (col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);
  float l = dot(col,vec3(0.299,0.587,0.114));
  col = mix(col, col*vec3(0.92,0.97,1.08)+vec3(0.0,0.004,0.014), smoothstep(0.5,0.0,l));
  col = mix(col, col*vec3(1.05,1.0,0.92), smoothstep(0.4,1.0,l));
  vec2 q=gl_FragCoord.xy/uRes; col *= 0.35+0.65*pow(16.0*q.x*q.y*(1.0-q.x)*(1.0-q.y),0.22);
  col = pow(clamp(col,0.0,1.0), vec3(1.0/2.2));
  col += (h3(vec3(gl_FragCoord.xy,uT))-0.5)/255.0;
  o = vec4(col,1.0);
}`;

function makeGL(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false });
  if (!gl) throw new Error('WebGL2 is required');
  gl.getExtension('EXT_color_buffer_float');
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // 1) generate heightmap into an RGBA32F target, read it back
  const gen = prog(GEN_FS);
  const ft = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ft);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, HM, HM, 0, gl.RGBA, gl.FLOAT, null);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ft, 0);
  gl.viewport(0, 0, HM, HM); gl.useProgram(gen);
  gl.uniform1f(gl.getUniformLocation(gen, 'uExt'), EXT); gl.uniform1f(gl.getUniformLocation(gen, 'uN'), HM);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const rgba = new Float32Array(HM * HM * 4); gl.readPixels(0, 0, HM, HM, gl.RGBA, gl.FLOAT, rgba);
  const hm = new Float32Array(HM * HM); for (let i = 0; i < HM * HM; i++) hm[i] = rgba[i * 4];
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(ft);
  const ht = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ht);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, HM, HM, 0, gl.RED, gl.FLOAT, hm);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const main = prog(FS); gl.useProgram(main);
  const U = {}; for (const n of ['uRes','uT','uCam','uTgt','uFl','uSun','uDay','uStorm','uFlash','uCloudH','uCloud','uExpo','uFog','uStars','uGlow','uGlowP','uGlowC','uH','uExt'])
    U[n] = gl.getUniformLocation(main, n);
  gl.uniform1i(U.uH, 0); gl.uniform1f(U.uExt, EXT);

  // CPU height (bilinear, identical to the GPU's sampling up to half-float rounding)
  const height = (x, z) => {
    const u = (x / (2 * EXT) + 0.5) * HM - 0.5, v = (z / (2 * EXT) + 0.5) * HM - 0.5;
    const i = Math.max(0, Math.min(HM - 2, Math.floor(u))), j = Math.max(0, Math.min(HM - 2, Math.floor(v)));
    const fu = Math.min(1, Math.max(0, u - i)), fv = Math.min(1, Math.max(0, v - j));
    const a = hm[j * HM + i], b = hm[j * HM + i + 1], c = hm[(j + 1) * HM + i], d = hm[(j + 1) * HM + i + 1];
    return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv;
  };
  const draw = (s) => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(main);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ht);
    gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uT, s.t);
    gl.uniform3fv(U.uCam, s.cam); gl.uniform3fv(U.uTgt, s.tgt); gl.uniform1f(U.uFl, s.fl);
    gl.uniform3fv(U.uSun, s.sun); gl.uniform1f(U.uDay, s.day); gl.uniform1f(U.uStorm, s.storm); gl.uniform1f(U.uFlash, s.flash);
    gl.uniform1f(U.uCloudH, s.cloudH); gl.uniform1f(U.uCloud, s.cloud); gl.uniform1f(U.uExpo, s.expo); gl.uniform1f(U.uFog, s.fog);
    gl.uniform1f(U.uStars, s.stars); gl.uniform1f(U.uGlow, s.glow); gl.uniform3fv(U.uGlowP, s.glowP); gl.uniform3fv(U.uGlowC, s.glowC);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { draw, height, gl };
}
