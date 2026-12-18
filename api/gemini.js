import { ADMIN_EMAIL, firebaseConfig } from '../src/firebaseConfig.js';
import { DEFAULT_MODEL, requestGemini } from '../src/geminiConfig.js';

async function isAdmin(idToken) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!response.ok) return false;
  const [user] = (await response.json()).users || [];
  return user?.emailVerified === true && !user.disabled &&
    user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  if (req.method === 'GET') return res.status(200).json({ configured: !!key, model });
  if (req.method !== 'POST') return res.status(405).json({});
  if (!key) return res.status(503).json({ code: 'MISSING_API_KEY' });
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return res.status(401).json({ code: 'AUTH_REQUIRED' });
  const prompt = req.body?.prompt;
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 24000) {
    return res.status(400).json({ code: 'INVALID_PROMPT' });
  }
  try {
    if (!(await isAdmin(token))) return res.status(403).json({ code: 'AUTH_REQUIRED' });
    const response = await requestGemini(key, model, prompt);
    if (!response.ok) return res.status(response.status).json({ code: 'UPSTREAM_ERROR' });
    const { candidates } = await response.json();
    return res.status(200).json({ candidates, model });
  } catch {
    return res.status(502).json({});
  }
}
