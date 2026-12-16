#!/usr/bin/env python3
"""
blog/images/*.svg  ->  blog/images/*.png   (1200x630 सारख्या चित्रासाठी, फॉन्टसह)

  python scripts/svg_to_png.py --check   -> PNG बनवण्याची गरज आहे का ते सांगतो (GitHub Actions साठी)
  python scripts/svg_to_png.py           -> गरज असलेले सर्व PNG बनवतो

PNG का? WhatsApp/Google SVG चित्र दाखवत नाहीत, आणि पानावर SVG मधील मराठी अक्षरे
प्रत्येकाच्या फोनच्या फॉन्टनुसार वेगळी दिसतात. PNG सर्वत्र सारखे दिसते.
"""
import os, re, sys
from pathlib import Path

IMG = Path(__file__).resolve().parent.parent / "blog" / "images"

def pending():
    out = []
    for svg in sorted(IMG.glob("*.svg")):
        png = svg.with_suffix(".png")
        if not png.exists() or png.stat().st_mtime < svg.stat().st_mtime:
            out.append(svg)
    return out

def main():
    todo = pending()
    if "--check" in sys.argv:
        need = "true" if todo else "false"
        print(f"SVG needing PNG: {len(todo)}")
        if os.environ.get("GITHUB_OUTPUT"):
            with open(os.environ["GITHUB_OUTPUT"], "a") as f: f.write(f"need={need}\n")
        return 0
    if not todo:
        print("nothing to convert"); return 0
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for svg in todo:
            code = svg.read_text(encoding="utf-8")
            m = re.search(r'viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"', code)
            w, h = (int(float(m.group(1))), int(float(m.group(2)))) if m else (1200, 630)
            page = browser.new_page(viewport={"width": w, "height": h})
            page.set_content(
                "<html><head><style>"
                "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap');"
                "html,body{margin:0;background:transparent}svg{display:block}"
                "svg text{font-family:'Noto Sans','Liberation Sans','DejaVu Sans',Arial,'Noto Sans Devanagari','Noto Color Emoji',sans-serif}"   # इंग्रजी अंक/चिन्हे आधी, मराठी अक्षरे Devanagari फॉन्टमधून
                f"</style></head><body>{code}</body></html>")
            try:
                page.wait_for_load_state("networkidle", timeout=15000)
                page.evaluate("document.fonts.ready")
            except Exception:
                pass                                    # इंटरनेट नसेल तर system फॉन्ट चालतो
            page.wait_for_timeout(400)
            page.screenshot(path=str(svg.with_suffix(".png")), clip={"x": 0, "y": 0, "width": w, "height": h})
            print("converted:", svg.name); page.close()
        browser.close()
    return 0

if __name__ == "__main__":
    sys.exit(main())
