"""Render the public Vercel site, leaving GitHub Pages and its old sitemap intact."""
from pathlib import Path
from shutil import copy2
from xml.etree import ElementTree
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'dist-vercel'
OLD = 'arshadalileghari.github.io'
PUBLIC = 'arshadalilegharigithubio.vercel.app'
DIRS = ('assets', 'fonts', 'guides', 'privacy-policy', 'services', 'terms-and-conditions', 'work')
PUBLIC_FILES = {'robots.txt', 'sitemap.xml'}
STATIC = {'.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp',
          '.ico', '.woff', '.woff2', '.gif', '.avif', '.pdf', '.mp4', '.webm', '.vtt'}


def render(path):
    rel = path.relative_to(ROOT)
    if any(p.startswith('.') for p in rel.parts):
        return
    if path.is_symlink():
        raise ValueError(f'Unexpected symlink at {rel}')
    if not path.is_file():
        return
    if path.suffix.lower() not in STATIC and str(rel) not in PUBLIC_FILES and rel.parts[0] != 'fonts':
        return
    target = OUTPUT / rel
    target.parent.mkdir(exist_ok=True, parents=True)
    if path.suffix.lower() == '.html' or str(rel) in PUBLIC_FILES:
        text = path.read_text(encoding='utf-8').replace('https://' + OLD, 'https://' + PUBLIC)
        if str(rel) == 'sitemap.xml':
            text = re.sub(r'(/privacy-policy/</loc>\s*<lastmod>)[^<]+', r'\g<1>2027-01-01', text)
        target.write_text(text, encoding='utf-8')
    elif str(rel) == 'analytics.js':
        # Keep the existing opt-in gate and restrict measurement to the new origin.
        text = path.read_text(encoding='utf-8').replace("'" + OLD + "'", "'" + PUBLIC + "'")
        target.write_text(text, encoding='utf-8')
    else:
        copy2(path, target)


def main():
    # Build into a fresh directory. Do not publish backend code or repository files.
    OUTPUT.mkdir()
    for path in ROOT.iterdir():
        if path.is_file():
            render(path)
    for folder in DIRS:
        directory = ROOT / folder
        if directory.is_symlink() or not directory.is_dir():
            raise ValueError(f'Unexpected source folder {folder}')
        for path in directory.rglob('*'):
            render(path)
    pages = set()
    for path in OUTPUT.rglob('index.html'):
        url = 'https://' + PUBLIC + '/' + path.relative_to(OUTPUT).as_posix()[:-len('index.html')]
        html = path.read_text(encoding='utf-8')
        disallowed = re.search(r'<meta\b(?=[^>]*robots)(?=[^>]*noindex)[^>]*>', html, re.I)
        if f'<link rel="canonical" href="{url}">' not in html or disallowed:
            raise ValueError(f'Check canonical and indexing settings for {url}')
        pages.add(url)
    urls = [item.text for item in ElementTree.parse(OUTPUT / 'sitemap.xml').findall('{*}url/{*}loc')]
    if not pages or pages != set(urls) or len(pages) != len(urls):
        raise ValueError('Public pages and sitemap disagree')
    if f'Sitemap: https://{PUBLIC}/sitemap.xml' not in (OUTPUT / 'robots.txt').read_text():
        raise ValueError('Check the public sitemap address')
    print(f'Built {len(pages)} public pages with verified canonical URLs.')


if __name__ == '__main__':
    main()
