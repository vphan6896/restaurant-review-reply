import OpenAI from 'openai'
import { NextResponse } from 'next/server'
import { COOKIE_NAME, verifySession } from '@/lib/auth'
import { buildSystemPrompt, buildUserPrompt, Tone } from '@/lib/prompt'
import { rateLimit } from '@/lib/rateLimit'

const allowedTones: Tone[] = ['professional', 'firm', 'warm', 'proud']

function getIp(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export async function POST(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || ''
    const session = cookieHeader
      .split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`))
      ?.split('=')[1]

    if (!verifySession(session)) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
    }

    const ip = getIp(req)
    const limited = rateLimit(`generate:${ip}`, 12, 60_000)

    if (!limited.allowed) {
      return NextResponse.json({ error: 'Too many generations. Please wait a minute.' }, { status: 429 })
    }

    let body: { review?: unknown; notes?: unknown; tone?: unknown } = {}

    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    }

    const review = String(body.review || '').trim()
    const notes = String(body.notes || '').trim()
    const tone = String(body.tone || 'professional') as Tone

    const apiKey = process.env.OPENAI_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: 'OPENAI_API_KEY is missing.' }, { status: 500 })
    }

    if (!review && !notes) {
      return NextResponse.json({ error: 'Please paste a review or write what you want to say.' }, { status: 400 })
    }

    if (review.length > 3000) {
      return NextResponse.json({ error: 'Review is too long. Please shorten it.' }, { status: 400 })
    }

    if (notes.length > 1500) {
      return NextResponse.json({ error: 'Your thoughts are too long. Please shorten them.' }, { status: 400 })
    }

    if (!allowedTones.includes(tone)) {
      return NextResponse.json({ error: 'Invalid tone.' }, { status: 400 })
    }

    const openai = new OpenAI({ apiKey })
    const result = await openai.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      input: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: buildUserPrompt(review, tone, notes) },
      ],
      max_output_tokens: 220,
      temperature: 0.75,
    })

    const response = result.output_text?.trim()

    if (!response) {
      return NextResponse.json({ error: 'No response generated.' }, { status: 500 })
    }

    return NextResponse.json({ response, remaining: limited.remaining })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to generate response.' }, { status: 500 })
  }
}
