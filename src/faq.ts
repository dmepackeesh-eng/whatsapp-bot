import { FaqItem } from "./types";

// ─── Customize these FAQs for your business ───────────────────────────────────
const FAQ_DB: FaqItem[] = [
  {
    keywords: ["order", "status", "track", "where", "parcel", "delivery status"],
    answer:
      "📦 *Order Status*\n\nTo track your order, please share your *Order ID* and we'll look it up for you!\n\nYou can also check your order status on our website at the link in your confirmation email.",
  },
  {
    keywords: ["return", "refund", "exchange", "replace", "money back", "cancel"],
    answer:
      "🔄 *Returns & Refunds*\n\nWe accept returns within *7 days* of delivery.\n\n✅ Item must be unused and in original packaging\n✅ Refund processed in 3-5 business days\n\nTo start a return, reply with your Order ID.",
  },
  {
    keywords: ["payment", "pay", "card", "upi", "cash", "cod", "online", "method"],
    answer:
      "💳 *Payment Methods*\n\nWe accept:\n• UPI (GPay, PhonePe, Paytm)\n• Debit / Credit Card\n• Net Banking\n• Cash on Delivery (COD)\n\nFor payment issues, please share your Order ID and we'll help you right away.",
  },
  {
    keywords: ["delivery", "shipping", "ship", "arrive", "when", "how long", "days"],
    answer:
      "🚚 *Delivery Information*\n\n• Standard delivery: *3-5 business days*\n• Express delivery: *1-2 business days*\n• Free shipping on orders above ₹499\n\nDelivery may vary based on your location.",
  },
  {
    keywords: ["price", "cost", "rate", "how much", "charge", "fee"],
    answer:
      "💰 *Pricing*\n\nOur prices are listed on our website and product catalog.\n\nWe regularly run offers and discounts! Reply *OFFERS* to see current deals.",
  },
  {
    keywords: ["offer", "discount", "sale", "promo", "coupon", "deal"],
    answer:
      "🎉 *Current Offers*\n\n• Use code *SAVE10* for 10% off your first order\n• Buy 2 get 1 FREE on selected items\n• Free shipping on orders above ₹499\n\nOffers valid till end of month!",
  },
  {
    keywords: ["contact", "support", "help", "human", "agent", "call", "phone", "email"],
    answer:
      "📞 *Contact Support*\n\nOur team is available *Mon–Sat, 9am–6pm*\n\n📧 Email: support@yourbusiness.com\n📱 Call: +91-XXXXXXXXXX\n\nOr just keep chatting here and we'll get back to you shortly!",
  },
  {
    keywords: ["hi", "hello", "hey", "hii", "helo", "start", "menu"],
    answer: "__MENU__", // special token — triggers interactive menu
  },
];

const FALLBACK_MESSAGE =
  "🙏 Thanks for reaching out!\n\nI didn't quite understand that. Please choose an option from our menu or type one of these:\n\n• *ORDER* – Track your order\n• *RETURN* – Returns & refunds\n• *DELIVERY* – Shipping info\n• *OFFERS* – Current deals\n• *CONTACT* – Talk to our team";

// ─── Menu reply ID → FAQ keyword mapping ──────────────────────────────────────
const MENU_REPLY_MAP: Record<string, string> = {
  faq_order: "order",
  faq_return: "return",
  faq_payment: "payment",
  faq_delivery: "delivery",
  faq_contact: "contact",
};

export function getFaqResponse(userMessage: string): string {
  const normalized = userMessage.toLowerCase().trim();

  for (const faq of FAQ_DB) {
    const matched = faq.keywords.some((kw) => normalized.includes(kw));
    if (matched) return faq.answer;
  }

  return FALLBACK_MESSAGE;
}

export function getMenuReplyResponse(replyId: string): string {
  const keyword = MENU_REPLY_MAP[replyId];
  if (!keyword) return FALLBACK_MESSAGE;
  return getFaqResponse(keyword);
}

export function isMenuTrigger(response: string): boolean {
  return response === "__MENU__";
}
