// The 3D flight on the home page. Scroll position is the only timeline, so it also runs backwards.
import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, Fog,
  GridHelper, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Points,
  PointsMaterial, Raycaster, Scene, ShaderMaterial, Sprite, SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';

interface Unit { label: string; line: string; cable: string; onCable: string; url: string }

const RACK_Z = -126;
const FOV = 50;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export async function start(fail: () => void) {
  const section = document.querySelector<HTMLElement>('.journey')!;
  const view = section.querySelector<HTMLElement>('.view')!;
  const canvas = section.querySelector<HTMLCanvasElement>('.scene')!;
  const intro = section.querySelector<HTMLElement>('.intro')!;
  const room = section.querySelector<HTMLElement>('.room')!;
  const who = section.querySelector<HTMLElement>('.who')!;
  const dive = section.querySelector<HTMLElement>('.dive')!;
  const info = section.querySelector<HTMLElement>('.about-unit')!;
  const chips = [...section.querySelectorAll<HTMLAnchorElement>('.panel a')];
  const units: Unit[] = JSON.parse(section.dataset.units!);
  const infoText = info.textContent!;
  const small = matchMedia('(max-width: 899px)').matches;

  await document.fonts.load("800 80px 'Encode Sans Variable'");
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, small ? 1.5 : 1.75);
  gl.setPixelRatio(ratio);
  const scene = new Scene();
  scene.background = new Color();
  scene.fog = new Fog(0, 14, 58);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 160);
  const ambient = new AmbientLight(0xffffff, 1);
  const sun = new DirectionalLight(0xffffff, 1);
  sun.position.set(4, 9, 8);
  scene.add(ambient, sun);

  // The way the packet travels.
  const path = new CatmullRomCurve3([
    [0, 0, 12], [0, 0, 0], [0, 0, -14], [5, 2, -30], [-3, -2, -48], [-6, 3, -66], [3, 1, -84], [0, 0.4, -100], [0, 0.2, RACK_Z + 9],
  ].map(([x, y, z]) => new Vector3(x, y, z)));
  const N = 240;
  const frames = path.computeFrenetFrames(N);
  const spots = path.getSpacedPoints(N);

  // Cables: they surround the flight, then gather and plug into the rack.
  const unitY = (i: number) => 2.05 - i * 0.68;
  const flow = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uFog: { value: scene.background }, uSide: { value: 0 }, uHide: { value: 0 } },
    vertexShader: 'attribute vec3 tint; uniform float uSide; varying vec3 vC; varying float vU, vD, vN; void main(){ vC=tint; vU=uv.x; vec4 p=modelViewMatrix*vec4(position+vec3(uSide,0.,0.),1.); vD=-p.z; vN=normalize(normalMatrix*normal).z; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform float uTime, uHide; uniform vec3 uFog; varying vec3 vC; varying float vU, vD, vN;
      void main(){ float s=fract(vU*22.-uTime*.55+vC.r*7.); float pulse=smoothstep(.86,.98,s)*(1.-smoothstep(.98,1.,s));
      vec3 c=vC*(.42+.58*abs(vN))+pulse*.75; gl_FragColor=vec4(mix(c,uFog,max(uHide,smoothstep(12.,58.,vD))),1.);
      #include <colorspace_fragment>
      }`,
  });
  units.forEach((u, i) => {
    const points: Vector3[] = [];
    for (let k = 22; k <= N; k += 6) {
      const s = k / N;
      const a = (i / units.length) * Math.PI * 2 + s * 5;
      const wide = (small ? 1.7 : 2.3) + Math.sin(s * 20 + i) * 0.35;
      const p = spots[k].clone().addScaledVector(frames.normals[k], Math.cos(a) * wide).addScaledVector(frames.binormals[k], Math.sin(a) * wide);
      points.push(p.lerp(new Vector3(3.5 + i * 0.09, unitY(i) * 0.5, spots[k].z), ease(0.8, 0.95, s)));
    }
    points.push(new Vector3(3.3 + i * 0.05, unitY(i) - 0.1, RACK_Z + 2.4), new Vector3(2.45, unitY(i), RACK_Z + 1.35));
    const tube = new TubeGeometry(new CatmullRomCurve3(points), small ? 260 : 420, 0.07, 7);
    const c = new Color(u.cable);
    const count = tube.attributes.position.count;
    tube.setAttribute('tint', new BufferAttribute(new Float32Array(count * 3).map((_, k) => [c.r, c.g, c.b][k % 3]), 3));
    scene.add(new Mesh(tube, flow));
  });

  // Dust that shows speed inside the cable.
  const dust = new BufferGeometry();
  const grains = small ? 500 : 1300;
  const dustAt = new Float32Array(grains * 3);
  for (let i = 0; i < grains; i++) {
    const k = 14 + Math.floor(Math.random() * (N - 40));
    const p = spots[k];
    dustAt.set([p.x + (Math.random() - 0.5) * 9, p.y + (Math.random() - 0.5) * 9, p.z + Math.random()], i * 3);
  }
  dust.setAttribute('position', new BufferAttribute(dustAt, 3));
  const dustSkin = new PointsMaterial({ size: 0.045, transparent: true, opacity: 0.8 });
  scene.add(new Points(dust, dustSkin));

  // The room.
  const disc = document.createElement('canvas');
  disc.width = disc.height = 32;
  const discPen = disc.getContext('2d')!;
  discPen.fillStyle = '#fff'; discPen.arc(16, 16, 15, 0, 7); discPen.fill();
  const round = new CanvasTexture(disc);
  const grid = new GridHelper(120, 80);
  grid.position.set(0, -3.1, RACK_Z);
  const gridSkin = grid.material as unknown as MeshBasicMaterial;
  scene.add(grid);
  const cabinetSkin = new MeshLambertMaterial();
  const cabinets = new InstancedMesh(new BoxGeometry(2, 6.2, 2.1), cabinetSkin, 40);
  const lamps: number[] = [];
  const lampTint: number[] = [];
  for (let i = 0; i < 40; i++) {
    const left = i % 2 ? -1 : 1;
    const x = left * (6.6 + Math.floor(i / 20) * 5.5);
    const z = RACK_Z + 12 - Math.floor((i % 20) / 2) * 2.35;
    cabinets.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, z));
    for (let k = 0; k < 26; k++) {
      lamps.push(x - left * 1.02, 2.7 - Math.floor(k / 2) * 0.42, z - 0.7 + (k % 2) * 0.25 + Math.random() * 0.9);
      const c = new Color(['#5bd17a', '#5bd17a', '#5bd17a', '#7cc4ff', '#ffc800'][Math.floor(Math.random() * 5)]);
      lampTint.push(c.r, c.g, c.b);
    }
  }
  const lampShape = new BufferGeometry();
  lampShape.setAttribute('position', new BufferAttribute(new Float32Array(lamps), 3));
  lampShape.setAttribute('color', new BufferAttribute(new Float32Array(lampTint), 3));
  const lampSkin = new PointsMaterial({ size: 0.12, vertexColors: true, map: round, alphaTest: 0.5 });
  scene.add(cabinets, new Points(lampShape, lampSkin));

  // The project rack.
  const rack = new Group();
  rack.position.z = RACK_Z;
  const frameSkin = new MeshLambertMaterial({ color: '#2a343a' });
  const bar = (w: number, h: number, d: number, x: number, y: number, z = 0) => { const m = new Mesh(new BoxGeometry(w, h, d), frameSkin); m.position.set(x, y, z); rack.add(m); };
  bar(0.28, 5.7, 2.3, -2.9, 0); bar(0.28, 5.7, 2.3, 2.9, 0); bar(6.08, 0.3, 2.3, 0, 2.72); bar(6.08, 0.36, 2.3, 0, -2.7); bar(5.6, 5.4, 0.1, 0, 0, -1.1);
  const caseSkin = new MeshLambertMaterial({ color: '#55636a' });
  const faces = units.map((u, i) => {
    const box = new Mesh(new BoxGeometry(5.46, 0.6, 2), caseSkin);
    const art = document.createElement('canvas');
    art.width = 1456; art.height = 160;
    const c = art.getContext('2d')!;
    c.fillStyle = '#46535a'; c.fillRect(0, 0, 1456, 160);
    c.fillStyle = '#62727a'; c.fillRect(0, 0, 1456, 5);
    c.fillStyle = u.cable; c.fillRect(0, 0, 26, 160);
    c.font = "700 62px 'Encode Sans Variable'"; c.textBaseline = 'middle';
    c.fillStyle = '#fff'; c.fillText(u.label, 60, 84);
    c.fillStyle = '#14191c';
    for (let k = 0; k < 24; k++) c.fillRect(560 + (k % 12) * 46, k < 12 ? 24 : 88, 34, 40);
    for (let k = 0; k < 24; k++) { c.fillStyle = (k * 7 + i * 3) % 5 ? '#5bd17a' : '#2c373d'; c.fillRect(566 + (k % 12) * 46, k < 12 ? 68 : 132, 22, 9); }
    c.fillStyle = '#5bd17a'; c.beginPath(); c.arc(1210, 80, 15, 0, 7); c.fill();
    c.fillStyle = '#0c1113'; c.fillRect(1310, 34, 92, 92); c.strokeStyle = u.cable; c.lineWidth = 14; c.strokeRect(1310, 34, 92, 92);
    const map = new CanvasTexture(art);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const face = new Mesh(new PlaneGeometry(5.46, 0.6), new MeshBasicMaterial({ map }));
    face.position.z = 1.005;
    const unit = new Group();
    unit.add(box, face);
    unit.position.y = unitY(i);
    unit.userData.i = i;
    rack.add(unit);
    return unit;
  });
  scene.add(rack);

  // The packet.
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const dc = dot.getContext('2d')!;
  const halo = dc.createRadialGradient(32, 32, 2, 32, 32, 32);
  halo.addColorStop(0, '#fff'); halo.addColorStop(0.22, '#ffc800'); halo.addColorStop(0.3, '#ffc80088'); halo.addColorStop(1, '#ffc80000');
  dc.fillStyle = halo; dc.fillRect(0, 0, 64, 64);
  const glow = new CanvasTexture(dot);
  glow.colorSpace = SRGBColorSpace;
  const packet = Array.from({ length: 9 }, (_, i) => {
    const s = new Sprite(new SpriteMaterial({ map: glow, transparent: true, depthWrite: false, opacity: 1 - i / 9, fog: false }));
    s.scale.setScalar(0.5 - i * 0.04);
    scene.add(s);
    return s;
  });

  // The name, as points placed exactly where the heading sits on the page.
  const nameSkin = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uIn: { value: 0 }, uFlow: { value: 0 }, uPtr: { value: new Vector3(99, 99, 0) }, uHit: { value: new Vector3(0, 0, 9) }, uInk: { value: new Color() }, uSize: { value: 3 } },
    vertexShader: `attribute vec4 rnd; attribute vec3 tint; uniform float uTime,uIn,uFlow,uSize; uniform vec3 uPtr,uHit,uInk; varying vec3 vC; varying float vA;
      void main(){ vec3 p=position;
        float a=rnd.x*6.283; float g=smoothstep(rnd.y*.45,rnd.y*.45+.55,uIn);
        p=mix(vec3(cos(a)*(5.+rnd.z*9.),sin(a)*(4.+rnd.z*6.),rnd.w*9.-3.),p,g);
        p.xy+=vec2(sin(uTime*1.3+a),cos(uTime*1.1+a*2.))*.012;
        vec2 d=p.xy-uPtr.xy; float r=length(d); float f=smoothstep(1.5,0.,r)*g; p.xy+=normalize(d+.001)*f*.75; p.z+=f*(rnd.z*2.6-.5);
        vec2 h=p.xy-uHit.xy; float hr=length(h); float w=exp(-pow((hr-uHit.z*7.)*1.6,2.))*max(0.,1.-uHit.z*.8); p.xy+=normalize(h+.001)*w*.7; p.z+=w*1.6;
        float k=smoothstep(rnd.y*.5,rnd.y*.5+.5,uFlow); float s=a+k*7.;
        p=mix(p,vec3(cos(s)*(.5+rnd.z*1.6),sin(s)*(.5+rnd.z*1.6),-6.-rnd.w*16.),k);
        vA=min(1.,g*1.5)*(1.-smoothstep(.9,1.,uFlow)); vC=mix(uInk,tint,max(step(.86,rnd.w),max(f,k)));
        vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uSize*(12./max(1.,-m.z)); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord-.5); if(r>.5) discard; gl_FragColor=vec4(vC,vA*smoothstep(.5,.36,r));
      #include <colorspace_fragment>
      }`,
  });
  const name = new Points(new BufferGeometry(), nameSkin);
  name.frustumCulled = false;
  scene.add(name);

  let W = 1;
  let H = 1;
  let endZ = RACK_Z + 9;
  let shift = 0;
  let lift = 0;
  function spell() {
    const b = who.getBoundingClientRect();
    const v = view.getBoundingClientRect();
    const css = getComputedStyle(who);
    const art = document.createElement('canvas');
    art.width = Math.ceil(b.width) + 20;
    art.height = Math.ceil(b.height) + 20;
    const c = art.getContext('2d', { willReadFrequently: true })!;
    c.font = `800 ${css.fontSize} 'Encode Sans Variable'`;
    if ('letterSpacing' in c) c.letterSpacing = css.letterSpacing;
    c.fontStretch = 'expanded';
    c.textBaseline = 'middle';
    // Draw each word at its real place and width, so points and heading match.
    const node = who.firstChild!;
    const words = [...who.textContent!.matchAll(/\S+/g)].map((m) => {
      const r = document.createRange();
      r.setStart(node, m.index);
      r.setEnd(node, m.index + m[0].length);
      return { word: m[0], box: r.getBoundingClientRect() };
    });
    for (const { word, box } of words) {
      c.save();
      c.translate(box.left - b.left, box.top - b.top + box.height * 0.53);
      c.scale(box.width / c.measureText(word).width, 1);
      c.fillText(word, 0, 0);
      c.restore();
    }
    const px = c.getImageData(0, 0, art.width, art.height).data;
    const want = small ? 5200 : 15000;
    const inside: number[] = [];
    for (let y = 0; y < art.height; y++) for (let x = 0; x < art.width; x++) if (px[(y * art.width + x) * 4 + 3] > 130) inside.push(x, y);
    const total = inside.length / 2;
    const count = Math.min(want, total);
    const perPx = (2 * Math.tan((FOV * Math.PI) / 360) * 12) / H;
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 4).map(() => Math.random());
    const tint = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const k = Math.floor(((i + Math.random()) / count) * total) * 2;
      pos.set([(b.left - v.left + inside[k] - W / 2) * perPx, (H / 2 - (b.top - v.top + inside[k + 1])) * perPx, 0], i * 3);
      const col = new Color(units[i % units.length].cable);
      tint.set([col.r, col.g, col.b], i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('rnd', new BufferAttribute(rnd, 4));
    g.setAttribute('tint', new BufferAttribute(tint, 3));
    name.geometry.dispose();
    name.geometry = g;
    nameSkin.uniforms.uSize.value = clamp(Math.sqrt(total / count) * 1.5, 1.6, 5) * ratio;
  }

  const paper = document.documentElement;
  function paint() {
    const dark = paper.dataset.theme !== 'light';
    (scene.background as Color).set(dark ? '#12181b' : '#d9ddd8');
    scene.fog!.color.copy(scene.background as Color);
    ambient.intensity = dark ? 0.75 : 2.6;
    sun.intensity = dark ? 1.3 : 2;
    cabinetSkin.color.set(dark ? '#1d272c' : '#aab4b1');
    gridSkin.vertexColors = false;
    gridSkin.color.set(dark ? '#2a383f' : '#b5bdb8');
    gridSkin.needsUpdate = true;
    dustSkin.color.set(dark ? '#9fc3d6' : '#3a4348');
    nameSkin.uniforms.uInk.value.set(dark ? '#e9ede9' : '#14191c');
  }
  paint();
  new MutationObserver(() => { paint(); render(); }).observe(paper, { attributeFilter: ['data-theme'] });

  function size() {
    if (view.clientWidth === W && Math.abs(view.clientHeight - H) < 2) return;
    W = view.clientWidth;
    H = view.clientHeight;
    gl.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const wide = W >= 900;
    const half = Math.tan((FOV * Math.PI) / 360);
    // Leave room for the text panel: beside the rack on wide screens, under it on phones.
    const across = wide ? (W - 460) / W : 0.88;
    const down = wide ? 0.8 : 0.46;
    const far = Math.max(6.3 / (2 * half * camera.aspect * across), 6.2 / (2 * half * down));
    endZ = RACK_Z + 1 + far;
    shift = wide ? -((1 - across) / 2) * 2 * half * camera.aspect * far * 0.86 : 0;
    lift = wide ? 0 : -half * far * 0.4;
    spell();
  }

  // Input
  const mouse = new Vector2(9, 9);
  const lean = new Vector2();
  const look = new Vector2();
  const ray = new Raycaster();
  let hover = -1;
  let chosen = -1;
  let drag: { x: number; y: number; moved: number } | null = null;
  let p = 0;
  const inRoom = () => p > 0.88;
  function aim(e: PointerEvent) {
    const b = view.getBoundingClientRect();
    mouse.set(((e.clientX - b.left) / W) * 2 - 1, 1 - ((e.clientY - b.top) / H) * 2);
  }
  function pick() {
    if (!inRoom() || Math.abs(mouse.x) > 1) return -1;
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(faces)[0];
    return hit ? hit.object.parent!.userData.i : -1;
  }
  function setHover(i: number) {
    if (i === hover) return;
    hover = i;
    canvas.style.cursor = i < 0 ? '' : 'pointer';
    chips.forEach((c, k) => c.classList.toggle('on', k === i));
    info.textContent = i < 0 ? infoText : `${units[i].line}.`;
  }
  view.addEventListener('pointermove', (e) => {
    aim(e);
    if (drag) {
      drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
      look.x = clamp(look.x - (e.clientX - drag.x) * 0.003, -0.75, 0.75);
      look.y = clamp(look.y + (e.clientY - drag.y) * 0.002, -0.25, 0.35);
      drag.x = e.clientX; drag.y = e.clientY;
    } else if (e.target === canvas) setHover(pick());
  });
  view.addEventListener('pointerleave', () => { mouse.set(9, 9); setHover(-1); });
  canvas.addEventListener('pointerdown', (e) => {
    aim(e);
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    if (p < 0.1) { const at = worldAt(); nameSkin.uniforms.uHit.value.set(at.x, at.y, 0); }
  });
  addEventListener('pointerup', (e) => {
    if (drag && drag.moved < 8 && e.target === canvas) { const i = pick(); if (i >= 0) enter(i); }
    drag = null;
    if (e.pointerType !== 'mouse') mouse.set(9, 9);
  });
  addEventListener('pointercancel', () => { drag = null; mouse.set(9, 9); });
  chips.forEach((c, i) => {
    for (const t of ['pointerenter', 'focus']) c.addEventListener(t, () => setHover(i));
    for (const t of ['pointerleave', 'blur']) c.addEventListener(t, () => setHover(-1));
    c.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); enter(i); });
  });
  let diveT = 0;
  function enter(i: number) {
    if (chosen >= 0) return;
    chosen = i;
    dive.style.background = 'var(--floor)';
    setTimeout(() => { location.href = chips[i].href; }, 720);
  }
  addEventListener('pageshow', (e) => { if (e.persisted) { chosen = -1; diveT = 0; dive.style.opacity = '0'; wake(); } });

  // "Send a packet" plays the scroll for the visitor; any scroll of their own takes over.
  section.querySelector('.send')!.addEventListener('click', () => {
    const from = scrollY;
    const to = section.offsetTop + section.offsetHeight - innerHeight;
    const t0 = performance.now();
    let on = true;
    const stop = () => { on = false; };
    for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, stop, { once: true, passive: true });
    const go = (now: number) => {
      if (!on) return;
      const t = clamp((now - t0) / 6500);
      scrollTo({ top: from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  });

  const worldAt = () => {
    const v = new Vector3(mouse.x, mouse.y, 0.5).unproject(camera).sub(camera.position);
    return camera.position.clone().addScaledVector(v, -camera.position.z / v.z);
  };
  const along = new Vector3();
  const ahead = new Vector3();
  const target = new Vector3();
  function render() { gl.render(scene, camera); }

  let seen = true;
  let running = false;
  let before = 0;
  let born = 0;
  let slow = 0;
  function frame(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    born += dt;
    // Keep it smooth on weak graphics: draw fewer pixels.
    slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 30 && ratio > 0.8) { ratio *= 0.8; gl.setPixelRatio(ratio); gl.setSize(W, H, false); nameSkin.uniforms.uSize.value *= 0.8; slow = 0; }

    const want = clamp((scrollY - section.offsetTop) / Math.max(1, section.offsetHeight - innerHeight));
    p += (want - p) * Math.min(1, dt * 7);
    const s = ease(0.04, 0.9, p);
    const t = nameSkin.uniforms;
    t.uTime.value = flow.uniforms.uTime.value = born;
    t.uIn.value = clamp(born / 1.9);
    t.uFlow.value = clamp((p - 0.01) / 0.2);
    t.uHit.value.z += dt * 1.1;
    // Keep the cables clear of the opening text.
    flow.uniforms.uSide.value = W >= 900 ? 11 * (1 - ease(0.02, 0.2, p)) : 0;
    flow.uniforms.uHide.value = W >= 900 ? 0 : 1 - ease(0.06, 0.16, p);
    name.visible = p < 0.24;
    const text = 1 - ease(0.02, 0.1, p);
    intro.style.opacity = String(text);
    intro.style.visibility = text < 0.02 ? 'hidden' : 'visible';
    room.classList.toggle('on', p > 0.9 && chosen < 0);

    const end = ease(0.8, 1, p);
    path.getPointAt(s * 0.985, along);
    path.getPointAt(Math.min(1, s * 0.985 + 0.03), ahead);
    lean.lerp(Math.abs(mouse.x) > 1 ? new Vector2() : mouse, Math.min(1, dt * 4));
    if (!drag) look.multiplyScalar(1 - Math.min(1, dt * 0.9));
    if (p < 0.03) ahead.set(0, 0, -1);
    const orbit = look.x + lean.x * 0.07;
    const far = endZ - RACK_Z;
    const rest = new Vector3(shift + Math.sin(orbit) * far, lift + 0.05 + look.y * far + lean.y * 0.25, RACK_Z + Math.cos(orbit) * far);
    camera.position.copy(along).lerp(rest, end);
    target.copy(ahead).lerp(new Vector3(shift, lift, RACK_Z), end);
    if (chosen >= 0) {
      diveT = Math.min(1, diveT + dt / 0.7);
      const k = diveT ** 3;
      camera.position.lerp(new Vector3(-1.6, unitY(chosen), RACK_Z + 1.35), k);
      target.lerp(new Vector3(-1.6, unitY(chosen), RACK_Z), Math.min(1, k * 1.6));
      dive.style.opacity = String(ease(0.72, 1, diveT));
    }
    camera.up.set(Math.sin(s * 16) * 0.22 * ease(0.1, 0.25, p) * (1 - end), 1, 0);
    camera.lookAt(target);
    camera.updateMatrixWorld();

    if (p < 0.1 && Math.abs(mouse.x) <= 1 && camera.position.z > 1) t.uPtr.value.lerp(worldAt(), Math.min(1, dt * 12)); else t.uPtr.value.set(99, 99, 0);

    faces.forEach((f, i) => { const out = i === hover || i === chosen ? 0.55 : 0; f.position.z += (out - f.position.z) * Math.min(1, dt * 10); });

    const alive = ease(0.12, 0.2, p) * (1 - ease(0.93, 0.98, p));
    packet.forEach((b, i) => {
      b.visible = alive > 0.01;
      const lead = Math.min(1, s * 0.985 + 0.05 - i * 0.0035);
      path.getPointAt(lead, b.position);
      b.position.x += lean.x * 1.1 + Math.sin(born * 3 - i * 0.3) * 0.12;
      b.position.y += lean.y * 0.8 + Math.cos(born * 2.3 - i * 0.3) * 0.12 - 0.3;
      b.material.opacity = alive * (1 - i / 9);
    });
    render();
    if (seen && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (running || !seen || document.hidden) return; running = true; before = performance.now(); requestAnimationFrame(frame); }

  size();
  new ResizeObserver(size).observe(view);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(view);
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', () => { seen = false; section.classList.remove('ready'); fail(); });
  section.classList.add('ready');
  wake();
}
