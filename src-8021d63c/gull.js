/* Чайка-нахалка. 20 костей, все движения — код: каждая поза пишется в набор каналов, каналы плавно перетекают друг в друга.
   Крылья из трёх звеньев; сложенные — отдельные скорлупки на боках, подмена происходит за один взмах. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, min, max, abs, exp, atan2, hypot } = Math, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(977);
/* имя, место в позе привязки, родитель */
export const GULL_BONES = [['body', 0, .28, -.02, -1], ['neck1', 0, .335, .10, 0], ['neck2', 0, .40, .145, 1], ['head', 0, .455, .160, 2], ['jaw', 0, .470, .205, 3], ['tail', 0, .285, -.20, 0],
  ['wL1', .065, .350, .0, 0], ['wL2', .27, .362, .0, 6], ['wL3', .44, .362, -.01, 7], ['wR1', -.065, .350, .0, 0], ['wR2', -.27, .362, .0, 9], ['wR3', -.44, .362, -.01, 10],
  ['legL', .045, .20, -.005, 0], ['shinL', .045, .115, 0, 12], ['footL', .045, .016, 0, 13], ['legR', -.045, .20, -.005, 0], ['shinR', -.045, .115, 0, 15], ['footR', -.045, .016, 0, 16], ['foldL', .085, .34, .06, 0], ['foldR', -.085, .34, .06, 0]];
const EYE = { at: [.047, .492, .196], r: .0165, out: [.90, .10, .42] };
/* Каналы: y — подъём тела; p, r, w — тангаж, крен, рыск тела; n1 n2 h — шея и голова (+ вниз); hy hr — поворот и наклон головы; j — клюв; t — хвост;
   a1 a2 a3 — взмах плеча, локтя, кисти (+ вверх); s1 s2 s3 — отвод крыла назад; tw — разворот крыла (торможение); f — сложено; l k ft — бедро, колено, стопа; e — глаз: 0 прищур, 1 обычный, 2 шок */
const ZERO = { y: 0, z: 0, p: 0, r: 0, w: 0, n1: 0, n2: 0, h: 0, hy: 0, hr: 0, j: 0, t: 0, a1: 0, a2: 0, a3: 0, s1: 0, s2: 0, s3: 0, tw: 0, f: 0, l: 0, k: 0, ft: 0, ld: 0, e: .45, sx: 0 }, CH = Object.keys(ZERO);
export async function loadGull({ base = 'assets/gull/', renderer } = {}) {
  const gltf = await new GLTFLoader().loadAsync(base + 'gull.glb'); let src; gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
  const root = new THREE.Group(), rig = new THREE.Group(); root.name = 'gull'; root.add(rig); const mat = src.material; mat.metalness = 0; if (mat.map && renderer) mat.map.anisotropy = 4;
  const bones = GULL_BONES.map(b => { const o = new THREE.Bone(); o.name = b[0]; return o; }), B = Object.fromEntries(bones.map(b => [b.name, b])); GULL_BONES.forEach(([n, x, y, z, p], i) => { const q = p < 0 ? [0, 0, 0] : GULL_BONES[p].slice(1, 4); bones[i].position.set(x - q[0], y - q[1], z - q[2]); (p < 0 ? rig : bones[p]).add(bones[i]); });
  const mesh = new THREE.SkinnedMesh(src.geometry, mat); mesh.castShadow = true; mesh.frustumCulled = false; rig.add(mesh); rig.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  const beak = new THREE.Object3D(); beak.position.set(0, .468 - .455, .300 - .160); B.head.add(beak);
  /* глаза: жёлтый глаз, красное веко, чёрный зрачок отдельным шариком; прищур — створка */
  const em = new THREE.MeshPhysicalMaterial({ color: '#ffd23c', roughness: .2, clearcoat: 1, clearcoatRoughness: .05 }), wm = new THREE.MeshPhysicalMaterial({ color: '#fffbea', roughness: .2, clearcoat: 1, clearcoatRoughness: .05 }), pm = new THREE.MeshPhysicalMaterial({ color: '#0a0807', roughness: .12, clearcoat: 1, clearcoatRoughness: .04 }), gm = new THREE.MeshBasicMaterial({ color: '#ffffff' }), rm = new THREE.MeshStandardMaterial({ color: '#d9472a', roughness: .5 }), lm = new THREE.MeshStandardMaterial({ color: '#dfe0de', roughness: .75 });
  const eyes = [1, -1].map(s => { const h = new THREE.Object3D(), out = V(EYE.out[0] * s, EYE.out[1], EYE.out[2]).normalize(); h.position.set(EYE.at[0] * s - 0, EYE.at[1] - .455, EYE.at[2] - .160); h.quaternion.setFromUnitVectors(V(0, 0, 1), out); B.head.add(h);
    const r = EYE.r, ring = new THREE.Mesh(new THREE.TorusGeometry(r * .93, r * .16, 6, 16), rm), ball = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), em), pup = new THREE.Mesh(new THREE.SphereGeometry(r * .62, 12, 8), pm), gl = new THREE.Mesh(new THREE.SphereGeometry(r * .14, 6, 5), gm), lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.10, 14, 6, 0, PI * 2, 0, PI / 2), lm); ring.position.z = r * .22; pup.position.z = r * .50; pup.scale.z = .95; gl.position.set(-r * .26 * s, r * .34, r * .98); h.add(ring, ball, pup, gl, lid); return { h, ball, pup, gl, lid, s, ring }; });

  const C = { ...ZERO }, G = { ...ZERO }, S = { st: 'idle', t: 0, T: 0, act: null, fly: null, ph: 0, bank: 0, nod: 1.5, hy: 0, ht: 0, nxt: 1, flap: 1, vy: 0, anchor: null, stretch: 0 };
  const LOOP = { fly: 1, glide: 1, idle: 1, shock: 1 }, DUR = { land: .75, hop: .46, peck: 1.15, squawk: 1.35, takeoff: .7 };
  const v0 = V(), v1 = V(), v2 = V();
  function play(name, o = {}) { if (S.act) { S.act.res(name); S.act = null; } S.t = 0; if (LOOP[name]) { S.st = name; return Promise.resolve(name); } if (!DUR[name]) return Promise.resolve(null); return new Promise(res => { S.act = { n: name, d: o.dur || DUR[name], res, dir: o.dir ?? (rnd() - .5) * 1.2, len: o.len ?? .22, y0: root.position.y, p0: root.position.clone(), yaw0: root.rotation.y }; if (name === 'takeoff') S.st = 'fly'; if (name === 'land') S.st = 'idle'; }); }
  const wings = (A, ph, k = 1, tw = 0) => { const d = sin(ph), up = max(0, cos(ph)); G.f = 0; G.a1 = (.12 + A * .80 * d) * k; G.a2 = A * .50 * sin(ph - .85) - .12 - up * A * .38; G.a3 = A * .72 * sin(ph - 1.55) + .02 + up * A * .20; G.s1 = .02 - up * .16 * A; G.s2 = up * .42 * A; G.s3 = .06 + up * .70 * A; G.tw = tw - .22 * cos(ph) * A; G.y += -.030 * A * sin(ph - .4); };
  const air = () => { G.l = 1.35; G.k = -1.0; G.ft = 1.2; G.n1 = .85; G.n2 = -.05; G.h = -.68; G.p = .06; G.y = 0; };   // лапы под хвост, шея вытянута вперёд
  function pose(dt) {
    Object.assign(G, ZERO); const t = S.t += dt, T = S.T += dt; let sp = 9; S.nxt -= dt; if (S.nxt < 0) { S.nxt = .5 + rnd() * 1.6; S.hy = (rnd() - .5) * 1.7; if (rnd() < .3) S.hy *= .2; S.ht = (rnd() - .5) * .55; }
    if (S.st === 'fly') { S.ph += dt * PI * 2 * 3.5 * S.flap; air(); wings(.95, S.ph); }
    if (S.st === 'glide') { air(); G.a1 = .16 + .03 * sin(T * 1.9); G.a2 = -.10 + .02 * sin(T * 2.7); G.a3 = -.08 + .04 * sin(T * 2.3); G.s2 = .06; G.s3 = .16; G.hy = S.hy * .35; G.t = .05 * sin(T * 1.4); S.ph = 0; sp = 6; }
    if (S.st === 'idle') { G.f = 1; G.y = -.006 + .004 * sin(T * 2.2); G.hy = S.hy; G.hr = S.ht; G.p = -.05; G.t = .05 * sin(T * .7) + (sin(T * 1.13) > .97 ? .2 * sin(T * 40) : 0); G.h = .06; G.r = .02 * sin(T * .9); sp = 14; }
    if (S.st === 'shock') { const q = ss(0, .10, t); G.f = 1 - ss(0, .12, t) * .999 > .5 ? 1 : 0; G.a1 = .55 * q; G.a2 = -.55; G.a3 = .35; G.s1 = -.1; G.s2 = .75; G.s3 = .9; G.y = .022; G.n1 = -.30; G.n2 = -.16; G.h = .42; G.j = .55; G.p = -.12; G.e = 2; G.ld = .22; G.sx = .0035 * sin(T * 62); G.t = -.25; sp = 26; }
    const a = S.act; if (a) {
      const q = S.t / a.d, d = a.d;
      if (a.n === 'squawk') { const e = ss(0, .18, q) * ss(1, .82, q), c = abs(sin(q * PI * 3.5)); G.n1 = -.40 * e; G.n2 = -.35 * e; G.h = -.25 * e + .15 * c * e; G.j = (.25 + .65 * c) * e; G.hy = .25 * sin(q * 9) * e; G.e = .15; G.p = -.10 * e; G.y = .012 * c * e; sp = 22; }
      if (a.n === 'peck') { const e = ss(.10, .30, q) * ss(.86, .62, q), pull = ss(.40, .44, q) * ss(.66, .6, q) * sin(q * 60); G.p = .52 * e; G.n1 = .62 * e; G.n2 = .55 * e + .10 * pull; G.h = .20 * e; G.j = .55 * (ss(.18, .28, q) - ss(.33, .37, q)); G.hy = .22 * pull; G.hr = .3 * pull; G.y = -.035 * e; G.l = -.50 * e; G.t = -.2 * e; G.e = .5; sp = 20; }
      if (a.n === 'hop') { const u = cl((q - .22) / .56), cr = ss(0, .18, q) * ss(.30, .2, q) + ss(.78, .84, q) * ss(1, .86, q), e = u * u * (3 - 2 * u); G.f = 0; const op = sin(u * PI); G.f = op > .15 ? 0 : 1; G.a1 = .45 * op; G.a2 = -.5; G.s2 = .7; G.s3 = .9; G.a3 = .2; G.y = -.045 * cr; G.p = .12 * op; G.ft = .5 * op; G.k = -.35 * op; G.l = .3 * op; G.n1 = .2 * op; root.position.set(a.p0.x + sin(a.yaw0 + a.dir) * a.len * u, a.p0.y + sin(u * PI) * .13 + (a.dy || 0) * u, a.p0.z + cos(a.yaw0 + a.dir) * a.len * u); root.rotation.y = a.yaw0 + a.dir * e; if (S.anchor) S.anchor.copy(root.position); sp = 26; }
      if (a.n === 'takeoff') { const c = ss(0, .22, q) * ss(.42, .26, q); if (q < .26) { G.f = q < .12 ? 1 : 0; G.a1 = 1.15 * ss(.1, .26, q); G.a2 = .1; G.y = -.055 * c; G.p = .1; G.k = 0; G.l = 0; G.ft = 0; G.n1 = 0; G.h = 0; S.ph = PI * .5; } else { S.flap = 1.45; G.p = -.35 * ss(1, .5, q); G.l = 1.35 * ss(.4, 1, q); G.k = -1 * ss(.5, 1, q); } if (!S.fly) root.position.y = a.y0 + .55 * ss(.24, 1.05, q); sp = 24; }
      if (a.n === 'land') { const e = ss(.62, .2, q), c = ss(.15, .38, q) * ss(.75, .45, q); if (q < .42) { S.ph += dt * PI * 2 * 5; wings(.55, S.ph, 1, .55 * e); } else G.f = 1; G.p = -.42 * e; G.y = -.05 * c; G.l = -.45 * e; G.k = .1 * e; G.t = .45 * e; G.n1 = .2 * e; G.h = .2 * e; G.hy = 0; G.hr = 0; sp = 18; }
      if (S.t >= d) { const n = a.n; S.act = null; S.flap = 1; S.t = 0; if (n !== 'takeoff' && S.st !== 'shock') S.st = 'idle'; a.res(n); }
    }
    const f = S.fly; if (f) flight(f, dt), sp = 20;
    const e = 1 - exp(-dt * sp); for (const c of CH) C[c] += (G[c] - C[c]) * (c === 'f' ? 1 - exp(-dt * 30) : c === 'hy' || c === 'hr' ? 1 - exp(-dt * 24) : e);
  }
  /* Перелёт: кривая Эрмита, нос по скорости, крен от разворота, последняя четверть — торможение: тело встаёт, крылья чашей, лапы вперёд */
  function flyTo(to, sec = 2.2, o = {}) {
    if (S.fly) S.fly.res('cut'); if (S.act) { S.act.res('cut'); S.act = null; } const from = root.position.clone(), d = v0.subVectors(to, from), dist = d.length(), seated = S.st === 'idle' || S.st === 'shock', yaw = root.rotation.y; S.anchor = null; S.t = 0;
    const m0 = seated ? V(d.x * .5, 1.1 + dist * .35, d.z * .5) : V(sin(yaw) * dist * .95, .1, cos(yaw) * dist * .95), hd = o.yaw ?? null, hz = max(.4, hypot(d.x, d.z)), m1 = hd === null ? V(d.x * .55, -dist * .20 - .35, d.z * .55) : V(sin(hd) * hz * .7, -dist * .2 - .35, cos(hd) * hz * .7);
    if (o.arc) { m0.y += o.arc; m1.y -= o.arc; } S.st = 'fly'; return new Promise(res => { S.fly = { from, to: to.clone(), live: o.live ? to : null, m0, m1, t: 0, d: sec, res, seated, pv: m0.clone(), land: o.land !== false, dist }; });
  }
  const herm = (o, f, u) => { const a = u * u, b = a * u; return o.copy(f.from).multiplyScalar(2 * b - 3 * a + 1).addScaledVector(f.m0, b - 2 * a + u).addScaledVector(f.to, 3 * a - 2 * b).addScaledVector(f.m1, b - a); };
  function flight(f, dt) {
    f.t += dt; if (f.live) f.to.copy(f.live); const q = min(1, f.t / f.d), ease = f.land ? (x => x < .7 ? x * 1.12 : .784 + (1 - .784) * (1 - (1 - (x - .7) / .3) ** 1.75)) : (x => x), u = min(1, ease(q)); herm(v1, f, u); herm(v2, f, min(1, u + .02)); const vel = v0.subVectors(v2, v1); if (u < .985) f.pv.copy(vel);
    root.position.copy(v1); const h = hypot(f.pv.x, f.pv.z), yaw = atan2(f.pv.x, f.pv.z); let dy = yaw - root.rotation.y; dy = atan2(sin(dy), cos(dy)); const br = f.land ? ss(.66, .86, q) : 0, k = 1 - exp(-dt * (f.seated && q < .2 ? 5 : 9)); if (h > 1e-5) root.rotation.y += dy * k * (1 - br * .6); S.bank += (cl(-dy * k / max(dt, 1e-3) * .30, -.95, .95) * (1 - br) - S.bank) * (1 - exp(-dt * 5));
    const climb = f.pv.y / max(1e-5, h), start = f.seated ? ss(.22, .0, q) : 0, gl = f.dist > 3 && !start ? ss(.30, .42, q) * ss(.70, .62, q) : 0; air(); G.e = .45; S.ph += dt * PI * 2 * mix(3.7, 5.2, max(br, start)); const g0 = { ...G }; wings(mix(1, .8, br), S.ph, 1, .75 * br); if (gl > 0) { G.a1 = mix(G.a1, .20, gl); G.a2 = mix(G.a2, -.12, gl); G.a3 = mix(G.a3, -.06, gl); G.s1 = mix(G.s1, .04, gl); G.s2 = mix(G.s2, .08, gl); G.s3 = mix(G.s3, .2, gl); G.tw *= 1 - gl; G.y = mix(G.y, 0, gl); }
    G.p = mix(cl(-climb * .55, -.7, .5), -.78, br) - .5 * start; G.r = S.bank; G.l = mix(1.35, -.55, br); G.k = mix(-1, .15, br); G.ft = mix(1.2, .1, br); G.t = br * .55; G.n1 = mix(.85, .75, br); G.h = mix(-.68, .05, br) - G.p * .35; G.hr = -S.bank * .7; if (start) { G.l = mix(G.l, .1, start); G.k = mix(G.k, 0, start); }
    if (q >= 1) { const l = f.land; root.position.copy(f.to); S.fly = null; S.bank = 0; if (l) { S.anchor = f.live; const res = f.res; play('land'); res('landed'); } else { S.st = 'glide'; f.res('done'); } }
  }
  function perch(v) { if (S.fly) { S.fly.res('cut'); S.fly = null; } root.position.copy(v); S.anchor = v; if (S.st === 'fly' || S.st === 'glide') S.st = 'idle'; }
  function apply() {
    const c = C, fold = c.f; rig.position.set(c.sx, c.y, c.z); B.body.rotation.set(c.p, c.w, c.r, 'YXZ'); B.neck1.rotation.set(c.n1 - (fold > .5 ? c.p : 0) * .0, c.hy * .22, 0); B.neck2.rotation.set(c.n2, c.hy * .30, 0); B.head.rotation.set(c.h, c.hy * .55, c.hr, 'YXZ'); B.jaw.rotation.x = c.j; B.tail.rotation.set(-c.t, 0, 0);
    const wsc = cl((.62 - fold) / .5), fs = cl((fold - .35) / .5);
    for (const [s, a] of [[1, 'wL'], [-1, 'wR']]) { B[a + 1].rotation.set(c.tw * -.6, s * c.s1, s * c.a1, 'YZX'); B[a + 2].rotation.set(c.tw * -.25, s * c.s2 * 1.0, s * c.a2, 'YZX'); B[a + 3].rotation.set(0, s * c.s3, s * c.a3, 'YZX'); const k = max(.001, wsc * (.55 + .45 * wsc)); B[a + 1].scale.set(k, mix(.4, 1, wsc) * (wsc > 0 ? 1 : .001), mix(.6, 1, wsc) * (wsc > 0 ? 1 : .001)); }
    B.foldL.scale.setScalar(max(.001, fs)); B.foldR.scale.setScalar(max(.001, fs));
    const cr = -c.y; for (const [s, a] of [[1, 'L'], [-1, 'R']]) { const bend = cl(cr * 9, 0, .9) * (c.l < 1 ? 1 : 0); B['leg' + a].rotation.set(c.l - (c.l < .8 ? c.p : 0) - bend, 0, s * c.ld); B['shin' + a].rotation.set(c.k + bend * 1.9, 0, 0); B['foot' + a].rotation.set(c.ft - bend * .9 - (c.l < .8 ? c.k + c.l * .0 : 0), 0, -s * c.ld); }
    const k = 1 + .55 * cl(c.e - 1), sq = cl(1 - c.e); eyes.forEach(e => { e.ball.material = c.e > 1.4 ? wm : em; e.h.scale.setScalar(k); const p = mix(1, .42, cl(c.e - 1)); e.pup.scale.set(p, p, .95); e.pup.position.z = EYE.r * mix(.50, .78, cl(c.e - 1)); e.gl.visible = true; e.lid.rotation.set(-.12 - 1.1 * cl(c.e * .9), 0, e.s * -.32 * (1 - cl(c.e))); e.lid.visible = c.e < 1.3; });
  }
  let blink = 2;
  function update(dt) { dt = min(dt, .1); const n = max(1, Math.ceil(dt / .02)); for (let i = 0; i < n; i++) pose(dt / n); blink -= dt; if (blink < 0) blink = 1.6 + rnd() * 3; if (S.anchor && !S.fly && !(S.act && S.act.n === 'hop')) root.position.copy(S.anchor); apply(); if (blink < .12 && C.e < 1.3) eyes.forEach(e => { e.lid.rotation.x = .75; }); }
  Object.assign(C, ZERO, { f: 1 }); update(.016);
  return { root, update, play, flyTo, perch, beak, bones: B, mesh, get state() { return S.fly ? 'flyTo' : S.act ? S.act.n : S.st; }, S, C, DUR };
}
