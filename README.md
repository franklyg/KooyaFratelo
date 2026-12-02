# KooyaFratelo Library

A Figma-style HTML / CSS / JS catalog of numbered website sections, plus email templates. Brief with codes instead of vibes.

```
Name: Acme
Style: STY-03
Nav: NAV-01
Footer: FTR-01
Home: HER-03, FEA-01, SOC-03, CTA-01
About: CON-01, TEM-02
Contact: FRM-01
```

**Nav and footer are global.** Do not repeat them on every page.

Style codes stay the same across looks:

| Code | Style |
|---|---|
| STY-01 | Default |
| STY-02 | Minimalist |
| STY-03 | Rounded |
| STY-04 | Straight |
| STY-05 | Playful |

## Build without a terminal

Open **Build a site** in the library (`pages/00-builder.html`).

1. Upload a `.txt` brief (or paste / load the sample)
2. Confirm **Website** or **Email**
3. For email, pick **Klaviyo** or **Mailchimp**
4. Download a zip

Same brief format as the CLI. Built for people who should not have to open a terminal.

## Build from the terminal

Website:

```bash
node bin/koya.mjs build --out ../acme-site --name "Acme" --style STY-03 \
  --nav NAV-01 --footer FTR-01 \
  --page "Home:HER-03,FEA-01,SOC-03,CTA-01" \
  --page "About:CON-01,TEM-02" \
  --page "Contact:FRM-01"
```

Or a brief file (`examples/site-brief.txt`):

```bash
node bin/koya.mjs build --out ../acme-site --brief examples/site-brief.txt
```

Email pack (`examples/email-brief.txt`):

```bash
node bin/koya.mjs email --out ../acme-emails --platform klaviyo --brief examples/email-brief.txt
node bin/koya.mjs email --out ../acme-emails --platform mailchimp --brief examples/email-brief.txt
```

```bash
node bin/koya.mjs list      # every section code
node bin/koya.mjs styles    # STY-01 … STY-05
```

If an older brief still lists NAV/FTR on each page, the builder lifts them into global nav/footer and does not duplicate them.

## Email templates

`EML-01` … `EML-08` are 600px, table-based, inline-CSS emails. Copy from a spec bar as **Klaviyo** or **Mailchimp**, or export a pack from Build / the CLI.

Paste into:

- **Klaviyo** — Emails → Templates → Create → Code your own
- **Mailchimp** — Campaigns → Email → Code your own

## Local

```bash
python3 -m http.server 4173
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Vercel

This is a static site. `vercel.json` is already in the repo.

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new)
2. Leave Framework Preset as **Other**
3. Leave the root directory as `.`
4. Deploy

```bash
npx vercel
npx vercel --prod
```

## Codes

| Prefix | Family |
|---|---|
| NAV | Navigation (global) |
| HER | Heroes |
| SLD | Sliders (Swiper) |
| FEA | Features |
| CON | Content |
| SOC | Social proof |
| PRC | Pricing & FAQ |
| CTA | Calls to action |
| FRM | Forms |
| MED | Media |
| TEM | Team |
| BLG | Blog |
| SHP | Commerce |
| FTR | Footers (global) |
| UTL | Utility |
| ICO | Icons |
| EML | Email templates |
| STY | Visual styles |
