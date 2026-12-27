(function () {
  var grid = document.getElementById("design-cards");
  if (!grid) return;

  var FALLBACK_IMAGE = "images/shirt-placeholder-1.svg";
  var TEES = { cream: 1, navy: 1, sand: 1, black: 1, heather: 1, white: 1 };

  // Launch offer: 20% off until March 31, 2027 (UTC). After that date the
  // prices on the cards, in the order form, in the chat and in the banner go
  // back to normal.
  var OFFER_END = Date.UTC(2027, 2, 31, 23, 59, 59);
  var OFFER = Date.now() <= OFFER_END;
  var OFFER_RATE = 0.8;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function money(amount) {
    return "$" + amount.toFixed(2);
  }

  function priceNumber(text) {
    var value = parseFloat(String(text).replace(/[^0-9.]/g, ""));
    return isFinite(value) ? value : null;
  }

  function offerPrice(regularText) {
    var value = priceNumber(regularText);
    if (value === null) return String(regularText);
    return money(OFFER ? value * OFFER_RATE : value);
  }

  function priceGroup(regularText) {
    var value = priceNumber(regularText);
    var group = el("span", "price-group");
    if (value === null) {
      group.appendChild(el("span", "price", String(regularText)));
      return group;
    }
    group.appendChild(el("span", "price", money(OFFER ? value * OFFER_RATE : value)));
    if (OFFER) group.appendChild(el("span", "price-old", money(value)));
    return group;
  }

  function applyOffer() {
    var banners = document.querySelectorAll(".launch-offer");
    for (var i = 0; i < banners.length; i++) banners[i].hidden = !OFFER;
    var prices = document.querySelectorAll(".js-price");
    for (var j = 0; j < prices.length; j++) {
      var regular = prices[j].getAttribute("data-regular");
      prices[j].textContent = offerPrice(regular);
    }
  }

  // Only allow a file on this site or an https link. Blocks javascript:,
  // data: links and ".." paths that could come from shirts.json.
  function safeUrl(value, fallback) {
    if (typeof value !== "string") return fallback;
    var url = value.trim();
    if (!url || url.length > 500) return fallback;
    if (/^https:\/\/[^\s"'<>]+$/i.test(url)) return url;
    if (/^[a-z0-9][a-z0-9/_.-]*$/i.test(url) && url.indexOf("..") === -1) return url;
    return fallback;
  }

  function text(value, fallback) {
    if (typeof value === "string" && value.trim()) return value.trim();
    return fallback;
  }

  function teeName(item) {
    if (typeof item.tee === "string" && Object.prototype.hasOwnProperty.call(TEES, item.tee)) {
      return item.tee;
    }
    return "cream";
  }

  function aspectOf(item) {
    var w = parseFloat(item.width);
    var h = parseFloat(item.height);
    if (isFinite(w) && isFinite(h) && w > 0 && h > 0) return w / h;
    return 1;
  }

  function printClass(item) {
    var a = aspectOf(item);
    if (a <= 0.75) return "print-tall";
    if (a <= 0.92) return "print-portrait";
    if (a >= 1.18) return "print-landscape";
    return "print-square";
  }

  // The shirt mockup is made in the page: a tee picture with the art on the
  // chest.
  function makeMockup(item, title) {
    var colour = teeName(item);
    var mockup = el("div", "mockup");
    mockup.setAttribute("data-tee", colour);

    var tee = el("img", "mockup-tee");
    tee.src = "images/tee-" + colour + ".jpg";
    tee.alt = "";
    mockup.appendChild(tee);

    var print = el("img", "mockup-print " + printClass(item));
    print.src = safeUrl(item.image, FALLBACK_IMAGE);
    print.alt = title;
    print.loading = "lazy";
    print.addEventListener("error", function () {
      while (mockup.firstChild) mockup.removeChild(mockup.firstChild);
      var fallback = el("img", "mockup-fallback");
      fallback.src = FALLBACK_IMAGE;
      fallback.alt = title;
      mockup.appendChild(fallback);
    });
    mockup.appendChild(print);
    return mockup;
  }

  function makeCard(item) {
    if (!item || typeof item !== "object") return null;
    var title = text(item.title, "Shirt design");
    var card = el("article", "card");

    var thumb = el("div", "thumb");
    thumb.appendChild(makeMockup(item, title));
    thumb.appendChild(el("span", "badge", "Shirt"));
    card.appendChild(thumb);

    var body = el("div", "card-body");
    body.appendChild(el("h3", "", title));
    var description = text(item.description, "");
    if (description) body.appendChild(el("p", "", description));

    var row = el("div", "price-row");
    row.appendChild(priceGroup(text(item.price, "")));
    var pick = el("a", "button button-small", "Use this design");
    pick.href = "#make";
    pick.setAttribute("data-design", text(item.id, ""));
    row.appendChild(pick);
    body.appendChild(row);

    card.appendChild(body);
    return card;
  }

  applyOffer();

  fetch("shirts.json")
    .then(function (res) {
      if (!res.ok) throw new Error("Could not load shirts.json");
      return res.json();
    })
    .then(function (items) {
      if (!Array.isArray(items)) throw new Error("shirts.json is not a list");
      grid.textContent = "";
      items.forEach(function (item) {
        var card = makeCard(item);
        if (card) grid.appendChild(card);
      });
      document.dispatchEvent(new CustomEvent("shirts:loaded", { detail: items }));
    })
    .catch(function () {
      grid.textContent = "The shirts could not load. Please try again later.";
    });
})();
