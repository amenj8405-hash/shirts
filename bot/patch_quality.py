import os
import re


def sub(path, old, new, count=1):
    s = open(path, encoding="utf-8").read()
    if new in s and old not in s:
        return
    assert old in s, (path, old[:60])
    s = s.replace(old, new, count)
    open(path, "w", encoding="utf-8").write(s)


# ---------------- index.html ----------------
p = "index.html"
s = open(p, encoding="utf-8").read()
old_nav = '<li><a href="#designs">Designs</a></li>\n        <li><a href="#make">'
new_nav = '<li><a href="#designs">Designs</a></li>\n        <li><a href="#quality">Quality</a></li>\n        <li><a href="#make">'
if new_nav not in s:
    assert old_nav in s
    s = s.replace(old_nav, new_nav)
s, n = re.subn(
    r'<div class="mockup">(\s*<img class="mockup-tee" src="images/tee-(\w+)\.svg")',
    r'<div class="mockup" data-tee="\2">\1",
    s,
)
s = s.replace('images/tee-', 'images/tee-')
s = re.sub(r'(class="mockup-tee" src="images/tee-\w+)\.svg"', r'\1.jpg"', s)
s = s.replace(' cotton tee.</p>', ' premium cotton tee.</p>')
s = s.replace('Soft cotton tees,', 'Premium cotton tees,')
s = s.replace(
    'printed on T-shirts. Or your own picture on a tee.',
    'printed on premium cotton T-shirts. Or your own picture on a tee.',
)
quality = '''    <section id="quality" class="section">
      <h2>High quality shirts</h2>
      <p>Every order uses the same premium shirt and a sharp, high-resolution print. It feels soft, keeps its shape, and shows the art in full detail.</p>
      <div class="steps">
        <div class="step">
          <span class="step-number">1</span>
          <h3>Premium cotton tee</h3>
          <p>100% combed ring-spun cotton (heather grey is 90% cotton and 10% polyester). 4.2 oz, pre-shrunk, side-seamed, with a modern retail fit and a soft tear-away label. Unisex sizes S to XXL.</p>
        </div>
        <div class="step">
          <span class="step-number">2</span>
          <h3>Crisp, soft print</h3>
          <p>We print your art direct to the shirt with a high-resolution print file. The print is soft to the touch, stretches with the fabric, and does not crack or peel. Every shirt is printed to order.</p>
        </div>
        <div class="step">
          <span class="step-number">3</span>
          <h3>Easy care</h3>
          <p>Wash cold inside out with like colors. Tumble dry low, or hang dry. Do not iron the print and do not dry clean. The shirt and the print stay bright for years.</p>
        </div>
      </div>
    </section>

'''
marker = '    <section id="make" class="section">'
if 'id="quality"' not in s:
    assert marker in s
    s = s.replace(marker, quality + marker)
old_cap = '<caption>Size chart: chest width in inches (one side of the shirt, laid flat)</caption>'
new_cap = '<caption>Size chart: inches, shirt laid flat. Chest width is one side, from armpit to armpit. Body length is from the top of the shoulder to the bottom hem.</caption>'
if new_cap not in s:
    assert old_cap in s
    s = s.replace(old_cap, new_cap)
old_row = '<tr><th scope="row">Chest width</th><td>18</td><td>20</td><td>22</td><td>24</td><td>26</td></tr>'
new_row = old_row + '\n          <tr><th scope="row">Body length</th><td>27</td><td>28</td><td>29</td><td>30</td><td>31</td></tr>'
if new_row not in s:
    assert old_row in s
    s = s.replace(old_row, new_row)
open(p, "w", encoding="utf-8").write(s)
print("index.html ok")

# ---------------- shirts.js ----------------
sub(
    "shirts.js",
    '    var mockup = el("div", "mockup");\n\n    var tee = el("img", "mockup-tee");\n    tee.src = "images/tee-" + teeName(item) + ".svg";\n    tee.alt = "";',
    '    var colour = teeName(item);\n    var mockup = el("div", "mockup");\n    mockup.setAttribute("data-tee", colour);\n\n    var tee = el("img", "mockup-tee");\n    tee.src = "images/tee-" + colour + ".jpg";\n    tee.alt = "";',
)
print("shirts.js ok")

# ---------------- styles.css ----------------
sub(
    "styles.css",
    '.thumb .mockup-print {\n  position: absolute;\n  left: 50%;\n  transform: translateX(-50%);\n  display: block;\n  width: auto;\n  height: auto;\n  object-fit: fill;\n  border-radius: 4px;\n  box-shadow: 0 2px 6px rgba(32, 20, 10, 0.28);\n}\n\n.thumb .mockup-print.print-tall {\n  top: 32%;\n  width: 28%;\n}\n\n.thumb .mockup-print.print-portrait {\n  top: 33%;\n  width: 30%;\n}\n\n.thumb .mockup-print.print-square {\n  top: 35%;\n  width: 37%;\n}\n\n.thumb .mockup-print.print-landscape {\n  top: 35%;\n  width: 40%;\n}',
    '.thumb .mockup-print {\n  position: absolute;\n  left: 50%;\n  transform: translateX(-50%);\n  display: block;\n  width: auto;\n  height: auto;\n  object-fit: fill;\n  border-radius: 2px;\n}\n\n/* Light tees: multiply blends the ink into the fabric folds and shadows. */\n.thumb .mockup[data-tee="white"] .mockup-print,\n.thumb .mockup[data-tee="cream"] .mockup-print,\n.thumb .mockup[data-tee="sand"] .mockup-print,\n.thumb .mockup[data-tee="heather"] .mockup-print {\n  mix-blend-mode: multiply;\n  opacity: 0.94;\n}\n\n/* Dark tees: keep the ink bright, with a soft cloth-like edge. */\n.thumb .mockup[data-tee="black"] .mockup-print,\n.thumb .mockup[data-tee="navy"] .mockup-print {\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);\n  opacity: 0.97;\n}\n\n.thumb .mockup-print.print-tall {\n  top: 31%;\n  width: 29%;\n}\n\n.thumb .mockup-print.print-portrait {\n  top: 32%;\n  width: 31%;\n}\n\n.thumb .mockup-print.print-square {\n  top: 34%;\n  width: 38%;\n}\n\n.thumb .mockup-print.print-landscape {\n  top: 35%;\n  width: 42%;\n}',
)
sub(
    "styles.css",
    '.price-row .button {\n  white-space: nowrap;\n}',
    '.price-row .button {\n  white-space: nowrap;\n}\n\n@media (max-width: 600px) {\n  .nav {\n    flex-wrap: wrap;\n    gap: 0.5rem 1rem;\n  }\n\n  .nav-links {\n    flex-wrap: wrap;\n    gap: 0.4rem 0.9rem;\n    font-size: 0.92rem;\n  }\n}',
)
print("styles.css ok")

# ---------------- support.js ----------------
sub(
    "support.js",
    '    "Shirts come in sizes S, M, L, XL and XXL. " +',
    '    "Shirts come in sizes S, M, L, XL and XXL. " +\n    "The shirts are high quality: premium 100% combed ring-spun cotton (heather grey is 90% cotton, 10% polyester), 4.2 oz, pre-shrunk, side-seamed, modern retail fit, with a soft tear-away label. " +\n    "Sizes are unisex. Chest width laid flat: S 18, M 20, L 22, XL 24, XXL 26 inches. Body length: S 27, M 28, L 29, XL 30, XXL 31 inches. " +\n    "The art is printed direct to the shirt from a high-resolution print file, so the print is soft, stretches with the fabric, and does not crack or peel. " +\n    "Care: wash cold inside out, tumble dry low, do not iron the print, do not dry clean. " +',
)
sub(
    "support.js",
    '    if (/\\b(price|cost|how much|fee|expensive|dollar|\\$|shirt|shirts|tee|tees|t-shirt|t-shirts|tshirt|size|sizes)\\b/.test(t)) {',
    '    if (/\\b(quality|high quality|premium|fabric|material|cotton|soft|shrink|shrinkage|fit|wash|washing|care|iron|dryer|peel|crack|fade|fades|touch|feel|thick|thin|blank|ring-spun|ringspun|seam)\\b/.test(t)) {\n      return "Our shirts are premium 100% combed ring-spun cotton (heather grey is 90% cotton, 10% polyester): 4.2 oz, pre-shrunk, side-seamed, modern retail fit, sizes S to XXL. The print is made from a high-resolution file, is soft, and does not crack or peel. Wash cold inside out, tumble dry low, and do not iron the print.";\n    }\n    if (/\\b(size|sizes|measurement|measurements|chest|length|chart|small|medium|large|xl|xxl|fit)\\b/.test(t)) {\n      return "Sizes are unisex, S to XXL. Chest width laid flat: S 18, M 20, L 22, XL 24, XXL 26 inches. Body length: S 27, M 28, L 29, XL 30, XXL 31 inches. The shirts are pre-shrunk, with a modern retail fit.";\n    }\n    if (/\\b(price|cost|how much|fee|expensive|dollar|\\$|shirt|shirts|tee|tees|t-shirt|t-shirts|tshirt|size|sizes)\\b/.test(t)) {',
)
print("support.js ok")

# ---------------- README.md ----------------
sub(
    "README.md",
    "## Designs\n",
    "## Shirt quality and print specs\n\nThe shop sells one premium shirt, in every design and every colour:\n\n- **Blank:** Bella+Canvas 3001 unisex tee, or the same quality from your print\n  partner. 100% Airlume combed ring-spun cotton (heather grey: 90% cotton,\n  10% polyester), 4.2 oz (142 g/m²), pre-shrunk, side-seamed, retail fit,\n  tear-away label. Sizes S to XXL.\n- **Size chart (inches, shirt laid flat):** chest width S 18, M 20, L 22,\n  XL 24, XXL 26. Body length S 27, M 28, L 29, XL 30, XXL 31.\n- **Print:** DTG (direct-to-garment) is the first choice: it is soft, moves\n  with the fabric, and does not crack or peel. DTF is the second choice if\n  DTG is not offered. Ask the print partner to print at 300 DPI or more.\n- **Print files:** do NOT print from the 960px web pictures in `shirts.json`.\n  For a painting, open its `design` link on Wikimedia Commons and download\n  the full-resolution file. The site needs about 3600 px on the short side\n  for a 12 inch print at 300 DPI. For the two football designs, the SVG files\n  in `images/designs/` are vector files and scale to any print size.\n- **Care note for each order:** wash cold inside out, tumble dry low, do not\n  iron the print, do not dry clean. Put this note in each shipped shirt.\n- **Check before you pay a print partner:** they must offer the premium blank\n  above, DTG, US printing and shipping, tracking numbers, and a free reprint\n  if they print the wrong design or size.\n\nThe same facts are on the page in the Quality section (`#quality`) and in the\nsupport chat answers (`support.js`). If you change the blank or the print\nmethod, update all three places.\n\n## Designs\n",
)
sub(
    "README.md",
    "How the card pictures work: the site does not store a photo of each shirt.\n`shirts.js` builds each card in the browser. It puts a tee picture from\n`images/` (`tee-cream.svg`, `tee-navy.svg`, `tee-sand.svg`, `tee-black.svg`,\n`tee-heather.svg` or `tee-white.svg`) behind the artwork from the `image` link\nin `shirts.json`. The paintings load from `upload.wikimedia.org`, so the\nContent Security Policy in `index.html` allows `https://upload.wikimedia.org`\nin `img-src`. If a picture fails to load, the card shows\n`images/shirt-placeholder-1.svg`. To add a design, add an entry to `shirts.json`\nwith `tee`, `width`, `height`, `image`, and `design`.",
    "How the card pictures work: the site does not store a photo of each shirt.\n`shirts.js` builds each card in the browser. It puts a tee photo from\n`images/` (`tee-cream.jpg`, `tee-navy.jpg`, `tee-sand.jpg`, `tee-black.jpg`,\n`tee-heather.jpg` or `tee-white.jpg`, all 640 × 640 px) behind the artwork\nfrom the `image` link in `shirts.json`. Each tee photo has the same framing:\nthe shirt fills the middle of the picture, so the art lands in the same place\non every card. Light tees blend the art into the fabric with CSS\n`mix-blend-mode: multiply`; dark tees keep the art bright. The painting\npictures load from `upload.wikimedia.org`, so the Content Security Policy in\n`index.html` allows `https://upload.wikimedia.org` in `img-src`. If a picture\nfails to load, the card shows `images/shirt-placeholder-1.svg`. To add a\ndesign, add an entry to `shirts.json` with `tee`, `width`, `height`, `image`,\nand `design`. To add a new tee colour, add a photo `images/tee-<colour>.jpg`\nwith the same framing (shirt from about 8% to 92% across and 4% to 96% down),\nthen add the colour to `TEES` in `shirts.js` and to the light or dark blend\nrule in `styles.css`.",
)
sub(
    "README.md",
    "- `images/` holds the tee pictures (`tee-*.svg`) and the fallback picture\n  (`shirt-placeholder-1.svg`). `images/designs/` holds the two original\n  football designs. `images/shirts/` holds designs made by the shirt bot.",
    "- `images/` holds the tee photos (`tee-*.jpg`, made with an image tool; they\n  are our own pictures) and the fallback picture (`shirt-placeholder-1.svg`).\n  `images/designs/` holds the two original football designs. `images/shirts/`\n  holds designs made by the shirt bot.",
)
sub(
    "README.md",
    "  Make your shirt (`#make`), How it works (`#how`), Shipping and returns",
    "  Quality (`#quality`), Make your shirt (`#make`), How it works (`#how`), Shipping and returns",
)
sub(
    "README.md",
    "3. Add each shirt as a product: choose a T-shirt (for example Gildan\n   Softstyle). For a painting, download the high-resolution file from its\n   Commons page (the `design` link in `shirts.json`). For a football design,\n   use the file in `images/designs/` (or `images/shirts/` for bot designs).\n   Turn on sizes S to XXL, set the price to $14.99, and publish.",
    "3. Add each shirt as a product: choose the premium tee (Bella+Canvas 3001\n   unisex, not a cheap heavy cotton tee). For a painting, download the\n   high-resolution file from its Commons page (the `design` link in\n   `shirts.json`). For a football design, use the file in `images/designs/`\n   (or `images/shirts/` for bot designs). Turn on sizes S to XXL, set the\n   price to $14.99, and publish.",
)
sub(
    "README.md",
    "2. Make a product: pick a T-shirt (the Gildan 64000 Softstyle or Gildan 5000\n   Heavy Cotton are cheap), upload the design file, and pick a US print\n   provider.",
    "2. Make a product: pick the premium tee (Bella+Canvas 3001 unisex), upload\n   the high-resolution design file, and pick a US print provider that does\n   DTG printing.",
)
print("README.md ok")

# ---------------- remove old tee SVG pictures ----------------
for colour in ["white", "cream", "sand", "black", "navy", "heather"]:
    path = "images/tee-" + colour + ".svg"
    if os.path.exists(path):
        os.remove(path)
        print("removed", path)
print("done")
