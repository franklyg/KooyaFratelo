# Kutello Marketing Solutions (KMS)

Two catalogs, same idea: numbered sections you brief with codes.

- **Web** — HTML / CSS / JS site sections (`index.html`)
- **Email** — table-based email sections (`email.html`)

Switch with **Web** / **Email** in the header.

## Open the library

Do not open the HTML files from Finder (`file://`). Preview, copy, and zip download need a local server.

```bash
npm start
```

or:

```bash
python3 -m http.server 4173
```

Then open **[http://127.0.0.1:4173](http://127.0.0.1:4173)**.

- Site builder: [http://127.0.0.1:4173/pages/00-builder.html](http://127.0.0.1:4173/pages/00-builder.html)
- AI brief: [http://127.0.0.1:4173/pages/19-ai.html](http://127.0.0.1:4173/pages/19-ai.html)
- Email builder: [http://127.0.0.1:4173/pages/18-email-builder.html](http://127.0.0.1:4173/pages/18-email-builder.html)

## Web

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

Each builder is exclusive:

- **Web** → Build a site (`pages/00-builder.html`) — website sections only
- **Email** → Build emails (`pages/18-email-builder.html`) — email sections only, pick **Klaviyo** or **Mailchimp**

Paste or upload a brief, preview the assembled pages or emails, then download the zip.

**AI brief** (`pages/19-ai.html`): enter the client name and URL. The prompt points the model at their site and the live KMS library (`https://kooyafratelo.vercel.app/`). Paste the JSON it returns, then download a KMS-section mock. Layouts stay KMS; their words and photos fill the slots.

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

Site + emails together (`examples/kit-brief.txt`):

```bash
node bin/koya.mjs kit --out ../acme-kit --platform klaviyo --brief examples/kit-brief.txt
```

```bash
node bin/koya.mjs list      # every section code
node bin/koya.mjs styles    # STY-01 … STY-05
```

If an older brief still lists NAV/FTR on each page, the builder lifts them into global nav/footer and does not duplicate them.

## Email

Separate library. Mix sections like a site, or use an assembled letter.

```
Name: Acme
Header: EHD-01
Footer: EFT-01
Welcome: EHR-01, ECN-01, ECT-01
Promo: EHR-03, EPR-02, ECT-02
```

Or `Welcome: EML-01` for a finished template.

| Prefix | Family |
|---|---|
| EHD | Headers (global) |
| EHR | Heroes |
| ECN | Content |
| EPR | Products |
| ESO | Social proof |
| ECT | Calls to action |
| EFT | Footers (global) |
| ETX | Transactional |
| EML | Assembled emails |

Paste into:

- **Klaviyo** — Emails → Templates → Create → Code your own
- **Mailchimp** — Campaigns → Email → Code your own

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

## Web codes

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
| STY | Visual styles |
