# bakun.net — Personal Website

Personal business card website for Dmitrii Bakun, Senior .NET Developer based in Rotterdam.

**Live:** https://bakun.net

## Stack

Vanilla HTML / CSS / JavaScript — no frameworks, no build step.

## Structure

```
index.htm               # Main page
style.css               # All styles
favicon.svg             # SVG favicon
robots.txt              # SEO
sitemap.xml             # SEO
assets/
  Main_photo.webp       # Profile photo, 600px - used by CSS + preload
  Main_photo.jpg        # Same photo, 816px - ONLY for og:image / JSON-LD
                        #   (social crawlers, LinkedIn first, are unreliable with WebP)
  gb.png                # UK flag icon
  Dmitrii_Bakun_CV.pdf  # CV - strip metadata after every Enhancv export
  badges/               # Credly certification images, WebP 220px
  svg/                  # Icons: linkedin, github, download, email, party-hat, santa-hat
  js/
    main.js             # All JavaScript
```

## Features

- **Experience counter** — hardcoded in `index.htm` (`#years-exp`) and in `<title>`; bump both every January
- **Certifications carousel** — drag to scroll, click opens Credly badge; extra certs hidden behind "See More"
- **Collapsible work history** — 2 recent jobs visible, older ones expandable
- **Availability status** — the `.status-badge` block in `index.htm`; comment it out to hide
- **Seasonal easter eggs** — Santa hat + snow in December; party hat + confetti on Sep 8; SVG assets are lazy-loaded (only fetched when the condition is met)
- **Scroll animations** — sections fade in on scroll via Intersection Observer
- **Print styles** — `@media print` reveals all hidden content, removes interactive elements
- **JSON-LD structured data** — `Person` schema in `<head>`: job title, location, languages, employer, alma mater, plus all 10 certifications and 2 degrees as `hasCredential`
- **Parser-friendly markup** — everything renders without JavaScript; certification names live in the text (`.sr-only`), not only in `alt`

## Controlling availability status

In `index.htm`, find the `.status-badge` block in `.action-row` and comment it out
to remove the "Open to opportunities" badge:

```html
<!-- Availability. Чтобы снять статус - закомментируй или удали этот блок. -->
<span class="status-badge">
    <span class="status-dot"></span> Open to opportunities
</span>
```

## Yearly maintenance

The years of experience are hardcoded in two places — update both each January:

- `<title>` in `index.htm`
- `<span id="years-exp">` in `index.htm`

## Local development

No server required — open `index.htm` directly in a browser.
A server is still handy for checking relative paths:

```bash
python -m http.server 8080
# or
npx serve .
```
