/* Settings and menu for Kamotecute Cheezysnaks. Edit prices and descriptions here. */

var P = "₱";

/* Google Apps Script web app that receives orders and sends the invoice email */
var ORDER_URL = "https://script.google.com/macros/s/AKfycbwweU-pY9RJ86zaUO3qsd7ZBZk-ElztMroN4h8P2h8rrQfB6Zyn66hoiPP2fbolSkip/exec";
var ORDER_KEY = "change-this-secret";   /* must match SECRET in code.gs */

/* Your live website address once it is online, e.g. "https://kamotecute.netlify.app".
   Lets the logo and product photos show inside the invoice email. */
var SITE_URL = "";

/* Garlic mayo dip: one is free with every pack. Extras cost this much each.
   PLACEHOLDER PRICE, confirm with your group before launch. */
var EXTRA_SAUCE_PRICE = 5;

/* Put your payment QR images in the Images_kamote folder, then fill these in. Example: "Images_kamote/gcash-qr.png" */
var WALLETS = {"GCash": "", "PayMaya": "", "MariBank": ""};

/* 3 tables, 2 variations each. The 12 pcs and 20 pcs sizes are choices inside one variation. */
var MENU = [
  {id: "b", name: "Kamotecute Cheezeballs", variations: [
    {id: "s", title: "Small serving", img: "Images_kamote/cheezeballs-5.jpg.png",
     desc: "Five crispy, golden-brown kamote cheese balls in a green patterned cup, with a side of garlic mayo dip.",
     choices: [["5 pcs", 35]]},
    {id: "p", title: "Party size", img: "Images_kamote/cheezeballs-12.jpg.png",
     desc: "Party-size crispy, golden-brown kamote cheese balls, neatly packed in a kraft paper box for take-away, with a side of garlic mayo dip.",
     choices: [["12 pcs", 70], ["20 pcs", 110]]}
  ]},
  {id: "s", name: "Kamotecute Cheezesticks", variations: [
    {id: "s", title: "Small serving", img: "Images_kamote/cheezesticks-5.jpg.png",
     desc: "Five crispy, golden-brown kamote cheese sticks in a green patterned cup, with a side of garlic mayo dip.",
     choices: [["5 pcs", 45]]},
    {id: "p", title: "Party size", img: "Images_kamote/cheezesticks-12.jpg.png",
     desc: "Party-size crispy, golden-brown kamote cheese sticks, neatly packed in a kraft paper box for take-away, with a side of garlic mayo dip.",
     choices: [["12 pcs", 85], ["20 pcs", 140]]}
  ]},
  {id: "c", name: "Combo Snacks with drinks", variations: [
    {id: "b", title: "Cheezeballs with drink", img: "Images_kamote/combo-balls.jpg.png",
     desc: "A satisfying snack set with 5 pcs of cheese balls, a small garlic mayo dip and a refreshing orange mango drink.",
     choices: [["5 pcs + drink", 50]]},
    {id: "s", title: "Cheezesticks with drink", img: "Images_kamote/combo-sticks.jpg.png",
     desc: "A satisfying snack set with 5 pcs of cheese sticks, a small garlic mayo dip and a refreshing orange mango drink.",
     choices: [["5 pcs + drink", 65]]}
  ]}
];

/* Flat list of everything orderable, used by the cart */
var CATALOG = [];
MENU.forEach(function(p){
  p.variations.forEach(function(v){
    v.choices.forEach(function(c, i){
      CATALOG.push({key: p.id + v.id + i, name: p.name, label: v.title + ", " + c[0], price: c[1], img: v.img});
    });
  });
});
function entry(key){return CATALOG.filter(function(x){return x.key === key})[0]}
