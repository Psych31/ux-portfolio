// Clickable prototype. Progress is saved in this browser only. Languages: en, es, or mix (help in Spanish, messages in English).
const q = new URLSearchParams(location.search), SHOT = q.has("shot"), TEST = q.has("test"), KEY = "counteroffer-v1" + (TEST ? "-test-" + q.get("test") : ""), PRACTICE = /^((promise|invoice|tower|raise)_)?(msg|r_[abc][12]?|back_[abc]|try_[abc]|line|w_ph)$/; if (TEST) document.body.classList.add("testing"); if (SHOT) document.body.classList.add("shot");
const SCREENS = { profile: "Create a profile", home: "The court (home)", letter: "The letter", reply: "Your reply", move: "The move", second: "Their answer", move2: "The second move", feedback: "What it means", reward: "Session reward", quests: "Side quests", rewards: "Rewards", write: "Write your own", friendly: "Move: friendly", firm: "Move: firm", leave: "Leaving early" };
const XP = { profile: 10, first: 20, new: 15, again: 5, scout: 30, scribe: 40, elder: 40, messenger: 50 };
const RANKS = [["pawn", 0], ["knight", 50], ["bishop", 100], ["rook", 200], ["queen", 350]];
const PIECE = { pawn: "profile", knight: "session", bishop: "scout", rook: "messenger", queen: "scribe", king: "elder" }; // piece: how it's earned
// The stories. "late" is the short first one; the others have a second round and six endings. Chess moves are in lines.js.
const STORIES = { late: "bishop", promise: "knight", invoice: "queen", tower: "rook", raise: "king" }, TWO = s => s !== "late";
const COLORS = { red: "#b92f1d", purple: "#6d2f74", gold: "#c98d14" }, CHARGES = ["chevron", "star", "tower", "moon"];
const monday = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toDateString(); };
const fresh = () => ({ lang: ["es", "mix"].includes(q.get("lang")) ? q.get("lang") : "en", name: "", color: "red", charge: "chevron", goal: 2, xp: 0, tried: [], done: [], weeks: [], mine: "" });
const demo = () => ({ ...fresh(), name: "Sam", xp: 65, tried: ["late:a", "late:c", "tower:a1"], done: ["profile", "session"], weeks: [monday()] }); // sample player for the exported pictures
let st = fresh(); if (SHOT && !q.has("empty")) st = demo(); else if (!SHOT) try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
st.tried = st.tried.map(x => x.includes(":") ? x : "late:" + x); // older saves
const ses = { story: STORIES[q.get("story")] ? q.get("story") : "late", pick: (q.get("pick") || "c")[0], pick2: q.get("pick") || "a1", gains: ["new"], up: false, piece: null, back: "letter", oops: false, copied: null, draft: "" };
const save = () => { if (!SHOT) try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const el = document.getElementById("screen"), nav = document.getElementById("nav"), notes = document.getElementById("notes");
let used = new Set();
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inEnglish = k => st.lang === "en" || st.lang === "mix" && PRACTICE.test(k), raw = k => COPY[k][inEnglish(k) ? 0 : 1].replace("{line}", () => raw("line"));
const plain = k => { used.add(k); return esc(raw(k)); }, t = k => st.lang === "mix" && PRACTICE.test(k) ? `<span lang="en">${plain(k)}</span>` : plain(k), msgLang = () => st.lang === "es" ? "es" : "en";
const OLD = { title: "s1", tease: "s1_m" }, k_ = (f, s = ses.story) => TWO(s) ? s + "_" + f : OLD[f] || f, S = (f, s) => t(k_(f, s)), found = s => st.tried.filter(x => x.startsWith(s + ":")).length;
const C = () => COLORS[st.color], rank = xp => RANKS.filter(r => xp >= r[1]).pop()[0], has = k => st.done.includes(k), pname = k => t(k === "king" ? "piece_king" : "rank_" + k);
const sessions = () => st.weeks.filter(w => w === monday()).length;
const bar = leave => `<div class="bar"><span class="word">Counteroffer</span>${leave ? `<button data-act="leave">${t("leave")}</button>` : st.done.length ? `<b>${st.xp} ${t("xp")}</b>` : ""}</div>`;
const art = a => `<div class="art">${a}</div>`, edge = () => `<div class="edge">${ART.border()}</div>`;
const main = (k, a) => `<button class="main" data-act="${a}">${t(k)}</button>`, quiet = (k, a) => `<button class="quiet" data-act="${a}">${t(k)}</button>`;
const on = (act, yes, body, cls, label) => `<button class="${cls}" data-act="${act}" aria-pressed="${yes}"${label ? ` aria-label="${label}"` : ""}>${body}</button>`;
const tabs = at => `<div class="pad"></div><nav class="tabs">${[["home", "tab_home"], ["quests", "tab_quests"], ["rewards", "tab_set"]].map(([s, k]) => `<button data-act="go:${s}"${s === at ? ' aria-current="page"' : ""}>${t(k)}</button>`).join("")}</nav>`;
// Gives XP and pieces once. Returns nothing; the reward screen reads ses.
function earn(k) { const before = rank(st.xp); st.xp += XP[k]; ses.gains.push(k); if (rank(st.xp) !== before) ses.up = true; }
function finish(k) { if (has(k)) return; st.done.push(k); earn(k); ses.piece = Object.keys(PIECE).find(p => PIECE[p] === k); }
const clear = () => { ses.gains = []; ses.up = false; ses.piece = null; };
const moveView = (p, second) => { if (p) ses.pick = p; const k = second ? ses.pick2 : ses.pick, L = LINES[ses.story], two = TWO(ses.story);
  return `${bar(true)}<div class="boardwrap" role="img" aria-label="${plain(k_("m_" + k))}">${ART.board(L.start, second ? L[k[0]].moves : [], L[k].moves, C())}</div><h1>${S("h_" + k[0])}</h1><p>${S("m_" + k)}</p><p class="opening">${S(two ? "chess" : "c_" + k)}</p><div class="foot">${two && !second ? main("next", "go:second") : main("why", "go:feedback")}${quiet("replay", "replay")}</div>`; };
const myLines = () => [...Object.keys(STORIES).filter(found).map(x => raw(k_("line", x))), st.mine].filter(Boolean);
const choice = (k, act) => `<button class="move" data-act="${act}:${k}">${ART.figure(LINES[ses.story][k].piece, C())}<span>${S("r_" + k)}</span></button>`;
const views = {
  profile: () => `${bar()}${art(ART.court(C()))}<h1>${t("prof_h")}</h1><p class="lead">${t("prof_p")}</p><label class="label" for="name" style="margin-top:0">${t("name")}</label><input type="text" id="name" maxlength="18" autocomplete="off" value="${esc(st.name)}" placeholder="${plain("name_ph")}">
    <p class="label">${t("crest")}</p><div class="row">${Object.entries(COLORS).map(([k, c]) => on("color:" + k, st.color === k, `<i style="background:${c}"></i>`, "swatch", plain("col_" + k))).join("")}</div><div class="row" style="margin-top:8px">${CHARGES.map(k => on("charge:" + k, st.charge === k, ART.crest(C(), k), "pick", plain("arms_" + k))).join("")}</div>
    <div class="two"><div><p class="label">${t("goal")}</p><div class="row">${[1, 2, 3].map(n => on("goal:" + n, st.goal === n, n, "pick num")).join("")}</div></div><div><p class="label">${t("coach")}</p><div class="lang">${on("lang:en", st.lang === "en", "EN", "", "English")}${on("lang:es", st.lang !== "en", "ES", "", "Español")}</div></div></div>
    <div class="foot">${main("start", "join")}</div>`,
  home: () => { const r = rank(st.xp), i = RANKS.findIndex(x => x[0] === r), nx = RANKS[i + 1], n = sessions(), left = st.goal - n, pct = nx ? (st.xp - RANKS[i][1]) / (nx[1] - RANKS[i][1]) * 100 : 100;
    return `${bar()}${art(ART.hall(C()))}<div class="me">${ART.crest(C(), st.charge)}<div><h1>${st.name ? esc(st.name) : t("guest")}</h1><p><b>${pname(r)}</b>, ${nx ? `${nx[1] - st.xp} ${t("xp")} ${t("next_rank")} ${pname(nx[0])}` : t("top_rank")}</p><div class="meter"><i style="width:${pct}%"></i></div></div></div>
    <div class="week"><p><b>${t("week")}</b><br>${left > 0 ? `${t("week_left")} ${left}` : t("week_done")}</p>${Array.from({ length: st.goal }, (_, j) => ART.flag(C(), j < n)).join("")}</div>
    <div class="stories"><h2>${t("stories")}</h2>${Object.keys(STORIES).map(x => `<button data-act="story:${x}"><span><b>${S("title", x)}</b>${S("tease", x)}</span><small>${found(x)}/${TWO(x) ? 6 : 3}<br>${t("endings")}</small></button>`).join("")}</div>${tabs("home")}`; },
  letter: () => { const k = k_("msg"), m = raw(k), x = ses.story; used.add(k); return `${bar(true)}${art(TWO(x) ? ART.face(C(), STORIES[x]) : ART.meet(C()))}<h1>${S("title")}</h1><p>${S("who")}</p><div class="letter" lang="${msgLang()}"><span class="init" aria-hidden="true">${ART.initial(m[0])}</span><span aria-label="${esc(m)}">${esc(m.slice(1))}</span><span class="seal">${ART.seal()}</span></div>
    <h2>${t("stake_h")}</h2><p>${S("stake")}</p><p class="key">${S("key")}</p>${x === "tower" ? `<p class="fiction">${S("note")}</p>` : ""}<div class="foot">${main("answer", "go:reply")}</div>`; },
  reply: () => `${bar(true)}<p class="said">${S("msg")}</p><h1>${t("reply_h")}</h1><p class="lead">${t("reply_p")}</p><div class="moves">${["a", "b", "c"].map(k => choice(k, "pick")).join("")}</div><div class="foot">${edge()}</div>`,
  second: () => { const k = ses.pick; return `${bar(true)}<p class="mine">${S("r_" + k)}</p><p class="label">${t("they_said")}</p><p class="said" style="margin-top:4px">${S("back_" + k)}</p><h1>${t("now_h")}</h1><div class="moves">${["1", "2"].map(n => choice(k + n, "pick2")).join("")}</div><div class="foot">${edge()}</div>`; },
  move2: () => moveView(null, true),
  move: () => moveView(), friendly: () => { ses.story = "late"; return moveView("a"); }, firm: () => { ses.story = "late"; return moveView("b"); },
  feedback: () => { const k = ses.pick; if (TWO(ses.story)) { const e = ses.pick2; return `${bar(true)}${edge()}<h1 style="margin-top:8px">${S("h_" + e[0])}</h1><p class="lead">${t("note")}</p><dl class="facts">${["gain", "cost"].map(f => `<div><dt>${t(f)}</dt><dd>${S(f + "_" + e)}</dd></div>`).join("")}<div><dt>${t("hidden_h")}</dt><dd>${S("hidden")}</dd></div></dl><p class="motto">${S("lesson")}</p><div class="alt"><b>${t("idea_h")} ${S("author")}</b>${S("idea")}</div><div class="foot">${main("collect", "collect")}</div>`; } return `${bar(true)}${edge()}<h1 style="margin-top:8px">${t("h_" + k)}</h1><p class="lead">${t("note")}</p><dl class="facts">${["read", "gain", "cost"].map(f => `<div><dt>${t(f)}</dt><dd>${t(f + "_" + k)}</dd></div>`).join("")}</dl><div class="alt"><b>${t("try")}</b>${t("try_" + k)}</div><p class="motto">${t("lesson")}</p><div class="foot">${main("collect", "collect")}</div>`; },
  reward: () => { const label = k => t({ profile: "x_profile", first: "x_first", new: "x_new", again: "x_again" }[k] || "q_" + k), r = rank(st.xp), show = ses.piece || r;
    return `${bar()}${edge()}<h1 style="margin-top:8px">${t("won_h")}</h1><div class="prize">${ART.figure(show, C())}<div>${ses.up ? `<h2>${t("rank_up")} ${pname(r)}</h2>` : ""}${ses.piece ? `<p>${t("got_piece")} <b>${pname(ses.piece)}</b></p>` : ses.up ? "" : `<h2>${pname(r)}</h2>`}</div></div>
    <ul class="tally">${ses.gains.map(k => `<li>${label(k)}<b class="xpt">+${XP[k]} ${t("xp")}</b></li>`).join("")}</ul><p class="label" style="margin-top:20px">${t("lines_h")}</p><p class="alt" style="margin-top:0;font-size:22px">${S("line")}</p><div class="foot">${main("home", "go:home")}${found(ses.story) < (TWO(ses.story) ? 6 : 3) ? quiet("again", "go:reply") : quiet("tab_quests", "go:quests")}</div>`; },
  quests: () => `${bar()}${edge()}<h1 style="margin-top:8px">${t("q_h")}</h1><p class="lead">${t("q_p")}</p><div class="qs">${[["scout", "bishop", "begin", "go:home"], ["scribe", "queen", "begin", "go:write"], ["elder", "king", "did", "honor:elder"], ["messenger", "rook", "did", "honor:messenger"]].map(([k, f, b, a]) => `<div class="q">${ART.figure(f, C(), !has(k))}<div><b>${t("q_" + k)}</b><p>${t(`q_${k}_d`)}</p><span class="xpt">+${XP[k]} ${t("xp")}</span></div>${has(k) ? `<b>${t("done")}</b>` : `<button data-act="${a}" aria-label="${plain(b)}: ${plain("q_" + k)}">${t(b)}</button>`}</div>`).join("")}</div>${tabs("quests")}`,
  rewards: () => { const got = Object.keys(PIECE).filter(k => has(PIECE[k])), lines = myLines();
    return `${bar()}<h1 style="margin-top:16px">${t("set_h")}</h1><p class="lead" style="margin:0">${t("set_p")} ${got.length}/6</p><div class="set">${Object.keys(PIECE).map(k => `<div class="${got.includes(k) ? "got" : ""}">${ART.figure(k, C(), !got.includes(k))}<b>${pname(k)}</b><br><small>${t("how_" + k)}</small></div>`).join("")}</div>
    <h2 style="margin-bottom:6px">${t("lines_h")}</h2>${lines.length ? lines.map((x, i) => `<div class="use"><span lang="${msgLang()}">${esc(x)}</span><button class="quiet" data-act="copy:${i}">${t(ses.copied === i ? "copied" : "copy")}</button></div>`).join("") : `<p>${t("lines_none")}</p>`}${tabs("rewards")}`; },
  write: () => `${bar(true)}<p class="said">${t("msg")}</p><h1 id="wh">${t("w_h")}</h1><textarea id="mine" rows="5" lang="${msgLang()}" maxlength="220" aria-labelledby="wh" placeholder="${plain("w_ph")}">${esc(ses.draft)}</textarea>${ses.oops ? `<p class="oops" role="alert">${t("w_empty")}</p>` : ""}<p class="label">${t("w_check")}</p><div class="checks">${[1, 2, 3].map(n => `<label><input type="checkbox">${t("w_" + n)}</label>`).join("")}</div><p class="lead" style="margin:8px 0 0">${t("w_note")}</p><div class="foot">${main("w_save", "scribe")}</div>`,
  leave: () => `${bar()}${art(ART.hall(C()))}<h1>${t("leave_h")}</h1><p class="lead">${t("leave_p")}</p><div class="foot">${main("stay", "go:" + ses.back)}${quiet("go", "go:home")}</div>`
};
const current = () => { const h = location.hash.slice(1); return SCREENS[h] ? h : st.done.length ? "home" : "profile"; }, show = id => location.hash === "#" + id ? render() : (location.hash = id);
function render() { used = new Set(); el.innerHTML = views[current()](); document.documentElement.lang = st.lang === "en" ? "en" : "es"; const ids = Object.keys(SCREENS), link = id => `<a href="#${id}" ${id === current() ? 'aria-current="page"' : ""}>${SCREENS[id]}</a>`;
  nav.innerHTML = `<b>Session</b>${ids.slice(0, 9).map(link).join("")}<b>Beyond the session</b>${ids.slice(9).map(link).join("")}`;
  document.querySelectorAll(".rail [data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === st.lang));
  notes.innerHTML = [...used].filter(k => COPY[k][2]).map(k => `<li><b>${t(k)}</b>${esc(COPY[k][2])}</li>`).join(""); }
const acts = {
  go: show, color: v => { st.color = v; save(); render(); }, charge: v => { st.charge = v; save(); render(); }, goal: v => { st.goal = +v; save(); render(); },
  lang: v => { st.lang = v; save(); render(); },
  join: () => { st.name = document.getElementById("name").value.trim(); clear(); finish("profile"); save(); show("home"); },
  story: x => { ses.story = x; show("letter"); }, pick: k => { ses.pick = k; show("move"); }, pick2: k => { ses.pick2 = k; ses.pick = k[0]; show("move2"); }, replay: () => render(), leave: () => { ses.back = current(); show("leave"); },
  collect: () => { const k = ses.story + ":" + (TWO(ses.story) ? ses.pick2 : ses.pick); clear(); if (st.tried.includes(k)) earn("again"); else { earn(st.tried.length ? "new" : "first"); st.tried.push(k); }
    if (!has("session")) { st.done.push("session"); ses.piece = "knight"; } if (found(ses.story) >= 3) finish("scout"); st.weeks.push(monday()); save(); show("reward"); },
  honor: k => { clear(); finish(k); save(); render(); },
  scribe: () => { if (!ses.draft.trim()) { ses.oops = true; return render(); } st.mine = ses.draft.trim(); ses.oops = false; clear(); finish("scribe"); save(); show("rewards"); },
  copy: i => { const lines = myLines(); navigator.clipboard?.writeText(lines[i]).catch(() => {}); ses.copied = +i; render(); }
};
el.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (!b) return; const [a, v] = b.dataset.act.split(":"); acts[a](v); document.querySelector(`#screen [data-act="${b.dataset.act}"]`)?.focus(); });
el.addEventListener("input", e => { if (e.target.id === "mine") ses.draft = e.target.value; if (e.target.id === "name") st.name = e.target.value; });
document.querySelector(".rail .lang").addEventListener("click", e => { if (e.target.dataset.lang) { st.lang = e.target.dataset.lang; save(); render(); } });
document.getElementById("reset").addEventListener("click", () => { const l = st.lang; st = { ...fresh(), lang: l }; ses.draft = ""; save(); show("profile"); });
addEventListener("hashchange", () => { ses.copied = null; ses.oops = false; render(); el.scrollTop = 0; });
render();
