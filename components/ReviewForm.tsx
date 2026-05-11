'use client'

import { useMemo, useState } from 'react'

type Tone = 'professional' | 'firm' | 'warm' | 'proud'
type Locale = 'vi' | 'en'

const tones: Record<Locale, { value: Tone; label: string; description: string }[]> = {
  vi: [
    { value: 'professional', label: 'Chuyên nghiệp', description: 'Lịch sự và an toàn' },
    { value: 'firm', label: 'Cứng rắn', description: 'Bảo vệ nhà hàng một cách tôn trọng' },
    { value: 'warm', label: 'Ấm áp', description: 'Thân thiện, cảm giác gia đình' },
    { value: 'proud', label: 'Tự hào', description: 'Tự tin về chất lượng' },
  ],
  en: [
    { value: 'professional', label: 'Professional', description: 'Polished and safe' },
    { value: 'firm', label: 'Firm', description: 'Respectfully defensive' },
    { value: 'warm', label: 'Warm', description: 'Friendly family-owned tone' },
    { value: 'proud', label: 'Proud', description: 'Confident in quality' },
  ],
}

const copy: Record<Locale, {
  languageLabel: string
  vietnamese: string
  english: string
  eyebrow: string
  title: string
  intro: string
  reviewLabel: string
  reviewPlaceholder: string
  characters: string
  tryExample: string
  thoughtsLabel: string
  thoughtsPlaceholder: string
  toneLabel: string
  loading: string
  generate: string
  fallbackError: string
  serverError: string
  outputEyebrow: string
  outputTitle: string
  copied: string
  copyButton: string
  emptyTitle: string
  emptyBody: string
  tipLabel: string
  tip: string
}> = {
  vi: {
    languageLabel: 'Ngôn ngữ',
    vietnamese: 'Tiếng Việt',
    english: 'English',
    eyebrow: 'Công cụ gia đình',
    title: 'Restaurant Review Assistant',
    intro: 'Dán review của khách, rồi viết ý mình muốn nói bằng tiếng Việt hoặc tiếng Anh. Ứng dụng sẽ viết lại thành câu trả lời tiếng Anh lịch sự.',
    reviewLabel: 'Review của khách',
    reviewPlaceholder: 'Dán review của khách ở đây...',
    characters: 'ký tự',
    tryExample: 'Ví dụ',
    thoughtsLabel: 'Mình muốn nói gì?',
    thoughtsPlaceholder: 'Viết bằng tiếng Việt hoặc tiếng Anh. Ví dụ: Món ăn nấu mới nên lúc đông khách có thể chờ lâu hơn...',
    toneLabel: 'Giọng văn',
    loading: 'Đang viết...',
    generate: 'Viết câu trả lời tiếng Anh',
    fallbackError: 'Có lỗi xảy ra.',
    serverError: 'Không kết nối được máy chủ. Vui lòng thử lại.',
    outputEyebrow: 'Kết quả',
    outputTitle: 'Câu trả lời công khai',
    copied: 'Đã sao chép',
    copyButton: 'Sao chép',
    emptyTitle: 'Chưa có câu trả lời.',
    emptyBody: 'Câu trả lời tiếng Anh đã được chỉnh sửa sẽ hiện ở đây, sẵn sàng để copy.',
    tipLabel: 'Gợi ý:',
    tip: 'Người đọc quan trọng nhất là khách hàng tương lai. Bình tĩnh và tự tin tốt hơn tranh cãi.',
  },
  en: {
    languageLabel: 'Language',
    vietnamese: 'Tiếng Việt',
    english: 'English',
    eyebrow: 'Family review tool',
    title: 'Restaurant Review Assistant',
    intro: 'Paste the review, then write your own thoughts in Vietnamese or English. The app turns them into a calm, polished English reply.',
    reviewLabel: 'Customer review',
    reviewPlaceholder: 'Paste the customer review here...',
    characters: 'characters',
    tryExample: 'Try example',
    thoughtsLabel: 'What do you want to say?',
    thoughtsPlaceholder: 'Write in Vietnamese or English. Example: Món ăn nấu mới nên lúc đông khách có thể chờ lâu hơn...',
    toneLabel: 'Tone',
    loading: 'Writing...',
    generate: 'Write professional English reply',
    fallbackError: 'Something went wrong.',
    serverError: 'Could not contact the server. Try again.',
    outputEyebrow: 'Output',
    outputTitle: 'Public reply',
    copied: 'Copied',
    copyButton: 'Copy',
    emptyTitle: 'No response yet.',
    emptyBody: 'Your polished English reply will appear here, ready to copy.',
    tipLabel: 'Rule of thumb:',
    tip: 'future customers are the real audience. Calm confidence beats arguing.',
  },
}

const exampleReview = 'Food took way too long. I waited almost 40 minutes for lunch.'
const exampleThoughts = 'Món ăn của mình nấu mới khi khách gọi nên lúc đông có thể chờ lâu hơn. Mình muốn trả lời lịch sự và nói nhà hàng vẫn luôn cố gắng phục vụ nhanh hơn.'

export default function ReviewForm() {
  const [locale, setLocale] = useState<Locale>('vi')
  const [review, setReview] = useState('')
  const [notes, setNotes] = useState('')
  const [tone, setTone] = useState<Tone>('professional')
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const reviewCharacterCount = useMemo(() => review.length, [review])
  const thoughtsCharacterCount = useMemo(() => notes.length, [notes])
  const text = copy[locale]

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
        setError(data.error || text.fallbackError)
        return
      }

      setResponse(data.response)
    } catch {
      setError(text.serverError)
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
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">{text.eyebrow}</p>
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-zinc-900/80 p-1" aria-label={text.languageLabel}>
              {(['vi', 'en'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLocale(item)}
                  className={`min-h-11 rounded-xl px-4 text-sm font-bold transition ${locale === item ? 'bg-amber-300 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'}`}
                >
                  {item === 'vi' ? text.vietnamese : text.english}
                </button>
              ))}
            </div>
          </div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{text.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
            {text.intro}
          </p>
        </div>

        <label className="mb-2 block text-sm font-bold text-zinc-200" htmlFor="review">{text.reviewLabel}</label>
        <textarea
          id="review"
          value={review}
          onChange={(event) => setReview(event.target.value)}
          placeholder={text.reviewPlaceholder}
          className="min-h-36 w-full resize-y rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-3 leading-6 outline-none transition placeholder:text-zinc-600 focus:border-amber-300"
          maxLength={3000}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <span>{reviewCharacterCount}/3000 {text.characters}</span>
          <button type="button" onClick={useExample} className="rounded-full border border-white/10 px-3 py-2 text-zinc-400 transition hover:border-amber-300 hover:text-amber-200">
            {text.tryExample}
          </button>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-bold text-zinc-200" htmlFor="notes">{text.thoughtsLabel}</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={text.thoughtsPlaceholder}
            className="min-h-32 w-full resize-y rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-3 leading-6 outline-none transition placeholder:text-zinc-600 focus:border-amber-300"
            maxLength={1500}
          />
          <div className="mt-2 text-xs text-zinc-500">{thoughtsCharacterCount}/1500 {text.characters}</div>
        </div>

        <div className="mt-5">
          <p className="mb-3 text-sm font-bold text-zinc-200">{text.toneLabel}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {tones[locale].map((item) => (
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
          {loading ? text.loading : text.generate}
        </button>
      </div>

      <aside className="rounded-3xl border border-white/10 bg-zinc-950/85 p-4 shadow-2xl backdrop-blur sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">{text.outputEyebrow}</p>
            <h2 className="mt-2 text-2xl font-black">{text.outputTitle}</h2>
          </div>
          {response ? (
            <button onClick={copyResponse} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200">
              {copied ? text.copied : text.copyButton}
            </button>
          ) : null}
        </div>

        <div className="min-h-80 rounded-2xl border border-white/10 bg-zinc-900/80 p-4">
          {response ? (
            <p className="whitespace-pre-wrap text-base leading-7 text-zinc-100">{response}</p>
          ) : (
            <div className="flex h-full min-h-72 flex-col justify-center text-zinc-500">
              <p className="text-lg font-bold text-zinc-300">{text.emptyTitle}</p>
              <p className="mt-2 text-sm leading-6">{text.emptyBody}</p>
            </div>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">
          <strong>{text.tipLabel}</strong> {text.tip}
        </div>
      </aside>
    </section>
  )
}
