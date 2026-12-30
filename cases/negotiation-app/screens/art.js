// Medieval artwork. The pieces, hall and board are 3D renders made by scripts/sculpt.mjs; heraldry and ornament are drawn here.
globalThis.ART = (() => {
  const INK = "#2a1710", VELLUM = "#f3e6c4", GOLD = "#d9a227", RED = "#b92f1d", BLUE = "#24418e", GREEN = "#4c8570", IVORY = "#fdf5df";
  const p = (d, f, w = 3) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, l = (d, c = INK, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const HOUSE = { "#b92f1d": "red", "#6d2f74": "purple", "#c98d14": "gold", [BLUE]: "blue" }, seen = {}, file = (n, c) => { const f = `art/${n}-${HOUSE[c]}.webp`; if (!seen[f]) (seen[f] = new Image()).src = f; return f; };
  // Each render is 100 x 140, standing on its plinth. c = the colour of its house.
  const piece = (k, c, extra = "") => `<image href="${file(k, c)}" width="100" height="140" ${extra}/>`;
  const fig = (k, x, y, s, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-50 -138)">${piece(k, c)}</g>`; // x, y = middle of the plinth
  const svg = (w, h, b, extra = "") => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${extra}>${b}</svg>`;
  // The hall, darkened towards the edges so the pieces stand out.
  const hall = (c, h) => `<defs><radialGradient id="dusk" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#120703" stop-opacity=".12"/><stop offset="1" stop-color="#120703" stop-opacity=".72"/></radialGradient></defs><image href="${file("hall", c)}" width="390" height="${h}" preserveAspectRatio="xMidYMax slice"/><rect width="390" height="${h}" fill="url(#dusk)"/>`;
  const vine = (y, w = 390) => { let s = l(`M0 ${y}` + Array.from({ length: Math.ceil(w / 60) }, () => "q15 -12 30 0t30 0").join(""), GREEN, 3); for (let x = 15, i = 0; x < w; x += 30, i++) { const u = i % 2 ? 1 : -1; s += p(`M${x} ${y + u * 5}q-9 ${u * 4} -4 ${u * 13}q10 1 11 -${u > 0 ? 9 : -9}q-1 -4 -7 -${u > 0 ? 4 : -4}z`, [RED, BLUE, GOLD][i % 3], 1.6) + `<circle cx="${x + 15}" cy="${y - u * 9}" r="3" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>`; } return s; };
  const CHARGE = { chevron: "M8 56L40 28L72 56V72L40 44L8 72Z", star: "M40 16L47 36L68 36L51 49L57 70L40 57L23 70L29 49L12 36L33 36Z", tower: "M20 22h9v7h7v-7h8v7h7v-7h9v18l-5 5v27H25V45l-5-5z", moon: "M48 16A28 28 0 1 0 64 60A23 23 0 0 1 48 16Z" };
  const shield = (c, ch, dim) => p("M4 4H76V46Q76 78 40 96Q4 78 4 46Z", dim ? "#d8c79f" : c, 4) + (dim ? "" : `<path d="${CHARGE[ch]}" fill="${IVORY}" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>` + l("M10 10H70V46Q70 73 40 89Q10 73 10 46Z", GOLD, 2.5));
  const KIND = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" }, Q = 43.75;
  const sq = s => [(s.charCodeAt(0) - 97) * Q + Q / 2, (8 - s[1]) * Q + Q - 1.5];
  // start: a real position. before: moves already played. moves: [[from, to], [from, to]], yours, then theirs. Castling lists king and rook.
  function board(start, before, moves, c) { 
    const P = {}; start.split("/").forEach((row, y) => { let x = 0; for (const ch of row) if (+ch) x += +ch; else P["abcdefgh"[x++] + (8 - y)] = { k: KIND[ch.toLowerCase()], mine: ch < "a" }; });
    before.forEach(m => { for (let j = 0; j < m.length; j += 2) { P[m[j + 1]] = P[m[j]]; delete P[m[j]]; } });
    const gone = [], mark = []; moves.forEach((m, i) => { for (let j = 0; j < m.length; j += 2) { const f = m[j], t = m[j + 1]; if (P[t]) gone.push([t, P[t], i]); P[t] = { ...P[f], from: P[f].from || f, i: P[f].from ? P[f].i : i }; delete P[f]; if (!j) mark.push(f, t); } });
    const draw = (s, o) => `<ellipse cx="${sq(s)[0]}" cy="${sq(s)[1] - 4}" rx="17" ry="6.500" fill="${o.mine ? c : BLUE}" stroke="${VELLUM}" stroke-width="1"/>` + fig(o.k, ...sq(s), .325, o.mine ? c : BLUE, !o.mine), hl = [...new Set(mark)].map(s => { const [x, y] = sq(s); return `<rect x="${x - Q / 2 + 2}" y="${y - Q + 3.500}" width="${Q - 4}" height="${Q - 4}" fill="${GOLD}" opacity=".62"/>`; }).join("");
    const order = Object.entries(P).sort((a, b) => b[0][1] - a[0][1]).map(([s, o]) => { if (!o.from) return draw(s, o); const [x, y] = sq(s), [a, b] = sq(o.from); return `<g class="go go${o.i}" style="--dx:${a - x}px;--dy:${b - y}px">${draw(s, o)}</g>`; }).join("");
    return svg(350, 350, `<image href="art/board.webp" width="350" height="350"/>${hl}${order}${gone.map(([s, o, i]) => `<g class="gone gone${i}">${draw(s, o)}</g>`).join("")}`); }
  return {
    board, crest: (c, ch) => svg(80, 100, shield(c, ch)), flag: (c, on) => svg(80, 100, shield(c, "star", !on)),
    // A piece you own stands in a painter's spotlight; one you don't is a shadow.
    figure: (k, c, locked) => svg(100, 142, (locked ? "" : `<defs><radialGradient id="spot" cx=".62" cy=".62" r=".75"><stop offset="0" stop-color="#7d764b"/><stop offset=".55" stop-color="#3a3726"/><stop offset="1" stop-color="#15130f"/></radialGradient></defs><rect width="100" height="142" fill="url(#spot)"/>`) + piece(k, c, locked ? 'opacity=".28" style="filter:grayscale(1) brightness(.4)"' : "")),
    court: c => svg(390, 190, hall(c, 190) + [["rook", 48, 168, .98], ["king", 236, 166, 1.08], ["queen", 154, 166, 1.06], ["bishop", 342, 168, 1], ["knight", 290, 186, 1.04], ["pawn", 100, 186, .92]].map(([k, x, y, z]) => fig(k, x, y, z, c)).join("")),
    hall: c => svg(390, 170, hall(c, 170) + fig("knight", 100, 166, 1.12, c) + fig("bishop", 298, 166, 1.08, BLUE, true)),
    face: (c, who) => svg(390, 160, hall(c, 160) + fig("pawn", 118, 157, .96, c) + fig(who, 280, 156, 1.06, BLUE, true)),
    meet: c => svg(390, 160, hall(c, 160) + fig("bishop", 322, 150, 1.02, BLUE, true) + fig("pawn", 246, 157, .92, BLUE, true) + fig("pawn", 124, 157, .92, c)),
    border: () => svg(390, 46, vine(23)),
    seal: () => svg(60, 60, p("M30 3Q42 1 47 11Q59 16 56 29Q60 42 48 47Q42 59 30 56Q17 60 12 48Q1 42 4 30Q0 17 13 12Q18 1 30 3Z", RED) + `<g transform="translate(18 13) scale(.3)"><path d="${CHARGE.tower}" fill="${VELLUM}"/></g>`),
    initial: ch => svg(76, 76, `<rect x="2" y="2" width="72" height="72" fill="${BLUE}" stroke="${INK}" stroke-width="3"/><rect x="7" y="7" width="62" height="62" fill="none" stroke="${GOLD}" stroke-width="2.500"/>${l("M12 60Q26 40 14 14M64 14Q50 36 62 62M22 64Q38 56 54 65M24 12Q38 20 54 12", GREEN, 3)}<circle cx="14" cy="36" r="3.500" fill="${GOLD}"/><circle cx="61" cy="39" r="3.500" fill="${RED}"/><text x="38" y="57" text-anchor="middle" font-family="Grenze Gotisch" font-weight="700" font-size="58" fill="${GOLD}" stroke="${INK}" stroke-width="1.500">${ch}</text>`)
  };
})();
