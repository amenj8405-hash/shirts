(function () {
  var grid = document.getElementById("design-cards");
  if (!grid) return;

  var FALLBACK_IMAGE = "images/shirt-placeholder-1.svg";

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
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

  function makeCard(item) {
    if (!item || typeof item !== "object") return null;
    var title = text(item.title, "Shirt design");
    var card = el("article", "card");

    var thumb = el("div", "thumb");
    var img = el("img");
    img.src = safeUrl(item.image, FALLBACK_IMAGE);
    img.alt = title;
    img.loading = "lazy";
    thumb.appendChild(img);
    thumb.appendChild(el("span", "badge", "Shirt"));
    card.appendChild(thumb);

    var body = el("div", "card-body");
    body.appendChild(el("h3", "", title));
    var description = text(item.description, "");
    if (description) body.appendChild(el("p", "", description));

    var row = el("div", "price-row");
    row.appendChild(el("span", "price", text(item.price, "")));
    var pick = el("a", "button button-small", "Use this design");
    pick.href = "#make";
    pick.setAttribute("data-design", text(item.id, ""));
    row.appendChild(pick);
    body.appendChild(row);

    card.appendChild(body);
    return card;
  }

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
