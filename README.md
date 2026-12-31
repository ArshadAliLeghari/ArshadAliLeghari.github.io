# Arshad Ali Leghari

[Explore my portfolio](https://arshadalileghari.github.io/) · [LinkedIn](https://www.linkedin.com/in/arshadalileghari/)

Selected web and mobile projects, CRM integrations and automation work. Explore the case studies, watch the showreel or start a WhatsApp or LinkedIn conversation.

GitHub Pages serves the static site from the root of the main branch. The [project brief](https://arshadalileghari.github.io/#inquiry) is assembled in the visitor's browser. Visitors can copy it and paste it into a chat. Click-to-chat links use fixed public prompts specific to each page. Visitor input is never appended to a URL. The portfolio does not operate a live inquiry API or inbox. Optional GA4 analytics measures page views, contact-link clicks and local brief interactions only after visitors allow analytics; it never treats a click as a sent inquiry.

[Privacy policy](https://arshadalileghari.github.io/privacy-policy/) · [Terms and conditions](https://arshadalileghari.github.io/terms-and-conditions/)

## Guide library

[Browse the guides](https://arshadalileghari.github.io/guides/). Visitors can filter topics, compare sample outcomes and download a checklist locally. The static pages need no database. The guide library and local checklist work without analytics consent. New guides inherit the consent script and restricted CSP from the guide template.

To add one guide, run `python3 tools/add_guide.py --example` for the JSON format. Use a unique date in Karachi, verified sources and an original question. Choose an existing category, service and case study. The article title, heading and links should agree. Keep the working JSON outside the repository.

Run `python3 tools/add_guide.py /path/to/article.json` on an up-to-date working copy. Review just the new guide, guides/index.html and sitemap.xml together. Verify external references, internal links, mobile layout, the checklist, example and contact links before publishing. The homepage and navigation feature selected guides. The library lists new guides first.
