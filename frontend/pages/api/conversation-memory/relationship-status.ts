import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Stub endpoint.
 * Future: back this with real conversation-memory persistence.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  return res.status(200).json({
    ok: true,
    relationshipStatus: {
      level: "new",
      label: "Getting to know",
      confidence: 0,
      notes: "Stub response (no persistence yet).",
    },
  });
}
