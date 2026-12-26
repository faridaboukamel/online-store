# Malqaf brand kit

Malqaf (ملقف) is the Arabic word for a windcatcher, a tower that brings the breeze down into a house. The brand is fictional and was made for this demo shop.

| File | What it is |
| --- | --- |
| `logo/malqaf-logo.svg` | Main logo, for light backgrounds |
| `logo/malqaf-logo-reversed.svg` | For dark backgrounds |
| `logo/malqaf-logo-bilingual.svg` | English and Arabic together |
| `logo/malqaf-mark.svg` | Symbol alone |
| `social/1-candle-post.png` | Portrait post, 1080 × 1350 |
| `social/2-house-post.png` | Square post, 1080 × 1080 |
| `social/3-notes-story.png` | Story, 1080 × 1920 |
| `usage-rules.pdf` | One page of usage rules ([preview](usage-rules.png)) |

`npm run brand` redraws all of these from the shop's own components.

## Colours

| Name | Hex | Use |
| --- | --- | --- |
| Gypsum | `#F4F6F3` | Page background |
| Shade | `#1B2440` | Text, buttons, logo |
| Sky | `#BFDCE6` | Large calm areas |
| Saffron | `#F5A300` | The breeze, highlights. Never for text on Gypsum |
| Palm | `#1F5A4C` | Success |
| Henna | `#A1301F` | Warnings |

Each scent adds three colours (deep, mid, pale), listed in [`prisma/seed-data.ts`](../prisma/seed-data.ts).

## Type and licences

| Font | Use | Licence |
| --- | --- | --- |
| Reem Kufi (Latin and Arabic) | Headings, scent names, logo | [SIL OFL 1.1](../assets/fonts/OFL-reem-kufi.txt) |
| Instrument Sans | Everything else | [SIL OFL 1.1](../assets/fonts/OFL-instrument-sans.txt) |

The font files are in `assets/fonts`, so the site loads nothing from other servers.
