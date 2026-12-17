// Page templates for diego-orozco.com. Content lives in data.mjs; run `node src/build.mjs` to regenerate public/.
import { esc, ext, arrow, arrowUpRight, download, githubIcon, head } from "./html.mjs";

const base = "/";
const pageHead = (title, description, path, js = [], ogTitle, css = []) => head({ title, description, path, js, ogTitle, css });

// Each project's own page lives at /myprojects/<name>/
const PAGE = { soc: "soc-dashboard", tasks: "task-manager", network: "network-design", cosmo: "flappy-cosmo" };
export const projectPath = p => `/myprojects/${PAGE[p.slug]}/`;
// Links that leave the site open in a new tab; links within it don't
const extFor = href => /^https?:/.test(href) || href.endsWith(".pdf") ? " " + ext : "";

// LinkedIn's own mark: white "in" on LinkedIn blue
const linkedinMark = '<span class="li-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91z"/></svg></span>';
const sun = '<svg class="ico icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const moon = '<svg class="ico icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
const search = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

const sections = [["About", "#about"], ["Experience", "#experience"], ["Work", "#work"], ["Research", "#research"], ["Skills", "#skills"], ["Contact", "#contact"]];

const header = (person, projects) => `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
        <a class="brand" href="${base}" aria-label="Diego Orozco, home"><span class="logo" aria-hidden="true"></span><span class="brand-name">Diego Orozco</span></a>
        <div class="header-actions">
            <a class="icon-btn hide-sm" href="${person.linkedin}" ${ext} aria-label="LinkedIn">${linkedinMark}</a>
            <a class="icon-btn hide-sm" href="${person.github}" ${ext} aria-label="GitHub">${githubIcon}</a>
            <button class="icon-btn k-btn" type="button" aria-label="Search the site (Ctrl+K)">${search}<kbd class="hide-sm">Ctrl K</kbd></button>
            <button class="icon-btn theme-btn" type="button" aria-label="Switch between light and dark mode">${sun}${moon}</button>
            <button class="menu-btn" type="button" aria-haspopup="dialog" aria-controls="menu"><span>Menu</span><span class="burger" aria-hidden="true"><i></i><i></i></span></button>
        </div>
    </header>
    <dialog class="menu" id="menu" aria-label="Site menu">
        <div class="menu-inner">
            <nav class="menu-nav" aria-label="Main">
                <ul class="menu-links" data-stagger>
                    <li><a href="${base}" data-preview="${person.photo}">Home</a></li>
                    ${sections.map(([label, hash]) => label === "Work" ? `<li><a href="${base}${hash}" data-preview="${projects[0].image}">Work</a>
                        <ul class="menu-sub">${projects.map(p => `<li><a href="${projectPath(p)}" data-preview="${p.image}">${esc(p.short)}</a></li>`).join("")}</ul></li>` : `<li><a href="${base}${hash}" data-preview="">${label}</a></li>`).join("\n                    ")}
                </ul>
            </nav>
            <figure class="menu-preview is-photo" aria-hidden="true"><img alt="" src="${person.photo}" width="720" height="740"><span class="preview-mark"><span class="logo"></span></span></figure>
            <div class="menu-foot">
                <a href="${person.linkedin}" ${ext}>${linkedinMark}LinkedIn</a>
                <a href="${person.github}" ${ext}>${githubIcon}GitHub</a>
                <a href="${person.resume}" ${ext}>${download}Resume</a>
            </div>
            <button class="menu-close" type="button">Close</button>
        </div>
    </dialog>`;

const cmdk = (person, projects) => `
    <dialog class="cmdk" aria-label="Search the site">
        <div class="cmdk-box">
            <input class="cmdk-input" type="text" placeholder="Jump to a project, section or link…" aria-label="Search" autocomplete="off" spellcheck="false">
            <ul class="cmdk-list" role="listbox" aria-label="Results">
                ${projects.map(p => `<li role="option"><a href="${projectPath(p)}"><span class="cmdk-k">Project</span>${esc(p.title)}</a></li>`).join("\n                ")}
                ${projects.map(p => `<li role="option"><a href="${p.live.href}"${extFor(p.live.href)}><span class="cmdk-k">Demo</span>${esc(p.short)}: try the live demo</a></li>`).join("\n                ")}
                ${sections.map(([label, hash]) => `<li role="option"><a href="${base}${hash}"><span class="cmdk-k">Section</span>${label}</a></li>`).join("\n                ")}
                <li role="option"><a href="${base}#life"><span class="cmdk-k">Section</span>Off the clock</a></li>
                <li role="option"><a href="/research/"><span class="cmdk-k">Page</span>Research: papers and ongoing work</a></li>
                <li role="option"><a href="${person.resume}" ${ext}><span class="cmdk-k">File</span>Resume (PDF)</a></li>
                <li role="option"><a href="${person.linkedin}" ${ext}><span class="cmdk-k">Link</span>LinkedIn</a></li>
                <li role="option"><a href="${person.github}" ${ext}><span class="cmdk-k">Link</span>GitHub</a></li>
                <li role="option"><button type="button" class="cmdk-theme"><span class="cmdk-k">Action</span>Switch light / dark mode</button></li>
            </ul>
            <p class="cmdk-foot"><kbd>↑</kbd><kbd>↓</kbd> move · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close</p>
        </div>
    </dialog>`;

const footer = person => `
    <footer class="site-footer" id="contact">
        <p class="eyebrow">Contact</p>
        <h2 class="footer-cta" data-split>I'd love to hear from you.</h2>
        <p class="footer-sub" data-reveal>I'm looking for cybersecurity internships and entry-level roles. If you're hiring, building a security team, or just want to talk about something on this site, send me a message.</p>
        <div class="footer-links" data-reveal>
            <a class="pill pill-linkedin" href="${person.linkedin}" ${ext} data-cursor="Say hi">${linkedinMark}Connect on LinkedIn</a>
            <a class="pill pill-ghost" href="${person.github}" ${ext}>${githubIcon}GitHub</a>
            <a class="pill pill-ghost" href="${person.resume}" ${ext}>${download}Resume (PDF)</a>
        </div>
        <div class="footer-base"><span class="logo logo-sm" aria-hidden="true"></span><span>© 2026 Diego Orozco</span><a href="#main" class="to-top">Back to top ↑</a></div>
    </footer>`;

const tail = (person, projects) => `${footer(person)}
${cmdk(person, projects)}
<div class="cursor" aria-hidden="true"><span>View${arrow}</span></div>
</body>
</html>
`;

const projectButtons = p => `
                        <div class="card-actions">
                            <a class="pill pill-solid" href="${p.live.href}"${extFor(p.live.href)}>${esc(p.live.label)}${arrowUpRight}</a>
                            <a class="pill pill-ghost" href="${projectPath(p)}">Learn more${arrow}</a>
                        </div>`;

export function home({ person, stats, projects, research, experience, education, skillGroups, hobbies }) {
    const [t1, t2, t3, t4, t5] = person.tagline;
    return `${pageHead("Diego Orozco | Cybersecurity Portfolio", person.intro, "/", ["/js/soc-feed.js"])}
<body>
${header(person, projects)}
<main id="main">
    <section class="hero">
        <p class="hero-kicker enter">Cybersecurity · Brigham Young University</p>
        <h1 class="hero-name" aria-label="Diego Orozco">
            <span class="line"><span>Diego</span></span>
            <span class="line line-2"><span>Orozco</span></span>
        </h1>
        <figure class="hero-photo" data-cursor="Hi!">
            <img src="${person.photo}" alt="Portrait of Diego Orozco" width="720" height="740" fetchpriority="high">
        </figure>
        <div class="hero-foot">
            <p class="hero-tag enter d2">${esc(t1)}<em>${esc(t2)}</em>${esc(t3)}<em>${esc(t4)}</em>${esc(t5)}</p>
            <div class="hero-links enter d3">
                <a class="pill pill-linkedin" href="${person.linkedin}" ${ext}>${linkedinMark}LinkedIn</a>
                <a class="pill pill-ghost" href="${person.github}" ${ext}>${githubIcon}GitHub</a>
                <a class="pill pill-ghost" href="${person.resume}" ${ext}>${download}Resume</a>
            </div>
        </div>
        <a class="scroll-cue" href="#about" aria-label="Scroll to the introduction"><span></span></a>
    </section>

    <div class="band"><p>${person.roles.map(r => `<span>${esc(r)}</span>`).join('<i aria-hidden="true">✦</i>')}</p></div>

    <section class="about" id="about">
        <p class="eyebrow" data-reveal>About</p>
        <h2 class="statement" data-split>${esc(person.intro)}</h2>
        <div class="about-grid">
            <p class="about-body" data-reveal>${esc(person.work)}</p>
            <dl class="stats" data-reveal data-stagger>${stats.map(s => `
                <div class="stat"><dt><span data-count="${s.value}"${s.plain ? " data-plain" : ""}>${s.plain ? s.value : 0}</span>${s.suffix}</dt><dd>${esc(s.label)}</dd></div>`).join("")}
            </dl>
        </div>
    </section>

    <section class="experience" id="experience">
        <div class="section-head">
            <p class="eyebrow" data-reveal>Experience</p>
            <h2 class="section-title" data-split>Where I put it into practice.</h2>
        </div>
        <ol class="jobs">${experience.map(j => `
            <li class="job" data-reveal>
                <p class="job-dates">${esc(j.dates)}</p>
                <div>
                    <h3 class="job-role">${esc(j.role)}</h3>
                    <p class="job-org">${esc(j.org)}</p>
                    <ul class="job-points">${j.points.map(pt => `<li>${esc(pt)}</li>`).join("")}</ul>
                    <ul class="tags">${j.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
                </div>
            </li>`).join("")}
        </ol>
    </section>

    <section class="work" id="work">
        <div class="section-head">
            <p class="eyebrow" data-reveal>Selected work</p>
            <h2 class="section-title" data-split>Four projects, all live.</h2>
            <p class="section-sub" data-reveal>Each one has a demo you can use in your browser. Scroll through them, or open one to learn more.</p>
        </div>
        <ol class="stack" data-stagger>${projects.map((p, i) => `
            <li class="stack-card" id="${p.slug}">
                <article class="card-inner">
                    <div class="card-text">
                        <p class="card-meta"><span class="card-num">0${i + 1}</span>${esc(p.category)} · ${p.year}</p>
                        <h3 class="card-title"><a href="${projectPath(p)}" class="card-link">${esc(p.title)}</a></h3>
                        <p class="card-hook">${esc(p.hook)}</p>
                        <ul class="tags">${p.tags.slice(0, 5).map(t => `<li>${esc(t)}</li>`).join("")}</ul>${projectButtons(p)}
                    </div>
                    <div class="card-visual">
                        <a class="card-media" href="${projectPath(p)}" data-cursor="View" tabindex="-1" aria-hidden="true">
                            <img src="${p.image}" alt="" width="${p.w}" height="${p.h}" loading="lazy" class="vt-${p.slug}${p.w / p.h > 1.8 ? " is-wide" : ""}">
                        </a>${p.slug === "soc" ? `
                        <div class="term" role="img" aria-label="Terminal streaming simulated detections">
                            <div class="term-bar"><i></i><i></i><i></i><span>detect --watch <em>(simulated)</em></span></div>
                            <pre class="term-body" aria-hidden="true"></pre>
                        </div>` : ""}
                    </div>
                </article>
            </li>`).join("")}
        </ol>
    </section>

    <section class="research" id="research">
        <div class="section-head">
            <p class="eyebrow" data-reveal>Research</p>
            <h2 class="section-title" data-split>Studying how scams really work.</h2>
        </div>
        <div class="research-list">${research.map(r => `
            <article class="research-item" data-reveal>
                <p class="badge${r.badge.startsWith("IEEE") ? "" : " badge-live"}">${esc(r.badge)}</p>
                <div>
                    <h3>${esc(r.title)}</h3>
                    <p class="research-meta">${esc(r.meta)}</p>
                    <p>${esc(r.text)}</p>
                    <p class="research-links">${r.links.map(l => `<a href="${l.href}"${extFor(l.href)}>${esc(l.label)}${arrowUpRight}</a>`).join("")}</p>
                </div>
            </article>`).join("")}
        </div>
    </section>

    <section class="skills" id="skills">
        <div class="section-head">
            <p class="eyebrow" data-reveal>Skills & education</p>
            <h2 class="section-title" data-split>What I work with.</h2>
        </div>
        <div class="skill-grid" data-reveal data-stagger>${skillGroups.map(g => `
            <div class="skill-group">
                <h3>${esc(g.name)}</h3>
                <ul>${g.items.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
            </div>`).join("")}
        </div>
        <article class="edu" data-reveal>
            <div class="edu-main">
                <p class="eyebrow">Education</p>
                <h3>${esc(education.school)}</h3>
                <p class="edu-degree">${esc(education.degree)}</p>
                <p class="edu-meta"><span>${esc(education.dates)}</span><span>GPA ${esc(education.gpa)}</span></p>
            </div>
            <div class="edu-courses">
                <p class="eyebrow">Relevant coursework</p>
                <ul class="tags">${education.coursework.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
            </div>
        </article>
    </section>

    <section class="life" id="life">
        <p class="eyebrow" data-reveal>Off the clock</p>
        <p class="life-lead" data-reveal>${esc(hobbies.lead)}</p>
        <ul class="life-list" data-reveal data-stagger>${hobbies.items.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
    </section>
</main>
${tail(person, projects)}`;
}

export function detail(p, { person, projects }) {
    const i = projects.indexOf(p);
    const next = projects[(i + 1) % projects.length];
    return `${pageHead(`${p.title} | Diego Orozco`, p.hook, projectPath(p))}
<body class="detail">
${header(person, projects)}
<main id="main">
    <section class="detail-hero">
        <a class="back" href="${base}#work">← All work</a>
        <p class="eyebrow">${esc(p.category)} · ${p.year}</p>
        <h1 class="detail-title">${esc(p.title)}</h1>
        <p class="detail-hook enter d2">${esc(p.hook)}</p>
        <div class="card-actions enter d3">
            <a class="pill pill-solid" href="${p.live.href}"${extFor(p.live.href)}>${esc(p.live.label)}${arrowUpRight}</a>
            <a class="pill pill-ghost" href="${p.code}" ${ext}>${githubIcon}View the code</a>
        </div>
    </section>
    <figure class="detail-media">
        <img src="${p.image}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" class="vt-${p.slug}" fetchpriority="high">
    </figure>
    <section class="detail-body">
        <aside class="detail-side" data-reveal>
            <h2>Stack</h2>
            <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        </aside>
        <div class="detail-text">${p.paragraphs.map(t => `
            <p data-reveal>${esc(t)}</p>`).join("")}
        </div>
    </section>
    <a class="next" href="${projectPath(next)}" data-cursor="Next">
        <span class="eyebrow">Next project</span>
        <span class="next-title">${esc(next.title)} ${arrow}</span>
        <img src="${next.image}" alt="" width="${next.w}" height="${next.h}" loading="lazy">
    </a>
</main>
${tail(person, projects)}`;
}

export function research({ person, projects, researchPage: r }) {
    const { paper: p, project: d } = r;
    return `${pageHead("Research | Diego Orozco", r.intro, "/research/")}
<body class="detail">
${header(person, projects)}
<main id="main">
    <section class="detail-hero">
        <a class="back" href="${base}#research">← Home</a>
        <p class="eyebrow">Research</p>
        <h1 class="detail-title">Studying how scams really work.</h1>
        <p class="detail-hook enter d2">${esc(r.intro)}</p>
    </section>

    <section class="rp" id="${p.id}">
        <div class="rp-head" data-reveal>
            <p class="badge">${esc(p.badge)}</p>
            <h2 class="rp-title">${esc(p.title)}</h2>
            <p class="rp-meta">${esc(p.meta)}</p>
        </div>
        <div class="detail-body">
            <aside class="detail-side" data-reveal>
                <div class="rp-venue">
                    <h2>Presented at</h2>
                    <p class="rp-venue-name">${esc(p.venue.name)}</p>
                    <p>${esc(p.venue.place)}</p>
                    <p>${esc(p.venue.date)}</p>
                    <a href="${p.venue.href}" ${ext}>Conference website${arrowUpRight}</a>
                </div>
            </aside>
            <div class="detail-text">${p.paragraphs.map(t => `
                <p data-reveal>${esc(t)}</p>`).join("")}
                <div class="card-actions" data-reveal>${p.links.map((l, i) => `
                    <a class="pill ${i ? "pill-ghost" : "pill-solid"}" href="${l.href}"${l.download ? " download" : extFor(l.href)}>${l.download ? download : githubIcon}${esc(l.label)}</a>`).join("")}
                </div>
            </div>
        </div>
        <h3 class="rp-sub" data-reveal>Research process</h3>
        <ol class="rp-steps" data-reveal data-stagger>${p.steps.map(([title, text], i) => `
            <li><span class="rp-num">0${i + 1}</span><h4>${esc(title)}</h4><p>${esc(text)}</p></li>`).join("")}
        </ol>
    </section>

    <section class="rp rp-dark" id="${d.id}">
        <div class="rp-head" data-reveal>
            <p class="badge badge-live">${esc(d.badge)}</p>
            <h2 class="rp-title">${esc(d.title)}</h2>
        </div>
        <div class="rp-cols">${d.paragraphs.map(t => `
            <p data-reveal>${esc(t)}</p>`).join("")}
        </div>
        <h3 class="rp-sub" data-reveal>Current technical direction</h3>
        <ol class="rp-steps" data-reveal data-stagger>${d.directions.map(([title, text], i) => `
            <li><span class="rp-num">0${i + 1}</span><h4>${esc(title)}</h4><p>${esc(text)}</p></li>`).join("")}
        </ol>
        <p class="rp-next" data-reveal>${esc(d.next)}</p>
        <ul class="tags" data-reveal>${d.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    </section>
</main>
${tail(person, projects)}`;
}

// Interactive network design (/network/). The diagram, tables and their script (js/network.js)
// come from src/network-body.html and public/css/network.css; this wraps them in the site design.
export function network({ person, projects }, body) {
    const stats = [["2", "buildings"], ["15", "VLANs"], ["6", "Wi-Fi 6 APs"], ["36", "air-gapped drops"], ["$62.8k", "one-time"]];
    const repo = "https://github.com/DiegoRodc/Enterprise-Network-Design-Security-Project";
    return `${pageHead("Enterprise Network Design | Diego Orozco", "Interactive network design for a two-building pharmaceutical campus: trace flows through VLANs, ACLs and an air-gapped lab network, and simulate failover. By Diego Orozco.", "/network/", ["/js/network.js"], undefined, ["/css/network.css"])}
<body class="detail">
${header(person, projects)}
<main id="main" class="network-page">
    <section class="detail-hero network-hero">
        <a class="back" href="/myprojects/network-design/">← About this project</a>
        <p class="eyebrow">Interactive network design</p>
        <h1 class="detail-title">Universal Remedies: Salt Lake City Campus</h1>
        <p class="detail-hook enter d2">A secure network for a pharmaceutical company's new campus: an 8,000 sq ft office and a 6,000 sq ft laboratory a quarter mile apart. Guests get Internet only, the Operations Lab is physically air-gapped, and every critical link has a backup.</p>
        <ul class="net-stats enter d2">${stats.map(([n, l]) => `<li><b>${n}</b>${l}</li>`).join("")}</ul>
        <div class="card-actions enter d3">
            <a class="pill pill-solid" href="#explore">Explore the network${arrow}</a>
            <a class="pill pill-ghost" href="${repo}" ${ext}>${githubIcon}Documents on GitHub</a>
        </div>
    </section>
${body}
</main>
${tail(person, projects)}`;
}
