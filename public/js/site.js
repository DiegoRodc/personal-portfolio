/* Motion core (~2 KB, no libraries).
   - [data-reveal]  fades/slides in once when it enters the viewport
   - [data-split]   splits a headline into words for a staggered reveal
   - [data-count]   counts up a number when visible
   Everything is skipped for prefers-reduced-motion, and content is visible without JS. */
(() => {
    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("js");

    // Split headlines into words: <span class="w"><span>word</span></span>
    document.querySelectorAll("[data-split]").forEach(el => {
        const words = el.textContent.trim().split(/\s+/);
        el.setAttribute("aria-label", el.textContent.trim());
        el.textContent = "";
        words.forEach((word, i) => {
            const outer = document.createElement("span");
            outer.className = "w";
            outer.setAttribute("aria-hidden", "true");
            const inner = document.createElement("span");
            inner.textContent = word;
            inner.style.setProperty("--i", i);
            outer.append(inner);
            el.append(outer, " ");
        });
    });

    // Stagger children of [data-stagger]
    document.querySelectorAll("[data-stagger]").forEach(group => {
        [...group.children].forEach((child, i) => child.style.setProperty("--i", i));
    });

    const countUp = el => {
        if (el.dataset.done) return;
        el.dataset.done = "1";
        const end = Number(el.dataset.count);
        const plain = el.hasAttribute("data-plain");
        const fmt = n => plain ? String(n) : n.toLocaleString("en-US");
        if (reduce) { el.textContent = fmt(end); return; }
        const start = plain ? end - 26 : 0;
        const t0 = performance.now(), dur = 1100;
        const step = now => {
            const p = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = fmt(Math.round(start + (end - start) * eased));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
        document.querySelectorAll("[data-reveal],[data-split]").forEach(el => el.classList.add("is-in"));
        document.querySelectorAll("[data-count]").forEach(countUp);
        return;
    }
    const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add("is-in");
            e.target.querySelectorAll("[data-count]").forEach(countUp);
            if (e.target.matches("[data-count]")) countUp(e.target);
            io.unobserve(e.target);
        });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    document.querySelectorAll("[data-reveal],[data-split],[data-count]").forEach(el => io.observe(el));

    // Pause CSS animations (marquees, pulses) while the tab is hidden
    document.addEventListener("visibilitychange", () => root.classList.toggle("is-hidden", document.hidden));
})();

// A view transition that gets interrupted (e.g. clicking again mid-animation) rejects its promises;
// that is expected, so mark them handled instead of logging errors.
(() => {
    const quiet = t => { if (!t) return; [t.ready, t.finished, t.updateCallbackDone].forEach(p => p && p.catch(() => {})); };
    if (document.startViewTransition) {
        const start = document.startViewTransition.bind(document);
        document.startViewTransition = arg => { const t = start(arg); quiet(t); return t; };
    }
    addEventListener("pageswap", e => quiet(e.viewTransition));
    addEventListener("pagereveal", e => quiet(e.viewTransition));
})();

/* Proposal B · Editorial v2: header, menu, theme, search, live feed, cursor tag (~4 KB) */
(() => {
    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- Header: solid once scrolled, hides while scrolling down ----
    const header = document.querySelector(".site-header");
    let lastY = scrollY, ticking = false;
    addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const y = scrollY;
            header.classList.toggle("is-scrolled", y > 20);
            header.classList.toggle("is-away", y > 400 && y > lastY);
            lastY = y;
            ticking = false;
        });
    }, { passive: true });

    // ---- Light / dark mode with a circular reveal from the button ----
    const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const toggleTheme = btn => {
        const apply = () => {
            root.dataset.theme = isDark() ? "light" : "dark";
            try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
        };
        if (!document.startViewTransition || reduce) return apply();
        const t = document.startViewTransition({ update: apply, types: ["theme"] });
        const r = btn.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        t.ready.then(() => root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" }
        )).catch(() => {});
    };
    const themeBtn = document.querySelector(".theme-btn");
    themeBtn.addEventListener("click", () => toggleTheme(themeBtn));

    // ---- Full-screen menu (native <dialog>) ----
    const menu = document.getElementById("menu");
    const openBtn = document.querySelector(".menu-btn");
    const preview = menu.querySelector(".menu-preview");
    const previewImg = preview.querySelector("img");
    const defaultSrc = previewImg.getAttribute("src");
    openBtn.addEventListener("click", () => { menu.showModal(); menu.querySelector(".menu-links a").focus(); });
    const closeMenu = () => {
        if (!menu.open || menu.classList.contains("is-closing")) return;
        if (reduce) { menu.close(); return; }
        menu.classList.add("is-closing");
        menu.addEventListener("animationend", () => { menu.classList.remove("is-closing"); menu.close(); }, { once: true });
    };
    menu.querySelector(".menu-close").addEventListener("click", closeMenu);
    menu.addEventListener("cancel", e => { e.preventDefault(); closeMenu(); });
    menu.querySelectorAll('a[href*="#"]').forEach(a => a.addEventListener("click", () => {
        if (new URL(a.href).pathname === location.pathname) closeMenu();
    }));
    // Preview: your photo only for Home, project shots for Work, your logo for the other sections
    let swapTimer, current = defaultSrc;
    const showPreview = src => {
        if (src === current) return;
        current = src;
        preview.classList.add("is-swapping");
        clearTimeout(swapTimer);
        swapTimer = setTimeout(() => {
            if (src) previewImg.src = src;
            preview.classList.toggle("is-logo", !src);
            preview.classList.toggle("is-photo", src === defaultSrc);
            preview.classList.remove("is-swapping");
        }, 180);
    };
    menu.querySelectorAll("[data-preview]").forEach(a => {
        const go = () => showPreview(a.dataset.preview);
        a.addEventListener("pointerenter", go);
        a.addEventListener("focus", go);
    });
    openBtn.addEventListener("pointerenter", () => menu.querySelectorAll("[data-preview]").forEach(a => { if (a.dataset.preview) new Image().src = a.dataset.preview; }), { once: true });

    // ---- Search / command menu: Ctrl+K, Cmd+K or "/" (borrowed from Proposal C) ----
    const dlg = document.querySelector(".cmdk");
    const input = dlg.querySelector(".cmdk-input");
    const items = [...dlg.querySelectorAll(".cmdk-list li")];
    let sel = 0;
    const shown = () => items.filter(li => !li.hidden);
    const mark = () => {
        const v = shown();
        items.forEach(li => li.removeAttribute("aria-selected"));
        if (v[sel]) { v[sel].setAttribute("aria-selected", "true"); v[sel].scrollIntoView({ block: "nearest" }); }
    };
    const openSearch = () => { if (dlg.open) return; input.value = ""; items.forEach(li => li.hidden = false); sel = 0; mark(); dlg.showModal(); input.focus(); };
    document.querySelector(".k-btn").addEventListener("click", openSearch);
    addEventListener("keydown", e => {
        const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
        if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); openSearch(); }
    });
    input.addEventListener("input", () => {
        const q = input.value.toLowerCase().trim();
        items.forEach(li => { li.hidden = !!q && !li.textContent.toLowerCase().includes(q); });
        sel = 0; mark();
    });
    input.addEventListener("keydown", e => {
        const v = shown();
        if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(v.length - 1, sel + 1); mark(); }
        if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
        if (e.key === "Enter" && v[sel]) { e.preventDefault(); v[sel].querySelector("a,button").click(); }
    });
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll("a").forEach(a => a.addEventListener("click", () => dlg.close()));
    dlg.querySelector(".cmdk-theme").addEventListener("click", () => { dlg.close(); toggleTheme(themeBtn); });

    // ---- Live detection feed on the SOC card (simulated, paused off screen) ----
    const feed = document.querySelector(".feed-list");
    if (feed) {
        const events = [["hi", "BRUTE_FORCE", "/login"], ["hi", "SQL_INJECTION", "/search?q='--"], ["ok", "HEARTBEAT", "db-01 online"], ["hi", "DIR_TRAVERSAL", "/../etc/passwd"], ["hi", "DB_AUTH_FAIL", "postgres"], ["ok", "HEARTBEAT", "web-01 online"]];
        let k = 0, onScreen = false;
        const add = () => {
            const [cls, type, where] = events[k++ % events.length];
            const row = document.createElement("span");
            row.className = "feed-row";
            const t = document.createElement("span"); t.className = "t"; t.textContent = new Date().toTimeString().slice(0, 8);
            const b = document.createElement("b"); b.className = cls; b.textContent = type;
            const w = document.createElement("span"); w.textContent = where;
            row.append(t, b, w);
            feed.prepend(row);
            while (feed.children.length > 4) feed.lastChild.remove();
        };
        for (let i = 0; i < 4; i++) add();
        new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(feed);
        if (!reduce) setInterval(() => { if (onScreen && !document.hidden) add(); }, 1600);
    }

    // ---- Cursor tag: only with a mouse, only over [data-cursor] ----
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || reduce) return;
    const cursor = document.querySelector(".cursor");
    const labelNode = cursor.querySelector("span").firstChild;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
        cx += (x - cx) * 0.25; cy += (y - cy) * 0.25;
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", e => {
        if (!cursor.classList.contains("is-on")) { cx = e.clientX; cy = e.clientY; }
        x = e.clientX; y = e.clientY;
        if (!raf) raf = requestAnimationFrame(loop);
        const target = e.target.closest?.("[data-cursor]");
        cursor.classList.toggle("is-on", !!target);
        if (target) labelNode.textContent = target.dataset.cursor;
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("is-on"));
    addEventListener("scroll", () => cursor.classList.remove("is-on"), { passive: true });
})();
