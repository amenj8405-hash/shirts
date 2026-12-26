#!/usr/bin/env python3
"""Make one new AI shirt design and add it to the shop.

This runs inside GitHub Actions (see .github/workflows/make-shirt.yml).
It needs the WAVESPEED_API_KEY secret in the repository.

What one run does:
1. Takes the first prompt from bot/shirt_prompts.json and moves it to the end.
2. Checks the prompt against the safety list (no brands, no real people, ...).
3. Asks WaveSpeedAI to make the design picture.
4. Saves the design in images/shirts/.
5. Puts the design on a shirt mockup picture (needs Pillow).
6. Adds a new shirt at the top of shirts.json.

The website reads shirts.json, so the new shirt shows up by itself.
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROMPTS_FILE = ROOT / "bot" / "shirt_prompts.json"
PRODUCTS_FILE = ROOT / "shirts.json"
IMAGES_DIR = ROOT / "images"
DESIGNS_DIR = ROOT / "images" / "shirts"

API_BASE = "https://api.wavespeed.ai/api/v3"
MODEL = "wavespeed-ai/z-image/turbo"
SIZE = "1024*1024"
DEFAULT_PRICE = "$14.99"
DEFAULT_BUY = "https://cash.app/$amenjohnson13"
DEFAULT_DESCRIPTION = (
    "Original AI design printed on the front of a cotton T-shirt. Sizes S to XXL."
)
ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp"}
MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024


def is_https_url(url):
    try:
        parsed = urllib.parse.urlparse(url)
    except ValueError:
        return False
    return parsed.scheme == "https" and bool(parsed.netloc)


def check_inside(path, folder):
    """Refuse to write a file outside the folder it belongs to."""
    path = Path(path).resolve()
    folder = Path(folder).resolve()
    if folder not in path.parents:
        raise RuntimeError("Refusing to write a file outside %s" % folder.name)
    return path


# Always added to the prompt. Keeps designs original and easy to print.
SAFE_SUFFIX = (
    ", original artwork, flat vector t-shirt graphic, centered on a plain white "
    "background, no text, no letters, no words, no logos, no brand names, "
    "no real people, no watermark"
)

# Words that are never allowed in a shirt prompt. This keeps the designs
# original and safe for print-on-demand shops, so the shop does not get banned.
BLOCKED_RE = re.compile(
    r"\b("
    # Brands and logos
    r"nike|adidas|puma|reebok|under armour|gucci|louis vuitton|supreme|"
    r"champion|carhartt|north face|patagonia|ralph lauren|tommy hilfiger|"
    r"coca.?cola|coke|pepsi|starbucks|mcdonald|"
    r"fortnite|roblox|playstation|xbox|netflix|google|amazon|apple logo|"
    r"ferrari|porsche|mercedes|lamborghini|harley.?davidson|"
    # Famous cartoon characters and franchises (we make our own characters)
    r"disney|pixar|marvel|dc comics|batman|superman|spider.?man|harry potter|"
    r"star wars|barbie|hello kitty|sanrio|cinnamoroll|kuromi|my melody|"
    r"snoopy|charlie brown|spongebob|patrick star|simpsons|bart simpson|homer|"
    r"south park|shrek|bluey|peppa|paw patrol|sesame street|elmo|"
    r"cookie monster|winnie the pooh|bugs bunny|looney tunes|tom and jerry|"
    r"scooby|garfield|powerpuff|ninja turtles|transformers|optimus prime|"
    r"cocomelon|elsa|moana|encanto|nintendo|mario|luigi|sonic|pokemon|pikachu|"
    r"kirby|zelda|minecraft|naruto|goku|dragon ball|one piece|luffy|"
    r"demon slayer|attack on titan|jujutsu|my hero academia|totoro|ghibli|"
    # Real people and groups
    r"celebrity|president|politician|taylor swift|justin bieber|kanye|rihanna|"
    r"beyonce|elon musk|trump|biden|obama|messi|ronaldo|lebron|"
    # Hate, violence, drugs, sexual content
    r"nazi|swastika|hitler|confederate|isis|terrorist|slur|racist|"
    r"gore|blood|gun|rifle|pistol|weapon|bomb|suicide|self.?harm|"
    r"nude|naked|nsfw|sexual|porn|drug|cocaine|heroin|weed|marijuana|cannabis"
    r")\b",
    re.IGNORECASE,
)


def check_safe(text):
    """Stop the run if a prompt names a brand, a real person, or bad content."""
    match = BLOCKED_RE.search(text)
    if match:
        raise RuntimeError(
            "Shirt prompt is not safe to sell: it contains '%s'. "
            "Remove it from bot/shirt_prompts.json." % match.group(0)
        )


def request_json(url, api_key, payload=None, timeout=60):
    if not is_https_url(url):
        raise RuntimeError("Refused an API URL that is not HTTPS")
    headers = {"Authorization": "Bearer " + api_key}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    method = "POST" if payload is not None else "GET"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", "replace")
        raise RuntimeError("API error %s: %s" % (err.code, body[:500])) from err


def generate_image_url(prompt, api_key):
    submit = request_json(
        API_BASE + "/" + MODEL, api_key, {"prompt": prompt, "size": SIZE}
    )
    task = submit.get("data", submit)
    task_id = task.get("id")
    if not task_id:
        raise RuntimeError("No task id in reply: " + json.dumps(submit)[:500])

    # Only follow a result URL from the API host. This keeps the key from
    # being sent to any other host.
    result_url = task.get("urls", {}).get("get")
    if not isinstance(result_url, str) or not result_url.startswith(API_BASE + "/"):
        result_url = API_BASE + "/predictions/" + urllib.parse.quote(str(task_id), safe="") + "/result"

    delay = 2
    for _ in range(60):
        time.sleep(delay)
        result = request_json(result_url, api_key)
        data = result.get("data", result)
        status = data.get("status")
        if status == "completed":
            outputs = data.get("outputs") or []
            if not outputs:
                raise RuntimeError("Task completed but has no output URL")
            output = outputs[0]
            if not isinstance(output, str) or not is_https_url(output):
                raise RuntimeError("Task returned an output URL that is not HTTPS")
            return output
        if status in ("failed", "cancelled", "timeout", "deleted"):
            raise RuntimeError(
                "Task %s ended with status %s: %s"
                % (task_id, status, json.dumps(data)[:500])
            )
        delay = min(delay + 1, 8)
    raise RuntimeError("Gave up waiting for the shirt design to be ready")


def download(url, dest, timeout=120):
    if not is_https_url(url):
        raise RuntimeError("Refused to download from a URL that is not HTTPS")
    req = urllib.request.Request(url, headers={"User-Agent": "ai-art-shop-bot"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = resp.read(MAX_DOWNLOAD_BYTES + 1)
    if len(data) > MAX_DOWNLOAD_BYTES:
        raise RuntimeError("Downloaded design is too big")
    if not data:
        raise RuntimeError("Downloaded design is empty")
    dest.write_bytes(data)
    return len(data)


def slugify(text):
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "shirt"


def pick_ext(url):
    path = urllib.parse.urlparse(url).path
    ext = os.path.splitext(path)[1].lower()
    return ext if ext in ALLOWED_EXT else ".png"


# Shirt shape on the mockup picture (1024 x 1024 base size).
TEE_BG = "#eceef3"
TEE_FILL = "#ffffff"
TEE_LINE = "#d2d7e1"
TEE_POINTS = [
    (384, 180), (240, 215), (160, 405), (250, 462), (302, 395),
    (302, 842), (722, 842), (722, 395), (774, 462), (864, 405),
    (784, 215), (640, 180),
]


def make_mockup(design_path, out_path, size=1024):
    """Put the design on a plain shirt picture. Returns True on success."""
    try:
        from PIL import Image, ImageChops, ImageDraw, ImageOps
    except ImportError:
        print("Pillow is not installed. The card will show the design alone.")
        return False

    scale = size / 1024.0
    pts = [(x * scale, y * scale) for x, y in TEE_POINTS]
    canvas = Image.new("RGB", (size, size), TEE_BG)
    draw = ImageDraw.Draw(canvas)
    line_w = max(2, int(8 * scale))

    draw.polygon(pts, fill=TEE_FILL)
    draw.line(pts + [pts[0]], fill=TEE_LINE, width=line_w, joint="curve")

    # Collar opening
    neck = [390 * scale, 128 * scale, 634 * scale, 252 * scale]
    draw.ellipse(neck, fill=TEE_BG)
    draw.arc(neck, start=0, end=180, fill=TEE_LINE, width=line_w)

    # Print area on the chest. Multiply blend lets the shirt show through white.
    box = (
        int(312 * scale), int(372 * scale), int(712 * scale), int(772 * scale)
    )
    width, height = box[2] - box[0], box[3] - box[1]
    with Image.open(design_path) as raw:
        design = ImageOps.fit(raw.convert("RGB"), (width, height), Image.LANCZOS)
    region = canvas.crop(box)
    canvas.paste(ImageChops.multiply(region, design), box)

    canvas.save(out_path, "JPEG", quality=88, optimize=True)
    return out_path.exists() and out_path.stat().st_size > 0


def main():
    api_key = os.environ.get("WAVESPEED_API_KEY", "").strip()
    if not api_key:
        print(
            "WAVESPEED_API_KEY is missing. Add it as a repository secret named "
            "waveaiapi (Settings > Secrets and variables > Actions).",
            file=sys.stderr,
        )
        return 1

    prompts = json.loads(PROMPTS_FILE.read_text(encoding="utf-8"))
    shirts = json.loads(PRODUCTS_FILE.read_text(encoding="utf-8"))
    if not prompts:
        print("bot/shirt_prompts.json is empty. Add at least one prompt.", file=sys.stderr)
        return 1

    # Take the first prompt and send it to the back of the line for next time.
    item = prompts.pop(0)
    prompts.append(item)

    check_safe(item["prompt"])
    check_safe(item.get("title", ""))
    check_safe(item.get("description", ""))

    print("Making shirt: %s" % item["title"])
    image_url = generate_image_url(item["prompt"] + SAFE_SUFFIX, api_key)

    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    slug = slugify(item["title"])
    DESIGNS_DIR.mkdir(parents=True, exist_ok=True)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)

    design_name = "%s-%s%s" % (slug, stamp, pick_ext(image_url))
    design_path = check_inside(DESIGNS_DIR / design_name, DESIGNS_DIR)
    size = download(image_url, design_path)
    print("Saved %s (%d bytes)" % (design_path.relative_to(ROOT), size))

    card_name = "shirt-%s-%s.jpg" % (slug, stamp)
    card_path = check_inside(IMAGES_DIR / card_name, IMAGES_DIR)
    if make_mockup(design_path, card_path):
        image = "images/" + card_name
    else:
        image = "images/shirts/" + design_name

    product = {
        "id": "%s-%s" % (slug, stamp),
        "type": "shirt",
        "title": item["title"],
        "description": item.get("description", DEFAULT_DESCRIPTION),
        "price": item.get("price", DEFAULT_PRICE),
        "image": image,
        "design": "images/shirts/" + design_name,
        "buy": item.get("buy", os.environ.get("BUY_URL", DEFAULT_BUY)),
    }
    shirts.insert(0, product)

    PROMPTS_FILE.write_text(
        json.dumps(prompts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    PRODUCTS_FILE.write_text(
        json.dumps(shirts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print("Added shirt: %s" % product["title"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
