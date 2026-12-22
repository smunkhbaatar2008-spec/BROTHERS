"use client";

import { useRef } from "react";
import { useCanvasLoop } from "./use-canvas-loop";

const VERTEX = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

/** Сүлжмэлийн утас шиг урсах шугамууд. Хулгана ойртоход утас нь түлхэгдэж, гэрэлтэнэ. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time; uniform vec3 mouse; uniform float px;
out vec4 color;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;
  vec2 q = vec2(uv.x * aspect, uv.y);
  vec2 m = vec2(mouse.x * aspect, mouse.y);
  float near = exp(-dot(q - m, q - m) * 9.) * mouse.z;
  float push = (q.y - m.y) * near * 1.1;
  vec3 c = vec3(0.047, 0.051, 0.063);
  // Гүнд нь удаан хөвөх цэнхэр манан
  float fog = noise(q * 1.3 + vec2(time * .05, -time * .03)) * noise(q * 2.1 - vec2(time * .04, 0.));
  c += vec3(.05, .1, .62) * fog * (.25 + .55 * smoothstep(.25, 1., uv.x));
  for (int i = 0; i < 22; i++) {
    float k = float(i) / 21.;
    float wave = noise(vec2(uv.x * 2.1 + time * .09, k * 1.6 + time * .05)) - .5;
    float fine = noise(vec2(uv.x * 4.5 - time * .07, k * 3.1 + 9.)) - .5;
    float y = mix(.12, .9, k) + wave * .62 + fine * .12;
    float d = abs(uv.y - push * .55 - y) * size.y;
    float w = px * (.7 + 2.2 * near);
    float line = smoothstep(w + px, 0., d) + .16 * exp(-d / (px * 9.));
    vec3 tint = mix(vec3(.14, .25, 1.), vec3(.72, .77, 1.), smoothstep(.62, 1., k) * .8 + near * .7);
    c += tint * line * ((.13 + .37 * smoothstep(.3, .95, uv.x)) * (aspect < 1. ? .7 : 1.) + .9 * near);
  }
  c += (hash(gl_FragCoord.xy) - .5) / 160.;
  color = vec4(c, 1.);
}`;

function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(program, n);
  const [size, time, mouse, px] = [u("size"), u("time"), u("mouse"), u("px")];
  return {
    draw(f: { time: number; width: number; height: number; dpr: number; x: number; y: number; inside: number }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, f.time + 20);
      gl.uniform3f(mouse, f.x / f.width, 1 - f.y / f.height, f.inside);
      gl.uniform1f(px, f.dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function Threads({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasLoop(ref, setup, 1.25);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}
