// Who joins the radio channel: one quiet line for each of them at the right, one a moment after the other. It is unrolled where it stands and rolled up again, so that it never leaves the glass.
const NAMES = { rook: 'Rook', frost: 'Frost', ember: 'Ember' }, STAY = 2.8;
export function createChannel({ sound = null } = {}) {
  const box = document.createElement('div'); box.className = 'channel'; box.setAttribute('role', 'status'); document.body.append(box); let t = 0; const list = [];
  // id joins in `wait` seconds
  const join = (id, wait = 0) => { if (!list.some((o) => o.id === id && t < o.at + STAY)) list.push({ id, at: t + wait, el: null }); };
  function step(dt) {
    t += dt; for (let i = list.length - 1; i >= 0; i--) { const o = list[i];
      if (!o.el && t >= o.at) { const el = o.el = document.createElement('div'); el.className = `joined ${o.id}`; el.innerHTML = `<p><b>${NAMES[o.id]}</b> joined the channel</p><i></i>`; box.append(el); void el.offsetWidth; el.classList.add('in'); sound?.play('join', { gain: 0.8, pan: 0.45, rate: o.id === 'ember' ? 1.12 : 1 }); }
      if (!o.el) continue; if (t > o.at + STAY) o.el.classList.replace('in', 'out'); if (t > o.at + STAY + 0.4) { o.el.remove(); list.splice(i, 1); }
    }
  }
  return { join, step, remove() { box.remove(); } };
}
