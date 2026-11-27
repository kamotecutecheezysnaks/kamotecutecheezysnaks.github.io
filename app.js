/* Kamotecute Cheezysnaks: site logic. Menu and settings live in data.js, the invoice email in email-template.js. */

var $ = function(id){return document.getElementById(id)};
var money = function(n){return P + n.toFixed(2)};
function esc(s){var d = document.createElement("div");d.textContent = s;return d.innerHTML}

var NAV_OF = {landing: "home", about: "about", features: "features", catalog: "catalog", promos: "promos", reviews: "reviews", team: "team"};
var CODE = "123456";
var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var user = null, cart = {}, extra = 0, proof = "", detail = {}, pending = null, pendingPw = "";

/* ---------- Navigation ---------- */
function show(id){
  document.querySelectorAll(".pg").forEach(function(s){s.classList.toggle("on", s.id === id)});
  var key = NAV_OF[id] || "contact";   /* order steps count as Contact / Order */
  document.querySelectorAll(".nav .links button").forEach(function(b){b.classList.toggle("on", b.dataset.go === key)});
  window.scrollTo(0, 0);
}
function startOrder(){show(user ? "intro" : "auth")}
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-go]");
  if(!t) return;
  var g = t.dataset.go;
  if(g === "order") startOrder();
  else show(g === "home" ? "landing" : g);
});
$("startBuy").onclick = startOrder;

/* ---------- Cart helpers ---------- */
function lines(){
  return Object.keys(cart).map(function(k){
    var e = entry(k);
    return {key: k, name: e.name, label: e.label, price: e.price, qty: cart[k]};
  });
}
function packs(){return lines().reduce(function(t, l){return t + l.qty}, 0)}
function total(){return lines().reduce(function(t, l){return t + l.price * l.qty}, 0) + extra * EXTRA_SAUCE_PRICE}
function sauceText(){return "Garlic mayo dip: " + packs() + " free" + (extra ? ", plus " + extra + " extra" : "")}
function rows(){
  var r = lines().map(function(l){return "<tr><td>" + esc(l.name) + ", " + esc(l.label) + " x " + l.qty + "</td><td>" + money(l.price * l.qty) + "</td></tr>"}).join("");
  r += "<tr><td>Garlic mayo dip x " + packs() + "</td><td>Free</td></tr>";
  if(extra) r += "<tr><td>Extra garlic mayo dip x " + extra + "</td><td>" + money(extra * EXTRA_SAUCE_PRICE) + "</td></tr>";
  return r + "<tr><td><strong>Total</strong></td><td><strong>" + money(total()) + "</strong></td></tr>";
}

/* ---------- Login and sign up ---------- */
function loadUsers(){try{return JSON.parse(localStorage.getItem("kc_users") || "{}")}catch(e){return {}}}
function saveUsers(u){try{localStorage.setItem("kc_users", JSON.stringify(u))}catch(e){}}
function hashPw(pw){
  if(!window.crypto || !crypto.subtle) return Promise.resolve("x:" + btoa(unescape(encodeURIComponent(pw))));
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw)).then(function(buf){
    return Array.prototype.map.call(new Uint8Array(buf), function(b){return ("0" + b.toString(16)).slice(-2)}).join("");
  });
}
function panel(id){
  document.querySelectorAll(".panel").forEach(function(p){p.classList.toggle("hidden", p.id !== id)});
  var up = id === "signF" || id === "verF";
  $("tabIn").setAttribute("aria-pressed", !up);
  $("tabUp").setAttribute("aria-pressed", up);
  $("authTitle").textContent = {loginF: "Log in", forF: "Forgot password", verF: "Authenticate your email", signF: "Create an account"}[id];
}
function enter(u){
  user = u;
  try{sessionStorage.setItem("kc_session", u.email)}catch(e){}
  $("hello").textContent = "Welcome, " + u.first;
  $("navOut").classList.remove("hidden");
  show("intro");
}
$("tabIn").onclick = function(){panel("loginF")};
$("tabUp").onclick = function(){panel("signF")};
$("forgotLink").onclick = function(){panel("forF")};
$("backLogin").onclick = function(){panel("loginF")};

$("loginF").onsubmit = function(e){
  e.preventDefault();
  var em = $("lem").value.trim().toLowerCase(), pw = $("lpw").value, msg = $("loginMsg");
  if(!EMAIL_OK.test(em) || !pw){msg.textContent = "Enter your email and password.";return}
  var acct = loadUsers()[em];
  if(!acct){msg.textContent = "We could not find an account with that email. Sign up first.";return}
  hashPw(pw).then(function(h){
    if(h !== acct.pw){msg.textContent = "Wrong password. Try again, or use Forgot password.";return}
    msg.textContent = "";$("lpw").value = "";
    enter(acct.profile);
  });
};
$("signF").onsubmit = function(e){
  e.preventDefault();
  var u = {first: $("sf").value.trim(), last: $("sl").value.trim(), phone: $("sp").value.trim(),
           address: $("sa").value.trim(), email: $("se").value.trim().toLowerCase()}, msg = $("signMsg");
  if(!u.first || !u.last){msg.textContent = "Enter your first and last name.";return}
  if(u.phone.replace(/\D/g, "").length < 10){msg.textContent = "Enter a valid contact number.";return}
  if(!u.address){msg.textContent = "Enter your delivery address.";return}
  if(!EMAIL_OK.test(u.email)){msg.textContent = "Enter a valid email address.";return}
  if($("spw").value.length < 6){msg.textContent = "Your password needs at least 6 characters.";return}
  if(loadUsers()[u.email]){msg.textContent = "That email already has an account. Log in instead.";return}
  msg.textContent = "";
  pending = u;pendingPw = $("spw").value;
  $("verEmail").textContent = u.email;$("vc").value = "";
  panel("verF");
};
$("verF").onsubmit = function(e){
  e.preventDefault();
  if($("vc").value.trim() !== CODE){$("verMsg").textContent = "That code does not match. Try again.";return}
  $("verMsg").textContent = "";
  hashPw(pendingPw).then(function(h){
    var users = loadUsers();
    users[pending.email] = {pw: h, profile: pending};
    saveUsers(users);
    pendingPw = "";
    enter(pending);
  });
};
$("forF").onsubmit = function(e){
  e.preventDefault();
  $("forMsg").textContent = EMAIL_OK.test($("fe").value.trim()) ? "If that email has an account, a reset link is on its way." : "Enter a valid email address.";
};
function logout(){
  user = null;cart = {};extra = 0;
  $("navOut").classList.add("hidden");
  try{sessionStorage.removeItem("kc_session")}catch(e){}
  renderCart();panel("loginF");show("landing");
}
$("signOut").onclick = logout;
$("navOut").onclick = logout;

/* ---------- Product menu: 3 landscape tables, 2 variations each ---------- */
function menuHTML(canAdd){
  return MENU.map(function(p){
    return '<section class="mtable"><h3>' + esc(p.name) + '</h3>' + p.variations.map(function(v){
      return '<div class="vrow"><img src="' + esc(v.img) + '" alt="' + esc(v.title) + '" loading="lazy">' +
        '<div class="vdesc"><h4>' + esc(v.title) + '</h4><p>' + esc(v.desc) + '</p></div><div class="choices">' +
        v.choices.map(function(c, i){
          return '<div class="row"><span>' + c[0] + '<span class="price">' + money(c[1]) + '</span></span>' +
            (canAdd ? '<button class="add" data-add="' + p.id + v.id + i + '">Add</button>' : '') + '</div>';
        }).join("") + '</div></div>';
    }).join("") + '</section>';
  }).join("");
}
function renderMenus(){
  $("menu").innerHTML = menuHTML(true);
  $("catMenu").innerHTML = menuHTML(false);
  $("galleryGrid").innerHTML = CATALOG.map(function(c){return '<img src="' + esc(c.img) + '" alt="' + esc(c.name) + '" loading="lazy">'})
    .filter(function(h, i, a){return a.indexOf(h) === i}).join("");
}
function renderCart(){
  var ls = lines();
  $("count").textContent = packs();
  $("total").textContent = money(total());
  $("items").innerHTML = ls.length ? ls.map(function(l){
    return '<div class="line"><span>' + esc(l.name) + '<br><small class="meta">' + esc(l.label) + '</small></span><strong>' + money(l.price * l.qty) + '</strong>' +
      '<div class="qty"><button data-dec="' + l.key + '" aria-label="Remove one">−</button><span>' + l.qty + '</span><button data-inc="' + l.key + '" aria-label="Add one">+</button></div></div>';
  }).join("") : '<p class="meta">Nothing yet. Tap Add on a product.</p>';
}
document.addEventListener("click", function(e){
  var d = e.target.dataset;
  if(d.add){cart[d.add] = (cart[d.add] || 0) + 1;renderCart()}
  if(d.inc){cart[d.inc]++;renderCart()}
  if(d.dec){if(--cart[d.dec] <= 0) delete cart[d.dec];renderCart()}
});
$("orderBtn").onclick = function(){show("shop")};
$("checkout").onclick = function(){
  if(!lines().length){alert("Your order is empty. Add a product first.");return}
  renderSauce();show("sauce");
};

/* ---------- Sauce add-on (garlic mayo only) ---------- */
function renderSauce(){
  $("freeSauce").textContent = packs() + " free";
  $("extraPrice").textContent = "(" + money(EXTRA_SAUCE_PRICE) + " each)";
  $("exCount").textContent = extra;
}
$("exPlus").onclick = function(){if(extra < 20){extra++;renderSauce();renderCart()}};
$("exMinus").onclick = function(){if(extra > 0){extra--;renderSauce();renderCart()}};
$("sauceBack").onclick = function(){show("shop")};
$("sauceNext").onclick = function(){
  $("reviewBody").innerHTML = '<table class="rc">' + rows() + '</table>';
  $("rn").value = $("rn").value || (user.first + " " + user.last).trim();
  $("rp").value = $("rp").value || user.phone;
  $("rm").value = $("rm").value || user.email;
  $("ra").value = $("ra").value || user.address;
  show("review");
};

/* ---------- Order review ---------- */
$("reviewBack").onclick = function(){show("sauce")};
$("reviewNext").onclick = function(){
  if(!$("rn").value.trim() || !$("ra").value.trim()){$("revMsg").textContent = "Please enter your name and address.";return}
  if(!EMAIL_OK.test($("rm").value.trim())){$("revMsg").textContent = "Enter a valid email so we can send your invoice.";return}
  $("revMsg").textContent = "";
  detail = {name: $("rn").value.trim(), phone: $("rp").value.trim(), email: $("rm").value.trim(), address: $("ra").value.trim(), note: $("rt").value.trim()};
  $("payTotal").textContent = money(total());
  document.querySelector('input[name="pm"][value="Cash on delivery"]').checked = true;
  document.querySelectorAll('input[name="ew"]').forEach(function(x){x.checked = false});
  proof = "";$("proof").value = "";$("proofPrev").classList.add("hidden");
  syncPay();show("pay");
};

/* ---------- Payment method ---------- */
function method(){return document.querySelector('input[name="pm"]:checked').value}
function syncPay(){
  var ew = method() === "E-wallet", w = document.querySelector('input[name="ew"]:checked');
  $("ewallet").classList.toggle("hidden", !ew);
  $("qrBox").innerHTML = !w ? "" : (WALLETS[w.value]
    ? '<div class="qr"><img src="' + esc(WALLETS[w.value]) + '" alt="' + w.value + ' QR code"></div>'
    : '<div class="qr-empty">[Your ' + w.value + ' QR code goes here. Add the image path in data.js]</div>') +
    (w ? '<p class="meta center-t">Scan our <strong>' + w.value + '</strong> QR code and pay <strong>' + money(total()) + '</strong>, then upload your payment screenshot below.</p>' : "");
  $("placeBtn").disabled = ew && !(w && proof);
}
$("pay").addEventListener("change", function(e){
  if(e.target.id === "proof"){
    var f = e.target.files[0];
    proof = "";$("proofPrev").classList.add("hidden");
    if(f && f.type.indexOf("image/") === 0){
      var r = new FileReader();
      r.onload = function(){proof = r.result;$("proofPrev").src = proof;$("proofPrev").classList.remove("hidden");syncPay()};
      r.readAsDataURL(f);
    } else if(f){$("payMsg").textContent = "Please upload an image (a screenshot).";e.target.value = ""}
  }
  syncPay();
});
$("payBack").onclick = function(){show("review")};

function sendOrder(orderNo, pm, m){
  if(!ORDER_URL) return Promise.resolve({ok: true, demo: true});
  return fetch(ORDER_URL, {
    method: "POST",
    headers: {"Content-Type": "text/plain;charset=utf-8"},
    body: JSON.stringify({
      key: ORDER_KEY, orderNo: orderNo, htmlBody: buildInvoiceEmail(orderNo, pm),
      name: detail.name, phone: detail.phone, email: detail.email, address: detail.address, note: detail.note, payment: pm,
      items: lines().map(function(l){return l.name + ", " + l.label + " x " + l.qty}).join("; "),
      sauces: sauceText(), total: money(total()), proof: m === "E-wallet" ? proof : ""
    })
  }).then(function(r){return r.json()});
}
$("placeBtn").onclick = function(){
  var m = method(), w = document.querySelector('input[name="ew"]:checked'), btn = $("placeBtn");
  if(m === "E-wallet" && (!w || !proof)){$("payMsg").textContent = "Upload your payment screenshot to place the order.";return}
  $("payMsg").textContent = "";
  var pm = m === "E-wallet" ? "E-wallet (" + w.value + ")" : m;
  var orderNo = "KCS-" + Date.now().toString().slice(-6);
  btn.disabled = true;btn.textContent = "Sending order...";
  sendOrder(orderNo, pm, m).then(function(res){
    if(!res || !res.ok) throw new Error("rejected");
    $("rcBody").innerHTML = '<p class="meta">Order no. <strong>' + orderNo + '</strong></p>' +
      '<p class="meta">Date and time: ' + esc(new Date().toLocaleString()) + '</p>' +
      '<p class="meta">Name: ' + esc(detail.name) + (detail.phone ? ", " + esc(detail.phone) : "") + '<br>Email: ' + esc(detail.email) + '<br>Address: ' + esc(detail.address) + '</p>' +
      '<table class="rc">' + rows() + '</table>' +
      '<p class="meta">Payment method: <strong>' + esc(pm) + '</strong></p>' +
      (detail.note ? '<p class="meta">Note: ' + esc(detail.note) + '</p>' : "") +
      (m === "E-wallet" ? '<p class="meta">Payment screenshot:</p><img class="prev" src="' + proof + '" alt="Payment screenshot">' : "");
    show("receipt");
  }).catch(function(){
    $("payMsg").textContent = "We could not send your order. Check your connection and try again.";
  }).then(function(){
    btn.textContent = "Place order";syncPay();
  });
};

/* ---------- Receipt and thank you ---------- */
$("rcDone").onclick = function(){show("thanks")};
$("thDone").onclick = function(){cart = {};extra = 0;$("rt").value = "";renderCart();show("shop")};

/* ---------- Start up ---------- */
renderMenus();renderCart();
try{
  var saved = sessionStorage.getItem("kc_session"), acct = saved && loadUsers()[saved];
  if(acct){user = acct.profile;$("hello").textContent = "Welcome, " + user.first;$("navOut").classList.remove("hidden")}
}catch(e){}
