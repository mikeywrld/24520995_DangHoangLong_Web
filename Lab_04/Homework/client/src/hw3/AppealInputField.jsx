import { useId } from 'react';
import { useAppealForm } from './AppealFormContext.jsx';

export default function AppealInputField({
  name,
  label,
  type = 'text',
  placeholder = '',
  multiline = false,
}) {
  const { values, errors, touched, setFieldValue } = useAppealForm();
  // Unique ID generation & error linking (Slide 25)
  const id = useId();
  const errorId = `${id}-error`;
  const error = touched[name] ? errors[name] : undefined;

  const sharedProps = {
    id,
    name,
    value: values[name] ?? '',
    placeholder,
    onChange: (e) => setFieldValue(name, e.target.value),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    className: error ? 'field-input has-error' : 'field-input',
  };

  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {multiline ? (
        <textarea {...sharedProps} rows={3} />
      ) : (
        <input {...sharedProps} type={type} />
      )}
      {error && (
        <span id={errorId} role="alert" className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
