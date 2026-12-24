// Small WebGL2 image effects without a library. Each one leaves the original <img> in the DOM as the fallback and the accessible content.
import { NOOP, clamp, createScope, damp, el, finePointer, lerp, onFrame, reducedMotion, trackProgress, whileVisible } from './core.js';

const VERTEX = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const HEAD = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 size;
vec2 cover(vec2 uv, vec2 image){
  float a = size.x / size.y, b = image.x / image.y;
  vec2 s = a > b ? vec2(1., b / a) : vec2(a / b, 1.);
  return (uv - .5) * s + .5;
}
float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 q){ float s = 0., a = .5; for(int i=0;i<4;i++){ s += a*noise(q); q = q*2.03 + 17.; a *= .5; } return s; }
`;

/** A full-frame quad with uniforms. Handles size, visibility, context loss and disposal, so effects only describe themselves. */
export function createSurface(host, fragment, { textures = [], uniforms = {}, maxRatio = 1.75, alpha = true, className = 'uf-surface' } = {}) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const scope = createScope();
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  if (getComputedStyle(host).position === 'static') scope.style(host, { position: 'relative' });
  let program;
  let buffer;
  let slots = {};
  let textureHandles = [];
  let ready = false;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };
  const setup = () => {
    program = gl.createProgram();
    const [vs, fs] = [compile(gl.VERTEX_SHADER, VERTEX), compile(gl.FRAGMENT_SHADER, HEAD + fragment)];
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    slots = {};
    textureHandles = textures.map(({ image, name }, i) => {
      const handle = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, handle);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      for (const [k, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, value);
      gl.uniform1i(gl.getUniformLocation(program, name), i);
      gl.uniform2f(gl.getUniformLocation(program, `${name}Size`), image.naturalWidth || image.width, image.naturalHeight || image.height);
      return handle;
    });
    ready = true;
  };
  const values = { ...uniforms };
  const slot = (name) => (slots[name] ??= gl.getUniformLocation(program, name));
  const draw = () => {
    if (!ready || gl.isContextLost()) return;
    for (const [name, value] of Object.entries(values)) {
      if (Array.isArray(value)) gl[`uniform${value.length}f`](slot(name), ...value);
      else gl.uniform1f(slot(name), value);
    }
    gl.uniform2f(slot('size'), canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const ratio = Math.min(maxRatio, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(host.clientWidth * ratio));
    const h = Math.max(1, Math.round(host.clientHeight * ratio));
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    draw();
  };
  try {
    setup();
  } catch (error) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    throw error;
  }
  host.append(canvas);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  scope.on(canvas, 'webglcontextlost', (e) => {
    e.preventDefault();
    ready = false;
    canvas.style.visibility = 'hidden'; // the image below takes over
  });
  scope.on(canvas, 'webglcontextrestored', () => {
    setup();
    canvas.style.visibility = '';
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  });
  resize();
  scope.add(() => {
    observer.disconnect();
    ready = false;
    textureHandles.forEach((t) => gl.deleteTexture(t));
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  });
  return { canvas, values, draw, destroy: scope.destroy, set: (next) => (Object.assign(values, next), draw()) };
}

/** Loads an image for a texture. Cross-origin images need CORS headers, otherwise this rejects and the plain image stays. */
async function load(source) {
  if (source instanceof HTMLImageElement && new URL(source.currentSrc || source.src, location.href).origin === location.origin) {
    await source.decode();
    return source;
  }
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = typeof source === 'string' ? source : source.currentSrc || source.src;
  await image.decode();
  return image;
}

/** Runs start() once the textures have arrived. Failure leaves the page exactly as it was. */
function whenLoaded(sources, start) {
  const scope = createScope();
  Promise.all(sources.map(load))
    .then((images) => scope.alive && scope.add(start(images, scope)))
    .catch((error) => scope.alive && console.info(`[unframe] Image effect skipped: ${error.message}`));
  return scope;
}

/** Runs frame(dt, time) only while the host is on screen. */
function loop(scope, host, frame) {
  let stop = null;
  let time = 0;
  scope.add(whileVisible(host, (visible) => {
    stop?.();
    stop = visible ? onFrame((_, dt) => frame(dt, (time += dt))) : null;
  }));
  scope.add(() => stop?.());
}

/** depth-photo. A photo and its greyscale depth map (white is near) become a scene that can be looked into. */
export function depthPhoto(target, { depth, strength = 0.022, focus = 0.5, scroll = true } = {}) {
  const host = el(target);
  const img = host?.querySelector('img');
  if (!img || !depth || reducedMotion()) return NOOP;
  return whenLoaded([img, depth], ([photo, map], scope) => {
    const surface = createSurface(host, `
      uniform sampler2D photo, map; uniform vec2 photoSize, look; uniform float focus;
      void main(){
        vec2 base = (cover(v, photoSize) - .5) * .94 + .5; // small zoom, so shifted edges stay outside the frame
        vec2 uv = base;
        for(int i=0;i<6;i++){ uv = base - look * (texture(map, uv).r - focus); } // settles on the visible surface
        o = vec4(texture(photo, uv).rgb, 1.);
      }`, { textures: [{ image: photo, name: 'photo' }, { image: map, name: 'map' }], uniforms: { look: [0, 0], focus } });
    if (!surface) return NOOP;
    const goal = [0, 0];
    const now = [0, 0];
    let lift = 0;
    if (finePointer()) scope.on(window, 'pointermove', (e) => ((goal[0] = (e.clientX / innerWidth - 0.5) * 2), (goal[1] = (e.clientY / innerHeight - 0.5) * -2)), { passive: true });
    if (scroll) scope.add(trackProgress(host, (p) => (lift = (p - 0.5) * 2)));
    loop(scope, host, (dt) => {
      const k = damp(4, dt);
      const [x, y] = [goal[0], goal[1] * 0.6 + lift];
      if (Math.abs(x - now[0]) + Math.abs(y - now[1]) < 0.001) return;
      now[0] = lerp(now[0], x, k);
      now[1] = lerp(now[1], y, k);
      surface.set({ look: [now[0] * strength, now[1] * strength] });
    });
    return surface;
  });
}

/** ripple-displace. The picture gives way under the pointer and closes again. */
export function displaceImage(target, { amount = 0.05, radius = 0.22 } = {}) {
  const host = el(target);
  const img = host?.querySelector('img');
  if (!img || reducedMotion() || !finePointer()) return NOOP;
  return whenLoaded([img], ([photo], scope) => {
    const surface = createSurface(host, `
      uniform sampler2D photo; uniform vec2 photoSize, at, push; uniform float force, radius, time;
      void main(){
        vec2 a = vec2(size.x / size.y, 1.);
        vec2 d = (v - at) * a; float r = length(d);
        float bell = exp(-r*r / (radius*radius)) * force;
        float ring = sin(r * 42. - time * 7.) * .35 * bell;
        vec2 uv = v - (push * bell + normalize(d + 1e-5) / a * ring * .03);
        vec3 c = texture(photo, cover(uv, photoSize)).rgb;
        o = vec4(c, 1.);
      }`, { textures: [{ image: photo, name: 'photo' }], uniforms: { at: [0.5, 0.5], push: [0, 0], force: 0, radius, time: 0 } });
    if (!surface) return NOOP;
    const goal = [0.5, 0.5];
    const at = [0.5, 0.5];
    let force = 0;
    let want = 0;
    scope.on(host, 'pointermove', (e) => {
      const r = host.getBoundingClientRect();
      goal[0] = (e.clientX - r.left) / r.width;
      goal[1] = 1 - (e.clientY - r.top) / r.height;
      want = 1;
    });
    scope.on(host, 'pointerleave', () => (want = 0));
    loop(scope, host, (dt, time) => {
      if (force < 0.002 && !want) {
        if (force) surface.set({ force: (force = 0) });
        return;
      }
      const k = damp(8, dt);
      const before = [...at];
      at[0] = lerp(at[0], goal[0], k);
      at[1] = lerp(at[1], goal[1], k);
      const speed = [clamp((at[0] - before[0]) / dt, -1, 1), clamp((at[1] - before[1]) / dt, -1, 1)];
      force = lerp(force, want, damp(want ? 9 : 4, dt));
      want *= Math.exp(-1.6 * dt); // a resting pointer lets the surface settle
      if (want < 0.01) want = 0;
      surface.set({ at: [...at], push: [speed[0] * amount, speed[1] * amount], force, time });
    });
    return surface;
  });
}

/** shader-dissolve. One picture eats through another along a noise front. Returns go(url) for galleries. */
export function dissolve(target, { duration = 1100, grain = 5, edge = 0.12 } = {}) {
  const host = el(target);
  const img = host?.querySelector('img');
  if (!img) return NOOP;
  let turn = 0;
  let clear = null;
  const finish = (src, alt) => {
    img.removeAttribute('srcset');
    img.src = src;
    if (alt !== undefined) img.alt = alt;
  };
  return {
    async go(src, { alt } = {}) {
      const mine = ++turn;
      clear?.();
      if (reducedMotion()) return finish(src, alt);
      let images;
      try {
        images = await Promise.all([load(img), load(src)]);
      } catch {
        return finish(src, alt);
      }
      if (mine !== turn) return;
      const surface = createSurface(host, `
        uniform sampler2D a, b; uniform vec2 aSize, bSize; uniform float t, grain, edge;
        void main(){
          float n = fbm(v * vec2(size.x / size.y, 1.) * grain) * .75 + v.x * .25;
          float m = smoothstep(t * (1. + edge) - edge, t * (1. + edge), n);
          vec2 shift = vec2(0., (1. - m) * m * .12);
          o = vec4(mix(texture(b, cover(v + shift * .4, bSize)).rgb, texture(a, cover(v - shift, aSize)).rgb, m), 1.);
        }`, { textures: [{ image: images[0], name: 'a' }, { image: images[1], name: 'b' }], uniforms: { t: 0, grain, edge } });
      if (!surface) return finish(src, alt);
      await new Promise((done) => {
        let start = null;
        const stop = onFrame((now) => {
          start ??= now;
          const p = clamp((now - start) / duration);
          surface.set({ t: p * p * (3 - 2 * p) });
          if (p === 1) clear();
        });
        clear = () => {
          stop();
          clear = null;
          finish(src, alt);
          img.decode().catch(() => {}).then(() => surface.destroy()); // swap only when the real image can be painted
          done();
        };
      });
    },
    destroy() {
      turn++;
      clear?.();
    },
  };
}

/** water-surface. The lower part of a picture moves as water: horizon sets the waterline (0 bottom, 1 top). */
export function waterSurface(target, { horizon = 0.35, height = 0.012, speed = 1, reflect = false } = {}) {
  const host = el(target);
  const img = host?.querySelector('img');
  if (!img || reducedMotion()) return NOOP;
  return whenLoaded([img], ([photo], scope) => {
    const surface = createSurface(host, `
      uniform sampler2D photo; uniform vec2 photoSize; uniform float time, line, amp, mirror;
      void main(){
        vec2 uv = v; float glint = 0.;
        if(v.y < line){
          float depth = (line - v.y) / line;                 // 0 at the horizon, 1 at the shore
          float scale = mix(90., 14., sqrt(depth));          // waves look larger as they come closer
          float w = fbm(vec2(v.x * scale * .35, v.y * scale * 3. + time * 1.4)) - .47;
          float w2 = fbm(vec2(v.x * scale * .8 - time * .6, v.y * scale * 5. + time * 2.)) - .47;
          if(mirror > .5) uv.y = line + (line - v.y);
          uv += vec2(w * 1.6, w2) * amp * (.3 + depth * 2.);
          glint = smoothstep(.16, .3, w2) * (1. - depth) * .25;
        }
        vec3 c = texture(photo, cover(uv, photoSize)).rgb;
        if(v.y < line && mirror > .5) c *= .82;
        o = vec4(c + glint * c, 1.);
      }`, { textures: [{ image: photo, name: 'photo' }], uniforms: { time: 0, line: horizon, amp: height, mirror: reflect ? 1 : 0 } });
    if (!surface) return NOOP;
    loop(scope, host, (_, time) => surface.set({ time: time * speed }));
    return surface;
  });
}

/** fog-field. Transparent moving mist over anything. Drawn small and scaled up, because fog has no sharp detail. */
export function fogField(target, { colour = [0.86, 0.89, 0.92], density = 0.55, speed = 0.03, rise = 0.6 } = {}) {
  const host = el(target);
  if (!host) return NOOP;
  const scope = createScope();
  let surface = null;
  try {
    surface = createSurface(host, `
      uniform vec3 colour; uniform float time, density, rise;
      void main(){
        vec2 q = v * vec2(size.x / size.y * 1.6, 2.6);
        float n = fbm(q + vec2(time, 0.) + fbm(q * 1.7 - vec2(time * .6, time * .2)) * .8);
        float a = smoothstep(.32, .85, n) * density * smoothstep(rise + .35, rise - .45, v.y);
        o = vec4(colour * a, a);
      }`, { uniforms: { colour, time: 0, density, rise }, maxRatio: 0.4 });
  } catch {
    surface = null;
  }
  if (!surface) return NOOP;
  scope.add(surface);
  if (!reducedMotion()) loop(scope, host, (_, time) => surface.set({ time: time * speed }));
  return Object.assign(scope, { set: surface.set });
}
