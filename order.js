(function () {
  var form = document.getElementById("order-form");
  var select = document.getElementById("order-picture");
  var sizeEl = document.getElementById("order-size");
  var qtyEl = document.getElementById("order-qty");
  var payEl = document.getElementById("order-pay");
  var payNote = document.getElementById("pay-note");
  var emailEl = document.getElementById("order-email");
  var nameEl = document.getElementById("order-name");
  var streetEl = document.getElementById("order-street");
  var aptEl = document.getElementById("order-apt");
  var cityEl = document.getElementById("order-city");
  var stateEl = document.getElementById("order-state");
  var zipEl = document.getElementById("order-zip");
  var rightsEl = document.getElementById("order-rights");
  var note = document.getElementById("order-note");
  if (!form || !select || !sizeEl || !qtyEl || !emailEl || !rightsEl) return;

  var OWN = "__own__";
  // Launch offer: 20% off until March 31, 2027 (UTC), then the regular price.
  var OFFER_END = Date.UTC(2027, 2, 31, 23, 59, 59);
  var PRICE = Date.now() <= OFFER_END ? 11.99 : 14.99;
  var SHIP_FIRST = 4.99;
  var SHIP_EXTRA = 2.4;
  var designs = [];
  var picked = null;

  function money(amount) {
    return "$" + amount.toFixed(2);
  }

  function valueOf(el) {
    return el ? el.value.trim() : "";
  }

  function findTitle(id) {
    for (var i = 0; i < designs.length; i++) {
      if (designs[i].id === id) return designs[i].title;
    }
    for (var j = 0; j < select.options.length; j++) {
      if (select.options[j].value === id) return select.options[j].textContent;
    }
    return "Shop design";
  }

  function selectValue(value) {
    for (var k = 0; k < select.options.length; k++) {
      if (select.options[k].value === value) {
        select.value = value;
        return;
      }
    }
  }

  function fillOptions(items) {
    items = Array.isArray(items) ? items : [];
    designs = items;
    select.textContent = "";
    items.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = item.title;
      select.appendChild(opt);
    });
    var own = document.createElement("option");
    own.value = OWN;
    own.textContent = "My own picture (I will attach it to the email)";
    select.appendChild(own);
    if (picked) select.value = picked;
  }

  document.addEventListener("shirts:loaded", function (e) {
    fillOptions(e.detail || []);
  });

  function designLinks() {
    return document.querySelectorAll("[data-design]");
  }

  function onPick(e) {
    var link = e.target.closest ? e.target.closest("[data-design]") : null;
    if (!link) return;
    picked = link.getAttribute("data-design") || "";
    // Set the value by walking the list, never by building a selector.
    selectValue(picked);
    if (note) {
      note.textContent =
        "Good pick! " +
        findTitle(picked) +
        " is chosen. Choose your size and how many shirts, then fill in your shipping address and press the button to send your order.";
    }
  }

  var links = designLinks();
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", onPick);
  }

  // Cards made by shirts.js may not exist yet. Listen on the document too.
  document.addEventListener("click", onPick);

  function updatePayNote() {
    if (!payNote || !payEl) return;
    if (payEl.value === "Cash App") {
      payNote.textContent =
        "Open the Cash App app, tap Pay, enter $amenjohnson13, and send the total. Then send your payment receipt in the email.";
    } else {
      payNote.textContent =
        "Open cash.app/$amenjohnson13 in a browser, tap Pay by card, and pay the total with a debit or credit card. Then send your payment receipt in the email.";
    }
  }

  if (payEl) payEl.addEventListener("change", updatePayNote);
  updatePayNote();

  select.addEventListener("change", function () {
    if (!note) return;
    if (select.value === OWN) {
      note.textContent =
        "For your own picture: fill in the form, press the button, attach the picture file to the email, then press Send. Your picture must be yours, with no logos, brands, or copied characters.";
    } else {
      note.textContent =
        "Good pick! Choose your size and how many shirts, fill in your shipping address, then press the button to send your order.";
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var id = select.value;
    var own = id === OWN;
    var title = own ? "My own picture" : findTitle(id);
    var size = sizeEl.value;
    var qty = parseInt(qtyEl.value, 10);
    if (!(qty >= 1)) qty = 1;
    if (qty > 20) qty = 20;
    var email = valueOf(emailEl);
    var pay = payEl ? payEl.value : "Debit or credit card";
    var fullName = valueOf(nameEl);
    var street = valueOf(streetEl);
    var apt = valueOf(aptEl);
    var city = valueOf(cityEl);
    var state = valueOf(stateEl);
    var zip = valueOf(zipEl);

    var shirtsTotal = PRICE * qty;
    var shipping = SHIP_FIRST + SHIP_EXTRA * (qty - 1);
    var total = shirtsTotal + shipping;
    var payLine =
      pay === "Cash App"
        ? "I will send the money in the Cash App app to $amenjohnson13 and send my receipt.\n"
        : "I will pay by debit or credit card at https://cash.app/$amenjohnson13 and send my receipt.\n";

    var address =
      (fullName ? fullName + "\n" : "") +
      (street ? street + (apt ? ", " + apt : "") + "\n" : "") +
      (city || state || zip ? (city + ", " + state + " " + zip).trim() + "\n" : "") +
      "United States";

    var body =
      "Hello Dreamframe Tees,\n\n" +
      "I want to order a shirt.\n\n" +
      "Picture on the shirt: " + title + (own ? " (picture is attached to this email)" : "") + "\n" +
      "Size: " + size + "\n" +
      "How many: " + qty + "\n" +
      "Shirts: " + money(shirtsTotal) + " (" + money(PRICE) + " each)\n" +
      "Shipping: " + money(shipping) + " (US)\n" +
      "Total: " + money(total) + "\n" +
      "How I will pay: " + pay + "\n" +
      "My email: " + email + "\n\n" +
      "Ship to:\n" + address + "\n\n" +
      payLine +
      (own
        ? "\nMy picture is attached. It is my own picture and has no logos, brands, or copied characters.\n"
        : "") +
      "\n(From the Dreamframe Tees order form.)";

    window.location.href =
      "mailto:amenj8405@gmail.com?subject=" +
      encodeURIComponent("Order: " + title + " (size " + size + ")") +
      "&body=" +
      encodeURIComponent(body);

    if (note) {
      note.textContent = own
        ? "Opening your email app. Attach your picture file to the email, then press Send."
        : "Opening your email app with the order ready to send. Press Send in your email app to finish.";
    }

    if (window.ShopAccount && window.ShopAccount.user && window.ShopAccount.user()) {
      window.ShopAccount.saveOrder({
        summary: qty + " x " + title + " (size " + size + ", " + pay + ")",
        amount: total
      })
        .then(function (row) {
          if (row && note) {
            note.textContent +=
              " Saved to your account. Open your account and tap I paid after you send the payment.";
          }
        })
        .catch(function () {});
    }
  });
})();
