import { useMemo, useState } from 'react';
import {
  CBadge,
  CButton,
  CCol,
  CCollapse,
  CFormFeedback,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CRow,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilFilter } from '@coreui/icons';
import { ComboBox } from './ComboBox.jsx';
import { useLocalidades } from '../hooks/localidades.hooks.js';
import { useCalles } from '../hooks/calles.hooks.js';
import { useTipoServicios } from '../hooks/tipoServicio.hooks.js';

const FILTROS_VACIOS = {
  localidad: '',
  calle: '',
  tipo: '',
  tipoServicio: '',
  precioMin: '',
  precioMax: '',
  antiguedadMax: '',
  ambientes: '',
  banios: '',
  patio: '',
  pileta: '',
  balcon: '',
};

const opcionesCantidad = [1, 2, 3, 4, 5].map((n) => ({
  value: String(n),
  label: `${n}+`,
}));

const opcionesSiNo = [
  { value: '', label: 'Indistinto' },
  { value: 'true', label: 'Sí' },
  { value: 'false', label: 'No' },
];

const sinNegativos = (texto) => texto.replace(/-/g, '');

/**
 * Botón "Filtros" que despliega un panel con todos los filtros de inmuebles.
 * Los cambios se aplican recién al apretar "Aplicar filtros".
 * onAplicar recibe un objeto solo con los filtros que tienen valor.
 */
export function FiltrosInmuebles({ onAplicar }) {
  const [abierto, setAbierto] = useState(true);
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [cantidadActivos, setCantidadActivos] = useState(0);

  const { localidades } = useLocalidades();
  const { calles } = useCalles(filtros.localidad);
  const { tiposervicios } = useTipoServicios();

  const opcionesLocalidad = useMemo(
    () =>
      [...localidades]
        .sort((a, b) => a.nombre.localeCompare(b.nombre))
        .map((loc) => ({ value: loc.id, label: loc.nombre })),
    [localidades],
  );

  const opcionesCalle = useMemo(
    () => calles.map((calle) => ({ value: calle, label: calle })),
    [calles],
  );

  const esCasa = filtros.tipo === 'casa';
  const esDepartamento = filtros.tipo === 'departamento';

  const rangoInvalido =
    filtros.precioMin !== '' &&
    filtros.precioMax !== '' &&
    Number(filtros.precioMin) > Number(filtros.precioMax);

  const cambiar = (campo, valor) =>
    setFiltros((prev) => ({ ...prev, [campo]: valor }));

  // Al cambiar el tipo se borran los filtros que solo aplican a otro tipo
  const cambiarTipo = (tipo) =>
    setFiltros((prev) => ({
      ...prev,
      tipo,
      ambientes: '',
      banios: '',
      patio: '',
      pileta: '',
      balcon: '',
    }));

  // La lista de calles depende de la localidad, así que se borra la calle elegida
  const cambiarLocalidad = (localidad) =>
    setFiltros((prev) =>
      String(prev.localidad) === String(localidad)
        ? prev
        : { ...prev, localidad, calle: '' },
    );

  const aplicar = () => {
    if (rangoInvalido) return;
    const aplicados = Object.fromEntries(
      Object.entries(filtros).filter(
        ([, valor]) => valor !== '' && valor !== null && valor !== undefined,
      ),
    );
    setCantidadActivos(Object.keys(aplicados).length);
    onAplicar(aplicados);
  };

  const limpiar = () => {
    setFiltros(FILTROS_VACIOS);
    setCantidadActivos(0);
    onAplicar({});
  };

  return (
    <>
      <CButton
        color="primary"
        variant="outline"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        aria-controls="panel-filtros"
      >
        <CIcon icon={cilFilter} className="me-2" />
        Filtros
        {cantidadActivos > 0 && (
          <CBadge color="primary" className="ms-2">
            {cantidadActivos}
          </CBadge>
        )}
      </CButton>

      <CCollapse visible={abierto}>
        <div id="panel-filtros" className="hu-properties__filter-panel border rounded p-3 mt-3">
          <CRow className="g-3">
            <CCol xs={12} sm={6} lg={4}>
              <ComboBox
                id="filtro-localidad"
                label="Ciudad"
                placeholder="Todas las ciudades"
                options={opcionesLocalidad}
                value={filtros.localidad}
                onChange={cambiarLocalidad}
              />
            </CCol>
            <CCol xs={12} sm={6} lg={4}>
              <ComboBox
                id="filtro-calle"
                label="Calle"
                placeholder="Todas las calles"
                options={opcionesCalle}
                value={filtros.calle}
                onChange={(calle) => cambiar('calle', calle)}
                allowFreeText
              />
            </CCol>
            <CCol xs={12} sm={6} lg={4}>
              <CFormLabel htmlFor="filtro-tipo">Tipo de inmueble</CFormLabel>
              <CFormSelect
                id="filtro-tipo"
                value={filtros.tipo}
                onChange={(e) => cambiarTipo(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="casa">Casa</option>
                <option value="departamento">Departamento</option>
                <option value="cochera">Cochera</option>
                <option value="terreno">Terreno</option>
              </CFormSelect>
            </CCol>
            <CCol xs={12} sm={6} lg={4}>
              <CFormLabel htmlFor="filtro-tipo-servicio">
                Tipo de servicio
              </CFormLabel>
              <CFormSelect
                id="filtro-tipo-servicio"
                value={filtros.tipoServicio}
                onChange={(e) => cambiar('tipoServicio', e.target.value)}
              >
                <option value="">Todos</option>
                {tiposervicios.map((tipoServicio) => (
                  <option
                    key={tipoServicio.id}
                    value={tipoServicio.nombreTipoServicio}
                  >
                    {tipoServicio.nombreTipoServicio}
                  </option>
                ))}
              </CFormSelect>
            </CCol>

            <CCol xs={12} sm={6} lg={4}>
              <CFormLabel htmlFor="filtro-precio-min">
                Precio mínimo (USD)
              </CFormLabel>
              <CFormInput
                id="filtro-precio-min"
                type="number"
                min={0}
                placeholder="Sin mínimo"
                value={filtros.precioMin}
                onChange={(e) =>
                  cambiar('precioMin', sinNegativos(e.target.value))
                }
              />
            </CCol>
            <CCol xs={12} sm={6} lg={4}>
              <CFormLabel htmlFor="filtro-precio-max">
                Precio máximo (USD)
              </CFormLabel>
              <CFormInput
                id="filtro-precio-max"
                type="number"
                min={0}
                placeholder="Sin máximo"
                value={filtros.precioMax}
                invalid={rangoInvalido}
                onChange={(e) =>
                  cambiar('precioMax', sinNegativos(e.target.value))
                }
              />
              <CFormFeedback invalid>
                El precio máximo no puede ser menor que el mínimo
              </CFormFeedback>
            </CCol>
            <CCol xs={12} sm={6} lg={4}>
              <CFormLabel htmlFor="filtro-antiguedad">
                Antigüedad máxima (años)
              </CFormLabel>
              <CFormInput
                id="filtro-antiguedad"
                type="number"
                min={0}
                step={1}
                placeholder="Cualquiera"
                value={filtros.antiguedadMax}
                onChange={(e) =>
                  cambiar('antiguedadMax', sinNegativos(e.target.value))
                }
              />
            </CCol>

            {(esCasa || esDepartamento) && (
              <>
                <CCol xs={12} sm={6} lg={4}>
                  <CFormLabel htmlFor="filtro-ambientes">
                    Ambientes (mínimo)
                  </CFormLabel>
                  <CFormSelect
                    id="filtro-ambientes"
                    value={filtros.ambientes}
                    onChange={(e) => cambiar('ambientes', e.target.value)}
                  >
                    <option value="">Cualquiera</option>
                    {opcionesCantidad.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol xs={12} sm={6} lg={4}>
                  <CFormLabel htmlFor="filtro-banios">Baños (mínimo)</CFormLabel>
                  <CFormSelect
                    id="filtro-banios"
                    value={filtros.banios}
                    onChange={(e) => cambiar('banios', e.target.value)}
                  >
                    <option value="">Cualquiera</option>
                    {opcionesCantidad.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
              </>
            )}

            {esCasa && (
              <>
                <CCol xs={12} sm={6} lg={4}>
                  <CFormLabel htmlFor="filtro-patio">Patio</CFormLabel>
                  <CFormSelect
                    id="filtro-patio"
                    value={filtros.patio}
                    onChange={(e) => cambiar('patio', e.target.value)}
                  >
                    {opcionesSiNo.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol xs={12} sm={6} lg={4}>
                  <CFormLabel htmlFor="filtro-pileta">Pileta</CFormLabel>
                  <CFormSelect
                    id="filtro-pileta"
                    value={filtros.pileta}
                    onChange={(e) => cambiar('pileta', e.target.value)}
                  >
                    {opcionesSiNo.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
              </>
            )}

            {esDepartamento && (
              <CCol xs={12} sm={6} lg={4}>
                <CFormLabel htmlFor="filtro-balcon">Balcón</CFormLabel>
                <CFormSelect
                  id="filtro-balcon"
                  value={filtros.balcon}
                  onChange={(e) => cambiar('balcon', e.target.value)}
                >
                  {opcionesSiNo.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            )}
          </CRow>

          <div className="d-flex gap-2 justify-content-end mt-3">
            <CButton color="secondary" variant="outline" onClick={limpiar}>
              Limpiar
            </CButton>
            <CButton color="primary" onClick={aplicar} disabled={rangoInvalido}>
              Aplicar filtros
            </CButton>
          </div>
        </div>
      </CCollapse>
    </>
  );
}