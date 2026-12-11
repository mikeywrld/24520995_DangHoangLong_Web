import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  SignInSchema,
  SignUpSchema,
  type AuthFieldErrors,
  type SignInPayload,
  type SignUpPayload,
} from '../schemas/auth';

export type AuthDialogMode = 'signin' | 'signup';

interface AuthDialogProps {
  open: boolean;
  mode: AuthDialogMode;
  onClose: () => void;
  onSwitchMode: (mode: AuthDialogMode) => void;
  onSignIn: (payload: SignInPayload) => Promise<void>;
  onSignUp: (payload: SignUpPayload) => Promise<void>;
}

export function AuthDialog({
  open,
  mode,
  onClose,
  onSwitchMode,
  onSignIn,
  onSignUp,
}: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Accessible unique IDs bound to <label htmlFor={...}>
  const titleId = useId();
  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const resetErrors = () => {
    setFieldErrors({});
    setFormError(null);
  };

  // Standardized native form onSubmit handler (replaces fragile button onClick)
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetErrors();

    if (mode === 'signup') {
      const parsed = SignUpSchema.safeParse({ username, email, password });
      if (!parsed.success) {
        const flattened = parsed.error.flatten().fieldErrors;
        setFieldErrors({
          username: flattened.username?.[0],
          email: flattened.email?.[0],
          password: flattened.password?.[0],
        });
        return;
      }

      setSubmitting(true);
      try {
        await onSignUp(parsed.data);
        setUsername('');
        setEmail('');
        setPassword('');
        onClose();
      } catch (err: unknown) {
        setFormError(
          err instanceof Error ? err.message : 'Sign-up failed. Please try again.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = SignInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flattened.email?.[0],
        password: flattened.password?.[0],
      });
      return;
    }

    setSubmitting(true);
    try {
      await onSignIn(parsed.data);
      setEmail('');
      setPassword('');
      onClose();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : 'Sign-in failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-header">
        <h2 id={titleId}>
          {mode === 'signup' ? 'Create Account' : 'Sign In'}
        </h2>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close authentication dialog"
        >
          ✕
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {mode === 'signup' && (
          <div className="form-field">
            <label htmlFor={usernameId}>Username</label>
            <input
              id={usernameId}
              name="username"
              type="text"
              autoComplete="username"
              placeholder="e.g. s3t_engineer"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={
                fieldErrors.username ? `${usernameId}-error` : undefined
              }
            />
            {fieldErrors.username && (
              <p id={`${usernameId}-error`} className="field-error" role="alert">
                {fieldErrors.username}
              </p>
            )}
          </div>
        )}

        <div className="form-field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@uit.edu.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? `${emailId}-error` : undefined
            }
          />
          {fieldErrors.email && (
            <p id={`${emailId}-error`} className="field-error" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={passwordId}>Password</label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete={
              mode === 'signup' ? 'new-password' : 'current-password'
            }
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? `${passwordId}-error` : undefined
            }
          />
          {fieldErrors.password && (
            <p id={`${passwordId}-error`} className="field-error" role="alert">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {formError && (
          <div className="form-error" role="alert">
            {formError}
          </div>
        )}

        <div className="dialog-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? 'Processing...'
              : mode === 'signup'
                ? 'Create Account'
                : 'Sign In'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              resetErrors();
              onSwitchMode(mode === 'signup' ? 'signin' : 'signup');
            }}
          >
            {mode === 'signup'
              ? 'Already have an account? Sign In'
              : 'Need an account? Sign Up'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
