import {
  cibGmail,
  cilClock,
  cilHome,
  cilPhone,
  cibInstagram,
  cibFacebook,
  cibTwitter,
} from '@coreui/icons';
import CIcon from '@coreui/icons-react';
import { CCard, CButton } from '@coreui/react';

export function CardContacto() {
  return (
    <CCard className="hu-info">
      <h2 className="hu-section-title">Datos de contacto</h2>
      <dl className="hu-info__rows">
        <div>
          <dt>
            <CIcon icon={cilPhone} />
            Teléfono:
          </dt>
          <dd>(123) 456-7890</dd>
        </div>
        <div>
          <dt>
            <CIcon icon={cibGmail} />
            Email:
          </dt>
          <dd>inmobiliaria803@gmail.com</dd>
        </div>
        <div>
          <dt>
            <CIcon icon={cilHome} />
            Dirección:
          </dt>
          <dd>Calle Falsa 123, Ciudad, País</dd>
        </div>
      </dl>

      <h2 className="hu-section-title">Horarios de atención</h2>
      <dl className="hu-info__rows">
        <div>
          <dt>
            <CIcon icon={cilClock} />
            Lunes a Viernes:
          </dt>
          <dd>9:00 AM - 6:00 PM</dd>
        </div>
        <div>
          <dt>
            <CIcon icon={cilClock} />
            Sábados:
          </dt>
          <dd>10:00 AM - 2:00 PM</dd>
        </div>
        <div>
          <dt>
            <CIcon icon={cilClock} />
            Domingos:
          </dt>
          <dd>Cerrado</dd>
        </div>
      </dl>

      <div className="hu-info__social">
        <CButton aria-label="Instagram">
          <CIcon size="xl" icon={cibInstagram} />
        </CButton>
        <CButton aria-label="Facebook">
          <CIcon size="xl" icon={cibFacebook} />
        </CButton>
        <CButton aria-label="Twitter">
          <CIcon size="xl" icon={cibTwitter} />
        </CButton>
      </div>
    </CCard>
  );
}