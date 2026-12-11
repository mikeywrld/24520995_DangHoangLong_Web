import { createApp } from './app.js';

async function main() {
  const app = createApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind verification server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Missing Bearer Token -> 401
    const r1 = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mimeType: 'image/png', size: 1024 }),
    });
    console.log('[1] Unauthenticated /sign -> HTTP', r1.status);

    // 2. Oversized > 5MB -> 400
    const r2 = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer uid:student-01',
      },
      body: JSON.stringify({ mimeType: 'image/png', size: 6 * 1024 * 1024 }),
    });
    console.log('[2] Oversized 6MB /sign -> HTTP', r2.status);

    // 3. Valid Presigned URL -> 200 (expiresIn: 120)
    const r3 = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer uid:student-01',
      },
      body: JSON.stringify({ mimeType: 'image/webp', size: 250_000 }),
    });
    const d3 = (await r3.json()) as { expiresIn: number; publicUrl: string };
    console.log(
      '[3] Valid /sign -> HTTP',
      r3.status,
      '| expiresIn:',
      d3.expiresIn,
      '| publicUrl:',
      d3.publicUrl
    );

    // 4. Spoofed executable pretending to be image/png -> 400 Magic-Byte Rejected
    const spoofForm = new FormData();
    spoofForm.append(
      'avatar',
      new Blob([Buffer.from('MZ\x90\x00FAKE_EXE_PAYLOAD')], { type: 'image/png' }),
      'malware.png'
    );
    const r4 = await fetch(`${baseUrl}/api/v2/media/avatar`, {
      method: 'POST',
      headers: { Authorization: 'Bearer uid:student-01' },
      body: spoofForm,
    });
    console.log('[4] Spoofed EXE as PNG /avatar -> HTTP', r4.status, await r4.text());

    // 5. Real PNG magic bytes -> 200
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const validForm = new FormData();
    validForm.append('avatar', new Blob([validPng], { type: 'image/png' }), 'ok.png');
    const r5 = await fetch(`${baseUrl}/api/v2/media/avatar`, {
      method: 'POST',
      headers: { Authorization: 'Bearer uid:student-01' },
      body: validForm,
    });
    console.log('[5] Valid PNG magic bytes /avatar -> HTTP', r5.status, await r5.text());
  } finally {
    server.close();
  }
}

void main();
