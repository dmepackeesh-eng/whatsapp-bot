import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID!;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN!;
const API_URL = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

const headers = {
  Authorization: `Bearer ${WHATSAPP_TOKEN}`,
  "Content-Type": "application/json",
};

export async function sendTextMessage(to: string, message: string): Promise<void> {
  await axios.post(
    API_URL,
    {
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: message },
    },
    { headers }
  );
}

export async function sendMenuMessage(to: string): Promise<void> {
  await axios.post(
    API_URL,
    {
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "list",
        header: { type: "text", text: "🛍️ How can we help you?" },
        body: { text: "Please select a topic from the menu below:" },
        footer: { text: "Reply anytime to talk to us" },
        action: {
          button: "View Options",
          sections: [
            {
              title: "Common Questions",
              rows: [
                { id: "faq_order", title: "📦 Order Status", description: "Track your order" },
                { id: "faq_return", title: "🔄 Returns & Refunds", description: "Return policy info" },
                { id: "faq_payment", title: "💳 Payment", description: "Payment methods & issues" },
                { id: "faq_delivery", title: "🚚 Delivery", description: "Shipping & delivery times" },
                { id: "faq_contact", title: "📞 Contact Us", description: "Reach our support team" },
              ],
            },
          ],
        },
      },
    },
    { headers }
  );
}

export async function markAsRead(messageId: string): Promise<void> {
  await axios.post(
    API_URL,
    {
      messaging_product: "whatsapp",
      status: "read",
      message_id: messageId,
    },
    { headers }
  );
}
