# Dreamframe Tees

A shop website for selling T-shirts with original designs, or the buyer's own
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
  Make your shirt (`#make`), How it works (`#how`), Shipping and returns
  (`#shipping`), Contact (`#contact`), and the support chat.
- `shirts.json` is the list of designs for sale. `shirts.js` builds the design
  cards from this file.
- `images/` holds the shirt mockup pictures. `images/shirts/` holds the shirt
  design files made by the bot.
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
- `bot/make_shirt.py` makes one design, puts it on a shirt picture, and adds
  it to the top of `shirts.json`.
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
3. Add each shirt as a product: choose a T-shirt (for example Gildan
   Softstyle), upload the design file from `images/shirts/` (or the starter
   picture `images/shirt-placeholder-N.svg`), turn on sizes S to XXL, set the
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
2. Make a product: pick a T-shirt (the Gildan 64000 Softstyle or Gildan 5000
   Heavy Cotton are cheap), upload the design file, and pick a US print
   provider.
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

We make our own cartoon characters instead: Milo the Fox, Nori the Dino, Sunny
the Cloud, Bubbles the Axolotl and Cosmo the Owl. These are original characters
from our prompts. Every prompt asks for a new original character and says "no
resemblance to any existing famous character".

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

The bot uses the image model `wavespeed-ai/z-image/turbo`. It turns the design
into a shirt mockup with Pillow (the workflow installs it). Each run makes one
shirt. Change the prompts in `bot/shirt_prompts.json`.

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
