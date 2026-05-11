'use client'

import { useMemo, useState } from 'react'

type Tone = 'professional' | 'firm' | 'warm' | 'proud'

const tones: { value: Tone; label: string; description: string }[] = [
  { value: 'professional', label: 'Professional', description: 'Polished and safe' },
  { value: 'firm', label: 'Firm', description: 'Respectfully defensive' },
  { value: 'warm', label: 'Warm', description: 'Friendly family-owned tone' },
  { value: 'proud', label: 'Proud', description: 'Confident in quality' },
]

const exampleReview = 'Food took way too long. I waited almost 40 minutes for lunch.'
const exampleThoughts = 'Món ăn của mình nấu mới khi khách gọi nên lúc đông có thể chờ lâu hơn. Mình muốn trả lời lịch sự và nói nhà hàng vẫn luôn cố gắng phục vụ nhanh hơn.'

export default function ReviewForm() {
  const [review, setReview] = useState('')
  const [notes, setNotes] = useState('')
  const [tone, setTone] = useState<Tone>('professional')
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const reviewCharacterCount = useMemo(() => review.length, [review])
  const thoughtsCharacterCount = useMemo(() => notes.length, [notes])

  function useExample() {
    setReview(exampleReview)
    setNotes(exampleThoughts)
  }

  async function generateResponse() {
    setLoading(true)
    setError('')
    setCopied(false)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review, notes, tone }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        return
      }

      setResponse(data.response)
    } catch {
      setError('Could not contact the server. Try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copyResponse() {
    await navigator.clipboard.writeText(response)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-5 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-3xl border border-white/10 bg-zinc-950/85 p-4 shadow-2xl backdrop-blur sm:p-6">
        <div className="mb-6">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">Family review tool</p>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Restaurant Review Assistant</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
            Paste the review, then write your own thoughts in Vietnamese or English. The app turns them into a calm, polished English reply.
          </p>
        </div>

        <label className="mb-2 block text-sm font-bold text-zinc-200" htmlFor="review">Customer review</label>
        <textarea
          id="review"
          value={review}
          onChange={(event) => setReview(event.target.value)}
          placeholder="Paste the customer review here..."
          className="min-h-36 w-full resize-y rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-3 leading-6 outline-none transition placeholder:text-zinc-600 focus:border-amber-300"
          maxLength={3000}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <span>{reviewCharacterCount}/3000 characters</span>
          <button type="button" onClick={useExample} className="rounded-full border border-white/10 px-3 py-2 text-zinc-400 transition hover:border-amber-300 hover:text-amber-200">
            Try example
          </button>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-bold text-zinc-200" htmlFor="notes">What do you want to say?</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Write in Vietnamese or English. Example: Món ăn nấu mới nên lúc đông khách có thể chờ lâu hơn..."
            className="min-h-32 w-full resize-y rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-3 leading-6 outline-none transition placeholder:text-zinc-600 focus:border-amber-300"
            maxLength={1500}
          />
          <div className="mt-2 text-xs text-zinc-500">{thoughtsCharacterCount}/1500 characters</div>
        </div>

        <div className="mt-5">
          <p className="mb-3 text-sm font-bold text-zinc-200">Tone</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {tones.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setTone(item.value)}
                className={`rounded-2xl border p-4 text-left transition ${tone === item.value ? 'border-amber-300 bg-amber-300 text-zinc-950' : 'border-white/10 bg-zinc-900/70 text-zinc-200 hover:border-white/25'}`}
              >
                <span className="block font-bold">{item.label}</span>
                <span className={`mt-1 block text-sm ${tone === item.value ? 'text-zinc-800' : 'text-zinc-500'}`}>{item.description}</span>
              </button>
            ))}
          </div>
        </div>

        {error ? <p className="mt-4 rounded-2xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">{error}</p> : null}

        <button
          onClick={generateResponse}
          disabled={loading || (!review.trim() && !notes.trim())}
          className="mt-5 w-full rounded-2xl bg-amber-300 px-5 py-4 text-base font-black text-zinc-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Writing...' : 'Write professional English reply'}
        </button>
      </div>

      <aside className="rounded-3xl border border-white/10 bg-zinc-950/85 p-4 shadow-2xl backdrop-blur sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">Output</p>
            <h2 className="mt-2 text-2xl font-black">Public reply</h2>
          </div>
          {response ? (
            <button onClick={copyResponse} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200">
              {copied ? 'Copied' : 'Copy'}
            </button>
          ) : null}
        </div>

        <div className="min-h-80 rounded-2xl border border-white/10 bg-zinc-900/80 p-4">
          {response ? (
            <p className="whitespace-pre-wrap text-base leading-7 text-zinc-100">{response}</p>
          ) : (
            <div className="flex h-full min-h-72 flex-col justify-center text-zinc-500">
              <p className="text-lg font-bold text-zinc-300">No response yet.</p>
              <p className="mt-2 text-sm leading-6">Your polished English reply will appear here, ready to copy.</p>
            </div>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">
          <strong>Rule of thumb:</strong> future customers are the real audience. Calm confidence beats arguing.
        </div>
      </aside>
    </section>
  )
}
