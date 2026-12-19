import { CContainer } from '@coreui/react';
import { useState } from 'react';
import CardssComprarAlquilar from '../../components/cards/CardssComprarAlquilar.jsx';
import { FiltrosInmuebles } from '../../components/FiltrosInmuebles.jsx';
import useInmuebles from '../admin/inmueble/getInmuebles.jsx';
import { Paginacion } from '../../components/Paginacion.jsx';
import '../../styles/ComprarAlquilar.css';

export function ComprarAlquilar() {
  // Filtros ya aplicados (los que se están editando viven dentro de FiltrosInmuebles)
  const [filtros, setFiltros] = useState({});
  const [paginaActual, setPaginaActual] = useState(1);
  const inmueblesPorPagina = 6;

  const { inmuebles, isLoading, isError, error } = useInmuebles({
    ...filtros,
    soloPublicados: true,
  });

  // Con filtros nuevos se vuelve a la primera página
  const handleAplicarFiltros = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setPaginaActual(1);
  };

  // Filtrá los inmuebles para la página actual
  const inicio = (paginaActual - 1) * inmueblesPorPagina;
  const fin = inicio + inmueblesPorPagina;
  const inmueblesPagina = inmuebles.slice(inicio, fin);

  // Calculá el total de páginas
  const totalPaginas = Math.ceil(inmuebles.length / inmueblesPorPagina);

  // Handler para cambiar de página
  const handleCambiarPagina = (nuevaPagina) => {
    setPaginaActual(nuevaPagina);
  };

  return (
    <section className="hu-properties">
      <CContainer fluid className="hu-properties__container">
        <div className="hu-properties__content">
          <h1 className="hu-properties__title">Propiedades</h1>
          <FiltrosInmuebles onAplicar={handleAplicarFiltros} />

          {/* Aca van las cards de los inmuebles */}
          <div className="mt-4">
            {/* El estado de carga y el error se muestran acá abajo, así el panel de filtros no desaparece */}
            {isLoading && <p>Cargando Inmuebles...</p>}
            {isError && <p>Error al cargar inmuebles: {error.message}</p>}
            {!isLoading && !isError && inmuebles.length === 0 && (
              <p>No se encontraron inmuebles con esos filtros.</p>
            )}
            {!isLoading && !isError && inmuebles.length > 0 && (
              <CardssComprarAlquilar inmuebles={inmueblesPagina} />
            )}
          </div>

          <div className="mt-4 mb-2">
            <Paginacion
              paginaActual={paginaActual}
              totalPaginas={totalPaginas}
              onCambiarPagina={handleCambiarPagina}
            />
          </div>
        </div>
      </CContainer>
    </section>
  );
}