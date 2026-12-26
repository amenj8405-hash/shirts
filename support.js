(function () {
  var API = "https://text.pollinations.ai/openai";
  var SYSTEM_PROMPT =
    "You are the support helper for AI Shirt Shop. " +
    "Facts: Each shirt costs $14.99 (USD) unless the price on the card says otherwise. " +
    "Shirts come in sizes S, M, L, XL and XXL. " +
    "Buyers can pick a design from the shop or put their own picture on a shirt. " +
    "To order, the buyer pays $14.99 per shirt at https://cash.app/$amenjohnson13 by debit card, credit card (Visa, Mastercard, American Express, Discover), or Cash App balance, " +
    "then emails the receipt to amenj8405@gmail.com with the picture, the size, and the shipping address. " +
    "For their own picture, the buyer attaches the picture file to the email. " +
    "The buyer's own picture must be their own picture. It must not have logos, brands, or copied cartoon characters. " +
    "All shop designs are original AI art: no logos, brands, or copied characters. " +
    "Shirts are printed and sent in the mail. Shirts cost $14.99 each. " +
    "Venmo and PayPal are coming soon, not yet available. " +
    "Debit and credit cards are accepted. Buyers do not need a Cash App account to pay by card. " +
    "If the person asks for a real person, an agent, or the owner, say the owner is not in the chat, " +
    "and tell them to tap the Email the owner button or email amenj8405@gmail.com. " +
    "For payment problems, missing shirts, or anything you are not sure about, " +
    "tell the person to email amenj8405@gmail.com. " +
    "Do not invent discounts, refunds, or other payment methods. " +
    "Reply in simple English, in 2 short sentences at most.";

  var toggle = document.getElementById("chat-toggle");
  var panel = document.getElementById("chat-panel");
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var closeBtn = document.getElementById("chat-close");
  if (!toggle || !panel || !log || !form || !input) return;

  var history = [];
  var busy = false;
  var greeted = false;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addMessage(who, text) {
    var msg = el("div", "chat-msg chat-msg-" + who, text);
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }

  function setBusy(state) {
    busy = state;
    input.disabled = state;
    var send = form.querySelector("button");
    if (send) send.disabled = state;
  }

  function openChat() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      addMessage("bot", "Hi! Ask me about shirt prices, sizes, or using your own picture.");
    }
    input.focus();
  }

  function closeChat() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }

  toggle.addEventListener("click", function () {
    if (panel.hidden) openChat();
    else closeChat();
  });

  if (closeBtn) closeBtn.addEventListener("click", closeChat);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) closeChat();
  });

  function localAnswer(text) {
    var t = text.toLowerCase();
    if (/\b(hi|hello|hey|morning|afternoon|evening)\b/.test(t)) {
      return "Hi! Ask me about shirt prices, sizes, or using your own picture.";
    }
    if (/\b(venmo|paypal)\b/.test(t)) {
      return "Venmo and PayPal are coming soon. For now, pay by debit card, credit card, or Cash App at https://cash.app/$amenjohnson13.";
    }
    if (/\b(own|my picture|my photo|upload|attach|send a picture|send my|photo)\b/.test(t)) {
      return "Yes, you can put your own picture on a shirt. Pick My own picture in the Make a shirt form and attach the picture file to the email. It must be your own picture, with no logos, brands, or copied characters.";
    }
    if (/\b(cartoon|character|copy|copyright|brand|logo|original)\b/.test(t)) {
      return "All shop designs are original AI art: no logos, brands, or copied characters. If you send your own picture, it must be yours, like your own drawing or an original character.";
    }
    if (/\b(price|cost|how much|fee|expensive|dollar|\$|shirt|shirts|tee|tees|t-shirt|t-shirts|tshirt|size|sizes)\b/.test(t)) {
      return "Each shirt costs $14.99 in sizes S to XXL. Pay by debit card, credit card, or Cash App at https://cash.app/$amenjohnson13, then email your receipt with the picture, size, and shipping address to amenj8405@gmail.com.";
    }
    if (/\b(pay|payment|cash|card|debit|credit|buy|purchase)\b/.test(t)) {
      return "Pay by debit card, credit card, or Cash App at https://cash.app/$amenjohnson13. Each shirt is $14.99. Venmo and PayPal are coming soon.";
    }
    if (/\b(order|email|ship|shipping|deliver|delivery|receipt|address|get)\b/.test(t)) {
      return "Press Send shirt order by email on the Make a shirt form, or email amenj8405@gmail.com with the picture, size, and shipping address. After you pay, send your receipt and your shirt is printed and shipped.";
    }
    if (/\b(human|person|contact|help|owner|refund|problem|issue)\b/.test(t)) {
      return "Email amenj8405@gmail.com and you will get a reply.";
    }
    return "I can help with shirt prices, sizes, your own picture, payment, and shipping. For anything else, email amenj8405@gmail.com.";
  }

  var AGENT_RE =
    /\b(agent|human|real person|live person|owner|representative|manager|customer service|speak to someone|talk to someone)\b/i;

  function isAgentRequest(text) {
    return AGENT_RE.test(text);
  }

  function addHandoff(latest) {
    var box = el("div", "chat-handoff");
    box.appendChild(
      el("p", "", "Your message goes into an email so the owner can write back to you.")
    );

    var body =
      "Hello,\n\n" + latest + "\n\n(From the AI Shirt Shop chat)";
    var link = el("a", "button button-small", "Email the owner");
    link.href =
      "mailto:amenj8405@gmail.com?subject=" +
      encodeURIComponent("Shirt shop chat: message from a visitor") +
      "&body=" +
      encodeURIComponent(body);
    box.appendChild(link);

    var copy = el("button", "button button-small button-ghost", "Copy owner email");
    copy.type = "button";
    copy.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText("amenj8405@gmail.com")
          .then(function () {
            copy.textContent = "Copied: amenj8405@gmail.com";
          })
          .catch(function () {});
      }
    });
    box.appendChild(copy);

    log.appendChild(box);
    log.scrollTop = log.scrollHeight;
  }

  function askAI(text) {
    var messages = [{ role: "system", content: SYSTEM_PROMPT }]
      .concat(history.slice(-8))
      .concat([{ role: "user", content: text }]);

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 25000) : null;

    var options = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai",
        messages: messages,
        referrer: "amenj8405-hash.github.io"
      })
    };
    if (controller) options.signal = controller.signal;

    function done() {
      if (timer) clearTimeout(timer);
    }

    return fetch(API, options)
      .then(function (res) {
        if (!res.ok) throw new Error("status " + res.status);
        return res.json();
      })
      .then(function (data) {
        done();
        var reply =
          data &&
          data.choices &&
          data.choices[0] &&
          data.choices[0].message &&
          data.choices[0].message.content;
        if (!reply || typeof reply !== "string" || !reply.trim()) {
          throw new Error("empty reply");
        }
        return reply.trim();
      })
      .catch(function (err) {
        done();
        throw err;
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy) return;

    input.value = "";
    addMessage("user", text);

    if (isAgentRequest(text)) {
      addMessage(
        "bot",
        "The owner is not in the chat right now. Email the owner at amenj8405@gmail.com and you will get a reply."
      );
      addHandoff(text);
      input.focus();
      return;
    }

    var typing = addMessage("bot", "Thinking...");
    typing.classList.add("chat-msg-typing");
    setBusy(true);

    askAI(text)
      .then(function (reply) {
        typing.remove();
        addMessage("bot", reply);
        history.push({ role: "user", content: text });
        history.push({ role: "assistant", content: reply });
      })
      .catch(function () {
        typing.remove();
        var reply = localAnswer(text);
        addMessage("bot", reply);
        history.push({ role: "user", content: text });
        history.push({ role: "assistant", content: reply });
      })
      .then(function () {
        if (history.length > 16) history = history.slice(-16);
        setBusy(false);
        input.focus();
      });
  });
})();
