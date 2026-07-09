import re

with open("styles.css", "r", encoding="utf-8") as f:
    css = f.read()

# 1. Update :root
css = re.sub(
    r":root \{.*?\n\}",
    """:root {
  /* Color Palette (Emerald & Gold Light Theme) */
  --primary-hsl: 154, 42%, 25%;
  --primary: hsl(var(--primary-hsl));
  --primary-dark: hsl(154, 45%, 15%);
  --primary-light: hsl(154, 35%, 85%);
  
  --accent-hsl: 36, 41%, 50%;
  --accent: hsl(var(--accent-hsl));
  --accent-light: hsl(36, 45%, 90%);
  --accent-dark: hsl(36, 40%, 35%);

  --background-hsl: 40, 33%, 98%;
  --background: hsl(var(--background-hsl));
  
  --foreground: #1e293b;
  --muted: #64748b;
  --border: rgba(197, 168, 128, 0.3);
  --card-bg: rgba(255, 255, 255, 0.7);
  
  --red: #e63946;
  --green: #2a9d8f;
  --gold: #c5a880;

  /* Fonts */
  --font-serif: var(--font-sans);
  --font-sans: 'Outfit', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: 'Space Mono', monospace;

  /* Transitions */
  --transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}""",
    css,
    flags=re.DOTALL
)

# 2. Update .glass-card
css = css.replace(
    "box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.25);",
    "box-shadow: 0 10px 30px 0 rgba(0, 0, 0, 0.06);"
)
css = css.replace(
    ".glass-card:hover {\n  border-color: rgba(197, 168, 128, 0.3);\n}",
    ".glass-card:hover {\n  border-color: rgba(197, 168, 128, 0.7);\n  box-shadow: 0 15px 35px 0 rgba(0, 0, 0, 0.08);\n  transform: translateY(-2px);\n}"
)

# 3. Update secondary-btn
css = css.replace(
    "background: rgba(255, 255, 255, 0.01);",
    "background: rgba(0, 0, 0, 0.02);"
)

# 4. Loader Overlay
css = css.replace(
    "border: 3px solid rgba(197, 168, 128, 0.08);",
    "border: 3px solid rgba(197, 168, 128, 0.2);"
)

# 5. Skip btn and Controls
css = css.replace(
    "background: rgba(12, 29, 19, 0.6);",
    "background: rgba(255, 255, 255, 0.8);"
)

# 6. Slides overlay
css = css.replace(
    "background: linear-gradient(to right, rgba(12, 29, 19, 0.95) 0%, rgba(12, 29, 19, 0.4) 50%, transparent 100%);",
    "background: linear-gradient(to right, rgba(253, 252, 250, 0.98) 0%, rgba(253, 252, 250, 0.6) 50%, transparent 100%);"
)

# 7. Interactive instruction
css = css.replace(
    "background: rgba(197, 168, 128, 0.08);",
    "background: rgba(197, 168, 128, 0.15);"
)
css = css.replace(
    "border: 1px solid rgba(197, 168, 128, 0.25);",
    "border: 1px solid rgba(197, 168, 128, 0.4);"
)

# 8. Theater Footer
css = css.replace(
    "border-top: 1px solid rgba(255, 255, 255, 0.04);",
    "border-top: 1px solid rgba(0, 0, 0, 0.05);"
)
css = css.replace(
    "background: rgba(255, 255, 255, 0.12);",
    "background: rgba(0, 0, 0, 0.15);"
)
css = css.replace(
    "background: rgba(255, 255, 255, 0.04);",
    "background: rgba(0, 0, 0, 0.1);"
)

# 9. Sidebar and Nav
# We want the sidebar background to be #ffffff in light mode
css = css.replace(
    "background: var(--primary-dark);",
    "background: #ffffff;"
)
css = css.replace(
    ".nav-item.active {\n  opacity: 1;\n  background: var(--accent);\n  color: var(--primary-dark);\n}",
    ".nav-item.active {\n  opacity: 1;\n  background: var(--accent);\n  color: #fff;\n}"
)
css = css.replace(
    ".nav-item.active:hover {\n  color: var(--primary-dark);\n}",
    ".nav-item.active:hover {\n  color: #fff;\n}"
)

# 10. Slider
css = css.replace(
    "background: rgba(255, 255, 255, 0.08);",
    "background: rgba(0, 0, 0, 0.1);"
)

# 11. Metric Card & general rgba(255,255,255) to rgba(0,0,0)
css = css.replace(
    "border: 1px solid rgba(255, 255, 255, 0.02);",
    "border: 1px solid rgba(0, 0, 0, 0.05);"
)
css = css.replace(
    "background: rgba(255, 255, 255, 0.02);",
    "background: rgba(0, 0, 0, 0.04);"
)
css = css.replace(
    "border: 1px solid rgba(255, 255, 255, 0.01);",
    "border: 1px solid rgba(0, 0, 0, 0.04);"
)
css = css.replace(
    "border: 1px solid rgba(255, 255, 255, 0.03);",
    "border: 1px solid rgba(0, 0, 0, 0.06);"
)
css = css.replace(
    "border: 1px solid rgba(255, 255, 255, 0.08);",
    "border: 1px solid rgba(0, 0, 0, 0.1);"
)
css = css.replace(
    "border: 1px solid rgba(255, 255, 255, 0.015);",
    "border: 1px solid rgba(0, 0, 0, 0.05);"
)
css = css.replace(
    "background: rgba(255, 255, 255, 0.005);",
    "background: rgba(0, 0, 0, 0.02);"
)

# 12. Fix the Card explicitly because the card face has dark green gradients
css = css.replace(
    ".eco-credit-card {",
    ".eco-credit-card {\n  color: #faf9f6;"
)

# 13. Map dots
css = css.replace(
    ".color-dot.empty { background: rgba(255, 255, 255, 0.08); }",
    ".color-dot.empty { background: rgba(0, 0, 0, 0.15); }"
)

# 14. Signature Area
css = css.replace(
    "border: 1px dashed rgba(255, 255, 255, 0.08);",
    "border: 1px dashed rgba(255, 255, 255, 0.2);"
)

with open("styles.css", "w", encoding="utf-8") as f:
    f.write(css)
print("Updated styles.css")
