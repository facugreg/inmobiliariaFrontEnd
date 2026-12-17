import React, { useState } from 'react';
import {
  CForm,
  CFormLabel,
  CFormInput,
  CFormTextarea,
  CButton,
  CCol,
  CRow,
  CCard,
} from '@coreui/react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';

export function FormContacto() {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    mensaje: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Limpiar errores al cambiar
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.nombre.trim()) tempErrors.nombre = 'El nombre es requerido.';
    if (!formData.apellido.trim())
      tempErrors.apellido = 'El apellido es requerido.';
    if (!formData.email.trim()) {
      tempErrors.email = 'El email es requerido.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'El email no es válido.';
    }
    if (!formData.telefono.trim())
      tempErrors.telefono = 'El telefono es requerido.';
    if (!formData.mensaje.trim())
      tempErrors.mensaje = 'El mensaje es requerido.';
    return tempErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const tempErrors = validateForm();
    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    setLoading(true);

    try {
      await axios.post('http://localhost:3000/api/contacto', formData);
      toast.success('¡Mensaje enviado! Te mandamos una confirmación por mail.');
      setFormData({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        mensaje: '',
      });
    } catch {
      toast.error(
        'No se pudo enviar el mensaje. Intentá de nuevo en unos minutos.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <CCard className="hu-form">
        <h2 className="hu-section-title">Contactanos para más información</h2>

        <CForm onSubmit={handleSubmit} noValidate>
          {/* Nombre/apellido y email/teléfono: de a dos desde md, apilados en sm */}
          <CRow className="gy-3 mb-3">
            <CCol md={6}>
              <CFormLabel htmlFor="nombre">Nombre*</CFormLabel>
              <CFormInput
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                invalid={!!errors.nombre}
              />
              {errors.nombre && (
                <div className="text-danger">{errors.nombre}</div>
              )}
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="apellido">Apellido*</CFormLabel>
              <CFormInput
                type="text"
                id="apellido"
                name="apellido"
                value={formData.apellido}
                onChange={handleChange}
                invalid={!!errors.apellido}
              />
              {errors.apellido && (
                <div className="text-danger">{errors.apellido}</div>
              )}
            </CCol>
          </CRow>

          <CRow className="gy-3 mb-3">
            <CCol md={6}>
              <CFormLabel htmlFor="email">Email*</CFormLabel>
              <CFormInput
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                invalid={!!errors.email}
              />
              {errors.email && (
                <div className="text-danger">{errors.email}</div>
              )}
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="telefono">Telefono*</CFormLabel>
              <CFormInput
                type="text"
                id="telefono"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                invalid={!!errors.telefono}
              />
              {errors.telefono && (
                <div className="text-danger">{errors.telefono}</div>
              )}
            </CCol>
          </CRow>

          <div className="mb-3">
            <CFormLabel htmlFor="mensaje">Consulta*</CFormLabel>
            <CFormTextarea
              id="mensaje"
              name="mensaje"
              value={formData.mensaje}
              onChange={handleChange}
              rows={5}
              invalid={!!errors.mensaje}
            />
            {errors.mensaje && (
              <div className="text-danger">{errors.mensaje}</div>
            )}
          </div>

          <p className="hu-form__nota">* Datos obligatorios</p>

          <CRow className="mb-1 justify-content-center">
            <CButton
              type="submit"
              color="primary"
              disabled={loading}
              style={{ maxWidth: '300px', width: '100%' }}
            >
              {loading ? 'Enviando...' : 'Enviar'}
            </CButton>
          </CRow>
        </CForm>
      </CCard>
      <ToastContainer position="top-right" autoClose={3000} closeOnClick />
    </>
  );
}