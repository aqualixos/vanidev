
"use strict";

/* ─── App registry ──────────────────────── */
const APPS = {
    about: { title: "about.me", w: 520, h: 380, minW: 380, minH: 280 },
    work: { title: "work/", w: 560, h: 400, minW: 400, minH: 300 },
    ocs: { title: "ocs.exe", w: 480, h: 340, minW: 360, minH: 260 },
    skills: { title: "skills.bat", w: 480, h: 340, minW: 360, minH: 260 },
    contact: { title: "contact", w: 620, h: 420, minW: 460, minH: 320 },
    player: { title: "now_playing", w: 420, h: 200, minW: 340, minH: 180 },
    notes: { title: "notes.txt", w: 500, h: 360, minW: 380, minH: 260 },
};

const SKILLS_LINES = [
    { t: "cmd", text: "cat skills.txt" },
    { t: "blank" },
    { t: "section", text: "// Design" },
    { t: "item", text: "Figma, Illustrator, Photoshop" },
    { t: "item", text: "UI/UX · Prototyping · Motion" },
    { t: "item", text: "Typography · Brand Systems" },
    { t: "blank" },
    { t: "section", text: "// Development" },
    { t: "item", text: "HTML · CSS · JavaScript" },
    { t: "item", text: "React · Next.js · TypeScript" },
    { t: "item", text: "Node.js · REST APIs · Git" },
    { t: "blank" },
    { t: "section", text: "// Currently learning" },
    { t: "item", text: "WebGL · Three.js" },
    { t: "item", text: "Rust" },
    { t: "blank" },
    { t: "done", text: "✓ done" },
];

/* ─── State ─────────────────────────────── */
const state = {
    wins: new Map(),   // appId → { el, saved, config }
    z: 100,
    focused: null,
};

/* ─── Boot ──────────────────────────────── */
(function boot() {
    setTimeout(() => {
        const bootEl = document.getElementById("boot");
        const osEl = document.getElementById("os");
        bootEl.classList.add("gone");
        osEl.classList.add("live");
        initClock();
        initCanvas();
        setTimeout(() => notify("Welcome 👋", "vani.os is ready — double-click icons or use the dock."), 700);
    }, 2400);
})();

/* ─── Clock ─────────────────────────────── */
function initClock() {
    const clockEl = document.getElementById("clock");
    const dateEl = document.getElementById("mb-date");
    const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    function tick() {
        const d = new Date();
        clockEl.textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        dateEl.textContent = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    }
    tick();
    setInterval(tick, 15000);
}

/* ─── Canvas background ─────────────────── */
function initCanvas() {
    const canvas = document.getElementById("bg-canvas");
    const ctx = canvas.getContext("2d");
    let W, H;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const orbs = [
        { x: 0.18, y: 0.28, r: 260, hue: 350, t: 0 },
        { x: 0.72, y: 0.22, r: 210, hue: 200, t: 1.4 },
        { x: 0.5, y: 0.75, r: 240, hue: 270, t: 2.7 },
        { x: 0.85, y: 0.65, r: 180, hue: 40, t: 4.1 },
        { x: 0.25, y: 0.82, r: 160, hue: 140, t: 5.5 },
    ];

    let tick = 0;
    function draw() {
        const dark = document.documentElement.getAttribute("data-theme") !== "light";
        ctx.clearRect(0, 0, W, H);

        // Base fill
        ctx.fillStyle = dark ? "#0c0c0e" : "#f0ede8";
        ctx.fillRect(0, 0, W, H);

        // Orbs
        orbs.forEach(o => {
            const px = (o.x + Math.sin(tick * 0.00025 + o.t) * 0.07) * W;
            const py = (o.y + Math.cos(tick * 0.0003 + o.t * 1.1) * 0.055) * H;
            const g = ctx.createRadialGradient(px, py, 0, px, py, o.r);
            const a = dark ? 0.16 : 0.12;
            g.addColorStop(0, `hsla(${o.hue},70%,60%,${a})`);
            g.addColorStop(1, `hsla(${o.hue},70%,60%,0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, o.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Dot grid
        ctx.fillStyle = dark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.045)";
        const sp = 40;
        for (let x = sp; x < W; x += sp) {
            for (let y = sp; y < H; y += sp) {
                ctx.beginPath();
                ctx.arc(x, y, 0.8, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        tick++;
        requestAnimationFrame(draw);
    }
    draw();
}

/* ─── Theme toggle ──────────────────────── */
document.getElementById("theme-toggle").addEventListener("click", () => {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";

    // Flash overlay for smooth feel
    const flash = document.createElement("div");
    flash.className = "theme-flash";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 450);

    html.setAttribute("data-theme", next);
});

/* ─── Window Management ─────────────────── */
function openApp(id) {
    if (state.wins.has(id)) {
        const w = state.wins.get(id);
        w.el.classList.remove("minimized");
        focusWin(id);
        return;
    }

    const cfg = APPS[id];
    if (!cfg) return;

    const tpl = document.getElementById(`tpl-${id}`);
    if (!tpl) return;

    const body = tpl.content.cloneNode(true);
    const off = state.wins.size * 26;
    const maxX = window.innerWidth - cfg.w - 40;
    const maxY = window.innerHeight - cfg.h - 120;
    const sx = Math.max(90, Math.min(110 + off, maxX));
    const sy = Math.max(0, Math.min(20 + off, maxY));

    const el = document.createElement("div");
    el.className = "win";
    el.dataset.app = id;
    el.style.cssText = `width:${cfg.w}px;height:${cfg.h}px;left:${sx}px;top:${sy}px;z-index:${++state.z}`;

    el.innerHTML = `
    <div class="win-bar" data-drag="${id}">
      <div class="win-dots">
        <span class="win-dot win-dot--close"  data-action="close" data-app="${id}"></span>
        <span class="win-dot win-dot--min"    data-action="min"   data-app="${id}"></span>
        <span class="win-dot win-dot--max"    data-action="max"   data-app="${id}"></span>
      </div>
      <div class="win-title">${cfg.title}</div>
      <div class="win-spacer"></div>
    </div>
    <div class="win-body"></div>
    <div class="win-resize-n"  data-resize="${id}" data-dir="n"></div>
    <div class="win-resize-s"  data-resize="${id}" data-dir="s"></div>
    <div class="win-resize-e"  data-resize="${id}" data-dir="e"></div>
    <div class="win-resize-w"  data-resize="${id}" data-dir="w"></div>
    <div class="win-resize-ne" data-resize="${id}" data-dir="ne"></div>
    <div class="win-resize-nw" data-resize="${id}" data-dir="nw"></div>
    <div class="win-resize-se" data-resize="${id}" data-dir="se"></div>
    <div class="win-resize-sw" data-resize="${id}" data-dir="sw"></div>
  `;

    el.querySelector(".win-body").appendChild(body);
    document.getElementById("wm").appendChild(el);

    state.wins.set(id, { el, config: cfg, saved: null });
    focusWin(id);
    setDockActive(id, true);
    makeDraggable(el, id);
    makeResizable(el, id);

    // Per-app init
    if (id === "skills") initSkillsTerminal();
    if (id === "player") initPlayer();
    if (id === "contact") initContact();
    if (id === "notes") initNotes(el);
}

function closeApp(id) {
    const w = state.wins.get(id);
    if (!w) return;
    const el = w.el;
    el.style.transition = "opacity 0.18s ease, transform 0.18s ease";
    el.style.opacity = "0";
    el.style.transform = "scale(0.88) translateY(8px)";
    setTimeout(() => {
        el.remove();
        state.wins.delete(id);
        setDockActive(id, false);
        if (state.focused === id) {
            state.focused = null;
        }
    }, 200);
}

function minApp(id) {
    const w = state.wins.get(id);
    if (!w) return;
    w.el.classList.add("minimized");
    if (state.focused === id) state.focused = null;
}

function maxApp(id) {
    const w = state.wins.get(id);
    if (!w) return;
    const el = w.el;
    const wm = document.getElementById("wm");
    const mw = wm.clientWidth;
    const mh = wm.clientHeight;

    if (w.saved) {
        el.style.left = w.saved.l;
        el.style.top = w.saved.t;
        el.style.width = w.saved.w;
        el.style.height = w.saved.h;
        w.saved = null;
    } else {
        w.saved = { l: el.style.left, t: el.style.top, w: el.style.width, h: el.style.height };
        el.style.transition = "left 0.25s ease, top 0.25s ease, width 0.25s ease, height 0.25s ease";
        el.style.left = "0px";
        el.style.top = "0px";
        el.style.width = mw + "px";
        el.style.height = mh + "px";
        setTimeout(() => { el.style.transition = ""; }, 260);
    }
}

function focusWin(id) {
    state.wins.forEach((w, wid) => {
        w.el.classList.remove("focused");
    });
    const w = state.wins.get(id);
    if (!w) return;
    w.el.classList.add("focused");
    w.el.style.zIndex = ++state.z;
    state.focused = id;
}

function setDockActive(id, on) {
    const btn = document.querySelector(`.dock-btn[data-app="${id}"]`);
    if (btn) btn.classList.toggle("active", on);
}

/* ─── Drag ──────────────────────────────── */
function makeDraggable(winEl, id) {
    const bar = winEl.querySelector(".win-bar");
    let active = false, ox = 0, oy = 0;

    bar.addEventListener("mousedown", e => {
        if (e.target.closest(".win-dot")) return;
        active = true;
        focusWin(id);
        ox = e.clientX - winEl.offsetLeft;
        oy = e.clientY - winEl.offsetTop;
        document.body.style.userSelect = "none";
        e.preventDefault();
    });

    document.addEventListener("mousemove", e => {
        if (!active) return;
        const wm = document.getElementById("wm");
        const mw = wm.clientWidth;
        const mh = wm.clientHeight;
        const nx = Math.max(0, Math.min(e.clientX - ox, mw - winEl.offsetWidth));
        const ny = Math.max(0, Math.min(e.clientY - oy, mh - winEl.offsetHeight));
        winEl.style.left = nx + "px";
        winEl.style.top = ny + "px";
    });

    document.addEventListener("mouseup", () => {
        active = false;
        document.body.style.userSelect = "";
    });
}

/* ─── Resize (all 8 handles) ────────────── */
function makeResizable(winEl, id) {
    const handles = winEl.querySelectorAll("[data-resize]");

    handles.forEach(handle => {
        const dir = handle.dataset.dir;
        let active = false;
        let startX, startY, startW, startH, startL, startT;
        const cfg = APPS[id];

        handle.addEventListener("mousedown", e => {
            active = true;
            startX = e.clientX;
            startY = e.clientY;
            startW = winEl.offsetWidth;
            startH = winEl.offsetHeight;
            startL = winEl.offsetLeft;
            startT = winEl.offsetTop;
            focusWin(id);
            document.body.style.userSelect = "none";
            document.body.style.cursor = handle.style.cursor || getComputedStyle(handle).cursor;
            e.preventDefault();
            e.stopPropagation();
        });

        document.addEventListener("mousemove", e => {
            if (!active) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            const minW = cfg.minW || 300;
            const minH = cfg.minH || 180;

            let nl = startL, nt = startT, nw = startW, nh = startH;

            if (dir.includes("e")) nw = Math.max(minW, startW + dx);
            if (dir.includes("s")) nh = Math.max(minH, startH + dy);
            if (dir.includes("w")) {
                nw = Math.max(minW, startW - dx);
                nl = startL + (startW - nw);
            }
            if (dir.includes("n")) {
                nh = Math.max(minH, startH - dy);
                nt = startT + (startH - nh);
            }

            winEl.style.width = nw + "px";
            winEl.style.height = nh + "px";
            winEl.style.left = nl + "px";
            winEl.style.top = nt + "px";
        });

        document.addEventListener("mouseup", () => {
            if (!active) return;
            active = false;
            document.body.style.userSelect = "";
            document.body.style.cursor = "";
        });
    });
}

/* ─── Desktop icon double-click ─────────── */
document.querySelectorAll(".dicon[data-app]").forEach(icon => {
    let clicks = 0, timer;
    icon.addEventListener("click", () => {
        clicks++;
        icon.classList.add("selected");
        if (clicks === 1) {
            timer = setTimeout(() => {
                clicks = 0;
                icon.classList.remove("selected");
            }, 320);
        } else {
            clearTimeout(timer);
            clicks = 0;
            icon.classList.remove("selected");
            openApp(icon.dataset.app);
        }
    });
});

/* ─── Menubar nav ───────────────────────── */
document.querySelectorAll(".mb-item[data-app]").forEach(btn => {
    btn.addEventListener("click", () => openApp(btn.dataset.app));
});

/* ─── Dock buttons ──────────────────────── */
document.querySelectorAll(".dock-btn[data-app]").forEach(btn => {
    btn.addEventListener("click", () => {
        const id = btn.dataset.app;
        const w = state.wins.get(id);
        if (w && w.el.classList.contains("minimized")) {
            w.el.classList.remove("minimized");
            focusWin(id);
        } else {
            openApp(id);
        }
    });
});

/* ─── Window control dots (delegated) ────── */
document.addEventListener("click", e => {
    const dot = e.target.closest(".win-dot");
    if (!dot) return;
    const action = dot.dataset.action;
    const id = dot.dataset.app;
    if (action === "close") closeApp(id);
    if (action === "min") minApp(id);
    if (action === "max") maxApp(id);
});

/* ─── Focus window on click ─────────────── */
document.addEventListener("mousedown", e => {
    const win = e.target.closest(".win");
    if (win) focusWin(win.dataset.app);
});

/* ─── Context menu ──────────────────────── */
document.getElementById("os").addEventListener("contextmenu", e => {
    if (e.target.closest(".win") || e.target.closest(".dock")) return;
    e.preventDefault();
    showCtxMenu(e.clientX, e.clientY, [
        { icon: "○", label: "Open About", action: () => openApp("about") },
        { icon: "○", label: "Open Work", action: () => openApp("work") },
        { icon: "○", label: "Open Skills", action: () => openApp("skills") },
        { icon: "○", label: "Open Contact", action: () => openApp("contact") },
        "sep",
        { icon: "○", label: "Player", action: () => openApp("player") },
        { icon: "○", label: "Notes", action: () => openApp("notes") },
        ...(state.wins.size ? ["sep", {
            icon: "○", label: "Close All",
            cls: "danger",
            action: () => [...state.wins.keys()].forEach(closeApp)
        }] : []),
    ]);
});

document.addEventListener("click", e => {
    if (!e.target.closest(".ctx")) {
        document.querySelectorAll(".ctx").forEach(c => c.remove());
    }
});

/* ─── Keyboard shortcuts ─────────────────── */
document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        document.querySelectorAll(".ctx").forEach(c => c.remove());
        if (state.focused) minApp(state.focused);
    }
});

/* ─── App: Skills Terminal ───────────────── */
function initSkillsTerminal() {
    const out = document.getElementById("sk-output");
    if (!out) return;

    // Seed line
    const seed = document.createElement("div");
    seed.className = "t-line";
    seed.innerHTML = `<span class="t-prompt">~$</span><span class="t-cmd"> cat skills.txt</span>`;
    out.appendChild(seed);
    seed.style.animationDelay = "0s";

    SKILLS_LINES.forEach((line, i) => {
        setTimeout(() => {
            const div = document.createElement("div");
            div.style.animationDelay = "0s";

            if (line.t === "blank") {
                div.className = "t-line t-blank";
                div.innerHTML = " ";
            } else if (line.t === "cmd") {
                div.className = "t-line";
                div.innerHTML = `<span class="t-prompt">~$</span><span class="t-cmd"> ${line.text}</span>`;
            } else if (line.t === "section") {
                div.className = "t-line t-section";
                div.textContent = line.text;
            } else if (line.t === "item") {
                div.className = "t-line t-item";
                div.textContent = line.text;
            } else if (line.t === "done") {
                div.className = "t-line t-done";
                div.textContent = line.text;
            }

            out.appendChild(div);
            out.scrollTop = out.scrollHeight;
        }, 180 + i * 85);
    });
}

/* ─── App: Player ────────────────────────── */
function initPlayer() {
    const playBtn = document.getElementById("pl-play");
    const disc = document.getElementById("pl-disc");
    const fill = document.getElementById("pl-fill");
    const knob = document.getElementById("pl-knob");
    const curEl = document.getElementById("pl-cur");
    const bar = document.getElementById("pl-bar");
    if (!playBtn) return;

    const TOTAL = 227;
    let progress = 35;
    let playing = false;
    let timer;

    function render() {
        const pct = progress;
        fill.style.width = pct + "%";
        knob.style.right = (100 - pct - 0) + "%";
        const s = Math.round((pct / 100) * TOTAL);
        curEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }
    render();

    playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "⏸" : "▶";
        if (playing) {
            disc.classList.add("spinning");
            timer = setInterval(() => {
                progress = Math.min(100, progress + 100 / (TOTAL * 10));
                render();
                if (progress >= 100) { clearInterval(timer); playing = false; playBtn.textContent = "▶"; disc.classList.remove("spinning"); }
            }, 100);
        } else {
            disc.classList.remove("spinning");
            clearInterval(timer);
        }
    });

    // Clickable progress bar
    bar.addEventListener("click", e => {
        const rect = bar.getBoundingClientRect();
        progress = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        render();
    });
}

/* ─── App: Contact form ───────────────────── */
function initContact() {
    const btn = document.getElementById("ct-send-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
        btn.textContent = "Sent! ✓";
        btn.style.background = "#5eba6a";
        setTimeout(() => {
            btn.innerHTML = "Send message <span>↗</span>";
            btn.style.background = "";
        }, 2500);
    });
}

/* ─── App: Notes ─────────────────────────── */
function initNotes(winEl) {
    const notes = [
        { title: "Welcome", body: "This is your personal notes app. Click to edit — jot down ideas, keep a reading list, draft copy.\n\nStart writing..." },
        { title: "Ideas", body: "• New project concept\n• UI pattern to explore\n• Collaboration idea\n\nAdd more here..." },
        { title: "Reading list", body: "Articles to read:\n\n• The Craft of UX Writing\n• Why Motion Matters\n• Building for the Long Term\n\n—" },
    ];

    const items = winEl.querySelectorAll(".nt-item");
    const titleEl = winEl.querySelector(".nt-editor-title");
    const bodyEl = winEl.querySelector(".nt-editor-body");

    items.forEach(item => {
        item.addEventListener("click", () => {
            items.forEach(i => i.classList.remove("nt-item--active"));
            item.classList.add("nt-item--active");
            const idx = parseInt(item.dataset.note, 10);
            titleEl.textContent = notes[idx].title;
            bodyEl.textContent = notes[idx].body;
        });
    });

    // Save edits back
    titleEl.addEventListener("input", () => {
        const active = winEl.querySelector(".nt-item--active");
        if (!active) return;
        const idx = parseInt(active.dataset.note, 10);
        notes[idx].title = titleEl.textContent;
        active.querySelector(".nt-it").textContent = titleEl.textContent;
    });
    bodyEl.addEventListener("input", () => {
        const active = winEl.querySelector(".nt-item--active");
        if (!active) return;
        const idx = parseInt(active.dataset.note, 10);
        notes[idx].body = bodyEl.textContent;
    });
}

/* ─── Notification ───────────────────────── */
function notify(title, body) {
    const el = document.createElement("div");
    el.className = "notif";
    el.innerHTML = `<div class="notif-title">${title}</div><div class="notif-body">${body}</div>`;
    document.body.appendChild(el);
    setTimeout(() => {
        el.classList.add("out");
        setTimeout(() => el.remove(), 280);
    }, 3800);
}

/* ─── Context menu ───────────────────────── */
function showCtxMenu(x, y, items) {
    document.querySelectorAll(".ctx").forEach(c => c.remove());
    const menu = document.createElement("div");
    menu.className = "ctx";

    items.forEach(item => {
        if (item === "sep") {
            const sep = document.createElement("div");
            sep.className = "ctx-sep";
            menu.appendChild(sep);
            return;
        }
        const el = document.createElement("div");
        el.className = "ctx-item" + (item.cls ? ` ${item.cls}` : "");
        el.innerHTML = `<span class="ctx-icon">${item.icon}</span>${item.label}`;
        el.addEventListener("click", () => { item.action(); menu.remove(); });
        menu.appendChild(el);
    });

    const safeX = Math.min(x, window.innerWidth - 180);
    const safeY = Math.min(y, window.innerHeight - (items.length * 32 + 20));
    menu.style.left = safeX + "px";
    menu.style.top = safeY + "px";
    document.body.appendChild(menu);
}