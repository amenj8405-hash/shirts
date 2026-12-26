(function () {
  var form = document.getElementById("order-form");
  var select = document.getElementById("order-picture");
  var sizeEl = document.getElementById("order-size");
  var qtyEl = document.getElementById("order-qty");
  var payEl = document.getElementById("order-pay");
  var emailEl = document.getElementById("order-email");
  var rightsEl = document.getElementById("order-rights");
  var note = document.getElementById("order-note");
  if (!form || !select || !sizeEl || !qtyEl || !emailEl || !rightsEl) return;

  var OWN = "__own__";
  var PRICE = 14.99;
  var designs = [];
  var picked = null;

  function findTitle(id) {
    for (var i = 0; i < designs.length; i++) {
      if (designs[i].id === id) return designs[i].title;
    }
    for (var j = 0; j < select.options.length; j++) {
      if (select.options[j].value === id) return select.options[j].textContent;
    }
    return "Shop design";
  }

  function fillOptions(items) {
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
    picked = link.getAttribute("data-design");
    if (select.querySelector('option[value="' + picked + '"]')) {
      select.value = picked;
    }
    if (note) {
      note.textContent =
        "Good pick! " +
        findTitle(picked) +
        " is chosen. Choose your size and how many shirts, then press the button to send your order.";
    }
  }

  var links = designLinks();
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", onPick);
  }

  // Cards made by shirts.js may not exist yet. Listen on the document too.
  document.addEventListener("click", onPick);

  select.addEventListener("change", function () {
    if (!note) return;
    if (select.value === OWN) {
      note.textContent =
        "For your own picture: press the button, attach the picture file to the email, add your shipping address, then press Send. Your picture must be yours, with no logos, brands, or copied characters.";
    } else {
      note.textContent =
        "Good pick! Choose your size and how many shirts, then press the button to send your order.";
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
    var email = emailEl.value.trim();
    var pay = payEl ? payEl.value : "Debit or credit card";
    var total = "$" + (PRICE * qty).toFixed(2);

    var body =
      "Hello,\n\n" +
      "I want a shirt from AI Shirt Shop.\n\n" +
      "Picture on the shirt: " + title + (own ? " (picture is attached to this email)" : "") + "\n" +
      "Size: " + size + "\n" +
      "How many: " + qty + "\n" +
      "Total: " + total + " ($14.99 each)\n" +
      "How I will pay: " + pay + "\n" +
      "My email: " + email + "\n\n" +
      "I will pay by card or Cash App at https://cash.app/$amenjohnson13 and send my receipt.\n" +
      "My shipping address:\n" +
      (own
        ? "\nMy picture is attached. It is my own picture and has no logos, brands, or copied characters.\n"
        : "") +
      "\n(From the AI Shirt Shop order form.)";

    window.location.href =
      "mailto:amenj8405@gmail.com?subject=" +
      encodeURIComponent("Shirt order: " + title + " (size " + size + ")") +
      "&body=" +
      encodeURIComponent(body);

    if (note) {
      note.textContent = own
        ? "Opening your email app. Attach your picture file to the email, add your shipping address, then press Send."
        : "Opening your email app with the order ready to send. Add your shipping address, then press Send.";
    }
  });
})();
