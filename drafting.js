// Distances and speeds in the simulation are metres and m/s.
const MPH = 2.23694;
const clamp01 = x => Math.min(1, Math.max(0, x));
function fade(x, near, far) {
  const t = clamp01((x - near) / (far - near));
  return 1 - t * t * (3 - 2 * t);
}

// Keep all state scalar so the post-finish pack can be copied independently.
export function create(level, id = 39, {draft=100, slingshot=100} = {}) {
  return {
    draftScale:draft/100, boostScale:slingshot/100,
    charge: 0, remaining: 0, grace: 0, target: -1, origin: 0,
    duration: 2.5 - level,
    tow: (level <= .5 ? 12 - 6 * level : 11 - 4 * level) / MPH * draft/100,
    boost: (20 - 8 * level) / MPH * slingshot/100,
    pursuit: .35 + .65 * ((id * 17 + 5) % 39) / 38,
    passLane: null, strength: 0
  };
}

export function reset(d) {
  d.charge = d.remaining = d.grace = d.strength = 0;
  d.target = -1;
  d.passLane = null;
}

// Observe the car whose wake is strongest. Once armed, follow that same car
// through the pull-out, even if a different wake overlaps the passing lane.
export function scan(d, car, cars, player, length) {
  d.strength = 0;
  d.gap = Infinity;
  d.lead = -1;
  d.offset = 0;
  if ((!d.tow && !d.boost) || d.remaining > 0 || car.speed <= 45) return;
  const locked = d.charge === 1;
  for (let i = 0; i < cars.length + (player ? 1 : 0); i++) {
    const other = i === cars.length ? player : cars[i];
    const id = other === player ? 39 : other.id;
    if (other === car || (locked && id !== d.target)) continue;
    let gap = other.s - car.s;
    if (gap < -length / 2) gap += length;
    else if (gap > length / 2) gap -= length;
    if (gap <= (locked ? -2 : 4.8) || gap >= 45 || other.crash?.flying) continue;
    const offset = car.lateral - other.lateral;
    const strength = gap > 4.8 ? fade(gap, 12, 45) * fade(Math.abs(offset), .65, 2.6 + gap * .027) : 0;
    if (!locked && strength <= d.strength) continue;
    d.lead = id;
    d.gap = gap;
    d.offset = offset;
    d.strength = strength;
    d.leadSpeed = other.speed;
    if (locked) break;
  }
}

export function advance(d, car, dt, throttle, brake, interrupted = false) {
  if (interrupted || car.speed <= 45 || brake > .05) {
    reset(d);
    return;
  }
  if (!d.boost) return;
  if (d.remaining > 0) {
    d.remaining = Math.max(0, d.remaining - dt);
    if (!d.remaining) d.passLane = null;
    return;
  }
  if (d.charge === 1) {
    const moved = (car.lateral - d.origin) * Math.sign(d.offset);
    if (d.lead === d.target && d.gap < 35 && Math.abs(d.offset) >= 2.35 &&
        moved >= 1.1 && throttle > .35) {
      d.remaining = d.duration;
      d.charge = d.grace = 0;
      d.target = -1;
      d.strength = 0;
      return;
    }
    if (d.strength >= .45 && throttle > .1) d.grace = .9;
    else d.grace -= dt;
    if (d.grace > 0) return;
    reset(d);
    return;
  }
  if (d.strength > .08 && throttle > .1) {
    d.charge = Math.min(1, d.charge + dt * .5 * d.strength);
    if (d.charge >= 1 - 1e-9) {
      d.charge = 1;
      d.grace = .9;
      d.target = d.lead;
      d.origin = car.lateral;
    }
  } else d.charge = Math.max(0, d.charge - 1.25 * dt);
}

// Give rivals a line to pursue before the game's normal collision avoidance.
// Fast-closing rivals still pull out early. Patient drivers follow longer.
export function rival(d, car, pack, player, track, dt, line, edge) {
  scan(d, car, pack, player.finished ? null : player, track.totalLength);
  advance(d, car, dt, 1, 0, car.crash.flying);
  if (d.remaining > 0) return d.passLane ?? line;
  if (d.lead < 0) return line;
  const centre = car.lateral - d.offset;
  if (d.charge === 1) {
    let side = Math.sign(d.offset) || (car.id % 2 ? -1 : 1);
    if (Math.abs(centre + side * 3.65) > edge) side *= -1;
    if (d.passLane === null) d.passLane = centre + side * 3.65;
    return d.passLane;
  }
  if (d.gap > 14 && d.strength > .12 && car.speed - d.leadSpeed < 7) {
    return line + (centre - line) * d.pursuit;
  }
  return line;
}

export function bonus(d, wake) {
  return d.remaining > 0 ? d.boost : d.tow * wake;
}

export function render(panel, d) {
  if (!d?.boost) d=null;
  panel.classList.toggle("hidden", !d);
  if (!d) return;
  const mode = d.remaining > 0 ? "active" : d.charge === 1 ? "ready" : "draft";
  if (panel.dataset.mode !== mode) {
    panel.dataset.mode = mode;
    panel.firstElementChild.textContent = mode === "active" ? "SLINGSHOT" :
      mode === "ready" ? "SLINGSHOT READY" : "DRAFT";
  }
  const proportion = d.remaining > 0 ? d.remaining / d.duration : d.charge;
  const percent = Math.round(100 * proportion);
  if (panel.dataset.value !== String(percent)) {
    panel.dataset.value = String(percent);
    panel.style.setProperty("--fill", percent + "%");
    panel.lastElementChild.setAttribute("aria-valuenow", String(percent));
  }
}
