"""Build a noindex static preview. Does not modify the GitHub Pages source."""
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist-cloudflare"
DIRS = ("assets", "fonts", "guides", "privacy-policy", "services", "terms-and-conditions", "work")
STATIC = {".html", ".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico", ".woff", ".woff2", ".gif", ".avif", ".txt", ".pdf"}
ROOT_SUFFIXES = STATIC - {".txt", ".pdf"}
CSP = (
    "default-src 'self'; script-src 'self' https://www.googletagmanager.com; "
    "style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; "
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; "
    "frame-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; object-src 'none'"
)
HEADERS = {
    "Content-Security-Policy": CSP,
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()",
    "Strict-Transport-Security": "max-age=31536000",
    "Cross-Origin-Opener-Policy": "same-origin",
    "X-Robots-Tag": "noindex, nofollow",
}

def copy_file(path):
    rel = path.relative_to(ROOT)
    if path.is_symlink() or any(part.startswith(".") for part in rel.parts):
        return
    target = OUT / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    if path.suffix.lower() == ".html":
        html = path.read_text(encoding="utf-8")
        html = re.sub(r'\s*<meta\s+name=["\']robots["\'][^>]*>', "", html, flags=re.I)
        html, n = re.subn(r"<head\b[^>]*>", lambda m: m.group(0) + '\n  <meta name="robots" content="noindex,nofollow">', html, count=1, flags=re.I)
        if n != 1:
            raise ValueError(f"Missing head: {rel}")
        target.write_text(html, encoding="utf-8")
    else:
        shutil.copy2(path, target)

def main():
    if OUT.exists():
        if OUT.is_symlink():
            raise ValueError("Preview output must not be a symlink")
        shutil.rmtree(OUT)
    OUT.mkdir()
    for path in ROOT.iterdir():
        if path.is_file() and path.suffix.lower() in ROOT_SUFFIXES and not re.fullmatch(r"google[0-9a-f]+\.html", path.name, re.I):
            copy_file(path)
    for folder in DIRS:
        root = ROOT / folder
        if not root.is_dir() or root.is_symlink():
            raise ValueError(f"Missing or unsafe source directory: {folder}")
        for path in root.rglob("*"):
            if path.is_file() and path.suffix.lower() in STATIC:
                copy_file(path)
    # No sitemap on the duplicate hostname. Allow crawlers to read noindex.
    (OUT / "robots.txt").write_text("User-agent: *\nAllow: /\n", encoding="utf-8")
    (OUT / "_headers").write_text("/*\n" + "".join(f"  {k}: {v}\n" for k,v in HEADERS.items()), encoding="utf-8")
    assert (OUT / "index.html").is_file() and (OUT / "404.html").is_file()
    assert not (OUT / "api").exists()
    print(f"Prepared {len(list(OUT.rglob('*.html')))} noindex HTML pages.")

if __name__ == "__main__":
    main()
