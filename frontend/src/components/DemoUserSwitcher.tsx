import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

/**
 * Dev-only: lets us simulate multiple users so per-user memory works.
 * In production this will be replaced by Cognito login.
 */
export function DemoUserSwitcher() {
  const { auth, setDemoUserId } = useAuth()
  const [value, setValue] = useState(auth.demoUserId)

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <label style={{ fontSize: 12, opacity: 0.8 }}>User</label>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="demo-user"
        style={{
          width: 160,
          padding: '6px 8px',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.15)',
          background: 'rgba(0,0,0,0.2)',
          color: 'white',
        }}
      />
      <button
        onClick={() => setDemoUserId(value)}
        style={{
          padding: '6px 10px',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.15)',
          background: 'rgba(255,255,255,0.08)',
          color: 'white',
          cursor: 'pointer',
        }}
      >
        Set
      </button>
    </div>
  )
}
