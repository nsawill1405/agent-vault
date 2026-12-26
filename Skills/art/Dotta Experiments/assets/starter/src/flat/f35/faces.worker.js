// The faces of the pilots. Each picture is a small model of a head in its helmet, followed ray by ray in 72 by 72 pixels and coloured out of ramps like everything else here, so a head can turn, blink and speak. In a thread of its own, or it would take time from the flight.
const N = 72, SPAN = 2.72, LOW = -1.55, hex = (s) => s.split(' ').map((c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)));
const RAMP = {
  light: hex('2a1216 57262a 8a4438 bd6f50 dd9a72 f2c49b ffe6c8'), fair: hex('2c1420 5c2c3a 96525a c98078 e8ab98 f8d2bd fff0e2'), deep: hex('170a0c 341618 5a2a24 834433 a86347 c98a64 e8b98e'),
  black: hex('08090d 111319 1d2029 2e333e 474e5a 6d7682 a5afb8'),
  gold: hex('1a0f10 47281d 86521f c78a2c efbd4c ffe28c fff9dc'),
  strap: hex('1a1714 38322a 5c5344 877b64 b1a487 d6ccb0 f6f0dc'), hair: hex('1c0f0c 3c2016 6a3a20 9c602e c98f4a e8bf7c fbe6b6'),
  coat: hex('11141b 1e242e 303844 465160 616e7d 8794a1 c6d2d9'), tape: hex('171b22 2a313b 414b58 5b6774 7a8794 a3b0ba dde6ea'), slate: hex('10141b 1c232d 2b3541 3f4b59 586675 7f8e9b b9c6cf'), glass: hex('0c0a12 1f1820 412d2b 7a5230 bd8636 f0c25c fff4c6'),
  red: hex('2e1c22 553439 80504f a9716b c79590 ddb8b0 f3e2da'), ruby: hex('141015 281c22 45303a 6b484c 96696a c09a92 ead8cc'), white: hex('454d57 69737d 8f9a9f b3bcbc cdd3cf e0e3dc f3f2ea'),
  mouth: hex('1a060a 3a0d14 5e1a20 8c2f30 b8524a dc8a78 ffd8c8'), eye: hex('10151d 3b4654 7b8894 b7c1c6 dfe5e4 f4f6f2 ffffff'),
};
// bandit: whoever flies the jet we hit
// The three wear the grey of their jets, with a visor like the canopies; what sets them apart is the face, the visor and the paint on the helmet
const WHO = {
  rook: { skin: 'light', shell: 'coat', mark: 'tape', lime: [240, 194, 92], glass: 'glass', visor: 'up', brow: 0.03, jaw: 0.56, stubble: 1, iris: [[34, 52, 40], [104, 142, 96]] },
  frost: { skin: 'fair', shell: 'tape', mark: 'black', glass: 'glass', visor: 'up', brow: -0.03, jaw: 0.44, hair: 1, lips: 1, iris: [[26, 60, 104], [92, 170, 216]] },
  ember: { skin: 'deep', shell: 'coat', mark: 'black', glass: 'glass', visor: 'down', brow: 0, jaw: 0.54, grin: 1, iris: [[40, 22, 14], [120, 70, 34]] },
  bandit: { skin: 'light', shell: 'black', mark: 'red', glass: 'ruby', visor: 'up', brow: 0.04, jaw: 0.55, tash: 1, iris: [[52, 30, 18], [130, 84, 44]] },
};
const SKY = hex('56636f 42505c 313d49 232d38'), LAND = hex('1a2029 141920 0f1319'); // behind the canopy: haze at the horizon, darker upwards; the ground
const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const a = Math.sqrt((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2), b = Math.sqrt((x / rx / rx) ** 2 + (y / ry / ry) ** 2 + (z / rz / rz) ** 2); return b < 1e-4 ? -Math.min(rx, ry, rz) : (a * (a - 1)) / b; };
const box = (x, y, z, cx, cy, cz, hx, hy, hz, r) => { x = Math.abs(x - cx) - hx; y = Math.abs(y - cy) - hy; z = Math.abs(z - cz) - hz; const u = Math.max(x, 0), v = Math.max(y, 0), w = Math.max(z, 0); return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(x, y, z), 0) - r; };
const rod = (x, y, z, ax, ay, az, bx, by, bz, r) => { const dx = bx - ax, dy = by - ay, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz))); return Math.hypot(x - ax - dx * k, y - ay - dy * k, z - az - dz * k) - r; };
const blend = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

function draw({ who, t, yaw, pitch, roll, mouth, blink, look, mood = 0, lean = 0, flash = 0, g = 0, tilt = 0, climb = 0, side = 0, rush = 0.3, shake = 0, out: free = 0, up: rises = 0, chute = 0 }) {
  // the camera in the cockpit: g presses the head down and the picture together, it leans against the turn and shakes; the horizon outside lies as the jet lies
  const roll2 = Math.max(-0.2, Math.min(0.2, Math.sin(tilt) * 0.2)), cc = Math.cos(roll2), cs = Math.sin(roll2), jx = shake * 0.11 * Math.sin(t * 71) + side * 0.24, jy = shake * 0.13 * Math.sin(t * 93 + 1) + g * 0.24 + climb * 0.34 + chute * 0.72, near2 = (1 - g * 0.13 - Math.abs(climb) * 0.1) * (1 + 0.72 * chute + 0.22 * rises), ct = Math.cos(tilt), st = Math.sin(tilt);
  const W = WHO[who], out = new Uint8ClampedArray(N * N * 4), ids = new Uint8Array(N * N), deep = new Float32Array(N * N), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll); let hx = 0, hy = 0, hz = 0, part = 0;
  const head = (x, y, z) => { y += 0.75; let a = x * cr + y * sr, b = -x * sr + y * cr, c = z; const d = b * cp + c * sp, e = -b * sp + c * cp; hx = a * cy - e * sy; hz = a * sy + e * cy; hy = d - 0.75; }; // it turns on the neck
  // the parts: 1 face, 2 helmet, 3 visor, 4 mask and hose, 5 suit, 6 seat, 7 hair, 8 ear cups
  const near = (x, y, z) => {
    head(x, y, z); const X = hx, Y = hy, Z = hz; let best = 9, id = 0; const take = (d, n) => { if (d < best) { best = d; id = n; } };
    if (Math.abs(X) < 1.6 && Y > -1.5) {
      let face = blend(egg(X, Y, Z, 0, -0.08, 0, 0.7, 0.92, 0.78), box(X, Y, Z, 0, -0.62 - mouth * 0.05, 0.2, W.jaw - 0.24, 0.16, 0.2, 0.2), 0.3); face = blend(face, egg(X, Y, Z, 0, -0.22, 0.8, 0.1, 0.17, 0.17), 0.1); take(face, 1);
      take(Math.max(egg(X, Y, Z, 0, 0.12, -0.12, 1.03, 1.1, 1.12), -box(X, Y, Z, 0, -0.72, 0.95, 0.5, 0.92, 0.95, 0.14)), 2); take(egg(X, Y, Z, 0.94, -0.3, -0.02, 0.24, 0.42, 0.4), 8); take(egg(X, Y, Z, -0.94, -0.3, -0.02, 0.24, 0.42, 0.4), 8);
      take(W.visor === 'up' ? Math.max(egg(X, Y, Z, 0, 0.42, 0.02, 1.08, 0.86, 1.12), 0.42 - Y - Math.abs(X) * 0.12, Y - 1.02) : Math.max(egg(X, Y, Z, 0, 0.06, 0.16, 0.92, 0.86, 0.9), -0.2 + Math.max(0, 0.16 - Math.abs(X)) * 1.1 - Y, Y - 0.56), 3);
      if (W.hair) { take(egg(X, Y, Z, 0.55, -0.66, 0.32, 0.12, 0.42, 0.18), 7); take(egg(X, Y, Z, -0.55, -0.62, 0.32, 0.12, 0.38, 0.18), 7); }
      const m = who === 'frost' ? -1 : 1; take(blend(egg(X, Y, Z, 0.8 * m, -1.0, 0.62, 0.27, 0.23, 0.25), rod(X, Y, Z, 0.8 * m, -1.0, 0.8, 0.8 * m, -1.02, 0.95, 0.13), 0.1), 4); take(rod(X, Y, Z, 0.92 * m, -0.4, 0.3, 0.8 * m, -0.9, 0.55, 0.035), 4);
    }
    if (y < -0.7) { const m = who === 'frost' ? -1 : 1; take(blend(egg(x, y, z, 0, -2.25, -0.1, 1.72, 0.92, 0.74), rod(x, y, z, 0, -1.5, -0.05, 0, -0.7, -0.05, 0.38), 0.24), 5); take(rod(x, y, z, 0.78 * m, -1.15, 0.72, 0.5 * m, -1.9, 0.72, 0.1 + 0.014 * Math.sin(y * 60)), 4); }
    if (chute) for (const m of [1, -1]) { take(rod(x * m, y, z, 1.35, -1.9, 0.1, 1.62, -0.95, 0.35, 0.24), 9); take(rod(x * m, y, z, 1.62, -0.95, 0.35, 1.2, 0.02, 0.4, 0.2), 9); take(egg(x * m, y, z, 1.16, 0.2, 0.42, 0.22, 0.25, 0.22), 10); } else take(box(x, y, z, 0, -0.1, -1.35, 0.86, 1.1, 0.1, 0.14), 6); part = id; return best;
  };
  const L = [-0.46 + lean * 0.5, 0.66, 0.6], lens = Math.round(t * 9);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const ax0 = ((i + 0.5) / N - 0.5) * SPAN * near2, ay0 = (0.5 - (j + 0.5) / N) * SPAN * near2, x = ax0 * cc - ay0 * cs + jx, y = LOW + SPAN / 2 + ax0 * cs + ay0 * cc + jy, n = j * N + i; let z = 1.7, d = 9, k = 0; for (; k < 34 && z > -1.7; k++) { d = near(x, y, z); if (d < 0.012) break; z -= d * 0.92; }
    let c; if (d < 0.02) {
      const id = part, X = hx, Y = hy, Z = hz, e = 0.02, gx = near(x + e, y, z) - near(x - e, y, z), gy = near(x, y + e, z) - near(x, y - e, z), gz = near(x, y, z + e) - near(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1, nx = gx / l, ny = gy / l, nz = gz / l; ids[n] = id; deep[n] = z;
      const day = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), rim = Math.max(0, nx * 0.85 - nz * 0.2 + ny * 0.1); let v = 0.17 + day * 0.62 + rim * 0.2, r = RAMP[W.shell];
      if (id === 1) { // the face is painted on where it is
        r = RAMP[W.skin]; v = 0.24 + day * 0.56 + rim * 0.14; const ax = Math.abs(X), F = Z > 0.3, alert = mood === 1, glad = mood === 2; if (Y > 0.17) v -= 0.12; // shade under the edge of the helmet
        if (F) {
          if (ax < 0.036 && Y < 0.02 && Y > -0.24) v += 0.09; if (X > 0.05 && X < 0.13 && Y < 0.04 && Y > -0.26) v -= 0.09; if (Math.hypot((ax - 0.062) * 1.1, Y + 0.33) < 0.03) v = W.lips ? 0.34 : 0.14; // ridge and shady side of the nose, nostrils
          v -= 0.07 * Math.exp(-(((ax - 0.4) / 0.13) ** 2) - ((Y + 0.36 - ax * 0.2) / 0.08) ** 2); v += 0.07 * Math.exp(-(((ax - 0.4) / 0.13) ** 2) - ((Y + 0.17) / 0.07) ** 2); // cheekbones
          if (W.stubble && Y < -0.36 && !(ax < 0.12 && Y > -0.44)) { v -= 0.07; if ((i * 7 + j * 13) % 5 < 2) v -= 0.08; } if (W.stubble && Math.abs(X - 0.33 - (Y - 0.1) * 0.35) < 0.02 && Y > -0.16 && Y < 0.26 && Math.abs(Y) > 0.075) v += 0.16; /* an old scar over one eye */ if (W.lips && Math.abs(Y + 0.2) < 0.09 && ax > 0.12 && ax < 0.42 && (i * 5 + j * 11) % 9 === 0) v -= 0.12; // freckles
        }
        if (F && W.visor === 'up') {
          const ex = ax - 0.27, ey = Y + 0.004, high = (alert ? 0.108 : glad ? 0.066 : 0.088) * (1 - 0.5 * g) * Math.sqrt(Math.max(0, 1 - (ex / 0.165) ** 2)), px = X - Math.sign(X) * 0.27 - look * 0.055, side = Math.abs(ex) < 0.165;
          if (side && blink && Math.abs(ey) < 0.024) { r = RAMP[W.skin]; v = 0.13; } else if (side && !blink && ey < high && ey > -high * (glad ? 0.45 : 0.85)) { r = RAMP.eye; v = ey > high - 0.04 ? 0.3 : 0.8; if (Math.hypot(px, ey * 0.9) < 0.074) { const q = Math.hypot(px, ey) < 0.034; r = [0, 0, 0, 0, 0, 0, 0].map(() => (q ? [10, 12, 18] : W.iris[ey < 0.005 ? 1 : 0])); v = 0.5; } if (Math.hypot(px + 0.038, ey - 0.036) < 0.022) { r = RAMP.eye; v = 1; } }
          else if (side && !blink && ey >= high && ey < high + (W.lips ? 0.045 : 0.034)) { r = RAMP[W.skin]; v = 0.06; } else if (side && ey < -high * 0.85 && ey > -high * 0.85 - 0.05) v -= 0.1; if (W.lips && !blink && ex > 0.13 && ex < 0.2 && Math.abs(ey - 0.05 - (ex - 0.13) * 0.8) < 0.022) { r = RAMP[W.skin]; v = 0.06; } // iris, light in the eye, lids, lashes
          const arch = 0.165 + (alert ? (ax - 0.27) * 0.34 - 0.012 : glad ? 0.025 - Math.abs(ex) * 0.12 : 0) + W.brow * ex * 8 + mouth * 0.02; if (Math.abs(ex) < 0.19 && Math.abs(Y - arch) < (W.lips ? 0.026 : 0.04)) { r = RAMP.hair; v = W.hair ? 0.34 : 0.14 + day * 0.1; } if (alert && ax < 0.055 && Y > 0.08 && Y < 0.17 && Math.abs(ax - 0.035) < 0.014) v -= 0.14;
        }
        if (F && W.tash && ax < 0.36 && Math.abs(Y + 0.425 + ax * 0.12 - ax * ax * 0.75) < 0.066 * (1.25 - ax * 2.2) + 0.012) { r = RAMP.hair; v = 0.16 + day * 0.2; } else {
        const wide = (W.grin ? 0.25 : 0.19) + (glad ? 0.03 : 0), my = Y + 0.52 - (W.grin ? X * 0.16 + ax * 0.12 : 0) + g * ax * 0.16 - (glad ? ax * 0.28 - 0.02 : alert ? -ax * 0.1 : 0), open = 0.026 + mouth * 0.12 + (g > 0.45 ? 0.03 : 0); if (F && g > 0.3 && Math.abs(ax - 0.36 - (0.1 - Y) * 0.1) < 0.018 && Y < -0.16 && Y > -0.5) v -= 0.12 * g; /* the pull draws the cheeks down */
        if (F && ax < wide && Math.abs(my) < open) { r = RAMP.mouth; v = mouth > 0.25 && my > open * 0.35 ? 0.98 : mouth > 0.6 && my < -open * 0.45 ? 0.52 : W.lips && mouth < 0.2 ? 0.42 : 0.1; if (g > 0.45 && mouth < 0.5) v = Math.abs(my) < 0.008 || Math.abs((X * 14) % 1) < 0.12 ? 0.3 : 0.92; /* teeth clenched */ else if (W.grin && mouth < 0.25) { v = my > -0.012 ? 0.95 : 0.15; if (X > 0.1 && X < 0.145 && my > -0.012) { r = RAMP.gold; v = 0.7; } } }
        else if (F && W.lips && ax < wide * 0.92 && Math.abs(my) < open + 0.05) { r = RAMP.mouth; v = my < 0 ? 0.7 : 0.6; } else if (F && ax < wide * 0.7 && my < -open - 0.03 && my > -open - 0.085) v -= 0.1; else if (F && Math.abs(ax - wide - 0.03) < 0.024 && Math.abs(my) < 0.04) v -= 0.12; } // shade under the lip, corners
      } else if (id === 2) { if (Math.abs(Math.abs(X) - 0.8) < 0.022 && Y > -0.2) v -= 0.14; for (const [sx, sy] of [[0.72, 0.14], [0.88, 0.02], [0.66, -0.34]]) if (Math.hypot(Math.abs(X) - sx, Y - sy) < 0.038) v = v > 0.45 ? v - 0.3 : v + 0.2; if (Math.abs(X) < 0.11 || (who === 'ember' && Math.abs(Math.abs(X) - 0.3) < 0.06)) { r = RAMP[W.mark]; v += 0.1; } if (who === 'rook' && Math.abs(Y - 0.28 - Math.abs(X) * 0.2) < 0.045 && Math.abs(X) > 0.68) { r = [0, 0, 0, 0, 0, W.lime, W.lime]; v = 0.9; } }
      else if (id === 3) { if (Math.abs(Y - (W.visor === 'up' ? 0.47 - Math.abs(X) * 0.12 : -0.14)) < 0.025) v += 0; r = RAMP[W.glass]; const m = 2 * nz * ny, s = 2 * nz * nx; v = 0.2 + m * 0.36 + (Math.abs(m - 0.46 + s * 0.3) < 0.12 ? 0.42 : 0) + (Math.abs(m + 0.05 + s * 0.3) < 0.05 ? 0.2 : 0); if (who === 'ember') v = v * 0.8; }
      else if (id === 4) { r = RAMP.black; v += 0.06; if (Z > 1.0 && z > 1.0) v += 0.14; } else if (id === 5) { r = RAMP.slate; if (Math.abs(Math.abs(x) - 0.62 - (y + 1.5) * 0.16) < 0.1 && z > 0) { r = RAMP.strap; } if (y > -1.42 && Math.abs(x) < 0.5) { r = RAMP.black; v += 0.05; } }
      else if (id === 6) { r = RAMP.black; v = 0.12 + day * 0.22 + (Math.abs(Math.abs(x) - 0.62) < 0.03 ? 0.08 : 0); } else if (id === 9) r = RAMP.slate; else if (id === 10) r = RAMP.black; else if (id === 7) r = RAMP.hair; else if (id === 8) { v -= 0.05; if (Math.hypot(Y + 0.3, Z) < 0.2) { r = RAMP[W.mark]; v += 0.08; } }
      v += flash * (0.04 + Math.max(0, nx * 0.7 + nz * 0.4) * 0.22); c = r[Math.max(0, Math.min(6, Math.floor(v * 7)))]; if (flash) c = [c[0] + 48 * flash, c[1] + 16 * flash, c[2] - 8 * flash]; // a blast lights them up
    } else { // the world behind the canopy: haze and sky over the ground, both lying as the jet lies, and streaks that shoot by along the horizon
      const u = ax0 * ct + ay0 * st, v = -ax0 * st + ay0 * ct + climb * 1.9 - 0.1, grain = (i + j) & 1 ? 0.09 : 0, bar = Math.abs(Math.hypot(x, (y + 0.9) * 0.82) - 1.62), up = v > 0; c = up ? SKY[Math.min(3, Math.floor((v + grain) * 2.6))] : LAND[Math.min(2, Math.floor((-v + grain) * 2.6))];
      const row = Math.floor(v * 13), dash = (((u * 0.8 + t * (1.6 + rush * 5) + (Math.abs(row * 0.377) % 1) * 3) % 1.7) + 1.7) % 1.7; if (row % 3 === 0 && dash < 0.16 + rush * 0.5) c = up ? SKY[Math.max(0, Math.min(3, Math.floor(v * 2.6)) - 1)] : LAND[0].map((q) => q + 12); if (bar < 0.05 && !free) c = RAMP.black[2];
      if (rises) { const col = Math.floor(ax0 * 15), run = (((ay0 * 0.7 + t * 9 + (Math.abs(col * 0.377) % 1) * 3) % 1.5) + 1.5) % 1.5; c = SKY[Math.min(3, Math.floor((v + 0.9 + grain) * 1.7)) < 0 ? 0 : Math.min(3, Math.max(0, Math.floor((v + 0.9 + grain) * 1.7)))]; if (col % 2 === 0 && run < 0.7) c = [142, 156, 168]; const f = -ay0 - 0.85 + Math.abs(ax0) * 0.35 + 0.22 * Math.sin(ax0 * 9 + t * 40); if (f > 0) c = RAMP.strap[Math.min(6, 2 + Math.floor((f + grain) * 7))]; } // shot upward: the air is a rain of lines, the fire of the seat below
      if (chute) { const e = Math.hypot(x / 2.15, (y - 1.62) / 1.35), rim = 1.62 + 0.09 * Math.abs(Math.sin(x * 4.4)); if (e < 1 && y > rim) { const k = x / Math.max(0.2, Math.sqrt(Math.max(0.01, 1 - ((y - 1.62) / 1.35) ** 2)) * 2.15), gore = Math.floor((Math.asin(Math.max(-1, Math.min(1, k))) / Math.PI + 0.5) * 9), lit = 0.72 - k * 0.24 - e * e * 0.24 + ((i + j) & 1) * 0.05; c = (gore & 1 ? RAMP.red : RAMP.white)[Math.max(1, Math.min(6, Math.floor(lit * 7)))]; if (e > 0.955 || y < rim + 0.05) c = [22, 14, 20]; } else if (y <= rim && y > -1.3) for (let q = -4; q <= 4; q++) { const top = q * 0.48, foot = Math.sign(q || 1) * 0.85, u = (rim - y) / 2.6; if (Math.abs(x - top - (foot - top) * u) < 0.034) c = [150, 160, 170]; } }
    }
    { const edge = Math.hypot(i / N - 0.5, j / N - 0.5) * 1.5 + ((i + j) & 1) * 0.05 - (1.12 - g * 0.55); if (edge > 0) c = c.map((q) => q * (edge > 0.2 ? 0.42 : 0.68)); } // pulled hard, they begin to see through a tunnel
    out.set([...c, 255], n * 4);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { // outlines: where one part stands before another, the one behind goes dark
    const n = j * N + i; if (!ids[n] && ids.length) { const o = [n - 1, n + 1, n - N, n + N].some((m, k) => m >= 0 && m < N * N && !(k === 0 && !i) && !(k === 1 && i === N - 1) && ids[m] && ids[m] !== 6); if (o) out.set([9, 10, 15], n * 4); continue; }
    for (const m of [i ? n - 1 : n, i < N - 1 ? n + 1 : n, j ? n - N : n, j < N - 1 ? n + N : n]) if (ids[m] && ids[m] !== ids[n] && deep[m] > deep[n] + 0.03) { for (let k = 0; k < 3; k++) out[n * 4 + k] *= 0.42; break; }
  }
  return out;
}
onmessage = ({ data }) => { const out = draw(data); postMessage({ who: data.who, out }, [out.buffer]); };
