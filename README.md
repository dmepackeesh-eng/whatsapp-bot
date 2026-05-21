# WhatsApp Business FAQ Bot

E-commerce customer support bot using Meta WhatsApp Cloud API.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in your values in .env
```

### 3. Get credentials from Meta
Go to [developers.facebook.com](https://developers.facebook.com) → Your App → WhatsApp → API Setup:
- Copy **Access Token** → `WHATSAPP_TOKEN`
- Copy **Phone Number ID** → `PHONE_NUMBER_ID`
- Set any secret string → `VERIFY_TOKEN` (you'll use this in Meta dashboard too)

### 4. Run locally
```bash
npm run dev
```

### 5. Expose with ngrok (for webhook testing)
```bash
ngrok http 3000
# Copy the https URL e.g. https://abc123.ngrok.io
```

### 6. Register webhook in Meta
Go to Meta App → WhatsApp → Configuration → Webhooks:
- **Callback URL**: `https://abc123.ngrok.io/webhook`
- **Verify Token**: same value as your `VERIFY_TOKEN`
- Subscribe to: `messages`

## Customize FAQs
Edit `src/faq.ts` — add/edit entries in `FAQ_DB`:
```ts
{
  keywords: ["your", "trigger", "words"],
  answer: "Your reply text here"
}
```

## Project Structure
```
src/
  server.ts    — Express webhook server
  whatsapp.ts  — Meta API (send messages)
  faq.ts       — FAQ matching logic
  types.ts     — TypeScript types
```
