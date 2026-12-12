import React, { useState } from 'react';
import {
  CForm,
  CFormLabel,
  CFormInput,
  CFormTextarea,
  CButton,
  CAlert,
  CCol,
  CRow,
  CCard,
  CCardTitle,
  CCardBody,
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
      <CCard className="p-3 w-100 bg-light">
        <CCardTitle>Contactanos para más información</CCardTitle>

        <CCardBody>
          <CForm onSubmit={handleSubmit}>
            <CRow className="mb-3">
              <CFormLabel htmlFor="nombre">Nombre*</CFormLabel>
              <CFormInput
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                invalid={!!errors.nombre}
                className="bg-light"
              />
              {errors.nombre && (
                <div className="text-danger">{errors.nombre}</div>
              )}
            </CRow>
            <CRow className="mb-3">
              <CFormLabel htmlFor="apellido">Apellido*</CFormLabel>
              <CFormInput
                type="text"
                id="apellido"
                name="apellido"
                value={formData.apellido}
                onChange={handleChange}
                invalid={!!errors.apellido}
                className="bg-light"
              />
              {errors.apellido && (
                <div className="text-danger">{errors.apellido}</div>
              )}
            </CRow>
            <CRow className="mb-3">
              <CFormLabel htmlFor="email">Email*</CFormLabel>
              <CFormInput
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                invalid={!!errors.email}
                className="bg-light"
              />
              {errors.email && (
                <div className="text-danger">{errors.email}</div>
              )}
            </CRow>
            <CRow className="mb-3">
              <CFormLabel htmlFor="telefono">Telefono*</CFormLabel>
              <CFormInput
                type="text"
                id="telefono"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                invalid={!!errors.telefono}
                className="bg-light"
              />
              {errors.telefono && (
                <div className="text-danger">{errors.telefono}</div>
              )}
            </CRow>

            <CRow></CRow>
            <CRow className="mb-3">
              <CFormLabel htmlFor="mensaje">Consulta*</CFormLabel>
              <CFormTextarea
                id="mensaje"
                name="mensaje"
                value={formData.mensaje}
                onChange={handleChange}
                rows={4}
                invalid={!!errors.mensaje}
                className="bg-light"
              />
              {errors.mensaje && (
                <div className="text-danger">{errors.mensaje}</div>
              )}
            </CRow>
            <CRow className="mb-1 mt-3 justify-content-center">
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
        </CCardBody>
      </CCard>
      <ToastContainer position="top-right" autoClose={3000} closeOnClick />
    </>
  );
}
