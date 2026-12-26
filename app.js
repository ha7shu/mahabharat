const list = document.getElementById("list");
const live = document.getElementById("live");
const items = [];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let announceTimer = 0;

const fmt = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
const announce = msg => {
  clearTimeout(announceTimer);
  live.textContent = "";
  announceTimer = setTimeout(() => { live.textContent = msg; }, 50);
};
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function appendLines(parent, lines, stripTrailingDanda = false) {
  lines.forEach((raw, idx) => {
    if (idx > 0) parent.appendChild(document.createTextNode("\n"));
    const text = stripTrailingDanda && idx === lines.length - 1
      ? raw.replace(/\s*॥\s*$/, "")
      : raw;
    parent.appendChild(el("span", "", text));
  });
}

// Cards fade in as they scroll into view (skipped for reduced motion)
const revealObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
}), { threshold: 0.01 });

// Load audio metadata lazily as cards approach the viewport
const itemByCard = new WeakMap();
const metaObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    const item = itemByCard.get(e.target);
    if (item) loadAudio(item);
    metaObs.unobserve(e.target);
  }
}), { rootMargin: "200px 0px" });

function loadAudio(item) {
  if (!item.ok || item.audioLoaded) return;
  item.audioLoaded = true;
  item.audio.src = item.q.audio;
}

function buildCard(q) {
  const card = el("article", "quote");
  card.id = "ep" + q.episode;
  card.setAttribute("aria-label", "Episode " + q.episode);

  const ep = el("p", "ep");
  const leftOrn = el("span", "orn", "॥");
  leftOrn.setAttribute("aria-hidden", "true");
  const rightOrn = el("span", "orn", "॥");
  rightOrn.setAttribute("aria-hidden", "true");
  ep.append(leftOrn, el("span", "label", "Episode " + q.episode), rightOrn);
  card.appendChild(ep);

  const hindi = el("p", "hindi");
  hindi.lang = "hi";
  appendLines(hindi, q.hindi, true);
  card.appendChild(hindi);

  if (q.transliteration && q.transliteration.length > 0) {
    const tr = el("p", "translit");
    tr.lang = "hi-Latn";
    appendLines(tr, q.transliteration);
    card.appendChild(tr);
  }
  card.appendChild(el("p", "english", q.english));

  const item = {
    card,
    q,
    audio: new Audio(),
    ok: typeof q.audio === "string" && q.audio.trim().length > 0,
    audioLoaded: false
  };
  itemByCard.set(card, item);
  card.appendChild(buildPlayer(item));
  if (!reduceMotion) { card.classList.add("pre"); revealObs.observe(card); }
  if (item.ok) metaObs.observe(card);
  items.push(item);
  return card;
}

function buildPlayer(item) {
  const { audio, q, card } = item;
  audio.preload = "metadata";

  const wrap = el("div", "player");
  const play = el("button", "play");
  play.type = "button";
  play.setAttribute("aria-label", "Play audio, episode " + q.episode);
  play.innerHTML = '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>' +
    '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

  const bar = el("div", "bar");
  bar.tabIndex = 0;
  bar.setAttribute("role", "slider");
  bar.setAttribute("aria-label", "Seek");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", "100");
  bar.setAttribute("aria-valuenow", "0");
  bar.setAttribute("aria-valuetext", "0:00 of 0:00");
  const fill = el("div", "fill");
  bar.appendChild(fill);
  const time = el("span", "time", "0:00");
  wrap.append(play, bar, time);

  const hasDuration = () => item.ok && isFinite(audio.duration) && audio.duration > 0;
  const clampTime = t => Math.min(Math.max(t, 0), audio.duration);
  const seekAt = clientX => {
    if (!hasDuration()) return;
    const r = bar.getBoundingClientRect();
    if (r.width > 0) audio.currentTime = Math.min(Math.max((clientX - r.left) / r.width, 0), 1) * audio.duration;
  };
  const markMissing = () => {
    item.ok = false;
    wrap.classList.add("missing");
    wrap.classList.remove("playing");
    card.classList.remove("active");
    play.disabled = true;
    bar.tabIndex = -1;
    bar.setAttribute("aria-disabled", "true");
    fill.style.width = "0%";
    bar.setAttribute("aria-valuenow", "0");
    bar.setAttribute("aria-valuetext", "Unavailable");
    time.textContent = "Audio not added yet";
  };

  audio.addEventListener("play", () => {
    wrap.classList.add("playing");
    card.classList.add("active");
    play.setAttribute("aria-label", "Pause audio, episode " + q.episode);
    announce("Playing episode " + q.episode);
  });
  audio.addEventListener("pause", () => {
    wrap.classList.remove("playing");
    card.classList.remove("active");
    play.setAttribute("aria-label", "Play audio, episode " + q.episode);
  });
  audio.addEventListener("ended", () => {
    audio.currentTime = 0;
    announce("Finished episode " + q.episode);
  });
  audio.addEventListener("loadedmetadata", () => {
    time.textContent = fmt(audio.duration);
    bar.setAttribute("aria-valuetext", fmt(audio.currentTime) + " of " + fmt(audio.duration));
  });
  audio.addEventListener("timeupdate", () => {
    const pct = audio.duration ? audio.currentTime / audio.duration * 100 : 0;
    fill.style.width = pct + "%";
    bar.setAttribute("aria-valuenow", Math.round(pct));
    bar.setAttribute("aria-valuetext", fmt(audio.currentTime) + " of " + fmt(audio.duration));
    time.textContent = fmt(audio.currentTime);
  });
  audio.addEventListener("error", markMissing);

  if (!item.ok) {
    markMissing();
  }

  play.addEventListener("click", () => {
    if (!item.ok) return;
    loadAudio(item);
    if (audio.paused) {
      items.forEach(o => { if (o !== item) o.audio.pause(); });  // one clip at a time
      audio.play().catch(err => {
        if (err && err.name === "AbortError") return;
        announce(item.ok
          ? "Couldn’t play episode " + q.episode
          : "Audio for episode " + q.episode + " is not available yet");
      });
    } else {
      audio.pause();
    }
  });

  let dragging = false;
  bar.addEventListener("pointerdown", e => {
    if (!hasDuration() || e.button !== 0) return;
    dragging = true;
    bar.setPointerCapture(e.pointerId);
    seekAt(e.clientX);
  });
  bar.addEventListener("pointermove", e => {
    if (dragging) seekAt(e.clientX);
  });
  const stopDrag = e => {
    if (!dragging) return;
    dragging = false;
    if (bar.hasPointerCapture(e.pointerId)) bar.releasePointerCapture(e.pointerId);
  };
  bar.addEventListener("pointerup", stopDrag);
  bar.addEventListener("pointercancel", stopDrag);

  bar.addEventListener("keydown", e => {
    if (!hasDuration()) return;
    let next = null;
    if (e.key === "ArrowRight") next = audio.currentTime + 5;
    else if (e.key === "ArrowLeft") next = audio.currentTime - 5;
    else if (e.key === "PageUp") next = audio.currentTime + 10;
    else if (e.key === "PageDown") next = audio.currentTime - 10;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = audio.duration;
    if (next !== null) {
      audio.currentTime = clampTime(next);
      e.preventDefault();
    }
  });
  return wrap;
}

function validateQuotes(raw) {
  if (!Array.isArray(raw)) throw new TypeError("quotes.json must contain an array");
  const seen = new Set();
  const valid = [];
  raw.forEach((q, idx) => {
    const okEntry = q && typeof q === "object"
      && Number.isInteger(q.episode) && q.episode >= 1
      && Array.isArray(q.hindi) && q.hindi.length > 0 && q.hindi.every(l => typeof l === "string")
      && typeof q.english === "string" && q.english.trim().length > 0
      && (q.transliteration == null || (Array.isArray(q.transliteration) && q.transliteration.every(l => typeof l === "string")))
      && (q.audio == null || typeof q.audio === "string");
    if (!okEntry) {
      console.warn("Skipping invalid entry at index " + idx + " in data/quotes.json");
      return;
    }
    if (seen.has(q.episode)) {
      console.warn("Skipping duplicate episode " + q.episode + " in data/quotes.json");
      return;
    }
    seen.add(q.episode);
    valid.push(q);
  });
  return valid.sort((a, b) => a.episode - b.episode);
}

async function loadQuotes() {
  let res;
  try {
    res = await fetch("data/quotes.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
  } catch (err) {
    list.appendChild(el("p", "notice", "Couldn’t load data/quotes.json. If you opened index.html straight from your computer, start a local server first (see README)."));
    return;
  }

  let quotes;
  try {
    quotes = validateQuotes(await res.json());
  } catch (err) {
    list.appendChild(el("p", "notice", "data/quotes.json could not be parsed. Check that it is valid JSON containing a list of episodes."));
    return;
  }

  if (quotes.length === 0) {
    list.appendChild(el("p", "notice", "No couplets have been added yet."));
    return;
  }

  quotes.forEach(q => list.appendChild(buildCard(q)));
  if (/^#ep\d+$/.test(location.hash)) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) {
      target.classList.add("in");
      revealObs.unobserve(target);
      target.scrollIntoView();
    }
  }
}
loadQuotes();
