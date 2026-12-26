# AI Shirt Shop

A second shop website for selling T-shirts with original AI-made designs, or
the buyer's own picture. It is a separate site from the AI Art Shop
(`dreamframe.isroot.in`).

- Live site: https://amenj8405-hash.github.io/shirts/
- Repo: https://github.com/amenj8405-hash/shirts

## Prices

Each shirt costs $14.99, in sizes S, M, L, XL and XXL.

To change the price, edit `shirts.json` (the cards), `price` in
`bot/shirt_prompts.json`, `DEFAULT_PRICE` in `bot/make_shirt.py`, and the
price text in `index.html`, `order.js` (PRICE) and `support.js`.

## Files

- `index.html` is the page. It has these sections: hero, Designs (`#designs`),
  Make your shirt (`#make`), How it works (`#how`), Contact (`#contact`), and
  the support chat.
- `shirts.json` is the list of designs for sale. `shirts.js` builds the design
  cards from this file.
- `images/` holds the shirt mockup pictures. `images/shirts/` holds the shirt
  design files made by the bot.
- `order.js` runs the Make your shirt form. The buyer picks a shop design or
  "My own picture", picks a size, a number and a payment method (card or Cash
  App), and the button opens their email app with the order ready to send to
  amenj8405@gmail.com.
- `support.js` is the support chat helper. It uses the free Pollinations text
  API and has set answers when the API is busy. It also has the "Email the
  owner" button when a visitor asks for a person.
- `bot/shirt_prompts.json` holds the prompts for the shirt bot.
- `bot/make_shirt.py` makes one design, puts it on a shirt picture, and adds
  it to the top of `shirts.json`.
- `.github/workflows/make-shirt.yml` runs the shirt bot every Wednesday, and
  also when you start it by hand.
- `styles.css` is the page style (same look as the art shop).

## How a shirt order works

1. The buyer picks a design from the shop, or picks "My own picture" and
   attaches the picture file to the email.
2. The buyer pays $14.99 for each shirt at https://cash.app/$amenjohnson13
   with a debit card, a credit card (Visa, Mastercard, American Express,
   Discover), or Cash App.
3. The buyer emails the receipt to amenj8405@gmail.com with the picture, size
   and shipping address.
4. The owner prints the shirt and ships it to the buyer.

GitHub Pages has no server, so the form cannot upload files by itself. The
buyer attaches the picture to the email. The owner gets the design file from
`images/shirts/` (for shop designs) or from the buyer's email (for own
pictures).

To get shirts printed and shipped for you, use a print-on-demand shop. Printify
and Printful are common choices. Both need a free account from you. Upload the
design file, set your price, and they print and ship each order.

## Your own picture: safety rules

- The buyer must tick the box that says the picture is theirs, or a shop
  design, with no logos, brands, or copied characters.
- When a buyer sends their own picture, look at it before you print. Do not
  print a logo, a brand, a famous character, a real person's photo, hate,
  violence, drugs, or sexual content. Refund the buyer and explain why.
- If a picture looks like a copy of something famous, do not print it.

## Turn on card payments

Card payments need a Cash App for Business account. A personal Cash App account
can only receive money from other Cash App accounts. To turn on cards for the
same link:

1. Open the Cash App app. Tap the profile icon (top right), then **Create a
   business account**. Follow the steps to verify your identity and business.
2. Move the `$amenjohnson13` cashtag to the business account when Cash App
   asks. If you pick a new cashtag instead, send it to me and I will update
   the links on both sites, `shirts.json`, `order.js`, and the bots.
3. Test it: open https://cash.app/$amenjohnson13 in a private browser window.
   When you see the card form (debit or credit card), cards are on. A green
   business badge shows in the app.

Cash App takes a fee from each business payment: 2.6% + $0.15 on payments
from a Cash App account. Other card fees are shown in the app. Cash App does
not support every business type (for example partnerships and large
corporations); see https://cash.app/help/us/en-US/6546.

If you would rather use another card service, Stripe Payment Links need a
Stripe account. Send me the links and I will add them to the order form.

## Shirt safety rules (keep the shop from getting banned)

Shirt shops and print-on-demand services can close your shop if a design uses
someone else's property. `bot/make_shirt.py` checks every prompt before it
makes a design. If the prompt names a brand, a real person, a famous cartoon
character, or bad content, the run stops with an error. Keep these rules when
you add prompts:

- No brand names or logos (Nike, Disney, Coca-Cola, teams, car makes, and so on).
- No real people (celebrities, athletes, politicians, singers).
- No copyrighted characters or franchises (Mickey Mouse, Pokémon, Sonic,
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
3. Open the Actions tab, click **Make AI shirt**, then click **Run workflow**.
4. When the run is green, the new shirt shows on the site.

The bot uses the image model `wavespeed-ai/z-image/turbo`. It turns the design
into a shirt mockup with Pillow (the workflow installs it). Each run makes one
shirt. Change the prompts in `bot/shirt_prompts.json`.

## Pages settings

In the repository, open Settings, then Pages. Set Source to "Deploy from a
branch", Branch to `main`, folder to `/ (root)`, and click Save.

## Custom domain (optional)

The site first goes live at https://amenj8405-hash.github.io/shirts/. To use
`shirts.dreamframe.isroot.in` instead: add a CNAME record for `shirts` that
points to `amenj8405-hash.github.io` at your DNS provider, then set the custom
domain in Settings > Pages and turn on HTTPS.
