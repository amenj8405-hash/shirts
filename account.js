(function () {
  var cfg = window.SHOP_ACCOUNT || {};
  var SB_URL = String(cfg.url || "").trim().replace(/\/+$/, "");
  var SB_KEY = String(cfg.anonKey || "").trim();
  if (!SB_URL || !SB_KEY) return;

  var SB_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  var SHOP = location.hostname.indexOf("github.io") !== -1 ? "shirts" : "art";
  var OFFER_END = Date.UTC(2027, 2, 31, 23, 59, 59);
  var OFFER = Date.now() <= OFFER_END;
  var ITEMS =
    SHOP === "art"
      ? OFFER
        ? [
            ["Picture", 0.79],
            ["Two pictures", 1.19],
            ["Video", 1.59]
          ]
        : [
            ["Picture", 0.99],
            ["Two pictures", 1.49],
            ["Video", 1.99]
          ]
      : [];

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var toggle = $("account-toggle");
  var panel = $("account-panel");
  var closeBtn = $("account-close");
  var authBox = $("account-auth");
  var inBox = $("account-in");
  var titleEl = $("account-title");
  var tabLogin = $("tab-login");
  var tabSignup = $("tab-signup");
  var form = $("account-form");
  var emailEl = $("account-email");
  var passEl = $("account-pass");
  var submitEl = $("account-submit");
  var msgEl = $("account-msg");
  var whoEl = $("account-who");
  var ordersEl = $("account-orders");
  var addForm = $("account-add");
  var itemEl = $("account-item");
  var saveMsg = $("account-save-msg");
  var logoutBtn = $("account-logout");
  if (!toggle || !panel || !form) return;

  var client = null;
  var user = null;
  var mode = "login";
  var busy = false;
  var lastOrder = null;

  function money(amount) {
    return "$" + Number(amount).toFixed(2);
  }

  function setMsg(text, ok) {
    if (!msgEl) return;
    msgEl.textContent = text || "";
    msgEl.style.color = ok ? "#147c46" : "#a31d1d";
  }

  function setSaveMsg(text, ok) {
    if (!saveMsg) return;
    saveMsg.textContent = text || "";
    saveMsg.style.color = ok ? "#147c46" : "#a31d1d";
  }

  function setMode(next) {
    mode = next;
    var login = mode === "login";
    if (tabLogin) tabLogin.classList.toggle("is-on", login);
    if (tabSignup) tabSignup.classList.toggle("is-on", !login);
    if (submitEl) submitEl.textContent = login ? "Log in" : "Create account";
    if (passEl) passEl.setAttribute("autocomplete", login ? "current-password" : "new-password");
    setMsg("");
  }

  function formatDate(value) {
    var d = new Date(value);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }

  function render() {
    var signedIn = !!user;
    if (authBox) authBox.hidden = signedIn;
    if (inBox) inBox.hidden = !signedIn;
    if (titleEl) titleEl.textContent = signedIn ? "Your account" : "Log in or sign up";
    toggle.textContent = signedIn ? user.email || "Account" : "Log in";
    toggle.setAttribute("aria-expanded", panel.hidden ? "false" : "true");
    if (whoEl && signedIn) whoEl.textContent = "Signed in as " + (user.email || "your account") + ". Your orders are private.";
    if (addForm) addForm.hidden = !(signedIn && SHOP === "art");
  }

  function orderCard(order, isLast) {
    var box = el("div", "account-order" + (isLast ? " is-last" : ""));
    box.appendChild(el("strong", "", order.summary || "Order"));
    var line = money(order.amount || 0) + " - " + formatDate(order.created_at);
    box.appendChild(el("small", "", line));
    if (order.status === "paid") {
      box.appendChild(el("small", "account-status-paid", "I paid - waiting for the owner to check"));
    } else {
      box.appendChild(el("small", "account-status-unpaid", "Order sent - payment not marked yet"));
      var pay = el("button", "button button-small", "I paid");
      pay.type = "button";
      pay.addEventListener("click", function () {
        pay.disabled = true;
        markPaid(order.id).then(loadOrders, function () {
          pay.disabled = false;
        });
      });
      box.appendChild(pay);
    }
    return box;
  }

  function drawOrders() {
    if (!ordersEl) return;
    ordersEl.textContent = "";
    if (!user) return;
    if (!lastOrder) {
      ordersEl.appendChild(el("p", "form-note", "No orders saved yet."));
      return;
    }
    ordersEl.appendChild(orderCard(lastOrder, true));
  }

  function loadOrders() {
    if (!client || !user) return Promise.resolve();
    return client
      .from("orders")
      .select("id, summary, amount, status, created_at, paid_at")
      .order("created_at", { ascending: false })
      .limit(1)
      .then(function (res) {
        if (res.error) throw res.error;
        lastOrder = res.data && res.data.length ? res.data[0] : null;
        drawOrders();
      })
      .catch(function () {
        if (ordersEl) {
          ordersEl.textContent = "";
          ordersEl.appendChild(el("p", "form-note", "Could not load your orders. Try again later."));
        }
      });
  }

  function saveOrder(order) {
    if (!client || !user) return Promise.resolve(null);
    var row = {
      shop: SHOP,
      summary: String(order.summary || "Order").slice(0, 200),
      amount: Math.round(Number(order.amount || 0) * 100) / 100,
      status: "unpaid"
    };
    return client
      .from("orders")
      .insert(row)
      .select("id")
      .then(function (res) {
        if (res.error) throw res.error;
        return loadOrders().then(function () {
          return res.data && res.data[0];
        });
      });
  }

  function markPaid(id) {
    if (!client || !user || !id) return Promise.reject(new Error("not signed in"));
    return client
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", id)
      .then(function (res) {
        if (res.error) throw res.error;
        return loadOrders();
      });
  }

  function openPanel() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    render();
    loadOrders();
    if (!user && emailEl) emailEl.focus();
  }

  function closePanel() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }

  toggle.addEventListener("click", function () {
    if (panel.hidden) openPanel();
    else closePanel();
  });

  if (closeBtn) closeBtn.addEventListener("click", closePanel);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) closePanel();
  });

  if (tabLogin) tabLogin.addEventListener("click", function () { setMode("login"); });
  if (tabSignup) tabSignup.addEventListener("click", function () { setMode("signup"); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!client || busy) return;
    var email = String(emailEl ? emailEl.value : "").trim();
    var pass = String(passEl ? passEl.value : "");
    if (!email || pass.length < 8) {
      setMsg("Use your email and a password of 8 or more characters.");
      return;
    }
    busy = true;
    if (submitEl) submitEl.disabled = true;
    setMsg(mode === "login" ? "Logging in..." : "Creating your account...", true);

    var job =
      mode === "login"
        ? client.auth.signInWithPassword({ email: email, password: pass })
        : client.auth.signUp({ email: email, password: pass });

    job
      .then(function (res) {
        if (res.error) {
          var text = String(res.error.message || "Something went wrong.");
          if (/invalid login/i.test(text)) text = "Wrong email or password.";
          if (/already registered/i.test(text)) text = "That email already has an account. Use Log in.";
          if (/at least 6/i.test(text)) text = "Use a password of 8 or more characters.";
          setMsg(text);
          return;
        }
        if (passEl) passEl.value = "";
        if (mode === "signup" && !(res.data && res.data.session)) {
          setMode("login");
          setMsg("Check your email and tap the link, then log in here.", true);
        } else {
          setMsg("");
        }
      })
      .catch(function () {
        setMsg("No connection. Try again.");
      })
      .then(function () {
        busy = false;
        if (submitEl) submitEl.disabled = false;
      });
  });

  if (addForm) {
    if (itemEl) {
      ITEMS.forEach(function (item) {
        var opt = document.createElement("option");
        opt.value = item[0] + "|" + item[1];
        opt.textContent = item[0] + " - " + money(item[1]);
        itemEl.appendChild(opt);
      });
    }
    addForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!client || !user || !itemEl) return;
      var parts = String(itemEl.value || "").split("|");
      var label = parts[0] || "Order";
      var amount = Number(parts[1] || 0);
      saveOrder({ summary: label, amount: amount })
        .then(function (row) {
          if (!row) return;
          return markPaid(row.id);
        })
        .then(function () {
          setSaveMsg("Saved to your account.", true);
        })
        .catch(function () {
          setSaveMsg("Could not save the order. Try again.");
        });
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      if (!client) return;
      client.auth.signOut().then(function () {
        lastOrder = null;
        drawOrders();
      });
    });
  }

  function start() {
    try {
      client = window.supabase.createClient(SB_URL, SB_KEY);
    } catch (e) {
      return;
    }
    client.auth.getSession().then(function (res) {
      var session = res && res.data ? res.data.session : null;
      user = session ? session.user : null;
      render();
      loadOrders();
    });
    client.auth.onAuthStateChange(function (_event, session) {
      user = session ? session.user : null;
      render();
      loadOrders();
    });
  }

  function loadScript() {
    if (window.supabase && window.supabase.createClient) {
      start();
      return;
    }
    var s = document.createElement("script");
    s.src = SB_JS;
    s.async = true;
    s.onload = start;
    s.onerror = function () {
      if (msgEl) setMsg("Could not load accounts. Check your connection.");
    };
    document.head.appendChild(s);
  }

  toggle.hidden = false;
  setMode("login");
  render();
  loadScript();

  window.ShopAccount = {
    user: function () {
      return user;
    },
    saveOrder: saveOrder,
    markPaid: markPaid,
    open: openPanel
  };
})();
