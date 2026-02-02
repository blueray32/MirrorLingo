import React, { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { confirmSignUp } from '../services/cognitoAuth'

export default function ConfirmPage() {
  const router = useRouter()
  const emailFromQuery = typeof router.query.email === 'string' ? router.query.email : ''

  const [email, setEmail] = useState(emailFromQuery)
  const [code, setCode] = useState('')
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
      await confirmSignUp(email.trim(), code.trim())
      setDone(true)
    } catch (err: any) {
      setError(err?.message || 'Confirmation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Head>
        <title>Confirm account - MirrorLingo</title>
      </Head>

      <div style={{ maxWidth: 520, margin: '40px auto', padding: 20 }}>
        <h1 style={{ color: 'white' }}>Confirm your account</h1>

        {!configured && (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: 'white' }}>
            Cognito isn’t configured yet.
          </div>
        )}

        {done ? (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(34,197,94,0.12)', color: 'white' }}>
            Confirmed. You can now <a href="/login" style={{ color: '#a5b4fc' }}>log in</a>.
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
              Verification code
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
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
              {loading ? 'Confirming…' : 'Confirm'}
            </button>

            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
              Need a code? Try signing up again at <a href="/signup" style={{ color: '#a5b4fc' }}>/signup</a>
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}
