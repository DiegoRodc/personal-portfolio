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
