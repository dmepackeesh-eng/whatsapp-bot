import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { WhatsAppMessage, IncomingMessage } from "./types";
import { getFaqResponse, getMenuReplyResponse, isMenuTrigger } from "./faq";
import { sendTextMessage, sendMenuMessage, markAsRead } from "./whatsapp";

dotenv.config();

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN!;
const PORT = process.env.PORT || 3000;

// ─── Webhook Verification (Meta requires this on setup) ───────────────────────
app.get("/webhook", (req: Request, res: Response) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verified by Meta");
    res.status(200).send(challenge);
  } else {
    console.error("❌ Webhook verification failed");
    res.sendStatus(403);
  }
});

// ─── Receive Messages ─────────────────────────────────────────────────────────
app.post("/webhook", async (req: Request, res: Response) => {
  // Always acknowledge immediately so Meta doesn't retry
  res.sendStatus(200);

  const body = req.body as WhatsAppMessage;

  if (body.object !== "whatsapp_business_account") return;

  for (const entry of body.entry) {
    for (const change of entry.changes) {
      const value = change.value;

      if (!value.messages || value.messages.length === 0) continue;

      for (const message of value.messages) {
        await handleMessage(message);
      }
    }
  }
});

// ─── Message Handler ──────────────────────────────────────────────────────────
async function handleMessage(message: IncomingMessage): Promise<void> {
  const from = message.from;

  try {
    await markAsRead(message.id);

    if (message.type === "text" && message.text) {
      const userText = message.text.body;
      console.log(`📨 Message from ${from}: ${userText}`);

      const response = getFaqResponse(userText);

      if (isMenuTrigger(response)) {
        await sendMenuMessage(from);
      } else {
        await sendTextMessage(from, response);
      }
    } else if (message.type === "interactive" && message.interactive) {
      const interactive = message.interactive;

      if (interactive.type === "list_reply" && interactive.list_reply) {
        const replyId = interactive.list_reply.id;
        console.log(`📋 Menu selection from ${from}: ${replyId}`);

        const response = getMenuReplyResponse(replyId);
        await sendTextMessage(from, response);
      } else if (interactive.type === "button_reply" && interactive.button_reply) {
        const replyId = interactive.button_reply.id;
        const response = getMenuReplyResponse(replyId);
        await sendTextMessage(from, response);
      }
    } else {
      // Unsupported message type (image, audio, etc.)
      await sendTextMessage(
        from,
        "👋 Sorry, I can only understand text messages right now.\n\nType *MENU* to see what I can help you with!"
      );
    }
  } catch (error) {
    console.error(`❌ Error handling message from ${from}:`, error);
  }
}

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "WhatsApp bot is running 🤖" });
});

app.listen(PORT, () => {
  console.log(`🚀 WhatsApp bot server running on port ${PORT}`);
});
