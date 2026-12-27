# Dreamframe Tees

A shop website for selling T-shirts with classic art and original designs, or the buyer's own
picture. It is a separate site from the AI Art Shop (`dreamframe.isroot.in`).

- Brand: **Dreamframe Tees** — "Original art you can wear."
- Live site: https://amenj8405-hash.github.io/shirts/
- Repo: https://github.com/amenj8405-hash/shirts

## Prices and shipping

Each shirt costs $14.99, in sizes S, M, L, XL and XXL.
US shipping is $4.99 for the first shirt and $2.40 for each extra shirt.
The shop ships inside the United States only.

To change the price, edit `shirts.json` (the cards), `price` in
`bot/shirt_prompts.json`, `DEFAULT_PRICE` in `bot/make_shirt.py`, and the
price text in `index.html`, `order.js` (PRICE) and `support.js`.

To change shipping, edit `SHIP_FIRST` and `SHIP_EXTRA` in `order.js`, and the
shipping text in `index.html` and `support.js`.

## Shirt quality and print specs

The shop sells one premium shirt, in every design and every colour:

- **Blank:** Bella+Canvas 3001 unisex tee, or the same quality from your print
  partner. 100% Airlume combed ring-spun cotton (heather grey: 90% cotton,
  10% polyester), 4.2 oz (142 g/m²), pre-shrunk, side-seamed, retail fit,
  tear-away label. Sizes S to XXL.
- **Size chart (inches, shirt laid flat):** chest width S 18, M 20, L 22,
  XL 24, XXL 26. Body length S 27, M 28, L 29, XL 30, XXL 31.
- **Print:** DTG (direct-to-garment) is the first choice: it is soft, moves
  with the fabric, and does not crack or peel. DTF is the second choice if
  DTG is not offered. Ask the print partner to print at 300 DPI or more.
- **Print files:** do NOT print from the 960px web pictures in `shirts.json`.
  For a painting, open its `design` link on Wikimedia Commons and download
  the full-resolution file. The site needs about 3600 px on the short side
  for a 12 inch print at 300 DPI. For the two football designs, the SVG files
  in `images/designs/` are vector files and scale to any print size.
- **Care note for each order:** wash cold inside out, tumble dry low, do not
  iron the print, do not dry clean. Put this note in each shipped shirt.
- **Check before you pay a print partner:** they must offer the premium blank
  above, DTG, US printing and shipping, tracking numbers, and a free reprint
  if they print the wrong design or size.

The same facts are on the page in the Quality section (`#quality`) and in the
support chat answers (`support.js`). If you change the blank or the print
method, update all three places.

## Designs

The shop sells eight designs. Six are famous paintings that are in the public
domain (free for anyone to use), and two are original football poster designs
made for Dreamframe Tees:

| Design | Art and artist | Year | Tee colour | Print file |
| --- | --- | --- | --- | --- |
| Mona Lisa Tee | Mona Lisa, Leonardo da Vinci | about 1503 to 1519 | cream | Wikimedia Commons |
| The Great Wave Tee | The Great Wave off Kanagawa, Katsushika Hokusai | 1831 | navy | Wikimedia Commons |
| Starry Night Tee | The Starry Night, Vincent van Gogh | 1889 | sand | Wikimedia Commons |
| Girl with a Pearl Earring Tee | Girl with a Pearl Earring, Johannes Vermeer | about 1665 | black | Wikimedia Commons |
| The Scream Tee | The Scream, Edvard Munch | 1893 | heather grey | Wikimedia Commons |
| The Kiss Tee | The Kiss, Gustav Klimt | 1907 to 1908 | black | Wikimedia Commons |
| Gridiron Legends Tee | Original art: a football player throwing a pass | 2026 | white | `images/designs/gridiron-legends.svg` |
| Golden Goal Tee | Original art: a football player scoring a bicycle kick | 2026 | sand | `images/designs/golden-goal.svg` |

Each painting is marked "Public domain" on Wikimedia Commons: the artist died
more than 70 years ago, and the file is a faithful copy of a flat painting.
The `design` link in `shirts.json` for each painting goes to its Commons page.
Download the high-resolution file from that page for printing. For the two
football designs, the vector file in `images/designs/` is the print file.

Why these are safe to sell: public domain art has no copyright. The football
designs are our own art, with no real player, no team name, and no team logo.
Do not add modern paintings, photos of real football players, team logos, or
brand names: those are protected by copyright, trademark, or personality
rights.

How the card pictures work: the site does not store a photo of each shirt.
`shirts.js` builds each card in the browser. It puts a tee photo from
`images/` (`tee-cream.jpg`, `tee-navy.jpg`, `tee-sand.jpg`, `tee-black.jpg`,
`tee-heather.jpg` or `tee-white.jpg`, all 640 × 640 px) behind the artwork
from the `image` link in `shirts.json`. Each tee photo has the same framing:
the shirt fills the middle of the picture, so the art lands in the same place
on every card. Light tees blend the art into the fabric with CSS
`mix-blend-mode: multiply`; dark tees keep the art bright. The painting
pictures load from `upload.wikimedia.org`, so the Content Security Policy in
`index.html` allows `https://upload.wikimedia.org` in `img-src`. If a picture
fails to load, the card shows `images/shirt-placeholder-1.svg`. To add a
design, add an entry to `shirts.json` with `tee`, `width`, `height`, `image`,
and `design`. To add a new tee colour, add a photo `images/tee-<colour>.jpg`
with the same framing (shirt from about 8% to 92% across and 4% to 96% down),
then add the colour to `TEES` in `shirts.js` and to the light or dark blend
rule in `styles.css`.

## Launch offer (first 3 months)

20% off every shirt until March 31, 2027: each shirt is $11.99 instead of
$14.99. Shipping stays the same ($4.99 for the first shirt, $2.40 for each
extra shirt).

How it works: `shirts.json` and the bot keep the regular price ($14.99).
`shirts.js`, `order.js` and `support.js` show the 20% offer while the date is
on or before March 31, 2027 (`OFFER_END`). The banner, the card prices, the
old price, the order email total, and the chat answers all switch back by
themselves after that date. The banner style lives in `offer.css`.

Note on margin: at $11.99 the print base cost (about $9.50) and card fees
(about $0.65) leave about $1.84 per shirt before payment for your time. That is
fine for a 3 month launch offer. It ends by itself on April 1, 2027.

To change or end the offer, edit `OFFER_END` and `OFFER_RATE` in `shirts.js`,
the `OFFER_END` date in `order.js` and `support.js`, then edit the price text
in `index.html`, `order.js` and `support.js`.

## Files

- `index.html` is the page. It has these sections: hero, Designs (`#designs`),
  Quality (`#quality`), Make your shirt (`#make`), How it works (`#how`), Shipping and returns
  (`#shipping`), Contact (`#contact`), and the support chat.
- `shirts.json` is the list of designs for sale. `shirts.js` builds the design
  cards from this file. Each entry has `tee` (tee colour), `width` and `height`
  (art size, to pick the print shape), `image` (the artwork), and `design` (the
  print file or the Commons page).
- `images/` holds the tee photos (`tee-*.jpg`, made with an image tool; they
  are our own pictures) and the fallback picture (`shirt-placeholder-1.svg`).
  `images/designs/` holds the two original football designs. `images/shirts/`
  holds designs made by the shirt bot.
- `favicon.svg` is the small shop icon in the browser tab.
- `order.js` runs the Make your shirt form. The buyer picks a shop design or
  "My own picture", a size, a number, a payment method (card or Cash App), and
  their US shipping address. The button opens their email app with the order
  ready to send to amenj8405@gmail.com. The email has the order, the shipping
  cost, the address, and the payment method.
- `support.js` is the support chat helper. It uses the free Pollinations text
  API and has set answers when the API is busy. It also has the "Email the
  owner" button when a visitor asks for a person.
- `bot/shirt_prompts.json` holds the prompts for the shirt bot.
- `bot/make_shirt.py` makes one original design and adds it to the top of
  `shirts.json`. The site puts the design on a tee picture by itself.
- `.github/workflows/make-shirt.yml` runs the shirt bot every Wednesday, and
  also when you start it by hand.
- `styles.css` is the page style. `offer.css` holds the launch offer banner and
  sale price styles.

## How a shirt order works

1. The buyer picks a design from the shop, or picks "My own picture" and
   attaches the picture file to the email.
2. The buyer fills in the Make your shirt form: size, number of shirts,
   payment method, and US shipping address. The form sends the order by email.
3. The buyer pays $14.99 for each shirt at https://cash.app/$amenjohnson13
   with a debit card, a credit card (Visa, Mastercard, American Express,
   Discover), or Cash App, and emails the receipt.
4. You place the order with a print partner (see the next section). They print
   the shirt and ship it to the address in the order.
5. Send the tracking number to the buyer when the print partner ships.

The email from the form has everything the print partner needs: design, size,
shipping address, and payment status.

## Print and ship online (print on demand)

The shop does not keep shirts in stock. A print-on-demand partner prints each
shirt after it is ordered and ships it to the buyer. Here are two ways to do
it.

### Option 1: Fourthwall (recommended)

Fourthwall is a free online shop. It takes card payments, PayPal, Apple Pay
and Google Pay, prints and ships shirts, and emails the tracking number. It
can also sell the AI art downloads as digital products.

1. Make a free account at https://fourthwall.com. There is no monthly fee.
2. Set your shop name to **Dreamframe Tees**. Connect your bank account for
   payouts in Settings.
3. Add each shirt as a product: choose the premium tee (Bella+Canvas 3001
   unisex, not a cheap heavy cotton tee). For a painting, download the
   high-resolution file from its Commons page (the `design` link in
   `shirts.json`). For a football design, use the file in `images/designs/`
   (or `images/shirts/` for bot designs). Turn on sizes S to XXL, set the
   price to $14.99, and publish.
4. Check shipping in your shop settings. Fourthwall adds shipping at checkout.
   Make sure it matches $4.99 for the first shirt and $2.40 for each extra
   shirt, or raise the shirt price and turn on free shipping.
5. Send the owner your Fourthwall shop link. Then the buttons on this site can
   point to the Fourthwall product pages.
6. When a buyer orders on Fourthwall, Fourthwall prints, ships, and emails the
   tracking number. You do not ship anything yourself.

Fees: Fourthwall has no monthly fee. For a shirt, they take the base cost
(from about $9.50) and card processing (2.9% + $0.30 for US cards). Digital
products cost 5% on the free plan. Fourthwall handles sales tax.

At $14.99 a shirt: $14.99 - $9.50 base - $0.73 processing = about $4.76
before shipping. Check the current base cost in the Fourthwall catalog before
you set the price.

### Option 2: Printify (keep the email and Cash App flow)

Printify is free. You pay for the shirt and shipping only when you place an
order.

1. Make a free account at https://printify.com.
2. Make a product: pick the premium tee (Bella+Canvas 3001 unisex), upload
   the high-resolution design file, and pick a US print provider that does
   DTG printing.
3. Set the retail price to $14.99.
4. When a buyer pays, create a manual order in Printify. Copy the name,
   shipping address, design, and size from the order email, and place the
   order. Printify charges your card for the base cost and shipping (about
   $12 to $15 for one shirt).
5. Printify prints and ships the shirt to the buyer. Send the buyer the
   tracking number.

The Printify API is free to use: https://printify.com/printify-api. It can
place orders from a script with a Printify token in GitHub repo secrets. Ask
the assistant if you want that.

## Your own picture: safety rules

- The buyer must tick the box that says the picture is theirs, or a shop
  design, with no logos, brands, or copied characters.
- When a buyer sends their own picture, look at it before you print. Do not
  print a logo, a brand, a famous character, a real person's photo, hate,
  violence, drugs, or sexual content. Refund the buyer and explain why.
- If a picture looks like a copy of something famous, do not print it.

## Shirt safety rules (keep the shop from getting banned)

Shirt shops and print-on-demand services can close your shop if a design uses
someone else's property. `bot/make_shirt.py` checks every prompt before it
makes a design. If the prompt names a brand, a real person, a famous cartoon
character, or bad content, the run stops with an error. Keep these rules when
you add prompts:

- No brand names or logos (Nike, Disney, Coca-Cola, teams, car makes, and so on).
- No real people (celebrities, athletes, politicians, singers).
- No copyrighted characters or franchises (Mickey Mouse, Pokemon, Sonic,
  Star Wars, Bluey, SpongeBob, and so on).
- No hate, violence, weapons, drugs, sexual content, or shock images.
- No copied art. Every prompt must ask for something new that we made.
- Classic paintings are fine only if they are public domain (the artist died
  more than 70 years ago, and the file is not a modern museum photo). Check the
  license on the Commons page first. No modern art.

The two football designs are our own vector art. The shirt bot makes original
art too: the prompts ask for generic players with plain unmarked uniforms, and
say "no real people" and "no resemblance to any existing player or team".

The bot also adds a rule to every prompt: original artwork, flat vector shirt
graphic, plain white background, no text, no logos, no brand names, no real
people. The blocked word list is `BLOCKED_RE` in `bot/make_shirt.py`.

## Turn on the shirt bot

1. Make an account at https://wavespeed.ai and make an API key at
   https://wavespeed.ai/accesskey.
2. In this repo, open Settings > Secrets and variables > Actions, then click
   **New repository secret**. Name it `WAVESPEED_API_KEY` and paste the key.
3. Open the Actions tab, click **Make a shirt design**, then click **Run workflow**.
4. When the run is green, the new shirt shows on the site.

The bot uses the image model `wavespeed-ai/z-image/turbo`. It saves the artwork
and adds it to `shirts.json` with a tee colour (the `tee` field in the prompt
entry; the site puts the design on the tee picture by itself). Each run makes
one shirt. Change the prompts in `bot/shirt_prompts.json`.

## Turn on card payments

Card payments need a Cash App for Business account. A personal Cash App account
can only receive money from other Cash App accounts. To turn on cards for the
same link:

1. Open the Cash App app. Tap the profile icon (top right), then **Create a
   business account**. Follow the steps to verify your identity and business.
2. Move the `$amenjohnson13` cashtag to the business account when Cash App
   asks. If you pick a new cashtag instead, send it to the assistant and the
   links on both sites, `shirts.json`, `order.js`, and the bots get updated.
3. Test it: open https://cash.app/$amenjohnson13 in a private browser window.
   When you see the card form (debit or credit card), cards are on. A green
   business badge shows in the app.

Cash App takes a fee from each business payment: 2.6% + $0.15 on payments
from a Cash App account. Other card fees are shown in the app. Cash App does
not support every business type (for example partnerships and large
corporations); see https://cash.app/help/us/en-US/6546.

If you use Fourthwall, Fourthwall takes the card payments instead, so you do
not need Cash App for Business for the shirt shop.

## Security

See [SECURITY.md](SECURITY.md) for what protects the site and the steps the owner
must take (2FA, secret keys, key rotation). If you add a chat widget such as
Tawk.to or a shop embed, update the Content Security Policy in `index.html`, or
the widget will be blocked.

## Pages settings

In the repository, open Settings, then Pages. Set Source to "Deploy from a
branch", Branch to `main`, folder to `/ (root)`, and click Save.

## Custom domain (optional)

The site first goes live at https://amenj8405-hash.github.io/shirts/. To use
`shirts.dreamframe.isroot.in` instead: add a CNAME record for `shirts` that
points to `amenj8405-hash.github.io` at your DNS provider, then set the custom
domain in Settings > Pages and turn on HTTPS.
