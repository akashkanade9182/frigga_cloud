import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env";
import {
  orderConfirmedHtml,
  orderStatusHtml,
  type OrderMailData,
} from "./email.templates";

const smtpConfigured = Boolean(
  env.SMTP_HOST && env.SMTP_PORT && env.EMAIL_FROM,
);
const transporter: Transporter | undefined = smtpConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    })
  : undefined;
export async function verifySmtpConfiguration() {
  if (!transporter) {
    console.info(
      "SMTP is not configured; customer email notifications are disabled.",
    );
    return false;
  }
  try {
    await transporter.verify();
    console.info("SMTP connection verified.");
    return true;
  } catch (error) {
    const code = (error as { code?: string }).code;
    console.error("SMTP verification failed.", { code });
    return false;
  }
}
async function send(to: string, subject: string, html: string, kind: string) {
  if (!transporter) {
    console.warn(`Skipped ${kind} email: SMTP is not configured.`);
    return;
  }
  try {
    await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, html });
    console.info(`${kind} email accepted by SMTP.`);
  } catch (error) {
    const code = (error as { code?: string }).code;
    console.error(`${kind} email delivery failed.`, { code });
  }
}
const trackingUrl = (token: string) =>
  `${env.CLIENT_URL.replace(/\/$/, "")}/track/${token}`;
export function sendOrderConfirmationEmail(
  order: OrderMailData & { customerEmail?: string | null },
) {
  if (!order.customerEmail) return Promise.resolve();
  return send(
    order.customerEmail,
    `Order ${order.tokenNumber} confirmed`,
    orderConfirmedHtml(order, trackingUrl(order.trackingToken)),
    "Order confirmation",
  );
}
export function sendOrderStatusEmail(
  order: Pick<
    OrderMailData,
    "customerName" | "tokenNumber" | "trackingToken"
  > & { customerEmail?: string | null },
  status: "PREPARING" | "READY",
) {
  if (!order.customerEmail) return Promise.resolve();
  const preparing = status === "PREPARING";
  return send(
    order.customerEmail,
    preparing
      ? `Order ${order.tokenNumber} is being prepared`
      : `Order ${order.tokenNumber} is ready`,
    orderStatusHtml(
      order.customerName,
      order.tokenNumber,
      status,
      trackingUrl(order.trackingToken),
    ),
    preparing ? "Order preparing" : "Order ready",
  );
}
