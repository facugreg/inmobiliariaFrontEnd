import {
  CRow,
  CCard,
  CCol,
  CImage,
  CCardBody,
  CButton,
  CCarousel,
  CCarouselItem,
} from '@coreui/react';
import casa from '../../assets/casa.jpg';
import CIcon from '@coreui/icons-react';
import { cilBorderOuter, cilCalendar, cilCash, cilList } from '@coreui/icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormSolicitudVista from '../forms/FormSolicitudVisita';
import { ModalNecesitaLogueo } from '../modals/ModalNecesitaLogueo.jsx';
import { useAuth } from '../../hooks/usuarios.hooks.js';

export function CardComprarAlquilar({
  inmueble,
  medios = [],
  mediosError = false,
}) {
  //useStates
  const [modalVisible, setModalVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();
  const { user } = useAuth();

  const handleVerMas = () => {
    navigate(`/uninmueble/${inmueble.id}`);
  };
  const handleSolicitarVisita = () => {
    if (!user?.id) {
      setShowModal(true);
      return;
    }

    setModalVisible(true);
  };

  function calcularAntiguedad(fechaConstruccion) {
    if (!fechaConstruccion) return 'N/A';
    const anio = new Date(fechaConstruccion).getFullYear();
    if (Number.isNaN(anio)) return 'N/A';
    const antiguedad = new Date().getFullYear() - anio;
    return `${antiguedad} años`;
  }

  const imagenes = medios.filter((medio) => medio.mediaType !== 'video');

  return (
    <>
      <CCard className="hu-property-card">
        <CRow className="g-0 h-100">
          {/* Imagen a la izquierda */}
          <CCol xs={12} md={4} className="hu-property-card__media">
            <CCarousel
              controls={imagenes.length > 1}
              indicators={imagenes.length > 1}
              interval={false}
              className="h-100"
            >
              {imagenes.length > 0 ? (
                imagenes.map((imagen) => (
                  <CCarouselItem
                    key={imagen.id}
                    className="hu-property-card__carousel-item"
                  >
                    <CImage
                      src={imagen.url}
                      alt={`Imagen de ${inmueble.tipo || 'inmueble'}`}
                      className="hu-property-card__image"
                      onClick={handleVerMas}
                    />
                  </CCarouselItem>
                ))
              ) : (
                <CCarouselItem className="hu-property-card__carousel-item">
                  <CImage
                    src={casa}
                    alt={
                      mediosError
                        ? 'No se pudieron cargar las imágenes del inmueble'
                        : 'Inmueble sin imágenes disponibles'
                    }
                    className="hu-property-card__image"
                    onClick={handleVerMas}
                  />
                  {mediosError && (
                    <span className="hu-property-card__media-error">
                      No se pudieron cargar las imágenes
                    </span>
                  )}
                </CCarouselItem>
              )}
            </CCarousel>
          </CCol>
          {/* Contenido a la derecha */}
          <CCol xs={12} md={8}>
            <CCardBody className="hu-property-card__body d-flex flex-column">
              <div className="hu-property-card__details">
                <h3 className="hu-property-card__price fw-bold">
                  $ {inmueble.precioDolar}
                </h3>
                {inmueble.precioExpensas > 0 && (
                  <p className="hu-property-card__expensas mb-1">
                    <CIcon icon={cilCash} className="me-2 text-primary" />
                    <strong>Expensas:</strong> $ {inmueble.precioExpensas}
                  </p>
                )}
                <p className="hu-property-card__address mb-2 text-break">
                  <strong className="text-uppercase">{inmueble.tipo}</strong> en{' '}
                  <strong>
                    {inmueble.direccionCalle} {inmueble.direccionNumero}
                    {inmueble.localidad?.nombre
                      ? `, ${inmueble.localidad.nombre}`
                      : ''}
                    {inmueble.localidad?.provincia
                      ? `, ${inmueble.localidad.provincia}`
                      : ''}
                  </strong>
                </p>
                <p className="hu-property-card__features mb-2">
                  <CIcon
                    icon={cilBorderOuter}
                    className="me-2 text-primary"
                  />
                  <strong>Metros²:</strong> {inmueble.mtrs ?? 'N/D'}
                  <CIcon
                    icon={cilCalendar}
                    className="ms-4 me-2 text-primary"
                  />
                  <strong>Antigüedad:</strong>{' '}
                  {calcularAntiguedad(inmueble.fechaConstruccion)}
                </p>
                <p className="hu-property-card__description mb-2">
                  {inmueble.descripcion || 'Sin descripción disponible'}
                </p>
                {inmueble.requisitos && (
                  <small className="hu-property-card__requirements text-muted">
                    <CIcon icon={cilList} className="me-2 text-primary" />
                    <strong>Requisitos:</strong> {inmueble.requisitos}
                  </small>
                )}
              </div>
              <CRow className="hu-property-card__actions mt-auto">
                <CCol xs={6} className="d-flex justify-content-center">
                  <CButton
                    color="primary"
                    onClick={handleSolicitarVisita}
                    className="w-100"
                  >
                    Solicitar visita
                  </CButton>
                </CCol>
                <CCol xs={6} className="d-flex justify-content-center">
                  <CButton
                    color="primary"
                    className="w-100"
                    onClick={handleVerMas}
                  >
                    Ver mas
                  </CButton>
                </CCol>
              </CRow>
            </CCardBody>
          </CCol>
        </CRow>
      </CCard>
      <FormSolicitudVista
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        idInmueble={inmueble.id}
        initialData={null}
      />
      <ModalNecesitaLogueo
        showModal={showModal}
        setShowModal={setShowModal}
        cuerpo="Debés iniciar sesión para solicitar una visita."
      />
    </>
  );
}
