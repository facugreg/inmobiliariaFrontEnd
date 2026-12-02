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

const resetSchema = z
  .object({
    password: z.string().min(6, 'Mínimo 6 caracteres'),
    confirmar: z.string().min(1, 'Confirmá la contraseña'),
  })
  .refine((d) => d.password === d.confirmar, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmar'],
  });

function FormReset({ onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetSchema),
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
            <h3 className="text-center">Nueva contraseña</h3>

            <CFormLabel htmlFor="password">Contraseña nueva</CFormLabel>
            <CFormInput
              type="password"
              id="password"
              {...register('password')}
            />
            {errors.password && (
              <span className="text-danger">{errors.password.message}</span>
            )}
            <br />

            <CFormLabel htmlFor="confirmar">Confirmar contraseña</CFormLabel>
            <CFormInput
              type="password"
              id="confirmar"
              {...register('confirmar')}
            />
            {errors.confirmar && (
              <span className="text-danger">{errors.confirmar.message}</span>
            )}

            <CButton
              type="submit"
              color="primary"
              className="w-100 mt-3"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Cambiar contraseña'}
            </CButton>
          </CForm>
        </CCol>
      </CRow>
    </CContainer>
  );
}

export default FormReset;
