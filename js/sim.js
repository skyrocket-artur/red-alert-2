// Симуляция без DOM и графики: детерминированный шаг 20 раз в секунду, состояние целиком в JSON.
(() => {
const AF = globalThis.AF, D = AF.D, TPS = 20, DT = 1 / TPS;
const hyp = Math.hypot, floor = Math.floor;
AF.TPS = TPS;
const angd = (a, b) => { let d = (b - a) % 6.283185307; if (d > Math.PI) d -= 6.283185307; if (d < -Math.PI) d += 6.283185307; return d; };
AF.angd = angd;

// ---------- карта ----------
// типы клеток: 0 земля, 1 вода, 2 скала, 3 дорога, 4 деревья, 5 песок/плита, 6 мост
class MapB {
  constructor(n, theme, seed) { this.n = n; this.theme = theme; this.s = seed; this.t = new Uint8Array(n * n); this.ore = new Float32Array(n * n); }
  r() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  set(x, z, v) { x |= 0; z |= 0; if (x >= 0 && z >= 0 && x < this.n && z < this.n) this.t[z * this.n + x] = v; }
  get(x, z) { return this.t[(z | 0) * this.n + (x | 0)]; }
  blob(cx, cz, r, v, rough = .35) {
    const p1 = this.r() * 6, p2 = this.r() * 6;
    for (let z = cz - r * 1.5; z <= cz + r * 1.5; z++) for (let x = cx - r * 1.5; x <= cx + r * 1.5; x++) {
      const a = Math.atan2(z - cz, x - cx), rr = r * (1 + rough * (.6 * Math.sin(a * 3 + p1) + .4 * Math.sin(a * 5 + p2)));
      if (hyp(x - cx, z - cz) <= rr) this.set(Math.round(x), Math.round(z), v);
    }
  }
  rect(x0, z0, x1, z1, v) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, z, v); }
  line(pts, w, v, wob = 0) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.ceil(hyp(x1 - x0, z1 - z0) * 2);
      for (let k = 0; k <= L; k++) {
        const t = k / L, o = wob * Math.sin(t * 7 + i * 2), x = x0 + (x1 - x0) * t + o, z = z0 + (z1 - z0) * t + o * .7;
        for (let a = -w; a <= w; a += .5) for (let b = -w; b <= w; b += .5) if (a * a + b * b <= w * w) this.set(Math.floor(x + a), Math.floor(z + b), v);
      }
    }
  }
  bridge(x0, z0, x1, z1) { this.rect(x0, z0, x1, z1, 6); }
  field(cx, cz, r, a = 700) {
    for (let z = cz - r; z <= cz + r; z++) for (let x = cx - r; x <= cx + r; x++) {
      const d = hyp(x - cx, z - cz); if (d > r + .3 || x < 1 || z < 1 || x >= this.n - 1 || z >= this.n - 1) continue;
      const i = z * this.n + x; if (this.t[i] === 1 || this.t[i] === 2 || this.t[i] === 6) continue;
      this.t[i] = 0; this.ore[i] = a * (1.15 - .5 * d / r) * (.8 + this.r() * .4);
    }
  }
  trees(cx, cz, r, dens) { for (let i = 0; i < r * r * 3 * dens; i++) { const a = this.r() * 6.28, d = Math.sqrt(this.r()) * r, x = cx + Math.cos(a) * d | 0, z = cz + Math.sin(a) * d | 0; if (x > 0 && z > 0 && x < this.n - 1 && z < this.n - 1 && this.get(x, z) === 0 && !this.ore[z * this.n + x]) this.set(x, z, 4); } }
  scatter(num, r, v) { for (let i = 0; i < num; i++) { const x = 3 + this.r() * (this.n - 6), z = 3 + this.r() * (this.n - 6); if (this.get(x, z) === 0) this.blob(x | 0, z | 0, r * (.6 + this.r() * .8), v); } }
  clear(cx, cz, r) { for (let z = cz - r; z <= cz + r; z++) for (let x = cx - r; x <= cx + r; x++) if (hyp(x - cx, z - cz) <= r) { const v = this.get(x, z); if (v === 2 || v === 4 || v === 1) this.set(x, z, 0); } }
  border(v = 2) { const n = this.n; for (let i = 0; i < n; i++) for (const k of [0, n - 1]) { if (this.get(i, k) !== 3) this.set(i, k, v); if (this.get(k, i) !== 3) this.set(k, i, v); } }
}
AF.MapB = MapB;
const BLOCK = [0, 1, 1, 0, 1, 0, 0];

class Game {
  constructor(m, opt = {}) {
    this.m = m; this.opt = opt; this.n = m.size; this.ev = [];
    const mb = this.map = new MapB(m.size, m.theme, m.seed || 7); m.map(mb);
    const N = this.n * this.n;
    this.occ = new Int32Array(N); this.oreM = Float32Array.from(mb.ore); this.ore = Float32Array.from(mb.ore);
    this.vis = new Uint8Array(N); this.exp = new Uint8Array(N); this.fields = new Map(); this.byId = new Map();
    this.oreV = 1; this.navV = 1; this.visV = 1;
    this.S = { tick: 0, seed: (m.seed || 7) * 31 + 5, nid: 1, ents: [], pl: {}, proj: [], fx: [], timers: [], ms: {}, obj: {}, crates: [], over: 0, diff: opt.diff ?? 1, stat: { kills: 0, lost: 0, mined: 0, built: 0 } };
    this.hash = []; this.hw = Math.ceil(this.n / 4);
    if (!opt.load) {
      this.addPlayer(9, { team: -1, fac: 'L', name: 'Нейтральные' });
      (m.obj || []).forEach(o => this.S.obj[o.k] = o.hid ? -1 : 0);
      m.setup(this); this.power(); this.vision();
    } else this.restore(opt.load);
  }
  // ---------- сохранение ----------
  save() { return { v: 2, S: this.S, ore: Array.from(this.ore, x => Math.round(x)), exp: Array.from(this.exp).join('') }; }
  restore(s) {
    this.S = s.S; this.ore = Float32Array.from(s.ore); for (let i = 0; i < s.exp.length; i++) this.exp[i] = +s.exp[i];
    if (s.v < 2) for (const e of this.S.ents) for (const q of [e, ...(e.gar || [])]) { const m = q.b ? D.pace.bhp : D.pace.hp; q.hp *= m; q.mhp *= m; } // старые сохранения
    for (const e of this.S.ents) { this.byId.set(e.id, e); if (e.b) this.stamp(e, e.id); }
    this.power(); this.vision();
  }
  rnd() { const S = this.S; S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  addPlayer(id, o) {
    const p = { id, team: id, fac: 'L', money: 0, pwr: 0, use: 0, low: 0, q: { bld: [], def: [], inf: [], veh: [] }, pw: { scan: 0, para: 0, sup: 0 }, ban: [], mods: {}, ...o };
    this.S.pl[id] = p; return p;
  }
  pl(id) { return this.S.pl[id]; }
  ent(id) { return id ? this.byId.get(id) : undefined; }
  def(e) { return e.b ? D.b[e.k] : D.u[e.k]; }
  foe(a, b) { const p = this.S.pl[a], q = this.S.pl[b]; return p.team !== q.team && p.team >= 0 && q.team >= 0; }
  idx(x, z) { return floor(z) * this.n + floor(x); }
  inb(x, z) { return x >= 0 && z >= 0 && x < this.n && z < this.n; }
  blocked(x, z) { x = floor(x); z = floor(z); if (x < 0 || z < 0 || x >= this.n || z >= this.n) return true; const i = z * this.n + x; return !!(BLOCK[this.map.t[i]] || this.occ[i]); }
  bi(i) { return !!(BLOCK[this.map.t[i]] || this.occ[i]); }

  // ---------- создание ----------
  unit(k, o, x, z, ex = {}) {
    const d = D.u[k], p = this.pl(o), S = this.S; let hp = d.hp;
    if (p.mods.armor && d.cl !== 'i') hp *= 1.15;
    if (o === 0) hp *= D.diff[S.diff].hp;
    if (!d.air) { const c = this.freeNear(x, z); x = c[0]; z = c[1]; }
    const e = { id: S.nid++, k, o, x, z, hp, mhp: hp, a: .8, ta: .8, cd: 0, tg: 0, ord: null, xp: 0, rk: 0, wt: 0, st: 0, hx: x, hz: z, cl: d.cl, ...ex };
    if (d.harv) { e.hs = 'seek'; e.cargo = 0; }
    if (p.mods.vet && d.cl === 'i') { e.rk = Math.max(e.rk, 1); e.xp = 400; }
    S.ents.push(e); this.byId.set(e.id, e); return e;
  }
  squad(o, x, z, list, ex) { const out = []; let i = 0; for (const [k, c] of Object.entries(list)) for (let j = 0; j < c; j++) { const a = i * 2.4, r = .75 * Math.sqrt(i++); out.push(this.unit(k, o, x + Math.cos(a) * r, z + Math.sin(a) * r, ex && { ...ex })); } return out; }
  stamp(e, v) { const d = D.b[e.k]; for (let z = 0; z < d.h; z++) for (let x = 0; x < d.w; x++) this.occ[(e.cz + z) * this.n + e.cx + x] = v; this.fields.clear(); this.navV++; }
  bld(k, o, cx, cz, ex = {}) {
    const d = D.b[k], p = this.pl(o), S = this.S; let hp = d.hp;
    if (p.mods.walls) hp *= 1.25; if (o === 0) hp *= D.diff[S.diff].hp;
    const e = { id: S.nid++, b: 1, k, o, fac: ex.fac || p.fac, cx, cz, x: cx + d.w / 2, z: cz + d.h / 2, hp, mhp: hp, a: .8, ta: .8, cd: 0, tg: 0, cl: 'b', xp: 0, rk: 0, t0: S.tick, bt: ex.now ? 1 : 0, ...ex };
    if (d.gar) e.gar = [];
    S.ents.push(e); this.byId.set(e.id, e); this.stamp(e, e.id);
    for (let i = 0; i < d.w * d.h; i++) { const c = (cz + (i / d.w | 0)) * this.n + cx + i % d.w; if (this.ore[c]) { this.ore[c] = 0; this.oreM[c] = 0; this.oreV++; } }
    return e;
  }
  base(o, cx, cz, list) { // предзаданная база: k, dx, dz
    const p = this.pl(o), out = {};
    for (const [k, dx, dz] of list) { const e = this.bld(k, o, cx + dx, cz + dz, { now: 1 }); out[k] = out[k] || e; if (k === 'ref') this.unit('harv', o, e.x, e.cz + 3); if (p.ai) p.ai.plan.push([k, cx + dx, cz + dz]); }
    return out;
  }
  freeNear(x, z, r0 = 0) {
    if (!this.blocked(x, z)) return [x, z];
    for (let r = 1; r < 14; r++) for (let i = 0; i < r * 8; i++) { const a = i / (r * 8) * 6.283 + .8, X = floor(x + Math.cos(a) * r) + .5, Z = floor(z + Math.sin(a) * r) + .5; if (!this.blocked(X, Z)) return [X, Z]; }
    return [x, z];
  }

  // ---------- навигация: поле расстояний от цели ----------
  field(key, seeds) {
    let f = this.fields.get(key); if (f) { this.fields.delete(key); this.fields.set(key, f); return f; }
    const n = this.n, d = new Uint16Array(n * n).fill(65535), B = Array.from({ length: 16 }, () => []); let cnt = 0;
    for (const s of seeds) { d[s] = 0; B[0].push(s); cnt++; }
    for (let c = 0; cnt > 0; c++) {
      const q = B[c & 15];
      for (let h = 0; h < q.length; h++) {
        const i = q[h]; cnt--; if (d[i] !== c) continue;
        const x = i % n, z = i / n | 0;
        for (let k = 0; k < 8; k++) {
          const dx = DX[k], dz = DZ[k], X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= n || Z >= n) continue;
          const j = Z * n + X; if (this.bi(j)) continue;
          if (k > 3 && (this.bi(z * n + X) || this.bi(Z * n + x)) && c > 0) continue;
          let w = k > 3 ? 7 : 5; if ((X > 0 && this.bi(j - 1)) || (X < n - 1 && this.bi(j + 1)) || (Z > 0 && this.bi(j - n)) || (Z < n - 1 && this.bi(j + n))) w += 3;
          if (c + w < d[j]) { d[j] = c + w; B[(c + w) & 15].push(j); cnt++; }
        }
      }
      B[c & 15] = [];
    }
    this.fields.set(key, d); if (this.fields.size > 48) this.fields.delete(this.fields.keys().next().value);
    return d;
  }
  fieldTo(x, z) { const c = this.freeNear(x, z), i = this.idx(c[0], c[1]); return this.field('c' + i, [i]); }
  fieldB(b) { const d = D.b[b.k], s = []; for (let z = 0; z < d.h; z++) for (let x = 0; x < d.w; x++) s.push((b.cz + z) * this.n + b.cx + x); return this.field('b' + b.id, s); }
  clear(x0, z0, x1, z1) {
    const dx = x1 - x0, dz = z1 - z0, L = hyp(dx, dz); if (L < .01) return true; const px = -dz / L * .3, pz = dx / L * .3, m = Math.ceil(L / .4);
    for (let i = 1; i <= m; i++) { const t = i / m, x = x0 + dx * t, z = z0 + dz * t; if (this.blocked(x + px, z + pz) || this.blocked(x - px, z - pz)) return false; } return true;
  }
  descend(f, e) {
    const n = this.n; let x = floor(e.x), z = floor(e.z), i = z * n + x, bx = 0, bz = 0, ok = 0;
    for (let s = 0; s < 9; s++) {
      let best = f[i], bj = -1;
      for (let k = 0; k < 8; k++) { const X = x + DX[k], Z = z + DZ[k]; if (X < 0 || Z < 0 || X >= n || Z >= n) continue; const j = Z * n + X; if (this.bi(j)) continue; if (k > 3 && (this.bi(z * n + X) || this.bi(Z * n + x)) && !this.bi(i)) continue; if (f[j] < best) { best = f[j]; bj = j; } }
      if (bj < 0) break; i = bj; x = i % n; z = i / n | 0;
      if (s > 0 && !this.clear(e.x, e.z, x + .5, z + .5)) break; bx = x + .5; bz = z + .5; ok = 1;
    }
    return ok ? [bx, bz] : null;
  }
  // шаг к точке; bldg = здание-цель. true = пришли или дороги нет
  go(e, x, z, b) {
    const d = D.u[e.k], S = this.S; let dx = x - e.x, dz = z - e.z; const dist = hyp(dx, dz);
    if (dist < (d.air ? .3 : .22)) return true;
    if (!d.air) {
      if (S.tick >= e.wt || hyp(e.wx - e.x, e.wz - e.z) < .3) {
        if (!b && dist < 14 && this.clear(e.x, e.z, x, z)) { e.wx = x; e.wz = z; }
        else { const f = b ? this.fieldB(b) : this.fieldTo(x, z), w = this.descend(f, e); if (!w) { e.wt = S.tick + 20; return true; } e.wx = w[0]; e.wz = w[1]; }
        e.wt = S.tick + 6 + e.id % 4;
      }
      dx = e.wx - e.x; dz = e.wz - e.z;
    }
    const L = hyp(dx, dz) || 1, want = Math.atan2(dx, dz), df = angd(e.a, want); let sp = d.s * DT;
    if (this.pl(e.o).mods.harv && d.harv) sp *= 1.3; if (!d.air && this.map.t[this.idx(e.x, e.z)] === 3) sp *= 1.15;
    const tr = (e.cl === 'i' ? .5 : d.air ? .16 : d.big ? .06 : .2); e.a += Math.max(-tr, Math.min(tr, df));
    const al = Math.abs(df); if (al > 1.1 && e.cl !== 'i') sp *= .12; else if (al > .5) sp *= .6;
    sp = Math.min(sp, L); this.shift(e, dx / L * sp, dz / L * sp); e.mv = S.tick;
    // застрял: небольшой рывок в сторону
    if (S.tick % 20 === e.id % 20) { const m = hyp(e.x - (e.px ?? -9), e.z - (e.pz ?? -9)); e.px = e.x; e.pz = e.z; if (m < d.s * .15 && !d.air) { e.st++; if (e.st > 1 && dist < 3) { e.st = 0; return true; } if (e.st > 2) { const a = this.rnd() * 6.28; this.shift(e, Math.cos(a) * .3, Math.sin(a) * .3); e.wt = 0; } if (e.st > 14) { e.st = 0; return true; } } else e.st = 0; }
    return false;
  }
  shift(e, dx, dz) {
    if (D.u[e.k].air) { e.x = Math.max(1, Math.min(this.n - 1, e.x + dx)); e.z = Math.max(1, Math.min(this.n - 1, e.z + dz)); return; }
    const inside = this.blocked(e.x, e.z);
    if (inside || !this.blocked(e.x + dx, e.z + dz)) { e.x += dx; e.z += dz; }
    else if (!this.blocked(e.x + dx, e.z)) e.x += dx; else if (!this.blocked(e.x, e.z + dz)) e.z += dz;
    e.x = Math.max(.5, Math.min(this.n - .5, e.x)); e.z = Math.max(.5, Math.min(this.n - .5, e.z));
  }

  // ---------- поиск рядом ----------
  rehash() { const H = this.hash; H.length = this.hw * this.hw; for (let i = 0; i < H.length; i++) if (H[i]) H[i].length = 0; else H[i] = []; for (const e of this.S.ents) if (!e.in) H[(e.z >> 2) * this.hw + (e.x >> 2)]?.push(e); }
  near(x, z, r, f) { const w = this.hw, R = r + 1.6, x0 = Math.max(0, (x - R) >> 2), x1 = Math.min(w - 1, (x + R) >> 2), z0 = Math.max(0, (z - R) >> 2), z1 = Math.min(w - 1, (z + R) >> 2); for (let a = z0; a <= z1; a++) for (let b = x0; b <= x1; b++) for (const e of this.hash[a * w + b]) if (e.hp > 0 && this.gap(x, z, e) <= r) f(e); }
  gap(x, z, e) { if (!e.b) return Math.max(0, hyp(x - e.x, z - e.z) - (e.k === 'lev' ? 1.2 : 0)); const d = D.b[e.k]; return hyp(Math.max(0, Math.abs(x - e.x) - d.w / 2), Math.max(0, Math.abs(z - e.z) - d.h / 2)); }
  seen(e) { if (e.b) { const d = D.b[e.k]; for (let z = 0; z < d.h; z++) for (let x = 0; x < d.w; x++) if (this.vis[(e.cz + z) * this.n + e.cx + x]) return true; return false; } return !!this.vis[this.idx(e.x, e.z)]; }
  weapon(e) { const d = this.def(e), w = d.w || d.w2; return typeof w === 'string' ? D.w[w] : (e.b && d.w2 ? D.w[d.w2] : null); }
  hidden(t, e) { return t.k === 'hero' && t.o !== e.o && this.S.tick - (t.mv || 0) > 25 && this.S.tick - (t.ft || 0) > 40 && hyp(t.x - e.x, t.z - e.z) > 2; }
  acquire(e, w, r) {
    let best = null, bs = 1e9;
    this.near(e.x, e.z, r, t => {
      if (t === e || !this.foe(e.o, t.o)) return; const v = w.v[t.cl]; if (!v) return;
      if (t.o === 9 || t.imm || this.hidden(t, e)) return; const g = this.gap(e.x, e.z, t); if (w.min && g < w.min) return;
      const armed = t.b ? !!D.b[t.k].w2 || t.gar : !!D.u[t.k].w; let s = g / r + (armed ? 0 : 1.2) + (1 - Math.min(1, v)) * 1.1 + t.hp / t.mhp * .3; if (t.b && !armed) s += 1;
      if (s < bs) { bs = s; best = t; }
    }); return best;
  }

  // ---------- урон ----------
  hurt(t, dmg, by, w) {
    if (t.hp <= 0) return; const v = w ? w.v[t.cl] || 0 : 1; let d = dmg * v; if (!d) return;
    if (by) d *= 1 + .25 * (by.rk || 0); d *= 1 - .15 * (t.rk || 0);
    t.hp -= d; t.ht = this.S.tick; const S = this.S, p = this.pl(t.o);
    if (by && by.hp > 0) {
      const D0 = this.def(t);
      if (D0.harv && (!t.flee || t.flee < S.tick)) { t.flee = S.tick + 160; if (t.oc != null) t.bad = [t.oc, S.tick + 900]; if (t.o === 0) this.note('harv', 'Сборщик под огнём, отступает', t.x, t.z); }
      else if (!t.b && !t.ord && !t.tg && D0.w && this.weapon(t).v[by.cl] && this.foe(t.o, by.o)) t.tg = by.id;
      if (p.ai && S.tick - (p.ai.al || -999) > 60) { p.ai.al = S.tick; if (t.b || D0.harv) this.aiDefend(p, by); }
      if (t.o === 0 && t.b && D.b[t.k].cat !== 'x' || t.o === 0 && t.k === 'yard') this.note('base', 'База атакована', t.x, t.z);
    }
    if (t.hp <= 0) {
      if (t.imm) { t.hp = 1; return; }
      if (by && by.hp > 0 && this.foe(by.o, t.o)) { const c = this.def(t).c || 100; by.xp += c; const need = Math.max(500, (this.def(by).c || 400) * 1.6); const r = by.xp >= need * 3 ? 2 : by.xp >= need ? 1 : 0; if (r > by.rk && !by.b) { by.rk = r; by.hp = Math.min(by.mhp, by.hp + by.mhp * .3); this.ev.push({ t: 'rank', x: by.x, z: by.z, o: by.o }); } if (by.o === 0) S.stat.kills++; }
      if (t.o === 0) S.stat.lost++;
      this.ev.push({ t: 'die', k: t.k, b: t.b, x: t.x, z: t.z, cl: t.cl, o: t.o, id: t.id });
      if (t.b) { this.stamp(t, 0); if (t.gar) { const g = t.gar; t.gar = []; for (const u of g) this.eject(t, u, .6); } }
      if (t.drop) this.crate(t.x, t.z, t.drop);
      this.m.die?.(this, t, by);
    }
  }
  splash(x, z, r, dmg, by, w, o) { const L = []; this.near(x, z, r, t => { if (t.o === o || (this.pl(t.o).team === this.pl(o).team)) return; if (t.cl === 'a' && !w.v.a) return; L.push(t); }); for (const t of L) this.hurt(t, dmg * (1 - .55 * this.gap(x, z, t) / r), by, w); }
  note(k, text, x, z) { const S = this.S, l = S.nt || (S.nt = {}); if (S.tick - (l[k] ?? -9999) < 300) return; l[k] = S.tick; this.ev.push({ t: 'note', k, text, x, z }); }

  fire(e, t, w, from) {
    const S = this.S, ex = from || e; e.ft = S.tick; ex.cd = w.cd * (e.rk > 1 ? .85 : 1);
    const n = w.n || 1;
    this.ev.push({ t: 'fire', k: w.t, id: ex.id, x: ex.x, z: ex.z, tx: t.x, tz: t.z, ta: t.cl === 'a', n, big: w.d > 80 });
    if (w.t === 'rail') {
      const dx = t.x - e.x, dz = t.z - e.z, L = hyp(dx, dz) || 1, hit = []; this.near(e.x + dx / 2, e.z + dz / 2, L / 2 + 1.5, q => { if (!this.foe(e.o, q.o)) return; const px = q.x - e.x, pz = q.z - e.z, al = (px * dx + pz * dz) / L, pe = Math.abs(px * dz - pz * dx) / L; if (q === t || al > 0 && al < L + 1.5 && pe < (q.b ? .9 : .5)) hit.push(q); });
      for (const q of hit) this.hurt(q, w.d * (q === t ? 1 : .6), e, w);
    } else if (!w.sp) { if (w.sl) { this.hurt(t, w.d, e, w); this.splash(t.x, t.z, w.sl, w.d * .4, e, w, e.o); } else this.hurt(t, w.d, e, w); }
    else for (let i = 0; i < n; i++) { const j = n > 1 ? .8 : w.t === 'mortar' ? .5 : 0; S.proj.push({ id: S.nid++, k: w.t, x: ex.x, z: ex.z, sx: ex.x, sz: ex.z, tx: t.x + (this.rnd() - .5) * j, tz: t.z + (this.rnd() - .5) * j, tg: w.t === 'mortar' ? 0 : t.id, by: e.id, o: e.o, w: e.gw || this.wk(e, w), dl: i * 3, ta: t.cl === 'a', sa: ex.cl === 'a' }); }
  }
  wk(e, w) { for (const k in D.w) if (D.w[k] === w) return k; }
  projs() {
    const S = this.S, P = S.proj; let j = 0;
    for (const p of P) {
      if (p.dl > 0) { p.dl--; P[j++] = p; continue; }
      const w = D.w[p.w], t = this.ent(p.tg); if (t && t.hp > 0) { p.tx = t.x; p.tz = t.z; }
      const dx = p.tx - p.x, dz = p.tz - p.z, L = hyp(dx, dz), s = w.sp * DT;
      if (L <= s + .1) { const by = this.ent(p.by); if (t && t.hp > 0) this.hurt(t, w.d, by, w); if (w.sl) { this.near(p.tx, p.tz, w.sl, q => { if (q !== t && this.foe(p.o, q.o) && !!(q.cl === 'a') === !!p.ta) this.hurt(q, w.d * (1 - .55 * this.gap(p.tx, p.tz, q) / w.sl) * (t ? .7 : 1), by, w); }); } this.ev.push({ t: 'hit', k: p.k, x: p.tx, z: p.tz, a: p.ta, big: w.sl > 1.2 }); continue; }
      p.x += dx / L * s; p.z += dz / L * s; P[j++] = p;
    } P.length = j;
  }

  // ---------- поведение юнитов ----------
  engage(e, t, w, d) {
    const g = this.gap(e.x, e.z, t), rr = w.r + (e.rk > 1 ? .5 : 0);
    const want = Math.atan2(t.x - e.x, t.z - e.z);
    if (g > rr || (w.min && g < w.min)) {
      if (w.min && g < w.min) { const L = hyp(t.x - e.x, t.z - e.z) || 1; this.go(e, e.x - (t.x - e.x) / L * 2, e.z - (t.z - e.z) / L * 2); }
      else if (t.b && !d.air) this.go(e, t.x, t.z, t); else { if (!e.cw || this.S.tick - e.cw[2] > 14) e.cw = [t.x, t.z, this.S.tick]; this.go(e, e.cw[0], e.cw[1]); }
      this.aim(e, want, d); return;
    }
    if (d.air && this.S.tick % 40 === e.id % 40) { /* кружит */ }
    if (this.aim(e, want, d) && e.cd <= 0) this.fire(e, t, w);
  }
  aim(e, want, d) {
    if (d.tur || e.b) { const df = angd(e.ta, want), s = d.big ? .08 : .22; e.ta += Math.max(-s, Math.min(s, df)); return Math.abs(df) < .25; }
    if (e.mv === this.S.tick) return false;
    const df = angd(e.a, want), s = e.cl === 'i' ? .6 : .2; e.a += Math.max(-s, Math.min(s, df)); return Math.abs(df) < .25;
  }
  valid(e, t, w) { return t && t.hp > 0 && !t.in && this.foe(e.o, t.o) && w.v[t.cl] && !this.hidden(t, e); }
  upUnit(e) {
    const S = this.S, d = D.u[e.k], w = d.w ? D.w[d.w] : null, p = this.pl(e.o), o = e.ord;
    if (e.cd > 0) e.cd -= DT;
    if (S.tick % 20 === e.id % 20 && e.hp < e.mhp) { let h = (d.regen || 0) + (e.rk > 1 ? e.mhp * .012 : 0); if (p.mods.med && e.cl !== 'i') h += e.mhp * .006; if (e.cl === 'i' && p.clin) h += 4; if (h) e.hp = Math.min(e.mhp, e.hp + h); }
    if (w && S.tick % 8 === e.id % 8) {
      const cur = this.ent(e.tg); const free = !o || o.t === 'amove' || (o.t === 'move' && d.tur);
      if (free) { const chase = o && o.t === 'move' ? w.r : Math.max(w.r + 1.5, d.sight); if (!this.valid(e, cur, w) || this.gap(e.x, e.z, cur) > chase + 2.5 || S.tick % 40 === e.id % 40) { const t = this.acquire(e, w, chase); e.tg = t ? t.id : (this.valid(e, cur, w) && this.gap(e.x, e.z, cur) < chase + 4 && !(o && o.t === 'move') ? cur.id : 0); } }
    }
    if (d.crush && e.mv === S.tick - 1 && S.tick % 4 === 0) this.near(e.x, e.z, .5, t => { if (t.cl === 'i' && this.foe(e.o, t.o) && !D.u[t.k].hero) this.hurt(t, 400, e); });
    if (d.heal && S.tick % 10 === e.id % 10) { let m = null, mr = .99; this.near(e.x, e.z, 5, t => { if (t !== e && t.cl !== 'i' && !t.b && this.pl(t.o).team === p.team && t.hp / t.mhp < mr) { mr = t.hp / t.mhp; m = t; } }); if (m) { m.hp = Math.min(m.mhp, m.hp + d.heal * .5); this.ev.push({ t: 'heal', x: m.x, z: m.z, fx: e.x, fz: e.z }); if (!o && this.gap(e.x, e.z, m) > 3) this.go(e, m.x, m.z); } }
    if (d.harv && (!o || o.t === 'harv')) return this.harv(e, d, p);
    if (!o) {
      const t = this.ent(e.tg);
      if (w && this.valid(e, t, w)) { if (hyp(e.x - e.hx, e.z - e.hz) < 8 || this.gap(e.x, e.z, t) <= w.r) this.engage(e, t, w, d); else { e.tg = 0; e.ord = { t: 'move', x: e.hx, z: e.hz }; } }
      else if (d.tur) { const df = angd(e.ta, e.a); e.ta += Math.max(-.1, Math.min(.1, df)); }
      return;
    }
    const t = this.ent(o.id);
    if (o.t === 'move') { if (w && d.tur && this.valid(e, this.ent(e.tg), w)) { const q = this.ent(e.tg); if (this.gap(e.x, e.z, q) <= w.r) { if (this.aim(e, Math.atan2(q.x - e.x, q.z - e.z), d) && e.cd <= 0) this.fire(e, q, w); } } else if (d.tur) e.ta += Math.max(-.12, Math.min(.12, angd(e.ta, e.a))); if (this.go(e, o.x, o.z)) this.done(e); }
    else if (o.t === 'amove') { const q = this.ent(e.tg); if (w && this.valid(e, q, w)) this.engage(e, q, w, d); else { if (d.tur) e.ta += Math.max(-.12, Math.min(.12, angd(e.ta, e.a))); if (this.go(e, o.x, o.z)) this.done(e); } }
    else if (o.t === 'atk') { if (!w || !t || t.hp <= 0 || t.in || !w.v[t.cl] || (!this.foe(e.o, t.o) && !o.f)) return this.done(e); e.tg = t.id; this.engage(e, t, w, d); }
    else if (o.t === 'cap') { if (!t || t.hp <= 0) return this.done(e); const own = this.pl(t.o).team === p.team; if (own && t.hp >= t.mhp * .99) return this.done(e); if (this.gap(e.x, e.z, t) < 1) return this.capture(e, t, own); if (this.go(e, t.x, t.z, t) && this.gap(e.x, e.z, t) > 1.2) this.done(e); }
    else if (o.t === 'enter') { if (!t || t.hp <= 0 || t.gar.length >= D.b[t.k].gar || (t.gar.length && t.o !== e.o) || (!t.gar.length && t.o !== 9)) return this.done(e); if (this.gap(e.x, e.z, t) < 1) { t.gar.push({ ...e, ord: null, tg: 0 }); t.o = e.o; e.in = t.id; e.hp = 0; e.gone = 1; this.ev.push({ t: 'enter', x: t.x, z: t.z, o: e.o }); return; } if (this.go(e, t.x, t.z, t) && this.gap(e.x, e.z, t) > 1.2) this.done(e); }
    else if (o.t === 'deploy') this.deploy(e);
  }
  done(e) { e.ord = null; e.hx = e.x; e.hz = e.z; e.st = 0; }
  capture(e, t, own) {
    e.hp = 0; e.gone = 1; if (own) { t.hp = t.mhp; this.ev.push({ t: 'fix', x: t.x, z: t.z, o: e.o }); return; }
    const was = t.o; t.o = e.o; t.tg = 0; t.rep = 0; t.hp = Math.max(t.hp, t.mhp * .4); this.power(); this.ev.push({ t: 'cap', x: t.x, z: t.z, o: e.o, was, k: t.k }); const ai = this.pl(was).ai; if (ai) { ai.plan = ai.plan.filter(q => q[1] !== t.cx || q[2] !== t.cz); } this.m.cap?.(this, t, was);
  }
  eject(b, u, f = 1) { const c = this.freeNear(b.x + (this.rnd() - .5) * 2, b.z + 1.6), e = { ...u, x: c[0], z: c[1], hx: c[0], hz: c[1], hp: Math.max(1, u.hp * f), in: 0, gone: 0, wt: 0 }; this.S.ents.push(e); this.byId.set(e.id, e); return e; }
  empty(b) { for (const u of b.gar) this.eject(b, u); b.gar = []; b.o = 9; b.tg = 0; }
  deploy(e) {
    const cx = floor(e.x) - 1, cz = floor(e.z) - 1; let ok = true; for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) if (!this.canCell(cx + x, cz + z, e.id)) ok = false;
    e.ord = null; if (!ok) { if (e.o === 0) this.ev.push({ t: 'note', k: 'dep', text: 'Здесь не развернуться: нужна площадка 3×3', x: e.x, z: e.z }); return false; }
    e.hp = 0; e.gone = 1; const b = this.bld('yard', e.o, cx, cz, { fac: this.pl(e.o).fac }); this.shove(b); this.ev.push({ t: 'place', x: b.x, z: b.z, o: b.o }); return b;
  }
  oreAt(i) { return this.ore[i] > 25; }
  harv(e, d, p) {
    const S = this.S, cap = 600, n = this.n;
    if (e.flee > S.tick && e.hs !== 'dump') e.hs = 'ret';
    if (e.hs === 'seek') {
      if (e.cargo >= cap * .98) { e.hs = 'ret'; return; } if (S.tick < (e.sk || 0)) return; e.sk = S.tick + 15;
      const ref = this.nearRef(e), claim = new Set(); for (const q of S.ents) if (q.oc != null && q !== e && q.hp > 0) claim.add(q.oc);
      const f = ref ? this.fieldB(ref) : null; let b = -1, bs = 1e9; const h = e.hint;
      for (let i = 0; i < this.ore.length; i++) { if (this.ore[i] < 60 || claim.has(i) || this.occ[i]) continue; if (f && f[i] === 65535) continue; const x = i % n + .5, z = (i / n | 0) + .5; let s = h ? hyp(x - h[0], z - h[1]) : hyp(x - e.x, z - e.z) + (f ? f[i] / 5 * .7 : 0); if (e.bad && S.tick < e.bad[1] && hyp(x - e.bad[0] % n, z - (e.bad[0] / n | 0)) < 9) s += 60; if (s < bs) { bs = s; b = i; } }
      if (b < 0) { if (e.cargo > 0) e.hs = 'ret'; else e.sk = S.tick + 100; return; } e.oc = b; e.hs = 'go'; e.hint = null;
    }
    if (e.hs === 'go') { const x = e.oc % n + .5, z = (e.oc / n | 0) + .5; if (this.ore[e.oc] < 10) { e.hs = 'seek'; return; } if (hyp(x - e.x, z - e.z) < .6) { e.hs = 'dig'; return; } if (this.go(e, x, z) && hyp(x - e.x, z - e.z) > .9) { e.bad = [e.oc, S.tick + 300]; e.hs = 'seek'; } }
    else if (e.hs === 'dig') { const m = Math.min(4, this.ore[e.oc], cap - e.cargo); this.ore[e.oc] -= m; e.cargo += m; if (S.tick % 20 === 0) this.oreV++; e.dg = S.tick; if (e.cargo >= cap - 1) { e.hs = 'ret'; e.oc = null; } else if (this.ore[e.oc] < 5) { e.hs = 'seek'; e.sk = 0; } }
    else if (e.hs === 'ret') { e.oc = null; const r = this.nearRef(e); if (!r) return; if (this.gap(e.x, e.z, r) < 1.15) { e.hs = e.cargo > 0 ? 'dump' : e.flee > S.tick ? 'ret' : 'seek'; e.sk = 0; return; } this.go(e, r.x, r.z, r); }
    else if (e.hs === 'dump') { const m = Math.min(9, e.cargo); e.cargo -= m; const k = p.ai ? D.diff[S.diff].inc : 1; p.money += m * (p.team === 0 ? 1 : k); if (e.o === 0) S.stat.mined += m; e.dm = S.tick; if (e.cargo <= 0) { e.hs = 'seek'; e.sk = 0; } }
  }
  nearRef(e) { let b = null, bd = 1e9; for (const q of this.S.ents) if (q.k === 'ref' && q.o === e.o && q.hp > 0) { const g = hyp(q.x - e.x, q.z - e.z); if (g < bd) { bd = g; b = q; } } return b; }

  upBld(e) {
    const S = this.S, d = D.b[e.k], p = this.pl(e.o); if (e.bt < 1) e.bt = Math.min(1, e.bt + DT / 1.6);
    if (e.cd > 0) e.cd -= DT;
    if (e.rep && S.tick % 10 === 0) { if (e.hp >= e.mhp) e.rep = 0; else { const c = d.c * .006; if (p.money >= c) { p.money -= c; e.hp = Math.min(e.mhp, e.hp + e.mhp * .02); this.ev.push({ t: 'fixing', x: e.x, z: e.z }); } } }
    if (e.gar && e.gar.length) { if (S.tick % 5 === e.id % 5) for (const u of e.gar) { u.cd -= .25; const w = D.w[D.u[u.k].w]; if (!w || u.cd > 0) continue; const w2 = { ...w, r: w.r + 1.6 }, t = this.acquire(e, w2, w2.r); if (t) { u.x = e.x; u.z = e.z; this.fire(u, t, w, e); e.cd = 0; u.cd = w.cd; } } return; }
    if (d.w2 && !p.low && e.bt >= 1) { const w = D.w[d.w2]; let t = this.ent(e.tg); if (S.tick % 6 === e.id % 6 && (!this.valid(e, t, w) || this.gap(e.x, e.z, t) > w.r || S.tick % 36 === e.id % 36)) { t = this.acquire(e, w, w.r); e.tg = t ? t.id : 0; } if (t && this.valid(e, t, w) && this.gap(e.x, e.z, t) <= w.r) { if (this.aim(e, Math.atan2(t.x - e.x, t.z - e.z), d) && e.cd <= 0) this.fire(e, t, w); } }
    if (e.k === 'shop' && !p.low && S.tick % 10 === 0) this.near(e.x, e.z, 3.5, t => { if (!t.b && t.cl !== 'i' && this.pl(t.o).team === p.team && t.hp < t.mhp) { t.hp = Math.min(t.mhp, t.hp + t.mhp * .025); this.ev.push({ t: 'heal', x: t.x, z: t.z, fx: e.x, fz: e.z }); } });
    if (e.k === 'well' && p.team >= 0) p.money += 12 * DT;
  }

  // ---------- экономика и стройка ----------
  power() { const S = this.S; for (const k in S.pl) { const p = S.pl[k]; p.pwr = 0; p.use = 0; p.has = {}; p.facs = {}; p.clin = 0; } for (const e of S.ents) if (e.b && e.hp > 0) { const p = S.pl[e.o], d = D.b[e.k]; if (d.pw > 0) p.pwr += d.pw * (.5 + .5 * e.hp / e.mhp); else p.use -= d.pw; p.has[e.k] = (p.has[e.k] || 0) + 1; if (d.sup) p.has.sup = e.k; (p.facs[e.k] ||= {})[e.fac] = 1; if (e.k === 'clinic') p.clin = 1; } for (const k in S.pl) { const p = S.pl[k], l = p.use > p.pwr + .5 ? 1 : 0; if (l && !p.low && p.id === 0) this.note('low', 'Не хватает энергии: стройте турбины', null); p.low = l; } }
  can(p, k) { // доступна ли постройка: '' или причина
    const d = D.u[k] || D.b[k], isB = !!D.b[k]; if (p.ban.includes(k)) return 'ban';
    for (const r of d.pre) if (!p.has?.[r]) return 'Нужно: ' + D.b[r].n;
    if (isB && d.f && !p.facs.yard?.[d.f]) return 'ban';
    if (!isB) { const src = d.pre[0]; if (d.f !== 'LT' && !p.facs[src]?.[d.f]) return 'ban'; }
    if (d.one && (this.S.ents.some(e => e.o === p.id && e.k === k && e.hp > 0) || p.q[d.cat].some(q => q.k === k))) return 'Уже есть';
    return '';
  }
  list(p, cat) { const src = cat === 'bld' || cat === 'def' ? D.b : D.u, out = []; for (const k in src) if (src[k].cat === cat) { const c = this.can(p, k); if (c !== 'ban') out.push([k, c]); } return out; }
  order(pid, k) { const p = this.pl(pid), d = D.u[k] || D.b[k]; if (this.can(p, k)) return false; const q = p.q[d.cat]; if (D.b[k] && q.length >= 5 || q.length >= 20) return false; q.push({ k, pr: 0 }); return true; }
  cancel(pid, k) { const p = this.pl(pid), d = D.u[k] || D.b[k], q = p.q[d.cat]; for (let i = q.length - 1; i >= 0; i--) if (q[i].k === k) { p.money += q[i].pr * d.c; q.splice(i, 1); return true; } return false; }
  queues(p) {
    for (const cat in p.q) {
      const q = p.q[cat], h = q[0]; if (!h || h.ready || h.hold) continue; const d = D.u[h.k] || D.b[h.k];
      if (d.pre.some(r => !p.has[r])) { if (this.S.tick % 40 === 0 && d.pre.some(r => !p.has[r])) this.cancel(p.id, h.k); continue; }
      const src = D.b[h.k] ? 'yard' : d.pre[0], n = Math.min(3, p.has[src] || 1); let T = d.c * .018 + 2; if (D.b[h.k]) T *= .62; T /= 1 + .4 * (n - 1); if (p.low) T *= 2; if (p.mods.build) T /= 1.2;
      const st = Math.min(DT / T, 1 - h.pr), c = st * d.c; if (p.money < c) { if (p.id === 0) this.note('money', 'Недостаточно янтаря', null); continue; }
      p.money -= c; h.pr += st;
      if (h.pr >= .9999) { if (D.b[h.k]) { h.ready = 1; if (p.id === 0) this.ev.push({ t: 'ready', k: h.k }); } else { q.shift(); this.spawn(p, h.k, src); } }
    }
  }
  // точка сбора: cat = inf/veh для всех зданий сразу или id одного здания; без x — сброс
  setRally(pid, to, x, z) {
    const p = this.pl(pid); if (x != null) { const c = this.freeNear(x, z); x = c[0]; z = c[1]; }
    if (typeof to === 'number') { const b = this.ent(to); if (x == null) { delete b.rx; delete b.rz; } else { b.rx = x; b.rz = z; } return; }
    p.ral ||= {}; if (x == null) delete p.ral[to]; else p.ral[to] = [x, z];
    for (const e of this.S.ents) if (e.o === pid && (to === 'inf' ? e.k === 'bar' : e.k === 'fac' || e.k === 'air')) { delete e.rx; delete e.rz; }
  }
  spawn(p, k, src) {
    const S = this.S, d = D.u[k]; let b = null; for (const e of S.ents) if (e.o === p.id && e.k === src && e.hp > 0 && (d.f === 'LT' || e.fac === d.f) && (!b || e.prim)) b = e; if (!b) return;
    const e = this.unit(k, p.id, b.x, b.cz + D.b[b.k].h + .6); e.a = e.ta = 0; if (d.air) { e.x = b.x; e.z = b.z; }
    const R = b.rx != null ? [b.rx, b.rz] : p.ral?.[d.cl === 'i' ? 'inf' : 'veh'], rx = R ? R[0] : b.x + (this.rnd() - .5) * 3, rz = R ? R[1] : b.cz + D.b[b.k].h + 2.4 + this.rnd(); if (!d.harv) { const c = d.air ? [rx, rz] : this.freeNear(rx + (this.rnd() - .5) * 1.5, rz + (this.rnd() - .5) * 1.5); e.ord = { t: R && d.w ? 'amove' : 'move', x: c[0], z: c[1] }; }
    if (p.id === 0) { S.stat.built++; this.ev.push({ t: 'unit', k }); } return e;
  }
  canCell(x, z, ign) { if (x < 1 || z < 1 || x >= this.n - 1 || z >= this.n - 1) return false; const i = z * this.n + x, t = this.map.t[i]; return !(this.occ[i] || t === 1 || t === 2 || t === 4 || t === 6); }
  canPlace(pid, k, cx, cz) {
    const d = D.b[k], cells = []; let ok = true;
    for (let z = 0; z < d.h; z++) for (let x = 0; x < d.w; x++) { const c = this.canCell(cx + x, cz + z) && !this.oreAt((cz + z) * this.n + cx + x); cells.push(c); if (!c) ok = false; }
    let near = false; for (const e of this.S.ents) if (e.b && e.o === pid && D.b[e.k].cat !== 'x' | e.k === 'yard' && e.hp > 0) { const q = D.b[e.k]; if (e.cx - cx - d.w < 4 && cx - e.cx - q.w < 4 && e.cz - cz - d.h < 4 && cz - e.cz - q.h < 4) { near = true; break; } }
    return { ok: ok && near, near, cells };
  }
  place(pid, k, cx, cz, free) {
    const p = this.pl(pid), q = p.q[D.b[k].cat], h = q[0]; if (!free && !(h && h.k === k && h.ready)) return false; if (!this.canPlace(pid, k, cx, cz).ok) return false;
    if (!free) q.shift(); const src = D.b[k].f || (p.facs.yard?.[p.fac] ? p.fac : Object.keys(p.facs.yard || { [p.fac]: 1 })[0]); const b = this.bld(k, pid, cx, cz, { fac: src }); this.shove(b);
    if (k === 'ref') { const u = this.unit('harv', pid, b.x, cz + 2.6); u.a = 0; } if (D.b[k].sup) p.pw.sup = D.powers.sup.cd * TPS;
    if (pid === 0) this.S.stat.built++; this.power(); this.ev.push({ t: 'place', x: b.x, z: b.z, o: pid }); return b;
  }
  shove(b) { const d = D.b[b.k]; for (const e of this.S.ents) if (!e.b && !D.u[e.k].air && e.x > b.cx - .1 && e.x < b.cx + d.w + .1 && e.z > b.cz - .1 && e.z < b.cz + d.h + .1) { const c = this.freeNear(e.x, e.z); e.x = c[0]; e.z = c[1]; e.wt = 0; } }
  sell(e) { if (!e.b || D.b[e.k].cat === 'x' && e.k !== 'yard') return; const p = this.pl(e.o); p.money += D.b[e.k].c * .5 * e.hp / e.mhp; e.hp = 0; e.gone = 1; this.stamp(e, 0); this.ev.push({ t: 'sell', x: e.x, z: e.z }); this.power(); }

  // ---------- приказы игрока и ИИ ----------
  cmd(ids, t, x, z, id) {
    const us = ids.map(i => this.ent(i)).filter(e => e && !e.b && e.hp > 0); if (!us.length) return;
    if (t === 'move' || t === 'amove') {
      const spots = []; const c = us.every(e => D.u[e.k].air) ? [x, z] : this.freeNear(x, z); const step = us.some(e => e.cl === 'v') ? 1.05 : .75;
      for (let i = 0; spots.length < us.length && i < 600; i++) { const a = i * 2.39996, r = step * .62 * Math.sqrt(i), X = c[0] + Math.cos(a) * r, Z = c[1] + Math.sin(a) * r; if (!i || !this.blocked(X, Z) && (r < 1 || this.clear(c[0], c[1], X, Z))) spots.push([X, Z]); }
      const pool = us.slice().sort((a, b) => (D.w[D.u[a.k].w]?.r || 9) - (D.w[D.u[b.k].w]?.r || 9));
      pool.forEach((e, i) => { const s = spots[i] || c; e.ord = { t: t === 'amove' && !D.u[e.k].w ? 'move' : t, x: s[0], z: s[1] }; e.tg = 0; e.wt = 0; e.st = 0; if (D.u[e.k].harv) { const o = this.inb(x, z) && this.ore[this.idx(x, z)] > 20; if (o) { e.ord = null; e.hint = [x, z]; e.hs = 'seek'; e.oc = null; e.sk = 0; } } });
    } else for (const e of us) { const d = D.u[e.k]; e.wt = 0; e.st = 0; if (t === 'atk' && !d.w) continue; if (t === 'atk' && !D.w[d.w].v[this.ent(id)?.cl]) continue; if (t === 'cap' && e.k !== 'eng') { const b = this.ent(id); if (d.w && this.foe(e.o, b.o)) e.ord = { t: 'atk', id }; continue; } if (t === 'enter' && (e.cl !== 'i' || !d.w || d.hero)) continue; if (t === 'stop') { this.done(e); e.tg = 0; continue; } if (t === 'harv') { if (d.harv) { e.ord = null; e.hs = 'ret'; } continue; } e.ord = { t, id, x, z }; }
  }
  cast(pid, k, x, z) {
    const p = this.pl(pid), c = D.powers[k]; if (p.pw[k] > 0 || !p.has[c.need] || (k === 'sup' && p.low)) return false; const S = this.S; p.pw[k] = c.cd * TPS * (p.mods.sup ? .7 : 1);
    if (k === 'scan') S.fx.push({ t: 'scan', x, z, r: 9, end: S.tick + 300, o: pid });
    else if (k === 'para') { const f = p.facs.air[p.fac] ? p.fac : Object.keys(p.facs.air)[0]; S.fx.push({ t: 'para', x, z, end: S.tick + 70, o: pid, l: { rifle: 5, at: 3, ...(f === 'T' ? { flamer: 1 } : {}) } }); this.ev.push({ t: 'para', x, z }); }
    else { const T = p.has.sup === 'mirror' ? 'sun' : 'bell'; S.fx.push({ t: T, x, z, s: S.tick + 60, end: S.tick + (T === 'sun' ? 240 : 190), o: pid }); this.ev.push({ t: T, x, z, o: pid }); }
    return true;
  }
  upFx() {
    const S = this.S, F = S.fx; let j = 0;
    for (const f of F) {
      const w = D.w.lev, by = null;
      if (f.t === 'sun' && S.tick > f.s && S.tick % 4 === 0) { const a = (S.tick - f.s) / 40; f.bx = f.x + Math.cos(a * 2.2) * a * .55; f.bz = f.z + Math.sin(a * 2.2) * a * .55; const L = []; this.near(f.bx, f.bz, 2.6, t => { if (t.o !== f.o && this.pl(t.o).team !== this.pl(f.o).team) L.push(t); }); L.forEach(t => this.hurt(t, t.b ? 69 : 80, by)); }
      if (f.t === 'bell' && S.tick > f.s && S.tick % 4 === 0) { const r = (S.tick - f.s) / 130 * 7, L = []; this.near(f.x, f.z, r + .4, t => { const g = hyp(t.x - f.x, t.z - f.z); if (this.pl(t.o).team !== this.pl(f.o).team && t.cl !== 'a' && Math.abs(g - r) < 1.3) L.push(t); }); L.forEach(t => this.hurt(t, t.b ? 142 : 88, by)); }
      if (S.tick >= f.end) { if (f.t === 'para') this.squad(f.o, f.x, f.z, f.l).forEach(e => { if (f.o !== 0) e.ord = { t: 'amove', x: f.x, z: f.z }; }); continue; } F[j++] = f;
    } F.length = j;
  }
  crate(x, z, v) { const c = this.freeNear(x, z); this.S.crates.push({ id: this.S.nid++, x: c[0], z: c[1], v }); }
  upCrates() { const S = this.S, C = S.crates; let j = 0; for (const c of C) { let got = null; this.near(c.x, c.z, .8, e => { if (!e.b && e.cl !== 'a' && this.pl(e.o).team >= 0) got = got || e; }); if (!got) { C[j++] = c; continue; } const p = this.pl(got.o); if (typeof c.v === 'number') { p.money += c.v; this.ev.push({ t: 'crate', x: c.x, z: c.z, o: got.o, text: '+' + c.v + ' янтаря' }); } else if (c.v === 'rank') { this.near(c.x, c.z, 4, e => { if (!e.b && e.o === got.o && e.rk < 2) { e.rk++; e.hp = e.mhp; e.xp += 800; } }); this.ev.push({ t: 'crate', x: c.x, z: c.z, o: got.o, text: 'Повышение отряда' }); } else { this.unit(c.v, got.o, c.x, c.z); this.ev.push({ t: 'crate', x: c.x, z: c.z, o: got.o, text: 'Найдена машина: ' + D.u[c.v].n }); } } C.length = j; }

  // ---------- обзор ----------
  vision() {
    const n = this.n, v = this.vis; v.fill(0); const p0 = this.S.pl[0]; if (!p0) return; this.visV++;
    if (this.opt.reveal) { v.fill(1); this.exp.fill(1); return; }
    const mark = (X, Z, r) => { const x0 = Math.max(0, floor(X - r)), x1 = Math.min(n - 1, floor(X + r)), z0 = Math.max(0, floor(Z - r)), z1 = Math.min(n - 1, floor(Z + r)); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const a = x + .5 - X, b = z + .5 - Z; if (a * a + b * b <= r * r) { v[z * n + x] = 1; this.exp[z * n + x] = 1; } } };
    for (const e of this.S.ents) if (e.hp > 0 && this.S.pl[e.o].team === p0.team) mark(e.x, e.z, this.def(e).sight + (e.b ? 1 : 0) + (p0.low && e.k === 'radar' ? -5 : 0));
    for (const f of this.S.fx) if (f.t === 'scan' && f.o === 0) mark(f.x, f.z, f.r); else if ((f.t === 'sun' || f.t === 'bell')) mark(f.x, f.z, 5);
    for (const e of this.S.ents) if (e.b && !e.sn && this.seen(e)) e.sn = 1;
  }

  // ---------- раздвигание ----------
  separate() {
    const E = this.S.ents, w = this.hw;
    for (const e of E) {
      if (e.b || e.hp <= 0) continue; const ra = R(e), air = e.cl === 'a', x0 = Math.max(0, (e.x - 1.2) >> 2), x1 = Math.min(w - 1, (e.x + 1.2) >> 2), z0 = Math.max(0, (e.z - 1.2) >> 2), z1 = Math.min(w - 1, (e.z + 1.2) >> 2);
      for (let a = z0; a <= z1; a++) for (let b = x0; b <= x1; b++) for (const q of this.hash[a * w + b]) {
        if (q.id <= e.id || q.b || q.hp <= 0 || (q.cl === 'a') !== air) continue; const dx = q.x - e.x, dz = q.z - e.z, m = ra + R(q); if (Math.abs(dx) > m || Math.abs(dz) > m) continue; const L = hyp(dx, dz); if (L >= m) continue;
        const hv = (e.hs === 'dig' || e.hs === 'dump' || q.hs === 'dig' || q.hs === 'dump') ? .25 : 1, push = (m - L) * .28 * hv, ux = L > .01 ? dx / L : Math.cos(e.id), uz = L > .01 ? dz / L : Math.sin(e.id), ma = ra * ra, mq = R(q) * R(q), s = ma + mq;
        this.shift(e, -ux * push * mq / s * 2, -uz * push * mq / s * 2); this.shift(q, ux * push * ma / s * 2, uz * push * ma / s * 2);
      }
    }
  }

  // ---------- сценарий ----------
  say(who, text) { this.ev.push({ t: 'say', who, text }); }
  after(sec, name, arg) { this.S.timers.push({ at: this.S.tick + sec * TPS, name, arg }); }
  show(k) { if (this.S.obj[k] === -1) { this.S.obj[k] = 0; this.ev.push({ t: 'obj', k, s: 0 }); } }
  ok(k) { if (this.S.obj[k] === 0 || this.S.obj[k] === -1) { this.S.obj[k] = 1; this.ev.push({ t: 'obj', k, s: 1 }); } }
  no(k) { if (this.S.obj[k] === 0 || this.S.obj[k] === -1) { this.S.obj[k] = 2; this.ev.push({ t: 'obj', k, s: 2 }); } }
  win() { if (!this.S.over) { this.S.over = 1; this.S.overT = this.S.tick; for (const o of this.m.obj || []) if (o.keep && this.S.obj[o.k] === 0) this.S.obj[o.k] = 1; this.ev.push({ t: 'over', win: 1 }); } }
  lose(why) { if (!this.S.over) { this.S.over = 2; this.S.overT = this.S.tick; this.S.why = why; this.ev.push({ t: 'over', win: 0, why }); } }
  count(o, f) { let c = 0; for (const e of this.S.ents) if (e.o === o && e.hp > 0 && (!f || f(e))) c++; return c; }
  alive(id) { const e = this.ent(id); return !!(e && e.hp > 0); }
  reveal(x, z, r, sec = 15) { this.S.fx.push({ t: 'scan', x, z, r, end: this.S.tick + sec * TPS, o: 0, q: 1 }); }
  wave(o, x, z, list, tx, tz) { const k = D.diff[this.S.diff].wave, l = {}; for (const u in list) l[u] = Math.max(1, Math.round(list[u] * k)); const s = this.squad(o, x, z, l); this.cmd(s.map(e => e.id), 'amove', tx, tz); s.forEach(e => e.atkr = 1); return s; }

  // ---------- ИИ: играет по тем же правилам, добывает и платит ----------
  mkAI(o = {}) { return { plan: [], every: 170, first: 200, size: 6, grow: 1.5, max: 26, mix: null, wave: 0, build: true, order: null, defend: true, ...o }; }
  aiDefend(p, by) { if (!p.ai.defend) return; const L = []; for (const e of this.S.ents) if (e.o === p.id && !e.b && D.u[e.k].w && !e.ord && !e.guard && hyp(e.x - by.x, e.z - by.z) < 26) L.push(e.id); if (L.length) this.cmd(L, 'amove', by.x, by.z); }
  aiTick(p) {
    const S = this.S, ai = p.ai, t = S.tick / TPS, df = D.diff[S.diff], has = p.has || {};
    if (ai.off) return;
    // стройка
    if (ai.build && has.yard) {
      for (const cat of ['bld', 'def']) { const h = p.q[cat][0]; if (h && h.ready) { let pos = h.at && this.canPlace(p.id, h.k, h.at[0], h.at[1]).ok ? h.at : this.findSpot(p, h.k); if (pos) { const b = this.place(p.id, h.k, pos[0], pos[1]); if (b && !h.at) ai.plan.push([h.k, pos[0], pos[1]]); } else { p.money += D.b[h.k].c; p.q[cat].shift(); } } }
      const miss = ai.plan.find(q => q[0] !== 'yard' && D.b[q[0]].cat !== 'x' && !this.occ[q[2] * this.n + q[1]] && !p.q[D.b[q[0]].cat].length && !this.can(p, q[0]));
      if (miss && p.money > 300) { const c = D.b[miss[0]].cat; p.q[c].push({ k: miss[0], pr: 0, at: [miss[1], miss[2]] }); }
      else if (ai.order) for (const cat of ['bld', 'def']) if (!p.q[cat].length) {
        const cnt = {}; for (const e of S.ents) if (e.b && e.o === p.id) cnt[e.k] = (cnt[e.k] || 0) + 1; let pick = null;
        if (cat === 'bld' && p.use + 40 > p.pwr) pick = has.radar && !this.can(p, 'react') ? 'react' : 'power';
        else { const need = {}; for (const k of ai.order) { need[k] = (need[k] || 0) + 1; if (D.b[k].cat === cat && (cnt[k] || 0) < need[k]) { pick = k; break; } if (D.b[k].cat !== cat && (cnt[k] || 0) < need[k] && cat === 'def') break; } }
        if (pick && !this.can(p, pick)) p.q[cat].push({ k: pick, pr: 0 });
      }
      if (S.tick % 100 === 0) for (const e of S.ents) if (e.b && e.o === p.id && e.hp < e.mhp * .7 && p.money > 500) e.rep = 1;
    }
    // войска
    const hv = this.count(p.id, e => e.k === 'harv'), refs = has.ref || 0;
    if (has.fac && refs && hv + p.q.veh.filter(q => q.k === 'harv').length < Math.min(4, refs * 2) && !this.can(p, 'harv')) { if (p.q.veh[0]?.k !== 'harv') p.q.veh.unshift({ k: 'harv', pr: 0 }); }
    const army = this.count(p.id, e => !e.b && D.u[e.k].w); const capA = ai.max * df.wave + 8;
    if (army < capA && p.money > 350) for (const cat of ['inf', 'veh']) if (p.q[cat].length < 2 && (cat === 'veh' ? has.fac : has.bar)) {
      const mix = ai.mix || (p.fac === 'T' ? { rifle: 3, at: 2, flamer: 2, scorp: 2, crab: 4, mortar: 1, hammer: 2, locust: 1 } : { rifle: 3, at: 2, sniper: 1, jeep: 1, tank: 4, rail: 2, hive: 2, swift: 1 }); const L = []; for (const k in mix) if (D.u[k].cat === cat && !this.can(p, k)) for (let i = 0; i < mix[k]; i++) L.push(k); if (L.length) p.q[cat].push({ k: L[floor(this.rnd() * L.length)], pr: 0 });
    }
    // атаки
    if (ai.nx == null) ai.nx = t + ai.first * df.gap;
    if (t > ai.nx) {
      const want = Math.min(ai.max, ai.size + ai.wave * ai.grow) * df.wave, L = S.ents.filter(e => e.o === p.id && !e.b && e.hp > 0 && D.u[e.k].w && !e.guard && !e.atkr);
      if (L.length >= want * .8) { L.length = Math.min(L.length, Math.ceil(want * 1.3)); const g = this.aiTarget(p); if (g) { for (const e of L) e.atkr = 1; this.cmd(L.map(e => e.id), 'amove', g.x, g.z); ai.wave++; ai.nx = t + ai.every * df.gap * (.85 + this.rnd() * .3); if (g.o === 0) this.ev.push({ t: 'incoming', x: L[0].x, z: L[0].z }); } } else ai.nx = t + 12;
    }
    if (S.tick % 60 < 20) for (const e of S.ents) if (e.o === p.id && e.atkr && !e.ord && !e.tg && e.hp > 0) { const g = this.aiTarget(p, e); if (g) this.cmd([e.id], 'amove', g.x, g.z); }
    // супероружие
    if (has.sup && p.pw.sup <= 0 && !p.low && !ai.nosup) { let b = null, bs = 0; for (const e of S.ents) if (e.b && this.foe(p.id, e.o)) { let s = 0; this.near(e.x, e.z, 5, q => { if (q.b && this.foe(p.id, q.o)) s += D.b[q.k].c; }); s *= .7 + this.rnd() * .6; if (s > bs) { bs = s; b = e; } } if (b) this.cast(p.id, 'sup', b.x, b.z); }
  }
  aiTarget(p, near) { let b = null, bs = 1e9; const h = near || this.S.ents.find(e => e.o === p.id && e.b) || { x: this.n / 2, z: this.n / 2 }; for (const e of this.S.ents) if (e.hp > 0 && this.foe(p.id, e.o) && !(e.k === 'hero')) { let s = hyp(e.x - h.x, e.z - h.z) * (.6 + this.rnd() * .8); if (!e.b && !D.u[e.k].harv) s += near ? 5 : 30; if (e.k === 'ref' || e.k === 'yard') s -= 10; if (s < bs) { bs = s; b = e; } } return b; }
  findSpot(p, k) { const d = D.b[k], y = this.S.ents.find(e => e.o === p.id && e.k === 'yard') || this.S.ents.find(e => e.o === p.id && e.b); if (!y) return null; const out = D.b[k].cat === 'def', cx = this.n / 2; let best = null, bs = 1e9; for (let dz = -11; dz <= 11; dz++) for (let dx = -11; dx <= 11; dx++) { const X = y.cx + dx, Z = y.cz + dz; if (X < 2 || Z < 2 || X > this.n - 5 || Z > this.n - 5) continue; let ok = true; for (let z = -1; z <= d.h && ok; z++) for (let x = -1; x <= d.w; x++) if (this.occ[(Z + z) * this.n + X + x]) { ok = false; break; } if (!ok || !this.canPlace(p.id, k, X, Z).ok) continue; let s = hyp(dx, dz); if (out) s = Math.abs(s - 8) + hyp(X - cx, Z - cx) * .5; if (k === 'ref') { let o = 99; for (let i = 0; i < this.ore.length; i += 3) if (this.ore[i] > 50) o = Math.min(o, hyp(i % this.n - X, (i / this.n | 0) - Z)); s += o * 2; } s += this.rnd() * 2; if (s < bs) { bs = s; best = [X, Z]; } } return best; }

  // ---------- шаг ----------
  tick() {
    const S = this.S; S.tick++; this.rehash();
    if (S.tick % 10 === 0) this.power();
    for (const k in S.pl) { const p = S.pl[k]; if (p.team < 0) continue; this.queues(p); for (const w in p.pw) if (p.pw[w] > 0 && p.has?.[D.powers[w].need] && !(w === 'sup' && p.low)) { p.pw[w]--; if (p.pw[w] === 0 && p.id === 0) this.ev.push({ t: 'pw', k: w }); } if (p.ai && S.tick % 20 === p.id * 3) this.aiTick(p); }
    for (let i = 0, E = S.ents, L = E.length; i < L; i++) { const e = E[i]; if (e.hp <= 0) continue; e.b ? this.upBld(e) : this.upUnit(e); }
    this.separate(); this.projs(); this.upFx(); if (S.tick % 5 === 0 && S.crates.length) this.upCrates();
    if (S.tick % 40 === 0) { for (let i = 0; i < this.ore.length; i++) if (this.oreM[i] > 0 && this.ore[i] < this.oreM[i]) this.ore[i] = Math.min(this.oreM[i], this.ore[i] + 1.4); this.oreV++; }
    let j = 0; const E = S.ents; for (const e of E) if (e.hp > 0) E[j++] = e; else this.byId.get(e.id) === e && this.byId.delete(e.id); E.length = j;
    if (S.tick % 5 === 0) this.vision();
    if (S.timers.length) { const T = S.timers.filter(t => t.at <= S.tick); if (T.length) { S.timers = S.timers.filter(t => t.at > S.tick); for (const t of T) this.m.on?.[t.name]?.(this, t.arg); } }
    if (S.tick % 10 === 0 && !S.over) this.m.tick?.(this);
  }
}
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
const R = e => e.cl === 'i' ? .24 : e.cl === 'a' ? .6 : e.k === 'lev' ? 1.3 : e.k === 'hammer' || e.k === 'mcv' || e.k === 'drag' ? .58 : .47;
AF.Game = Game;
})();
