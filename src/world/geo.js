import * as THREE from 'three';
/** Small mesh writer: position, normal, uv, tint (r brightness, g material, b sway). */
export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  v(p, n, u, c) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
  quad(a, b, c, d, n, uvs, tint) {
    const N = n ?? cross(sub(b, a), sub(d, a)), t = Array.isArray(tint[0]) ? tint : [tint, tint, tint, tint];
    const k = this.v(a, N, uvs[0], t[0]); this.v(b, N, uvs[1], t[1]); this.v(c, N, uvs[2], t[2]); this.v(d, N, uvs[3], t[3]);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  tube(pts, radii, sides, tint) {
    const base = this.p.length / 3;
    pts.forEach((p, k) => {
      const q = pts[Math.min(k + 1, pts.length - 1)], o = pts[Math.max(k - 1, 0)], d = norm(sub(q, o));
      const s = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), t = cross(s, d);
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * Math.PI * 2, n = add(mul(s, Math.cos(a)), mul(t, Math.sin(a)));
        this.v(add(p, mul(n, radii[k])), n, [j / sides, k], tint);
      }
    });
    for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < sides; j++) {
      const a = base + k * (sides + 1) + j, b = a + sides + 1; this.i.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('tint', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i); return g;
  }
}
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const cross = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...c) || 1; return [c[0] / l, c[1] / l, c[2] / l]; };
export const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
