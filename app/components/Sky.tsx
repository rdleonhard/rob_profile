"use client";

import { useEffect, useRef } from "react";

const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";

const FRAG = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_day;
uniform vec2 u_mouse;
uniform float u_h;
const vec3 NIGHT = vec3(0.0235, 0.0275, 0.0431);
const vec3 DAY = vec3(0.9294, 0.9412, 0.9569);

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return s; }

vec3 sky(vec2 p, float pre, float rise, vec2 sun){
  float e = max(p.y, 0.);
  vec3 zen = mix(NIGHT, vec3(.05, .06, .16), pre);
  zen = mix(zen, vec3(.34, .48, .77), rise);
  vec3 hor = mix(NIGHT, vec3(.92, .32, .12), pre);
  hor = mix(hor, vec3(1., .80, .54), rise);
  vec3 c = mix(zen, hor, exp(-e * mix(10., 3., rise)));
  c += vec3(.22, .06, .20) * exp(-e * 4.) * pre * (1. - rise) * .55;
  float r = length(p - sun);
  c += vec3(1., .56, .24) * exp(-r * mix(6., 2.4, rise)) * (.30 * pre + .55 * rise);
  return c;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float asp = u_res.x / u_res.y;
  vec2 p = vec2((uv.x - .5) * asp, uv.y - u_h);
  float d = clamp(u_day, 0., 1.);
  float pre = smoothstep(0., .36, d);
  float rise = smoothstep(.3, .8, d);
  float full = smoothstep(.74, 1., d);
  vec2 sun = vec2(u_mouse.x * .05, mix(-.34, .17, smoothstep(.18, .82, d)));
  vec3 col;
  if (p.y >= 0.) {
    float e = p.y;
    col = sky(p, pre, rise, sun);
    float hz = fbm(vec2(p.x * 1.4 + u_time * .010, e * 8. + u_time * .004));
    col += (hz - .5) * .22 * exp(-e * 5.) * mix(vec3(.9, .35, .15), vec3(1., .85, .6), rise) * pre;
    vec2 sg = (vec2(uv.x * asp, uv.y) + u_mouse * .004) * 84.;
    vec2 id = floor(sg);
    vec2 f = fract(sg) - .5;
    float h = hash(id);
    vec2 off = (vec2(hash(id + 7.13), hash(id + 3.71)) - .5) * .7;
    float star = smoothstep(.1, 0., length(f - off)) * step(.95, h);
    float tw = .6 + .4 * sin(u_time * (.8 + h * 2.) + h * 80.);
    col += vec3(.86, .9, 1.) * star * tw * mix(.3, 1., fract(h * 57.3)) * (1. - rise) * (1. - exp(-e * 8.) * pre) * smoothstep(0., .05, e);
    col = mix(col, vec3(1., .97, .88), smoothstep(.05, .044, length(p - sun)) * smoothstep(.4, .62, d) * (1. - full));
  } else {
    float dep = -p.y;
    col = mix(NIGHT, sky(vec2(p.x, dep * .5), pre, rise, sun), mix(exp(-dep * 9.) * .8, exp(-dep * 1.5) * .94, rise));
    vec2 w = vec2(p.x / dep, 1. / dep) * .16 + vec2(.5, 0.);
    w.y += u_time * .02;
    vec2 fw = fwidth(w);
    vec2 g = abs(fract(w - .5) - .5);
    vec2 ln = 1. - smoothstep(vec2(0.), fw * 1.3, g);
    float grid = max(ln.x, ln.y) * smoothstep(.012, .09, dep) * (1. - smoothstep(.12, .45, max(fw.x, fw.y)));
    vec2 cid = floor(w);
    float ph = fract(hash(cid) * 7. + u_time * .06);
    float lit = step(.9, hash(cid + 5.3)) * smoothstep(0., .08, ph) * smoothstep(.55, .15, ph) * smoothstep(.02, .1, dep);
    vec3 gc = mix(vec3(.93, .92, .89), mix(vec3(1., .45, .2), vec3(1., .8, .5), rise), .55);
    col += gc * (grid * .17 + lit * .06);
    col = mix(NIGHT, col, max(smoothstep(0., .1, uv.y), rise));
  }
  col = mix(col, DAY, full);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 61.) - .5) * .022 * pre * (1. - full) * smoothstep(0., .12, uv.y);
  gl_FragColor = vec4(col, 1.);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

// "hero" holds the sky just before first light; "dawn" scrubs night to day with the scroll position of its [data-sky] host.
export default function Sky({ mode, horizon }: { mode: "hero" | "dawn"; horizon: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>("[data-sky]");
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl || !gl.getExtension("OES_standard_derivatives")) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uDay = gl.getUniformLocation(program, "u_day");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uH = gl.getUniformLocation(program, "u_h");
    host.classList.add("is-live");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let raf = 0;
    let visible = false;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      let day = 0.2;
      if (mode === "dawn") {
        const rect = host.getBoundingClientRect();
        day = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)));
      }
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, reduced.matches ? 0 : (now - start) / 1000);
      gl.uniform1f(uDay, day);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uH, horizon);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced.matches) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onPointer = (event: PointerEvent) => {
      tx = (event.clientX / window.innerWidth) * 2 - 1;
      ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    observer.observe(host);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", kick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", kick);
      host.classList.remove("is-live");
    };
  }, [mode, horizon]);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
