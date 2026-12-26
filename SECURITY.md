# Security

This shop is static files on GitHub Pages. There is no server, no login, and no
database for anyone to break into. Orders go by email; the site stores nothing.
The real risks are someone getting into the GitHub account or an API key
leaking. These steps lower that risk.

## What is already in place

- HTTPS is on. Any `http://` visit is sent to `https://`.
- The page sets a Content Security Policy (CSP). The browser only runs scripts
  and styles from this site, and only connects to `text.pollinations.ai` for
  the chat. Other scripts are blocked.
- The gallery and the chat put all text in the page as plain text, never as
  HTML. Image paths in `shirts.json` must be `https://` or a file on this site;
  other values are replaced with a safe one.
- The order form does not build selectors from page data. All visitor text is
  URL-encoded before it goes into the email link.
- The chat has a 300-character cap, a 3-second gap between messages, and a
  limit of 30 messages per page load. The bot is told to ignore visitor text
  that tries to change prices or payment facts.
- The bot only calls `https://api.wavespeed.ai`, only follows result links on
  that same host, only downloads `https://` files, caps the download size, and
  refuses to write outside `images/`, `images/shirts/` and `shirts.json`.
- The GitHub Actions are pinned to exact commit versions, use the smallest
  permissions they need, and have a time limit.
- No key is in the site files. `WAVESPEED_API_KEY` lives only in GitHub repo
  secrets (Settings > Secrets and variables > Actions).
- Secret scanning and push protection are on in the repo settings, so GitHub
  blocks a commit that contains a key.

## What you must do

1. Use a strong, unique password for your GitHub account and your email. Turn
   on two-step login (2FA) for both.
2. Never share a login code, a key, or a password with anyone. Freebuff and
   GitHub never ask for a key in chat or email.
3. Put API keys only in GitHub repo secrets. Do not paste a key in a file, on
   the site, or in chat.
4. If a key is ever shown in chat or in a file, delete it in WaveSpeedAI, make
   a new one, and update the repo secret.
5. Look at GitHub Settings > Security log now and then. If you see a change you
   did not make, change your password and replace your keys.
6. Do not add scripts, widgets, or HTML from people you do not trust. If you
   add a chat widget (for example Tawk.to) or a shop embed, the CSP in
   `index.html` must be updated, or the widget will be blocked.
7. Do not add `pull_request_target` to a workflow. The bot runs on a schedule
   and by hand only, so strangers cannot start it or read the secrets.
8. Watch for emails that look like GitHub or Cash App. Do not click links in
   emails that ask for a password or a code. Open the site yourself.
9. Give your shipping address only in the email for your order. No one from the
   shop will ask for a password, a login code, or a card number by email or chat.

## If something looks wrong

Email amenj8405@gmail.com or tell the assistant. Change the GitHub password,
check the latest commits and Actions runs, and replace any key you think was
seen by someone else.
