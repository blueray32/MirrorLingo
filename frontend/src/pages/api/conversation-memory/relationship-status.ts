import type { NextApiRequest, NextApiResponse } from 'next'

function backendBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL || 'http://backend:3002'
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const url = `${backendBaseUrl()}/api/conversation-memory/relationship-status`

  const userId = (req.headers['x-user-id'] as string) || (req.cookies?.userId as string) || process.env.DEMO_USER_ID || 'demo-user'

  const upstream = await fetch(url, {
    method: 'GET',
    headers: {
      // pass-through auth/dev identity
      ...(req.headers.authorization ? { authorization: String(req.headers.authorization) } : {}),
      'x-user-id': userId,
    },
  })

  const text = await upstream.text()
  res.status(upstream.status)
  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json')
  return res.send(text)
}
