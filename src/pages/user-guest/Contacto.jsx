import '../../styles/Contacto.css';
import { CContainer, CCol, CRow } from '@coreui/react';
import { FormContacto } from '../../components/forms/FormContacto.jsx';
import { CardContacto } from '../../components/cards/CardContacto.jsx';

export const Contacto = () => {
  return (
    <section className="hu-contact">
      <CContainer>
        <h1 className="hu-contact__title">Contacto</h1>
        {/* lg en adelante: datos a la izquierda y form a la derecha.
            Debajo de lg: se apilan, primero los datos y después el form. */}
        <CRow className="gy-5">
          <CCol lg={5}>
            <CardContacto />
          </CCol>
          <CCol lg={7}>
            <FormContacto />
          </CCol>
        </CRow>
      </CContainer>
    </section>
  );
};