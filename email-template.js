/* Builds the invoice email sent after each order.
   Email apps ignore external CSS, so every style below is inline on purpose.
   Product photos only show up in the email if they have a public web address
   (set SITE_URL in app.js once the site is hosted). */

var BRAND = {purple: "#5f4879", gold: "#f5c542", lilac: "#efe6f5", ink: "#241636", muted: "#7b6f8c", line: "#e6dcf2"};

function productPhoto(key){
  var it = entry(key);
  if(!it || !it.img) return "";
  return SITE_URL ? SITE_URL.replace(/\/$/, "") + "/" + it.img : "";
}

function invoiceSection(title, inner){
  return '<tr><td style="padding:22px 28px 0">' +
    '<div style="font-size:15px;font-weight:bold;color:' + BRAND.purple + ';padding-bottom:8px;border-bottom:2px solid ' + BRAND.gold + '">' + title + '</div>' +
    inner + '</td></tr>';
}

function invoiceDetail(label, value){
  return '<tr><td width="120" valign="top" style="padding:5px 0;color:' + BRAND.muted + '">' + label + '</td><td style="padding:5px 0">' + value + '</td></tr>';
}

function buildInvoiceEmail(orderNo, pm){
  var ls = lines();
  var hasPics = ls.some(function(l){return productPhoto(l.key)});
  var firstName = esc(detail.name.split(" ")[0]);
  var isWallet = pm.indexOf("E-wallet") === 0;
  var nextStep = isWallet
    ? "We will check your payment screenshot first, then we start preparing your snacks."
    : "Please have the exact amount ready if you can. Your rider will thank you.";

  var itemRows = ls.map(function(l){
    var photo = productPhoto(l.key);
    var pic = hasPics ? '<td width="76" valign="top" style="padding:12px 12px 12px 0;border-top:1px solid ' + BRAND.line + '">' +
      (photo ? '<img src="' + esc(photo) + '" width="64" height="64" alt="" style="display:block;border-radius:10px;background:' + BRAND.lilac + '">' : '') + '</td>' : '';
    return '<tr>' + pic +
      '<td valign="top" style="padding:12px 0;border-top:1px solid ' + BRAND.line + '"><div style="font-weight:bold">' + esc(l.name) + '</div>' +
      '<div style="font-size:13px;color:' + BRAND.muted + ';margin-top:2px">' + esc(l.label) + ', qty ' + l.qty + '</div></td>' +
      '<td align="right" valign="top" style="padding:12px 0;border-top:1px solid ' + BRAND.line + ';font-weight:bold;white-space:nowrap">' + money(l.price * l.qty) + '</td></tr>';
  }).join("");

  var span = hasPics ? 2 : 1;
  var sauceRow = '<tr><td colspan="' + (span + 1) + '" style="padding:12px 0;border-top:1px solid ' + BRAND.line + ';font-size:13px;color:' + BRAND.muted + '">' + esc(sauceText()) +
    (extra ? ' (extra dips ' + money(extra * EXTRA_SAUCE_PRICE) + ')' : '') + '</td></tr>';
  var totalRow = '<tr><td colspan="' + span + '" style="padding:14px 16px;background:' + BRAND.lilac + ';border-radius:10px 0 0 10px;font-size:16px;font-weight:bold">Total to pay</td>' +
    '<td align="right" style="padding:14px 16px;background:' + BRAND.lilac + ';border-radius:0 10px 10px 0;font-size:20px;font-weight:bold;color:' + BRAND.purple + '">' + money(total()) + '</td></tr>';

  var details = invoiceDetail("Name", esc(detail.name)) + invoiceDetail("Phone", esc(detail.phone) || "Not given") +
    invoiceDetail("Email", esc(detail.email)) + invoiceDetail("Deliver to", esc(detail.address)) +
    invoiceDetail("Payment", esc(pm)) + (detail.note ? invoiceDetail("Your note", esc(detail.note)) : "");

  return '<div style="display:none;max-height:0;overflow:hidden;opacity:0">Order ' + esc(orderNo) + ' is confirmed. Total ' + money(total()) + '.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="' + BRAND.lilac + '" style="background:' + BRAND.lilac + ';padding:24px 10px;font-family:Arial,Helvetica,sans-serif;color:' + BRAND.ink + ';font-size:14px;line-height:1.5"><tr><td align="center">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden">' +
      '<tr><td bgcolor="' + BRAND.purple + '" style="background:' + BRAND.purple + ';padding:28px;color:#ffffff">' +
        (SITE_URL ? '<img src="' + SITE_URL.replace(/\/$/, '') + '/Images_kamote/logo.png" width="90" alt="Kamotecute Cheezysnaks" style="display:block;margin-bottom:10px">' : '<div style="font-size:15px;font-weight:bold;color:' + BRAND.gold + '">Kamotecute Cheezysnaks</div>') +
        '<div style="font-size:28px;font-weight:bold;margin-top:8px;line-height:1.2">Salamat, ' + firstName + '! Your order is in.</div>' +
      '</td></tr>' +
      '<tr><td bgcolor="' + BRAND.gold + '" style="background:' + BRAND.gold + ';padding:14px 28px;color:' + BRAND.ink + '">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
          '<td style="font-size:13px">Order number<br><strong style="font-size:18px">' + esc(orderNo) + '</strong></td>' +
          '<td align="right" style="font-size:13px">Placed on<br><strong>' + esc(new Date().toLocaleString()) + '</strong></td>' +
        '</tr></table></td></tr>' +
      '<tr><td style="padding:22px 28px 0;font-size:15px">' + nextStep + ' Keep this email as your invoice.</td></tr>' +
      invoiceSection("What you ordered", '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:4px">' + itemRows + sauceRow + '<tr><td colspan="' + (span + 1) + '" style="padding-top:12px"></td></tr>' + totalRow + '</table>') +
      invoiceSection("Delivery and payment", '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">' + details + '</table>') +
      '<tr><td style="padding:26px 28px;text-align:center;font-size:12px;color:' + BRAND.muted + '">Need to change something? Just reply to this email and we will sort it out.<br>This invoice was sent automatically by the Kamotecute Cheezysnaks website.</td></tr>' +
    '</table></td></tr></table>';
}
