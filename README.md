# Diego Orozco · Portfolio

**Live at [diego-orozco.com](https://diego-orozco.com)**

My personal site. I'm a cybersecurity student at Brigham Young University and work as a Computing Specialist, a research assistant on scam detection, and a teaching assistant for BYU's Intro to Cybersecurity course. The site brings together my experience, my projects, my research and how to reach me.

## What's on the site

- **Home:** experience, education, skills, research and four projects, each with a live demo you can try in the browser.
- **Project pages:** one page per project (`/myprojects/<project>/`) explaining what I built and how.
- **Research:** my IEEE CARS 2026 paper on coordinated social engineering in WhatsApp group scams, and ongoing work on detecting cryptocurrency scam websites.
- **Interactive network design** (`/network/`): a two-building campus network you can explore. Trace traffic through the VLANs and ACLs, and knock devices offline to watch the failover.

| Project | Live demo | Code |
| --- | --- | --- |
| Security Operations Center Dashboard | [soc.diego-orozco.com](https://soc.diego-orozco.com/) | [SOC-Dashboard](https://github.com/DiegoRodc/SOC-Dashboard) |
| Full-Stack Task Manager | [tasks.diego-orozco.com](https://tasks.diego-orozco.com/) | [TaskManager-FullStack-Portfolio](https://github.com/DiegoRodc/TaskManager-FullStack-Portfolio) |
| Enterprise Network Design & Security | [diego-orozco.com/network](https://diego-orozco.com/network/) | [Enterprise-Network-Design-Security-Project](https://github.com/DiegoRodc/Enterprise-Network-Design-Security-Project) |
| Flappy Cosmo | [cosmo.diego-orozco.com](https://cosmo.diego-orozco.com/) | [Flappy-Cosmo-Project](https://github.com/DiegoRodc/Flappy-Cosmo-Project) |

## How it's built

Plain HTML, CSS and JavaScript, with no frameworks or libraries.

- **Small and fast.** The whole script is about 4 KB gzipped and the stylesheet about 8 KB. Fonts are self-hosted, and nothing loads from a third party.
- **Motion without the weight.** Page changes use the browser's built-in View Transitions. Scroll effects use CSS scroll-driven animations and IntersectionObserver. Everything respects `prefers-reduced-motion`.
- **Light and dark mode.** It follows the visitor's system setting, can be switched with a circular reveal, and is applied before the first paint so there's no flash.
- **Keyboard friendly.** Press `Ctrl+K` (or `/`) to jump to any project, section or link. The menus use native `<dialog>` elements, so focus and Escape work as expected.
- **Locked down.** [`public/_headers`](public/_headers) sets a strict Content Security Policy (no inline scripts or styles, only the site's own files), HSTS, and the usual hardening headers.

## Repository layout

```
src/                 Source: edit these
  data.mjs           All the text: experience, projects, research, skills
  templates.mjs      Page templates
  site.css           Styles
  core.js, main.js   Scroll reveals, menu, search, theme switch
  network-body.html  The interactive network page's diagram and tables
  build.mjs          Generates the pages in public/
public/              What gets deployed
  _headers           Security headers
  _redirects         Old URLs that moved
  network/           Interactive network design (diagram logic in js/network.js)
  research/files/    Research paper (PDF)
```

## Editing and building

Update the content in `src/data.mjs` (or the templates and styles), then regenerate the site. This needs Node.js 18 or newer and has no dependencies:

```
node src/build.mjs
```

To preview it, serve `public/` with any static file server, for example:

```
npx serve public
```

Pushing to `main` deploys the site automatically through Cloudflare.

## Credits

Fonts: [Archivo](https://fonts.google.com/specimen/Archivo), [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) and [Inter](https://fonts.google.com/specimen/Inter), all under the SIL Open Font License.

## Contact

The best way to reach me is [LinkedIn](https://www.linkedin.com/in/diego-r-orozco/). I'm looking for cybersecurity internships and entry-level roles.
