(function () {
  var grid = document.getElementById("design-cards");
  if (!grid) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeCard(item) {
    var card = el("article", "card");

    var thumb = el("div", "thumb");
    var img = el("img");
    img.src = item.image;
    img.alt = item.title || "Shirt design";
    img.loading = "lazy";
    thumb.appendChild(img);
    thumb.appendChild(el("span", "badge", "Shirt"));
    card.appendChild(thumb);

    var body = el("div", "card-body");
    body.appendChild(el("h3", "", item.title));
    if (item.description) body.appendChild(el("p", "", item.description));

    var row = el("div", "price-row");
    row.appendChild(el("span", "price", item.price));
    var pick = el("a", "button button-small", "Use this design");
    pick.href = "#make";
    pick.setAttribute("data-design", item.id);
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
      grid.textContent = "";
      items.forEach(function (item) {
        grid.appendChild(makeCard(item));
      });
      document.dispatchEvent(new CustomEvent("shirts:loaded", { detail: items }));
    })
    .catch(function () {
      grid.textContent = "The shirts could not load. Please try again later.";
    });
})();
