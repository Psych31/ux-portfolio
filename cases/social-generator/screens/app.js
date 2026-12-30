// Clickable prototype. State lives in memory; the current screen is in the URL hash.
const q = new URLSearchParams(location.search);
if (q.has("shot")) document.body.classList.add("shot");
const st = { lang: q.get("lang") === "es" ? "es" : "en", pick: q.get("pick") || "a", channel: "LinkedIn", idea: null, reasons: new Set(), forgotten: new Set(), note: "", toast: null };
const SCREENS = {
  idea: "Idea", compare: "Compare", why: "Say why", voice: "Your voice", final: "Final post",
  vague: "Idea is too broad", empty: "Nothing learned yet", warning: "Number without a source", error: "Connection lost", success: "Post copied"
};
const el = document.getElementById("screen");
const raw = k => { used.add(k); return COPY[k][st.lang === "es" ? 1 : 0]; };
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const t = k => esc(raw(k));
let used = new Set();

const brand = (link = true) => `<div class="brand"><span class="word">${ART.mark()}palas</span>${link ? `<a href="#voice">${t("voice_h")}</a>` : ""}</div>`;
const header = (art, size = "", link = true) => `<div class="art ${size}">${art}${brand(link)}</div>`;
const go = (k, act) => `<button class="go" data-act="${act}">${t(k)}</button>`;
const quiet = (k, act) => `<button class="quiet" data-act="${act}">${t(k)}</button>`;
const chip = (label, act, on) => `<button data-act="${act}" aria-pressed="${!!on}">${label}</button>`;
const toast = (k, undo) => `<div class="toast" role="status"><span>${t(k)}</span>${undo ? `<button data-act="undo">${t("voice_undo")}</button>` : ""}</div>`;
const field = v => `<textarea id="ideaText" aria-labelledby="h" placeholder="${t("idea_ph")}">${esc(v)}</textarea>`;
const channels = () => `<div class="label">${t("idea_where")}</div><div class="chips">${["LinkedIn", "Instagram"].map(c => chip(c, "channel:" + c, st.channel === c)).join("")}</div>`;
const opening = () => t(st.pick === "b" ? "draft_b" : "draft_a");

const views = {
  idea: () => `${header("", "athena")}<h1 id="h">${t("idea_h")}</h1>${field(st.idea ?? raw("idea_val"))}${channels()}
    <div class="foot">${st.toast === "none" ? toast("none_saved") : ""}${go("idea_cta", "write")}</div>`,
  vague: () => `${header(ART.tangle())}<h1 id="h">${t("idea_h")}</h1>${field(raw("vague_val"))}
    <div class="box"><h2>${t("vague_h")}</h2><p>${t("vague_p")}</p><div class="chips">${["vague_1", "vague_2", "vague_3"].map(k => chip(t(k), "go:compare")).join("")}</div></div>
    <div class="foot">${go("idea_cta", "write")}</div>`,
  compare: () => `${header(ART.pair(), "slim")}<h1>${t("cmp_h")}</h1><p class="lead">${t("cmp_diff")}</p>
    <article class="draft">${ART.strip("a")}<p>${t("draft_a")}</p><button data-act="pick:a">${t("cmp_a")}</button></article>
    <article class="draft">${ART.strip("b")}<p>${t("draft_b")}</p><button data-act="pick:b">${t("cmp_b")}</button></article>
    <div class="foot">${quiet("cmp_none", "pick:none")}</div>`,
  why: () => { const none = st.pick === "none";
    const ks = none ? ["why_n1", "why_n2", "why_n3"] : [st.pick === "b" ? "why_b1" : "why_a1", "why_2", "why_3", "why_4"];
    return `${header(ART.threads(st.reasons.size), "", false)}<h1>${t(none ? "why_h_none" : "why_h")}</h1><p class="lead">${t("why_p")}</p>
    <div class="chips">${ks.map(k => chip(t(k), "reason:" + k, st.reasons.has(k))).join("")}</div>
    <label for="note">${t("why_note")}</label><input id="note" value="${esc(st.note)}" placeholder="${t("why_note_ph")}">
    <div class="foot">${none ? go("why_save", "saveNone") : go("why_cta", "go:voice")}${quiet("why_skip", none ? "go:compare" : "go:final")}</div>`; },
  voice: () => { const rules = [[st.pick === "b" ? "voice_b" : "voice_a", "voice_n3", 1, 0], ["voice_2", "voice_n2", 0, 1], ["voice_3", "voice_n1", 0, 2]].filter(r => !st.forgotten.has(r[0]));
    if (!rules.length) return views.empty();
    return `${header(ART.loom(rules.map(r => r[3])), "tall", false)}<h1>${t("voice_h")}</h1><p class="lead">${t("voice_p")}</p>
    ${rules.map(([k, n, firm, i]) => `<div class="rule"><i class="key k${i}"></i><div><strong>${t(k)}</strong><p class="meta">${firm ? `<b>${t("voice_rule")}</b>` : t("voice_test")}, ${t(n)}</p></div>${quiet("voice_forget", "forget:" + k)}</div>`).join("")}
    <div class="foot">${st.toast === "forgot" ? toast("voice_forgot", true) : ""}${go("voice_cta", "go:final")}</div>`; },
  empty: () => `${header(ART.loom([]), "huge", false)}<div><h1>${t("empty_h")}</h1><p class="lead">${t("empty_p")}</p></div><div class="foot">${go("empty_cta", "restart")}</div>`,
  final: () => finalView(false), success: () => finalView(true),
  warning: () => `${header(ART.loose(), "slim")}<h1>${t("warn_title")}</h1><div class="post"><p>${opening()}</p><p><u>${t("warn_claim")}</u></p></div>
    <div class="box bad"><h2>${t("warn_h")}</h2><p>${t("warn_p")}</p><div class="chips">${chip(t("warn_1"), "go:final")}${chip(t("warn_2"), "go:final")}</div></div>`,
  error: () => `${header(ART.snap(), "tall")}<div><h1>${t("err_h")}</h1><p class="lead">${t("err_p")}</p><div class="post"><p>${esc(st.idea ?? raw("idea_val"))}</p></div></div>
    <div class="foot">${go("err_cta", "go:compare")}${quiet("err_back", "go:idea")}</div>`
};
function finalView(done) {
  const live = [st.pick === "b" ? "voice_b" : "voice_a"].filter(k => !st.forgotten.has(k));
  return `${header(ART.finished(done), "slim")}<h1>${t("final_h")}</h1><div class="post"><p>${opening()}</p><p>${t("final_tail")}</p></div>
  <ul class="checks">${live.length ? `<li>${t("final_used")}: ${live.map(k => t(k).toLowerCase()).join("; ")}</li>` : ""}<li>${t("final_ok")}</li></ul>
  <div class="foot">${done ? toast("final_done").replace("toast", "toast done") : ""}${go("final_cta", "copy")}</div>`;
}
const current = () => SCREENS[location.hash.slice(1)] ? location.hash.slice(1) : "idea";
function render() {
  used = new Set(); document.documentElement.lang = st.lang;
  el.innerHTML = views[current()]();
  const link = id => `<a href="#${id}" ${id === current() ? 'aria-current="page"' : ""}>${SCREENS[id]}</a>`, ids = Object.keys(SCREENS);
  nav.innerHTML = `<b>Main flow</b>${ids.slice(0, 5).map(link).join("")}<b>Other states</b>${ids.slice(5).map(link).join("")}`;
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === st.lang));
  notes.innerHTML = [...used].filter(k => COPY[k][2]).map(k => `<li><b>${t(k)}</b>${esc(COPY[k][2])}</li>`).join("");
}
const show = id => location.hash === "#" + id ? render() : (location.hash = id);
const nav = document.getElementById("nav"), notes = document.getElementById("notes");
const acts = {
  go: show, pick: v => { st.pick = v; st.reasons.clear(); show("why"); },
  channel: v => { st.channel = v; render(); },
  reason: v => { st.reasons.has(v) ? st.reasons.delete(v) : st.reasons.add(v); render(); },
  write: () => { const v = document.getElementById("ideaText").value.trim(); if (current() === "idea") st.idea = v; show(v.split(/\s+/).length < 3 ? "vague" : "compare"); },
  saveNone: () => { st.toast = "none"; st.pick = "a"; show("idea"); },
  forget: k => { st.forgotten.add(k); st.last = k; st.toast = "forgot"; render(); },
  undo: () => { st.forgotten.delete(st.last); st.toast = null; render(); },
  restart: () => { st.forgotten.clear(); show("idea"); },
  copy: () => { const text = [raw(st.pick === "b" ? "draft_b" : "draft_a"), raw("final_tail")].join("\n\n"); navigator.clipboard?.writeText(text).catch(() => {}); show("success"); }
};
el.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (!b) return; const [a, v] = b.dataset.act.split(":"); acts[a](v);
  document.querySelector(`[data-act="${b.dataset.act}"]`)?.focus(); });
el.addEventListener("input", e => { if (e.target.id === "note") st.note = e.target.value; if (e.target.id === "ideaText" && current() === "idea") st.idea = e.target.value; });
document.querySelector(".lang").addEventListener("click", e => { if (e.target.dataset.lang) { st.lang = e.target.dataset.lang; st.idea = null; render(); } });
addEventListener("hashchange", () => { if (!["voice", "idea"].includes(current())) st.toast = null; render(); el.scrollTop = 0; });
render();
