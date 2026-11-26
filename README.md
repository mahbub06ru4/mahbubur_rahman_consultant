# Md. Mahbubur Rahman — Consultancy Portfolio

Single-page portfolio positioning **Md. Mahbubur Rahman** as a Dhaka-based, part-time
**Corporate Travel, Protocol & Visa Operations Consultant**.

## Contents

| Path | Purpose |
|---|---|
| `index.html` | The portfolio page (animated, responsive, light/dark). |
| `css/style.css` | All styling. No framework. |
| `js/main.js` | Scroll reveal, counters, timeline fill, theme toggle, mobile menu. No dependencies. |
| `assets/Md_Mahbubur_Rahman_Travel_Visa_Consultant_CV.pdf` | The downloadable CV (A4, 4 pages, selectable text). |
| `assets/cv-print.html` | Print-styled source the PDF is rendered from. |
| `travel_visa_consultant_cv.md` | Markdown master copy of the CV text. |

## Publishing to GitHub Pages

1. Create a repository and push this folder's contents to the repository root:

   ```
   git init
   git add .
   git commit -m "Consultancy portfolio"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```

2. In the repository: **Settings → Pages → Source → Deploy from a branch**,
   select `main` and `/ (root)`, then Save.

3. The site appears at `https://<username>.github.io/<repo>/` within a minute or two.

All paths are relative, so the site works from a repository subpath without changes.

## Regenerating the PDF

Edit `assets/cv-print.html`, then re-render with headless Chrome:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="assets/Md_Mahbubur_Rahman_Travel_Visa_Consultant_CV.pdf" \
  "file://$(pwd)/assets/cv-print.html"
```

**Keep letter-spacing at or below `.06em`.** Wider tracking makes Chrome emit one text
run per glyph, and applicant tracking systems then read headings as `C O R E
C O M P E T E N C I E S` instead of `Core Competencies`.
