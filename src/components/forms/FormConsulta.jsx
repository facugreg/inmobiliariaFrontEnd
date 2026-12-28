import React, { useState } from "react";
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
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from "@coreui/react";
import { ModalNecesitaLogueo } from "../modals/ModalNecesitaLogueo.jsx";
import { useAuth } from "../../hooks/usuarios.hooks.js";
import { createConsulta } from "../../api/consultas.api.js";

export function FormConsulta({idInmueble}) {
  const [formData, setFormData] = useState({
    descripcion: "",  
    respuesta: "",
  });
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const {user} = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Limpiar errores al cambiar
    if (errors[name] || errors.submit) {
      setErrors({ ...errors, [name]: "", submit: "" });
    }
  };
  
  const validateForm = () => {
    let tempErrors = {};
    if (!formData.descripcion.trim()) tempErrors.descripcion = "El mensaje es requerido.";
    return tempErrors;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.id) {
      setShowModal(true);
      return;
    }
    //validacion solo si esta logueado
    const tempErrors = validateForm();
    if (Object.keys(tempErrors).length === 0) {
      try {
        const payload = {
          descripcion: formData.descripcion,
          inmueble: Number(idInmueble),
          usuario:Number(user?.id),
          respuesta: "",
        };
        console.log('Payload a enviar:', payload);
        await createConsulta(payload);
        setErrors({});
        setSubmitSuccess(true);
        setFormData({descripcion: "" });
        setTimeout(() => setSubmitSuccess(false), 3000);
      } catch (error) {
        // Se conserva lo que escribió el usuario (no se toca formData)
        const status = error.response?.status;
        const backendMessage = error.response?.data?.message;
        if (status === 400 && backendMessage) {
          setErrors({ submit: backendMessage, rechazada: true });
        } else {
          setErrors({
            submit: backendMessage || "Error al enviar la consulta",
          });
        }
        console.error('Error:', error);
      }
    } else {
      setErrors(tempErrors);
    }
};

  return (
    <CCard className="p-3 bg-light">
      <CCardBody> 
      <CForm onSubmit={handleSubmit}>
      <CRow >
      </CRow>
      <CRow className="mb-3">
        <p>Dejanos tu opinión o dudas sobre este inmueble</p>
        <CFormTextarea
          id="descripcion"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          rows={4}
          invalid={!!errors.descripcion || !!errors.rechazada}
          className="bg-light"
        />
        {errors.descripcion && <div className="text-danger">{errors.descripcion}</div>}
      </CRow>

      {errors.submit && (
        <CAlert color={errors.rechazada ? "warning" : "danger"} className="mt-2">
          {errors.rechazada && <strong>Tu consulta no pudo publicarse. </strong>}
          {errors.submit}
        </CAlert>
      )}

      <CRow className="mb-1 mt-3 justify-content-center">
        <CButton type="submit" color="primary" style= {{maxWidth: "300px",  width: '100%' }}>
          Compartir
        </CButton>

      </CRow>

      {submitSuccess && (
        <CAlert color="success" className="mt-3">
          ¡Mensaje enviado con éxito!
        </CAlert>
      )}
      
    {/*Modal por si no inicio sesion*/}
    <ModalNecesitaLogueo  showModal={showModal} setShowModal={setShowModal} cuerpo={'Debés iniciar sesión para compartir tu opinión.'}/>
    </CForm>
    </CCardBody>
    </CCard>


  );
}