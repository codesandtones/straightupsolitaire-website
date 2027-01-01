// Home page: the "100 ways to win" stage, and the description of the thumb demo.
// Everything else on the page works without this script.
(() => {
  'use strict';

  // ---- Thumb demo: CSS moves the cards, this keeps the picture's description true ----
  const thumb = document.querySelector('.thumb');
  const describe = () => {
    const cards = thumb.querySelector('#cards-top').checked ? 'top' : 'center';
    const deck = thumb.querySelector('#deck-left').checked ? 'left' : 'right';
    thumb.querySelector('.phone').setAttribute('aria-label',
      `The game with the cards at the ${cards} and the deck on the ${deck}`);
  };
  thumb.addEventListener('change', describe);
  // Safari can bring back the old choices without a change event.
  addEventListener('pageshow', describe);

  // ---- Win stage ----
  // Positions are in points on a 402-point-wide screen, as in the app's design.
  // A pose is [x, y, degrees, scale x, opacity, z, face down, scale y].
  const { PI, sin, cos, abs, floor, max, min, hypot, atan2 } = Math;
  const TAU = 2 * PI, RAD = PI / 180, CX = 201, CY = 325, TOP = 124;

  const clamp = (u) => min(1, max(0, u));
  const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const random = (i, k) => { const v = sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return v - floor(v); };
  const between = (i, k, a, b) => a + (b - a) * random(i, k);
  const turn = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  const scaleY = (p) => p[7] ?? p[3];

  // Every win starts from the four full piles.
  const pile = (i) => [32.25 + 56.25 * (i % 4), 291.25, 0, 1];
  const mix = (a, b, u) => {
    const at = (p, q) => p + (q - p) * u;
    return [at(a[0], b[0]), at(a[1], b[1]), at(a[2], b[2]), at(a[3], b[3]), 1, b[5], b[6], at(scaleY(a), scaleY(b))];
  };

  // Card faces are numbered K, Q, J ... 2, A, with spades, hearts, diamonds, clubs in each rank.
  const RANKS = ['K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2', 'A'];
  const SUITS = 'shdc';
  const reds = (i) => (floor(i / 2) % 13) * 4 + 1 + (i % 2);

  const wins = [];
  const win = (name, count, pose, options = {}) => wins.push({ name, count, pose, ...options });

  // Spread cards evenly along a drawing made of lines.
  const spread = (paths, count) => {
    const parts = [];
    let total = 0;
    for (const path of paths) {
      for (let j = 1; j < path.length; j++) {
        const [a, b] = [path[j - 1], path[j]];
        const size = hypot(b[0] - a[0], b[1] - a[1]);
        parts.push({ a, b, size, from: total });
        total += size;
      }
    }
    return Array.from({ length: count }, (_, k) => {
      const d = total * (k + 0.001) / count;
      const { a, b, size, from } = parts.find((p) => d <= p.from + p.size) ?? parts.at(-1);
      const u = (d - from) / size;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    });
  };
  const arc = (x, y, rx, ry, from, to) => Array.from({ length: 41 }, (_, j) => {
    const a = (from + (to - from) * j / 40) * RAD;
    return [x + rx * cos(a), y + ry * sin(a)];
  });
  const picture = (name, paths, count, scale, move, options = {}) => {
    const points = spread(paths, count);
    win(name, count, (i, t) => {
      const p = move([...points[i], 0, scale, 1], t);
      return [CX + p[0], CY + p[1], ...p.slice(2)];
    }, { stars: [[2.3, CX, CY], [3.3, CX, CY - 60]], ...options });
  };
  const ring = (i, n, t, r, speed) => {
    const a = i * TAU / n + speed * max(0, t - 1.4);
    return [r * cos(a), r * sin(a), a];
  };

  win('Galaxy', 42, (i, t) => {
    const k = floor(i / 3), r = 18 + k * 11.5;
    const a = (i % 3) * TAU / 3 + k * 0.27 + max(0, t - 1.3) * (2.4 - k * 0.09);
    return [CX + r * cos(a), CY + r * sin(a) * 0.92, a / RAD + 90, 0.28 + 0.025 * k];
  }, { stagger: 0.022, stars: [[2.2, CX, CY], [3.2, CX, CY]] });

  picture('Crown', [[[-130, 90], [-140, -70], [-70, 10], [0, -120], [70, 10], [140, -70], [130, 90], [-130, 90]]], 26, 0.56, (p, t) => {
    const u = max(0, t - 2.2);
    p[1] += u < 0.5 ? -70 * sin(PI * u / 0.5) : u < 0.8 ? -22 * sin(PI * (u - 0.5) / 0.3) : 0;
    return p;
  }, { stars: [[2.2, 61, 240], [2.5, 201, 190], [2.8, 341, 240]] });

  win('Royal flush', 5, (i, t) => {
    const a = (i - 2) * 11, b = cos(PI * clamp((t - 1.4 - i * 0.25) / 0.4));
    const hop = t > 2.9 ? 14 * max(0, sin((t - 2.9) * 5 - i * 0.7)) : 0;
    return [CX + 320 * sin(a * RAD), 650 - 330 * cos(a * RAD) - hop, a, 1.6 * max(0.04, abs(b)), 1, i, b > 0, 1.6];
  }, { stagger: 0.08, face: (i) => [49, 1, 5, 9, 13][i], stars: [[2.9, CX, 200], [3.4, CX, 200]] });

  win('Halo', 16, (i, t, n) => {
    const a = i * TAU / n + 1.9 * max(0, t - 1.2), d = sin(a), w = 0.55 + 0.45 * sin(t * 1.3);
    return [CX + 150 * cos(a), CY + (30 + 100 * w) * d, 0, 0.66 + 0.18 * d, 1, 50 + floor(40 * d)];
  }, { stars: [[2.7, CX, CY]] });

  picture('Sun', [arc(0, 0, 82, 82, -90, 268), ...Array.from({ length: 10 }, (_, k) => {
    const a = k * TAU / 10;
    return [[112 * cos(a), 112 * sin(a)], [172 * cos(a), 172 * sin(a)]];
  })], 34, 0.44, (p, t) => {
    const ray = hypot(p[0], p[1]) > 95;
    const [x, y] = turn(p[0], p[1], max(0, t - 2.1) * (ray ? 0.7 : -0.5));
    const g = ray ? 1 + 0.1 * sin(t * 6) : 1;
    return [x * g, y * g, atan2(y, x) / RAD + 90, 0.44, 1];
  });

  win('Wave', 24, (i, t, n) =>
    [CX - 170 + 340 * i / (n - 1), CY + 62 * sin(i * 0.5 - t * 4.5), 22 * cos(i * 0.5 - t * 4.5), 0.8]);

  picture('Diamond', [[[0, -170], [115, 0], [0, 170], [-115, 0], [0, -170]]], 24, 0.6, (p, t) => {
    const w = t > 2.2 ? cos((t - 2.2) * 2.6) : 1;
    return [p[0] * w, p[1], 0, 0.6 * max(0.12, abs(w)), 1, undefined, undefined, 0.6];
  }, { face: reds, still: 2.2 });

  win('Two rings', 28, (i, t) => {
    const outer = i < 18;
    const [x, y, a] = outer ? ring(i, 18, t, 152, 1.2) : ring(i - 18, 10, t, 82, -1.8);
    return [CX + x, CY + y, a / RAD + 90, outer ? 0.62 : 0.55];
  }, { stars: [[2.6, CX, CY]] });

  win('Caterpillar', 18, (i, t, n) => {
    const g = 0.5 + 0.5 * cos(max(0, t - 1.4) * 4);
    return [CX + (i - n / 2) * (15 + 3 * g), CY + 40 - (1 - g) * 95 * sin(PI * i / (n - 1)), 0, 0.82];
  }, { stars: [[3, CX, 200]] });

  win('Pinwheel', 32, (i, t) => {
    const k = floor(i / 8), r = 48 + k * 42;
    const a = (i % 8) * TAU / 8 + k * 0.16 + 9 * ease((t - 1.5) / 3);
    return [CX + r * cos(a), CY + r * sin(a), a / RAD + 120, 0.62];
  }, { stagger: 0.03, stars: [[3.2, CX, CY]] });

  picture('Moon', [arc(0, 0, 150, 150, 50, 310), arc(70, 0, 118, 112, 292, 68)], 28, 0.5, (p, t) => {
    const a = 0.14 * sin(max(0, t - 2.2) * 2.2);
    return [...turn(p[0], p[1], a), a / RAD, 0.5, 1];
  }, { stars: [[2.2, 290, 270], [2.8, 250, 350], [3.4, 310, 320]] });

  win('Accordion', 22, (i, t, n) => {
    const m = i - (n - 1) / 2, g = 0.35 + 0.65 * abs(cos(max(0, t - 1.3) * 2.1));
    return [CX + m * 15 * g, CY + m * m * (1 - g) * 0.9, m * (1 - g) * 6, 1.25];
  });

  win('Ring', 20, (i, t, n) => {
    const [x, y, a] = ring(i, n, t, 140, 1.5);
    return [CX + x, CY + y, a / RAD + 90, 0.7];
  }, { stars: [[2.4, CX, CY], [3.4, CX, CY]] });

  // Where card i is at time t: it leaves its pile, flies in an arc, and joins the show.
  const poseAt = (w, i, t) => {
    const u = ease((t - 0.3 - i * (w.stagger ?? 0.035)) / 0.6);
    if (u <= 0) { const p = pile(i); p[5] = -i; return p; }
    const p = mix(pile(i), w.pose(i, t, w.count), u);
    p[1] -= 40 * sin(PI * u);
    if (u < 1) p[5] = 200 + i; else p[5] ??= i;
    return p;
  };

  const stage = document.querySelector('.stage');
  const nodes = new Map();
  const add = (key, html) => {
    const box = document.createElement('template');
    box.innerHTML = html;
    nodes.set(key, box.content.firstChild);
    stage.append(box.content);
  };
  const cardHTML = (n) => {
    const rank = RANKS[floor(n / 4)], s = SUITS[n % 4], court = 'KQJ'.includes(rank);
    return `<div class="card${'hd'.includes(s) ? ' red' : ''}"><b${rank === '10' ? ' class="ten"' : ''}>${rank}</b>`
      + `<svg viewBox="0 0 52.5 82.5"><use href="#corner-${s}"/>${court ? '' : `<use href="#pip-${s}"/>`}</svg>`
      + `${court ? `<img class="face" src="assets/cards/${rank.toLowerCase()}${s}.webp" alt="">` : ''}</div>`;
  };
  const backHTML = '<div class="card back"><svg viewBox="124.32 111 107.36 122"><use href="#suit-s"/></svg></div>';

  const STARS = ['#f2c14e', '#f2c14e', '#f8f5ea', '#ff9b8f'];
  const build = () => {
    for (let n = 0; n < 52; n++) add(n, cardHTML(n));
    for (let n = 0; n < 5; n++) add(`back${n}`, backHTML);
    for (let n = 0; n < 36; n++) {
      add(`star${n}`, `<svg class="star" viewBox="0 0 24 24" style="color:${STARS[n % 4]}"><use href="#star"/></svg>`);
    }
  };

  let now = 0, time = 0, last = 0, frame = 0, seen = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const draw = () => {
    const w = wins[now], unit = stage.clientWidth / 402, used = new Set();
    const place = (key, x, y, angle, sx, sy, opacity, z) => {
      const { style } = nodes.get(key);
      style.transform = `translate(${(x * unit).toFixed(2)}px, ${((y - TOP) * unit).toFixed(2)}px) rotate(${angle.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      style.opacity = opacity;
      style.zIndex = Math.round(z);
      used.add(key);
    };
    let backs = 0;
    for (let i = 0; i < w.count; i++) {
      const p = poseAt(w, i, time);
      const faceDown = p[6] && p[5] >= 0;
      place(faceDown ? `back${backs++}` : w.face ? w.face(i) : i, p[0], p[1], p[2], p[3], scaleY(p), p[4] ?? 1, p[5] + 100);
    }
    (w.stars ?? []).forEach(([start, x, y], k) => {
      const u = (time - start) / 1.2;
      if (u <= 0 || u >= 1) return;
      for (let j = 0; j < 12; j++) {
        const a = j * TAU / 12 + k, d = between(j, k, 70, 150) * (1 - (1 - u) ** 2.4);
        const size = 0.7 + 0.5 * sin(PI * min(1, u * 1.3 + 0.15));
        place(`star${k * 12 + j}`, x + d * cos(a), y + d * sin(a) + 70 * u * u, between(j, k + 9, -220, 220) * u,
          size, size, u < 0.7 ? 1 : (1 - u) / 0.3, 300);
      }
    });
    for (const [key, node] of nodes) if (!used.has(key)) node.style.opacity = 0;
  };

  // A win plays for 5 seconds and slows down at the end. Then nothing moves until the visitor asks
  // for another one (WCAG 2.2.2).
  const LENGTH = 5, SLOW = 0.8;
  let played = 0;
  const show = (n) => { now = n % wins.length; played = 0; };
  const step = (at) => {
    played = min(LENGTH, played + min(0.05, (at - (last || at)) / 1000));
    last = at;
    const slow = max(0, played - LENGTH + SLOW);
    time = played - slow * slow / (2 * SLOW);
    draw();
    if (played < LENGTH) frame = requestAnimationFrame(step);
  };
  // Run only while the stage is on the screen. With Reduce Motion, show one picture.
  const update = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (!seen) return;
    if (!nodes.size) build();
    if (still.matches) { time = wins[now].still ?? 2.8; draw(); } else frame = requestAnimationFrame(step);
  };

  document.querySelector('.wins button').addEventListener('click', () => { show(now + 1); update(); });
  still.addEventListener('change', update);
  new ResizeObserver(() => { if (nodes.size) draw(); }).observe(stage);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; update(); }).observe(stage);
})();
