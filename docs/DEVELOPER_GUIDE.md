# topcola.co: developer guide

The public website for TCA | Top Cola Advisors. Plain HTML, CSS and JavaScript with no build step, served by
GitHub Pages from the `main` branch. A merge to `main` is live on topcola.co within a minute or two.

Everything here was checked against the files on the `developer-ready-pass` branch (December 2026).

## First hour

```
git clone https://github.com/TCA-Advisors/topcolaadvisors-site.git && cd topcolaadvisors-site
python3 -m http.server 8000      # then open http://localhost:8000/
```

Pages use addresses from the site root (`/assets/...`, `/services/`), so open the site through a local server, not
by double-clicking a file.

## Files

| Path | What it is |
|---|---|
| `index.html` | The home page. Its styles and scripts are inside the page (two `<style>` blocks, inline `<script>`s). |
| `services/` | The services overview and one page per license type (retail, cultivation, manufacturing, distribution, delivery, consumption lounge, microbusiness, testing lab). |
| `blog/` | The blog index and three posts. |
| `privacy/` | Privacy notice, with the ad-tracking opt-out. |
| `links/` | Campaign link builder for the team (UTM tags). Kept out of search: `noindex`, and `Disallow` in `robots.txt`. |
| `assets/page.css` | The shared stylesheet for every page except the home page. |
| `assets/track.js` | Analytics and ad measurement (GA4, Meta pixel, Google Ads). A blank ID at the top means that tool never loads. It also keeps each visitor's ad source for 90 days and adds it to the contact form. |
| `assets/cursor.js` | The animated TCA cursor, mouse and trackpad only. |
| `assets/us-map.svg` | The state map, loaded by the home page at run time. Its `.borders` and `.boot` classes are styled from `index.html`. |
| `assets/fonts/` | Inter, Space Grotesk and Syne, self-hosted. |
| `assets/hub/`, `assets/tools/` | Screens shown on the software and tool cards. |
| `assets/partners/`, `assets/team/` | Partner logos and team portraits. |
| `assets/og-2026-12.png` | The link-preview image every page names. |
| `CNAME`, `.nojekyll` | GitHub Pages: the custom domain, and serve files as they are. |
| `robots.txt`, `sitemap.xml` | For search engines. `sitemap.xml` dates are typed by hand; update them when a page changes. |
| `setup.sh` | Served at topcola.co/setup.sh: an older copy of the client portal's server installer (the portal repository has the current one in `deploy/install.sh`). |
| `TCA_Welcome_Packet.pdf` | The welcome packet, linked from outside the site. |

Files kept on purpose although no page loads them, because outside links may use their addresses:
`TCA_Welcome_Packet.pdf`, `assets/og.png` (the old link-preview image), `assets/klm-builders.png`,
`assets/patient-verde.png`.

## How the home page works

Settings sit as constants at the top of their script in `index.html`:

| Constant | What it does |
|---|---|
| `BOOKING_URL` | The Calendly page opened inside the contact section. |
| `PORTAL_CONTACT` | The client portal's `/contact`. Each contact-form send also lands in the portal's lead funnel. |
| `FORM_ENDPOINT` | The Google Apps Script that files each send (with attachments) and emails the team. Blank = the form opens an email instead. |

Other scripts on the page: the readiness quiz (`#ready`), the state map (`#map`, loads `/assets/us-map.svg`), the
partner logo reveal and the tool cards. Light and dark follow the visitor's own system setting
(`light-dark()` colours and `prefers-color-scheme`); there is no switch on the page.

Styles: before adding a rule, check the class is on the page. A rule for a class nothing uses is dead weight; the
developer pass in December 2026 removed about 150 of them.

## The other pages

Each page under `services/`, `blog/`, `privacy/` and `links/` is a full HTML file that loads `assets/page.css`,
`assets/track.js` and `assets/cursor.js`. The header and footer are copied into every page (there is no template
step), so a change to the menu or footer is made in every file. The menu on those pages is:
Services, Readiness check, Map, Blog, Book a first call.

## Checking a change

There is no test suite. Before opening a pull request:

1. Open every page you touched on the local server, at desktop and phone width, in light and dark.
2. Check internal links: every `href="/..."` points at a file or folder that exists, and every `#anchor` at an
   `id` on that page.
3. For a style change, check the opening and closing braces in the `<style>` block still balance.

## Shipping

Branch, open a pull request, preview it, then merge. Merging is what puts it live on topcola.co.
