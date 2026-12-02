import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CContainer,
  CRow,
  CCol,
  CForm,
  CButton,
  CFormLabel,
  CFormInput,
} from '@coreui/react';
import { Link } from 'react-router-dom';

const recuperarSchema = z.object({
  email: z.string().min(1, 'Email Requerido').email('Email inválido'),
});

function FormRecuperar({ onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(recuperarSchema),
  });

  return (
    <CContainer
      fluid
      className="d-flex justify-content-center align-items-center vh-100"
    >
      <CRow className="w-100 justify-content-center">
        <CCol lg={3} md={6} sm={12} className="mx-auto">
          <CForm
            className="p-4 border rounded shadow"
            onSubmit={handleSubmit(onSubmit)}
          >
            <h3 className="text-center">Recuperar contraseña</h3>

            <CFormLabel htmlFor="email">Email</CFormLabel>
            <CFormInput type="text" id="email" {...register('email')} />
            {errors.email && (
              <span className="text-danger">{errors.email.message}</span>
            )}

            <CButton
              type="submit"
              color="primary"
              className="w-100 mt-3"
              disabled={loading}
            >
              {loading ? 'Enviando...' : 'Enviar link'}
            </CButton>

            <p className="text-center mt-3">
              <Link to="/login">Volver al login</Link>
            </p>
          </CForm>
        </CCol>
      </CRow>
    </CContainer>
  );
}

export default FormRecuperar;
