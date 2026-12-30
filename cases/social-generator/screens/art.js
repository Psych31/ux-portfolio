// Palas artwork, drawn in code. A warp-weighted loom, the kind used in ancient Greece: cloth grows from the top down.
globalThis.ART = (() => {
  const INK = "#2b1230", GOLD = "#f8bd2b", CLAY = "#cf5630", OLIVE = "#77852c", BONE = "#f6eef2", WARP = "#c9b8d6", C = 5;
  const T = { // woven tiles, one character per stitch
    leaf: ["....##......", "..####..##..", ".####..####.", "##....####..", "############", "##....####..", ".####..####.", "..####..##..", "....##......"],
    key: ["#####.", "#...#.", "#.###.", "#.....", "######"],
    gem: ["...#....", "..###...", ".##.##..", "##...##.", ".##.##..", "..###...", "...#...."],
    zig: ["..#...", ".###..", "##.##.", "#...##"]
  };
  const svg = (h, body, slice = "xMidYMid slice") => `<svg viewBox="0 0 390 ${h}" preserveAspectRatio="${slice}" aria-hidden="true">${body}</svg>`;
  const line = (d, c = GOLD, w = 3, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const brush = (d, c, w) => line(d, INK, w + 2.5, 'opacity=".75"') + line(d, c, w) + line(d, "#fff3cf", w * .22, `opacity=".55" stroke-dasharray="17 5 9 7" transform="translate(0 ${-w * .24})"`) + line(d, INK, w * .2, `opacity=".4" stroke-dasharray="11 6 21 4" transform="translate(0 ${w * .24})"`);
  // One woven band. share = how far across it has been woven (0 to 1).
  function band(tile, y, bg, fg, share = 1) {
    const rows = ["", ...T[tile], ""], n = 78; let b = "", f = "", edge = "";
    rows.forEach((r, i) => {
      const end = share === 1 ? n : Math.round(n * share) + [0, 2, -1, 1, 3, 0, -2, 2, 1, -1][i % 10], yy = y + i * C;
      b += `M0 ${yy + C / 2}h${end * C}`;
      for (let x = 0; x < end; x++) if (r && r[x % r.length] === "#") f += `M${x * C} ${yy + C / 2}h${C}`;
      if (share < 1 && i % 3 === 1) edge += line(`M${end * C} ${yy + 2}q14 ${4 + i} ${24 + i * 2} ${1 - i}`, bg, 2);
    });
    let grid = ""; for (let i = 0; i <= rows.length; i++) grid += `M0 ${y + i * C}H${n * C}`;
    return { h: rows.length * C, s: `<g class="weave"><path d="${b}" stroke="${bg}" stroke-width="${C + .3}"/><path d="${f}" stroke="${fg}" stroke-width="${C}"/>${share === 1 ? line(grid, INK, .7, 'opacity=".28"') : ""}</g>${edge}` };
  }
  const warp = (y1, y2, gap = 15) => { let d = ""; for (let x = 7.5; x < 390; x += gap) d += `M${x} ${y1}V${y2}`; return brush(d, WARP, 1.3); };
  const weights = y => { let s = ""; for (let x = 22; x < 390; x += 45) s += `<path d="M${x - 8} ${y}h16l5 21a13 6 0 0 1-26 0z" fill="${CLAY}"/><circle cx="${x}" cy="${y + 7}" r="2.6" fill="${INK}"/>`; return s; };
  const sprig = (x, y, flip = 1) => { let l = ""; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) l += `<ellipse cx="${20 + i * 19}" cy="${s * 9 - i * 3}" rx="11" ry="4.6" transform="rotate(${s * 32 - 8} ${20 + i * 19} ${s * 9 - i * 3})" fill="${OLIVE}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${flip} 1)">${brush("M0 2Q55 0 112 -18", OLIVE, 2.5)}${l}<circle cx="116" cy="-19" r="5.5" fill="${GOLD}"/></g>`; };
  const BANDS = [["leaf", GOLD, INK, 1], ["gem", CLAY, BONE, 2 / 3], ["zig", OLIVE, GOLD, 1 / 3]];
  return {
    // Athena's helmet, in profile
    mark: () => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M25 5C17-2 3 2 2 16v13l5-2V17C7 10 13 5 22 8z" fill="#35b5a6"/><path d="M9 28V17C9 11 13 8 18 8c6 0 9 4 9 9v7l-3-3v-4h-7c0 3 5 4 5 7l-3 7h-5l-2-3z" fill="#dfe4ea"/></svg>`,
    strip: w => { const b = w === "a" ? band("zig", -5, CLAY, BONE) : band("zig", -5, OLIVE, BONE); return svg(20, b.s, "none"); },
    tangle: () => svg(178, brush("M400 96C330 150 230 60 158 82S66 158 116 160S196 96 142 76S40 96 72 142S170 170 166 118S84 58 60 104S96 172 134 140S120 78 92 108S70 178 46 178", BONE, 2.6)),
    pair: () => svg(132, brush("M-5 104C80 60 120 150 200 104S320 60 400 104", CLAY, 5) + brush("M-5 104C80 148 120 58 200 104S320 148 400 104", OLIVE, 5)),
    threads: n => { let s = warp(74, 178); [GOLD, CLAY, OLIVE, BONE].slice(0, n).forEach((c, i) => { let d = `M0 ${92 + i * 20}`; for (let x = 0; x < 390; x += 30) d += `q7.5 -9 15 0t15 0`; s += `<g class="weave">${brush(d, c, 7)}</g>`; }); return svg(178, brush("M0 74H390", CLAY, 7) + s); },
    loom: ids => { let y = 77, s = ""; for (const i of ids) { const [t, bg, fg, share] = BANDS[i], b = band(t, y, bg, fg, share); s += b.s; y += b.h + 5; }
      const h = ids.length ? 262 : 430; return svg(h, warp(74, h - 30) + s + brush("M0 74H390", CLAY, 7) + weights(h - 34)); },
    finished: done => { const a = band("key", 70, GOLD, INK); let fringe = ""; for (let x = 5; x < 390; x += 10) fringe += `M${x} ${70 + a.h}v${x % 20 === 5 ? 15 : 11}`; return svg(132, line(fringe, GOLD, 2.4) + a.s + (done ? `<g transform="translate(7 44) scale(.38)">${sprig(462, 0) + sprig(452, 0, -1)}</g>` : "")); },
    loose: () => { const a = band("key", 66, GOLD, INK); return svg(132, a.s + brush("M262 101C262 128 318 128 304 112S262 118 284 140", BONE, 3)); },
    snap: () => svg(262, brush("M-5 128C60 88 92 190 158 150", GOLD, 6) + brush("M395 128C330 168 300 90 236 132", GOLD, 6) + brush("M158 150l18 -14M158 150l22 0M158 150l15 13M236 132l-18 -10M236 132l-21 5M236 132l-13 15", GOLD, 2.6))
  };
})();
