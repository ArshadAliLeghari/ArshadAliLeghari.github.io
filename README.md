# Arshad Ali Leghari

[Explore my portfolio](https://arshadalilegharigithubio.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/arshadalileghari/)

Selected web and mobile projects, CRM integrations and automation work. Explore the case studies, watch the showreel or start a WhatsApp or LinkedIn conversation.

Vercel deploys the portfolio from the main branch. The old GitHub Pages URLs point to the corresponding public pages on Vercel. The [project brief](https://arshadalilegharigithubio.vercel.app/#inquiry) is assembled in the visitor's browser. Visitors can copy it and paste it into a chat. Click-to-chat links use fixed public prompts specific to each page. Visitor input is never appended to a URL. The portfolio does not operate a live inquiry API or inbox. Optional GA4 analytics measures page views, contact-link clicks and local brief interactions only after visitors allow analytics; it never treats a click as a sent inquiry.

[Privacy policy](https://arshadalilegharigithubio.vercel.app/privacy-policy/) · [Terms and conditions](https://arshadalilegharigithubio.vercel.app/terms-and-conditions/)

## Publishing

Vercel runs `python3 tools/build_vercel.py` in a clean checkout. It writes public assets, canonical links, social metadata, structured data, the sitemap and robots.txt to `dist-vercel/`. The build checks that each public page has one matching sitemap entry. Use a fresh directory for each build and keep generated output out of Git.

The source and guide helper keep the original URLs for GitHub Pages. Its shared navigation script redirects visitors to Vercel and preserves deep links. Cloudflare remains a separate noindex preview. Keep Vercel Standard Protection enabled for the main branch address so the dashboards require team sign-in before the owner password.

## Guide library

[Browse the guides](https://arshadalilegharigithubio.vercel.app/guides/). Visitors can filter topics, compare sample outcomes and download a checklist locally. The static pages need no database. The guide library and local checklist work without analytics consent. New guides inherit the consent script and restricted CSP from the guide template.

To add one guide, run `python3 tools/add_guide.py --example` for the JSON format. Use a unique date in Karachi, verified sources and an original question. Choose an existing category, service and case study. The article title, heading and links should agree. Keep the working JSON outside the repository.

Run `python3 tools/add_guide.py /path/to/article.json` on an up-to-date working copy. Review just the new guide, guides/index.html and sitemap.xml together. Verify external references, internal links, mobile layout, the checklist, example and contact links before publishing. The homepage and navigation feature selected guides. The library lists new guides first.
