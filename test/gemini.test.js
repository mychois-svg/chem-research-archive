import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/gemini.js';
import { ADMIN_EMAIL } from '../src/firebaseConfig.js';

const originalKey = process.env.GEMINI_API_KEY;
beforeEach(() => { process.env.GEMINI_API_KEY = 'test-server-secret'; });
afterEach(() => {
  if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalKey;
});

async function invoke(options = {}) {
  const req = { method: 'POST', headers: { authorization: 'Bearer test' },
    body: { prompt: '테스트' }, ...options };
  return handler(req, {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(body) {
      assert.ok(!JSON.stringify(body).includes('test-server-secret'));
      return { status: this.code, body };
    },
  });
}

test('status exposes configuration without the key', async () => {
  assert.equal((await invoke({ method: 'GET' })).body.configured, true);
  delete process.env.GEMINI_API_KEY;
  assert.equal((await invoke()).body.code, 'MISSING_API_KEY');
});

test('rejects missing credentials and excessive input', async () => {
  assert.equal((await invoke({ headers: {} })).status, 401);
  assert.equal((await invoke({ body: { prompt: 'x'.repeat(24001) } })).status, 400);
});

test('denies other accounts and unverified email addresses', async t => {
  for (const user of [{ email: ADMIN_EMAIL, emailVerified: false },
    { email: 'member@example.org', emailVerified: true }]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({ users: [user] }));
    assert.equal((await invoke()).status, 403);
    assert.equal(mock.mock.callCount(), 1);
    mock.mock.restore();
  }
});

test('verified admin can generate a draft and upstream errors stay private', async t => {
  let fail = false;
  const candidates = [{ content: { parts: [{ text: '제목: 예시' }] } }];
  const mock = t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.startsWith('https://identitytoolkit.googleapis.com/')) {
      return Response.json({ users: [{ email: ADMIN_EMAIL, emailVerified: true }] });
    }
    return fail ? Response.json({ error: 'test-server-secret' }, { status: 429 })
      : Response.json({ candidates });
  });
  assert.deepEqual((await invoke()).body.candidates, candidates);
  const [url, options] = mock.mock.calls[1].arguments;
  assert.ok(!url.includes('test-server-secret'));
  assert.equal(options.headers['x-goog-api-key'], 'test-server-secret');
  assert.equal(JSON.parse(options.body).contents[0].parts[0].text, '테스트');
  fail = true;
  assert.equal((await invoke()).status, 429);
});
