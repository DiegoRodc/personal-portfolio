/* Terminal on the SOC Dashboard card: types a short session, then streams
   simulated detections (the same event types the SOC Dashboard detects).
   Runs only while the card is on screen and the tab is visible. */
(() => {
    const term = document.querySelector(".term-body");
    if (!term) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const script = [
        ["$ ", "c", "whoami"], ["diego orozco · cybersecurity @ BYU", "", ""],
        ["$ ", "c", "./detect --watch"],
    ];
    const events = [
        ["w", "BRUTE_FORCE", "203.0.113.24 → /login", "high"], ["w", "SQL_INJECTION", "198.51.100.7 → /search", "high"],
        ["c", "HEARTBEAT", "db-01 online", "info"], ["w", "DIR_TRAVERSAL", "192.0.2.55 → /../etc/passwd", "med"],
        ["w", "DB_AUTH_FAIL", "203.0.113.90 → postgres", "med"], ["c", "HEARTBEAT", "web-01 online", "info"],
    ];
    const MAX = 7;
    const lines = [];
    const render = () => term.replaceChildren(...lines.slice(-MAX).flatMap(l => [l, document.createTextNode("\n")]));
    const line = parts => {
        const p = document.createElement("span");
        parts.forEach(([text, cls]) => { const s = document.createElement("span"); if (cls) s.className = cls; s.textContent = text; p.append(s); });
        lines.push(p);
        if (lines.length > 40) lines.splice(0, lines.length - MAX);
        render();
        return p;
    };
    const typeLine = ([prefix, cls, cmd]) => new Promise(done => {
        if (!cmd) { line([[prefix, ""]]); return setTimeout(done, reduce ? 0 : 160); }
        const target = line([[prefix, cls], ["", "k"]]).lastChild;
        let i = 0;
        const step = () => { target.textContent = cmd.slice(0, ++i); if (i < cmd.length) setTimeout(step, reduce ? 0 : 38); else setTimeout(done, reduce ? 0 : 280); };
        step();
    });
    let k = 0, onScreen = false, started = false;
    const stream = () => {
        if (onScreen && !document.hidden) {
            const [cls, type, where, sev] = events[k++ % events.length];
            const t = new Date().toTimeString().slice(0, 8);
            line([[`[${t}] `, ""], [type.padEnd(14), cls], [where.padEnd(28), "k"], [sev, cls]]);
        }
        setTimeout(stream, 1500);
    };
    new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        if (onScreen && !started) {
            started = true;
            (async () => { for (const s of script) await typeLine(s); if (!reduce) stream(); })();
        }
    }).observe(term);
})();
