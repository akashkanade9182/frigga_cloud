export interface OrderMailData {
  customerName: string;
  tokenNumber: string;
  trackingToken: string;
  createdAt: Date | string;
  items: {
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
}
const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] || char,
  );
const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
const shell = (title: string, content: string) =>
  `<!doctype html><html><body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#17243d"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6f8;padding:24px 10px"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden"><tr><td style="background:#111e35;padding:24px 28px;color:white"><div style="font-size:22px;font-weight:bold">CafePOS</div><div style="font-size:13px;color:#d5dbea;margin-top:5px">Smart Cafe Ordering</div></td></tr><tr><td style="padding:28px">${content}</td></tr><tr><td style="padding:16px 28px;background:#f8f9fb;color:#778197;font-size:12px">Thanks for choosing CafePOS.</td></tr></table></td></tr></table></body></html>`;
const trackingButton = (url: string) =>
  `<p style="margin:24px 0"><a href="${escapeHtml(url)}" style="background:#f28b36;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;display:inline-block;font-weight:bold">Track your order</a></p>`;
export function orderConfirmedHtml(order: OrderMailData, trackingUrl: string) {
  const rows = order.items
    .map(
      (item) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #edf0f4">${escapeHtml(item.productName)} × ${item.quantity}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #edf0f4">${money(item.subtotal)}</td></tr>`,
    )
    .join("");
  const content = `<h1 style="font-size:23px;margin:0 0 12px">Order confirmed</h1><p>Hi ${escapeHtml(order.customerName)}, your order is confirmed.</p><p><b>Token:</b> ${escapeHtml(order.tokenNumber)}<br><b>Date:</b> ${new Date(order.createdAt).toLocaleString()}</p><table role="presentation" width="100%" cellspacing="0">${rows}<tr><td style="padding-top:14px">Subtotal</td><td align="right" style="padding-top:14px">${money(order.subtotal)}</td></tr><tr><td style="padding-top:8px">Discount</td><td align="right" style="padding-top:8px">−${money(order.discountAmount)}</td></tr><tr><td style="padding:12px 0;font-weight:bold;font-size:17px">Total</td><td align="right" style="padding:12px 0;font-weight:bold;font-size:17px">${money(order.totalAmount)}</td></tr></table><p>Payment method: ${escapeHtml(order.paymentMethod)}</p>${trackingButton(trackingUrl)}`;
  return shell("Order confirmed", content);
}
export function orderStatusHtml(
  name: string,
  token: string,
  status: "PREPARING" | "READY",
  trackingUrl: string,
) {
  const preparing = status === "PREPARING";
  const title = preparing
    ? "The kitchen is preparing your order"
    : "Your order is ready";
  const message = preparing
    ? `The kitchen has started preparing order ${escapeHtml(token)}.`
    : `Order ${escapeHtml(token)} is ready for collection. Please collect it from the cafe counter.`;
  return shell(
    title,
    `<h1 style="font-size:23px;margin:0 0 12px">${title}</h1><p>Hi ${escapeHtml(name)},</p><p>${message}</p><p><b>Order token:</b> ${escapeHtml(token)}</p>${trackingButton(trackingUrl)}`,
  );
}
