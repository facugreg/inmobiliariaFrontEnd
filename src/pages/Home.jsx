import '@coreui/coreui/dist/css/coreui.min.css';
import '../styles/Home.css';
import im from '../assets/im.png';
import { useNavigate } from 'react-router-dom';
import { CContainer, CRow, CCol, CButton } from '@coreui/react';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="hu-page">
      {/* ---------- HERO ---------- */}
      <section
        className="hu-hero"
        style={{ backgroundImage: `url(${im})` }}
        aria-label="Portada"
      >
        <CContainer className="hu-hero__content">
          <h1 className="hu-hero__title">
            <span>Un nuevo lugar</span>
            <span>Una nueva historia</span>
          </h1>
          <CButton
            color="light"
            size="lg"
            className="hu-btn"
            onClick={() => navigate('/propiedades')}
          >
            Ver propiedades
          </CButton>
        </CContainer>
      </section>

      {/* ---------- ACERCA DE NOSOTROS ---------- */}
      <section className="hu-about">
        <CContainer>
          <CRow className="gy-4">
            <CCol md={5}>
              <h2 className="hu-about__title">¿Quiénes somos?</h2>
            </CCol>
            <CCol md={7}>
              <p className="hu-about__lead">
                Somos <strong>Hogar Urbano Servicios Inmobiliarios</strong> y hace 5 años
                trabajamos con un claro objetivo: brindarle a todos y cada uno de nuestros
                clientes un servicio integral de asesoramiento en materia de operaciones
                inmobiliarias con la intención de que éstas sean sólidas, rentables y con
                proyección de futuro.
              </p>
              <p className="hu-about__text">
                Sabemos que los grandes proyectos se alcanzan solo con un buen trabajo en
                equipo. Bienvenido a ser parte de nuestra amplia red de profesionales y
                amigos que hacemos de esta experiencia algo más que un negocio inmobiliario.
              </p>
              <p className="hu-about__slogan">«Juntos hacemos la diferencia»</p>
            </CCol>
          </CRow>
        </CContainer>
      </section>

      {/* ---------- ¿POR QUÉ ELEGIRNOS? ---------- */}
      <section className="hu-why">
        <CContainer>
          <h2 className="hu-why__title">¿Por qué elegirnos?</h2>
          <p className="hu-why__subtitle">
            Te acompañamos en el proceso de tu inversión inmobiliaria
          </p>

          <CRow>
            <CCol md={4} className="hu-why__item">
              <h3>Te asesoramos en tu elección</h3>
              <p>
                Atendemos tu consulta, te ayudamos a encontrar lo que buscás ¡Queremos que
                disfrutes todo el proceso de búsqueda y concreción!
              </p>
            </CCol>
            <CCol md={4} className="hu-why__item">
              <h3>Te acompañamos en el proceso</h3>
              <p>
                Te cuidamos en aspectos legales, te asesoramos en el mercado, te acompañamos
                desde el inicio hasta la posventa.
              </p>
            </CCol>
            <CCol md={4} className="hu-why__item">
              <h3>Seguimos con vos</h3>
              <p>
                Administramos tu inmueble con nuestros departamentos de alquiler anual y
                temporario y administración de consorcio para cuidar tu inversión.
              </p>
            </CCol>
          </CRow>

          <div className="hu-why__cta">
            <CButton
              color="light"
              variant="outline"
              className="hu-btn"
              onClick={() => navigate('/propiedades')}
            >
              Ver todas las propiedades
            </CButton>
          </div>
        </CContainer>
      </section>
    </div>
  );
};

export default Home;