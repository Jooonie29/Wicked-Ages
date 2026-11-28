// World camera (REWORK_PLAN D). A track is a list of keys [tg, s, x, y, r, ease]; the ease names the curve of the
// segment ARRIVING at that key. s = screen px per set px (log-interpolated), x/y = set px the frame centre looks at
// (offset from the set centre), r = degrees. Always-on drift is added to every track (D1).
(function () {
'use strict';
const { W, H, E, mix, clamp, DEG } = WA, D = WA.P.CAM;
function at(keys, tg) {
  if (tg <= keys[0][0]) return { s: keys[0][1], x: keys[0][2], y: keys[0][3], r: keys[0][4] };
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]; if (tg > b[0]) continue;
    const a = keys[i - 1], ease = E[b[5] || 'linear'] || E.linear, k = ease((tg - a[0]) / (b[0] - a[0] || 1));
    return { s: Math.exp(mix(Math.log(a[1]), Math.log(b[1]), k)), x: mix(a[2], b[2], k), y: mix(a[3], b[3], k), r: mix(a[4], b[4], k) };
  }
  const z = keys[keys.length - 1]; return { s: z[1], x: z[2], y: z[3], r: z[4] };
}
function track(keys, tg, o = {}) {
  const c = at(keys, tg), d = o.drift ?? 1;
  c.x += D.driftX * Math.sin(tg / 47) * d; c.y += D.driftY * Math.sin(tg / 61) * d; c.r += D.driftR * Math.sin(tg / 83) * d;
  if (o.shake) { const q = Math.floor(tg); c.x += (WA.hash(q * 3.7) - .5) * 2 * o.shake; c.y += (WA.hash(q * 5.3 + 1) - .5) * 2 * o.shake; }
  return c;
}
// Transform for plane depth d: scale s^d (log space keeps pull-outs sane), offset x*d, shared rotation.
function apply(g, cam, d = 1, fx = null) {
  const s = Math.pow(cam.s, Math.min(d, 1.6)) * (fx ? fx.scale || 1 : 1), r = (cam.r + (fx ? fx.rot || 0 : 0)) * DEG;
  g.translate(W / 2 + (fx ? fx.dx || 0 : 0), H / 2 + (fx ? fx.dy || 0 : 0)); g.rotate(r); g.scale(s, s);
  g.translate(-W / 2 - cam.x * d, -H / 2 - cam.y * d);
}
function plane(g, cam, d, fn) { g.save(); apply(g, cam, d, cam.fx); fn(g); g.restore(); }
// screen point of a set point (plane d) — used to anchor portals, flames and labels to the set
function toScreen(cam, x, y, d = 1) {
  const s = Math.pow(cam.s, Math.min(d, 1.6)) * (cam.fx ? cam.fx.scale || 1 : 1), r = (cam.r + (cam.fx ? cam.fx.rot || 0 : 0)) * DEG;
  const px = (x - W / 2 - cam.x * d) * s, py = (y - H / 2 - cam.y * d) * s;
  return [W / 2 + px * Math.cos(r) - py * Math.sin(r) + (cam.fx ? cam.fx.dx || 0 : 0), H / 2 + px * Math.sin(r) + py * Math.cos(r) + (cam.fx ? cam.fx.dy || 0 : 0)];
}
WA.CAM = { at, track, apply, plane, toScreen };
WA.plane = plane;
})();
