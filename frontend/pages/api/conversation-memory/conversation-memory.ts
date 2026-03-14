import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Stub endpoint.
 * Future: return stored conversation memory + summaries.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  return res.status(200).json({
    ok: true,
    memory: {
      summary: null,
      facts: [],
      preferences: [],
      lastUpdatedAt: null,
      notes: "Stub response (no persistence yet).",
    },
  });
}
