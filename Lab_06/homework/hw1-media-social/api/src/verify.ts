import { createHw1Api } from './server.js';

async function main() {
  const app = createHw1Api();
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Bind failed');
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const unauth = await fetch(`${base}/api/v2/media/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mimeType: 'image/png', size: 1024 }),
    });
    console.log('[HW1 API 1] Missing Bearer token -> HTTP', unauth.status);

    const r2 = await fetch(`${base}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer uid:24520995',
      },
      body: JSON.stringify({ mimeType: 'image/png', size: 42000 }),
    });
    const r2Data = (await r2.json()) as { expiresIn: number; publicUrl: string };
    console.log('[HW1 API 2] R2/S3 /sign -> HTTP', r2.status, '| expiresIn:', r2Data.expiresIn, '| publicUrl:', r2Data.publicUrl);

    const cld = await fetch(`${base}/api/v2/media/sign-cloudinary`, {
      method: 'POST',
      headers: { Authorization: 'Bearer uid:24520995' },
    });
    const cldData = (await cld.json()) as { folder: string; ttl: number; signature: string };
    console.log('[HW1 API 3] Cloudinary /sign-cloudinary -> HTTP', cld.status, '| folder:', cldData.folder, '| ttl:', cldData.ttl, '| sig:', cldData.signature.slice(0, 12) + '...');
  } finally {
    server.close();
  }
}

void main();
