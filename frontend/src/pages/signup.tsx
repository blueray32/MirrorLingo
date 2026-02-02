import React, { useState } from 'react'
import Head from 'next/head'
import Layout from '../components/Layout'
import { signUp } from '../services/cognitoAuth'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const configured =
    !!process.env.NEXT_PUBLIC_USER_POOL_ID &&
    !!process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID &&
    !process.env.NEXT_PUBLIC_USER_POOL_ID.includes('your-user-pool')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signUp(email.trim(), password)
      setDone(true)
    } catch (err: any) {
      setError(err?.message || 'Sign up failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Head>
        <title>Sign up - MirrorLingo</title>
      </Head>

      <div style={{ maxWidth: 520, margin: '40px auto', padding: 20 }}>
        <h1 style={{ color: 'white' }}>Create account</h1>

        {!configured && (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: 'white' }}>
            Cognito isn’t configured yet.
          </div>
        )}

        {done ? (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(34,197,94,0.12)', color: 'white' }}>
            Account created. Check your email for the verification code, then go to:
            <div style={{ marginTop: 8 }}>
              <a href={`/confirm?email=${encodeURIComponent(email)}`} style={{ color: '#a5b4fc' }}>
                Confirm your account
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: 10 }}>
            <label style={{ color: 'white' }}>
              Email
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(0,0,0,0.2)',
                  color: 'white',
                }}
              />
            </label>
            <label style={{ color: 'white' }}>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(0,0,0,0.2)',
                  color: 'white',
                }}
              />
            </label>

            {error && (
              <div style={{ color: '#fecaca', background: 'rgba(239,68,68,0.12)', padding: 10, borderRadius: 10 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !configured}
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.15)',
                background: configured ? 'rgba(99,102,241,0.9)' : 'rgba(255,255,255,0.08)',
                color: 'white',
                cursor: configured ? 'pointer' : 'not-allowed',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Creating…' : 'Create account'}
            </button>

            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
              Already have an account? <a href="/login" style={{ color: '#a5b4fc' }}>Log in</a>
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}
