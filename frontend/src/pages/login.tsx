import React, { useState } from 'react'
import Head from 'next/head'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { auth, signIn, signOut } = useAuth()
  const [username, setUsername] = useState(auth.username || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const configured =
    !!process.env.NEXT_PUBLIC_USER_POOL_ID &&
    !!process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID &&
    !process.env.NEXT_PUBLIC_USER_POOL_ID.includes('your-user-pool')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signIn(username, password)
      setPassword('')
    } catch (err: any) {
      setError(err?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Head>
        <title>Login - MirrorLingo</title>
      </Head>

      <div style={{ maxWidth: 520, margin: '40px auto', padding: 20 }}>
        <h1 style={{ color: 'white' }}>Login</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>
          Production auth uses Cognito. Until Cognito is configured, use the “User” selector in the
          nav (dev mode).
        </p>

        {!configured && (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: 'white' }}>
            Cognito isn’t configured yet. Set:
            <ul>
              <li>NEXT_PUBLIC_USER_POOL_ID</li>
              <li>NEXT_PUBLIC_USER_POOL_CLIENT_ID</li>
            </ul>
          </div>
        )}

        <div style={{ height: 16 }} />

        {auth.idToken ? (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: 'white' }}>
            <div>
              Logged in as <strong>{auth.username || 'user'}</strong>
            </div>
            <div style={{ marginTop: 12 }}>
              <button
                onClick={() => signOut()}
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.08)',
                  color: 'white',
                  cursor: 'pointer',
                }}
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: 10 }}>
            <label style={{ color: 'white' }}>
              Email / Username
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
              />
            </label>
            <label style={{ color: 'white' }}>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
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
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
      </div>
    </Layout>
  )
}
