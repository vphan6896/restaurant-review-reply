'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (!res.ok) {
        setError('Wrong password')
        return
      }

      router.push('/')
      router.refresh()
    } catch {
      setError('Could not log in. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-3xl border border-white/10 bg-zinc-950/85 p-6 shadow-2xl backdrop-blur">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">Private tool</p>
        <h1 className="mb-2 text-2xl font-bold">Restaurant Review Assistant</h1>
        <p className="mb-6 text-sm leading-6 text-zinc-400">Enter the family password to generate review responses.</p>
        <label className="mb-2 block text-sm font-medium text-zinc-300" htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mb-3 w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 outline-none transition focus:border-amber-300" autoComplete="current-password" autoFocus />
        {error ? <p className="mb-3 text-sm text-red-300">{error}</p> : null}
        <button disabled={loading || !password} className="w-full rounded-2xl bg-amber-300 px-4 py-3 font-bold text-zinc-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50">
          {loading ? 'Checking...' : 'Enter'}
        </button>
      </form>
    </main>
  )
}
