# Restaurant Review AI Assistant

A lightweight private Next.js app for helping family restaurant staff respond to low-star Google/Yelp reviews in polished English.

## Features

- Password-protected site
- Paste reviews in English or Vietnamese
- Tone presets: Professional, Firm, Warm, Proud
- Optional restaurant context notes
- OpenAI-powered response generation
- Simple in-memory rate limiting
- Mobile-friendly UI
- Vercel-ready

## Local setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```env
OPENAI_API_KEY=sk-your-key-here
SITE_PASSWORD=your-family-password
SESSION_SECRET=a-long-random-secret
OPENAI_MODEL=gpt-4.1-mini
```

Generate a random secret with:

```bash
node -e "console.log(crypto.randomUUID() + crypto.randomUUID())"
```

Run locally:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## OpenAI setup

1. Go to the OpenAI Platform.
2. Create an API key.
3. Add the key to `.env.local` for local use.
4. Add the key to Vercel Project Settings > Environment Variables for production.

Recommended initial billing safeguards:

- Soft monthly limit: $10
- Hard monthly limit: $20

Also keep the app password private.

## Deploy to Vercel

Recommended path: use Vercel's built-in GitHub integration, not a custom GitHub Action.

For this project, a GitHub Action is usually unnecessary because Vercel already deploys automatically from GitHub:

- Every push to the production branch can trigger a production deployment.
- Pull requests get preview deployments.
- Secrets stay in Vercel Project Settings instead of GitHub Actions logs and workflow config.
- There is less YAML and token management to maintain.

1. Push this folder to GitHub.
2. Go to Vercel.
3. New Project > Import your GitHub repo.
4. Add environment variables:
   - `OPENAI_API_KEY`
   - `SITE_PASSWORD`
   - `SESSION_SECRET`
   - `OPENAI_MODEL`
5. Deploy.

If you add or change environment variables after deployment, redeploy the project.

Only add a GitHub Action later if you need a custom CI gate before deployment, such as running tests across multiple jobs or blocking Vercel deploys until a required workflow passes. For the current family/private MVP, the native Vercel flow is the simpler and more reliable choice.

## Notes about rate limiting

This MVP includes simple in-memory rate limiting:

- Login: 8 attempts per minute per IP
- Generate: 12 generations per minute per IP

This is fine for a small family tool. For stronger production protection, add Upstash Redis rate limiting later.

## Product guidance

The app is designed to avoid hostile replies. The goal is not to defeat the reviewer. The goal is to make future customers think the restaurant is calm, confident, and worth trying.
