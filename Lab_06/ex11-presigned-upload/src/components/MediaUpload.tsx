import { useId, useState, type ChangeEvent } from 'react';
import { z } from 'zod';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB ceiling (Slide 10, 12, 24)

const SignResponseSchema = z.object({
  uploadUrl: z.string().url(),
  publicUrl: z.string().url(),
  expiresIn: z.number().max(300),
});

type PipelineStep = 'idle' | 'signing' | 'uploading' | 'persisting' | 'done' | 'error';

interface MediaUploadProps {
  apiBaseUrl?: string;
  getIdToken?: () => Promise<string>;
}

export function MediaUpload({
  apiBaseUrl = '',
  getIdToken = async () => 'demo-firebase-id-token',
}: MediaUploadProps) {
  const fileInputId = useId();
  const [step, setStep] = useState<PipelineStep>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const runDirectUpload = async (file: File) => {
    setError(null);
    setPublicUrl(null);
    setProgress(0);
    setSelectedName(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);

    // Client-side Two-Tier Verification Guard (Slide 24)
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
      setStep('error');
      setError(`Unsupported MIME type "${file.type}". Allowed: JPEG, PNG, WebP.`);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStep('error');
      setError('File exceeds 5MB limit.');
      return;
    }

    try {
      // STEP 1: Request short-lived Presigned URL from Express 5
      setStep('signing');
      setProgress(20);
      const idToken = await getIdToken();

      let signed: z.infer<typeof SignResponseSchema>;
      if (apiBaseUrl) {
        const signRes = await fetch(`${apiBaseUrl}/api/v2/media/sign`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ mimeType: file.type, size: file.size }),
        });
        if (!signRes.ok) {
          throw new Error(`Signing failed with HTTP ${signRes.status}`);
        }
        signed = SignResponseSchema.parse(await signRes.json());
      } else {
        // Offline demo simulation when backend API is not attached
        await new Promise((r) => setTimeout(r, 250));
        const ext = file.type.split('/')[1] ?? 'png';
        signed = SignResponseSchema.parse({
          uploadUrl: `https://r2-presigned.example.com/evidence/uid123/${Date.now()}.${ext}?X-Amz-Expires=120`,
          publicUrl: `https://cdn.s3t-lab6.uit.edu.vn/evidence/uid123/${Date.now()}.${ext}`,
          expiresIn: 120,
        });
      }

      // STEP 2: Direct Binary PUT to Cloudflare R2 / AWS S3 (bypassing Node RAM)
      setStep('uploading');
      setProgress(65);
      if (apiBaseUrl) {
        const putRes = await fetch(signed.uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        });
        if (!putRes.ok) {
          throw new Error(`Direct object PUT failed with HTTP ${putRes.status}`);
        }
      } else {
        await new Promise((r) => setTimeout(r, 300));
      }

      // STEP 3: Persist lightweight CDN URL + metadata JSON to Express 5 / MongoDB
      setStep('persisting');
      setProgress(90);
      if (apiBaseUrl) {
        const postRes = await fetch(`${apiBaseUrl}/api/v2/posts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            caption: `Uploaded ${file.name}`,
            mediaUrl: signed.publicUrl,
          }),
        });
        if (!postRes.ok) {
          throw new Error(`Metadata save failed with HTTP ${postRes.status}`);
        }
      } else {
        await new Promise((r) => setTimeout(r, 200));
      }

      setProgress(100);
      setPublicUrl(signed.publicUrl);
      setStep('done');
    } catch (err: unknown) {
      setStep('error');
      setError(err instanceof Error ? err.message : 'Upload pipeline failed.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void runDirectUpload(file);
  };

  const handleSampleUpload = () => {
    const sampleBlob = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], {
      type: 'image/png',
    });
    const sampleFile = new File([sampleBlob], 'evidence-frame.png', {
      type: 'image/png',
    });
    void runDirectUpload(sampleFile);
  };

  return (
    <section className="card" aria-labelledby="upload-heading">
      <h2 id="upload-heading">3-Step Presigned Direct Upload (Zero GridFS)</h2>
      <div className="upload-controls">
        <label htmlFor={fileInputId} className="file-label">
          Select Verified Evidence (JPEG / PNG / WebP, max 5MB)
        </label>
        <input
          id={fileInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={step === 'signing' || step === 'uploading' || step === 'persisting'}
        />
        <button
          type="button"
          className="btn-primary"
          onClick={handleSampleUpload}
          disabled={step === 'signing' || step === 'uploading' || step === 'persisting'}
        >
          Run 3-Step Sample PNG Upload
        </button>
      </div>

      <ol className="pipeline-steps">
        <li className={progress >= 20 ? 'active' : ''}>
          <strong>1. Pre-Signed Request:</strong> POST /api/v2/media/sign (MIME + size, TTL &le; 120s)
        </li>
        <li className={progress >= 65 ? 'active' : ''}>
          <strong>2. Direct Binary PUT:</strong> Client &rarr; Cloudflare R2 / S3 (0 bytes in Node RAM)
        </li>
        <li className={progress >= 90 ? 'active' : ''}>
          <strong>3. Metadata Persistence:</strong> POST /api/v2/posts (immutable CDN URL only)
        </li>
      </ol>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Direct media upload progress"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {selectedName && <p className="muted">File: {selectedName} — Status: {step}</p>}
      {publicUrl && (
        <p className="ok" role="status">
          CDN Pointer Saved: <code>{publicUrl}</code>
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
