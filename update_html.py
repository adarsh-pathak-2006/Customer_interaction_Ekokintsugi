import re

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# Replace SVG in theater header
svg1 = """<svg class="brand-logo-svg" viewBox="0 0 40 40" width="28" height="28" fill="none">
              <circle cx="20" cy="20" r="18" stroke="#C5A880" stroke-width="1.5" />
              <path d="M14 26 C14 20, 20 14, 26 14" stroke="#2a9d8f" stroke-width="2" stroke-linecap="round" />
              <path d="M16 24 L22 22 M22 22 L24 16 M22 22 L26 26" stroke="#C5A880" stroke-width="1.5" stroke-linecap="round" />
            </svg>"""
img1 = '<img src="logo_eko.png" width="28" height="28" class="brand-logo-img" alt="EkoKintsugi Logo" style="object-fit: contain;" />'
html = html.replace(svg1, img1)

# Replace SVG in mobile header
svg2 = """<svg viewBox="0 0 40 40" width="28" height="28" fill="none" class="inline mr-2">
          <circle cx="20" cy="20" r="18" stroke="#C5A880" stroke-width="1.5" />
          <path d="M14 26 C14 20, 20 14, 26 14" stroke="#2a9d8f" stroke-width="2" stroke-linecap="round" />
          <path d="M16 24 L22 22 M22 22 L24 16 M22 22 L26 26" stroke="#C5A880" stroke-width="1.5" stroke-linecap="round" />
        </svg>"""
img2 = '<img src="logo_eko.png" width="28" height="28" class="inline mr-2" alt="EkoKintsugi Logo" style="object-fit: contain;" />'
html = html.replace(svg2, img2)

# Replace SVG in sidebar
svg3 = """<svg viewBox="0 0 40 40" width="32" height="32" fill="none">
            <circle cx="20" cy="20" r="18" stroke="#C5A880" stroke-width="1.5" />
            <path d="M14 26 C14 20, 20 14, 26 14" stroke="#2a9d8f" stroke-width="2" stroke-linecap="round" />
            <path d="M16 24 L22 22 M22 22 L24 16 M22 22 L26 26" stroke="#C5A880" stroke-width="1.5" stroke-linecap="round" />
          </svg>"""
img3 = '<img src="logo_eko.png" width="32" height="32" alt="EkoKintsugi Logo" style="object-fit: contain;" />'
html = html.replace(svg3, img3)

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)
print("Updated index.html")
