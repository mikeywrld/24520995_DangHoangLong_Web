import { createContext, useContext, useMemo, useState } from 'react';

export const AppealFormContext = createContext(null);

export function validateAppeal(values) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!values.appellantName.trim()) {
    errors.appellantName = 'Appellant or team representative name is required.';
  } else if (values.appellantName.trim().length < 3) {
    errors.appellantName = 'Name must be at least 3 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Official contact email is required.';
  } else if (!emailRegex.test(values.email.trim())) {
    errors.email = 'Enter a valid email address (e.g., counsel@esports.vn).';
  }

  // Cross-field synchronous validation (Slide 28) — zero useEffect!
  if (!values.confirmEmail.trim()) {
    errors.confirmEmail = 'Please confirm your contact email.';
  } else if (values.confirmEmail.trim() !== values.email.trim()) {
    errors.confirmEmail = 'Confirmation email must match official contact email.';
  }

  if (!values.evidenceUrl.trim()) {
    errors.evidenceUrl = 'HTTPS evidence archive URL is required.';
  } else if (!values.evidenceUrl.trim().startsWith('https://')) {
    errors.evidenceUrl = 'Evidence URL must use https:// protocol.';
  }

  if (!values.summary.trim()) {
    errors.summary = 'Appeal grounds summary is required.';
  } else if (values.summary.trim().length < 20) {
    errors.summary = `Summary must be at least 20 characters (${values.summary.trim().length}/20).`;
  }

  return errors;
}

export function AppealFormProvider({ initialValues, onValidSubmit, children }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submittedSnapshot, setSubmittedSnapshot] = useState(null);
  const [serverReceipt, setServerReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Synchronous derived validation during render — zero useEffect waterfalls (Slide 24)
  const errors = useMemo(() => validateAppeal(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const setFieldValue = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      appellantName: true,
      email: true,
      confirmEmail: true,
      evidenceUrl: true,
      summary: true,
    });
    if (!isValid) return;

    setSubmitting(true);
    try {
      const receipt = await onValidSubmit(values);
      setSubmittedSnapshot({ ...values });
      setServerReceipt(receipt);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppealFormContext.Provider
      value={{
        values,
        errors,
        touched,
        isValid,
        submitting,
        submittedSnapshot,
        serverReceipt,
        setFieldValue,
        handleSubmit,
      }}
    >
      {children}
    </AppealFormContext.Provider>
  );
}

export function useAppealForm() {
  const ctx = useContext(AppealFormContext);
  if (!ctx) {
    throw new Error('useAppealForm must be used inside AppealFormProvider');
  }
  return ctx;
}
