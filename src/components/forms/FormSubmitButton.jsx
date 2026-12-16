import { CButton, CSpinner } from '@coreui/react';

export default function FormSubmitButton({
  loading = false,
  loadingText = 'Guardando...',
  disabled = false,
  children,
  ...buttonProps
}) {
  return (
    <CButton
      {...buttonProps}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading && <CSpinner size="sm" className="me-2" aria-hidden="true" />}
      {loading ? loadingText : children}
    </CButton>
  );
}
