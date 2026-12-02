# KooyaFratelo Library

A Figma-style HTML / CSS / JS catalog of numbered website sections. Brief an LLM with codes instead of vibes.

```
Build 4 pages using NAV-01, SLD-01, FEA-01, SOC-03, PRC-02, CTA-01, FTR-01.
Style: STY-03 Rounded.
```

Section codes stay the same across looks. Style codes:

| Code | Style |
|---|---|
| STY-01 | Default |
| STY-02 | Minimalist |
| STY-03 | Rounded |
| STY-04 | Straight |
| STY-05 | Playful |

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

Or from the CLI:

```bash
npx vercel
```

Production:

```bash
npx vercel --prod
```

## Codes

| Prefix | Family |
|---|---|
| NAV | Navigation |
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
| FTR | Footers |
| UTL | Utility |
| ICO | Icons |
| STY | Visual styles |
