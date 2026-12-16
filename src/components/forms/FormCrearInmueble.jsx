import {
  CButton,
  CFormSelect,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSwitch,
  CInputGroup,
  CInputGroupText,
  CRow,
  CModal,
  CModalHeader,
  CModalBody,
  CModalTitle,
  CModalFooter,
} from '@coreui/react';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { usePropietarios } from '../../hooks/propietarios.hooks';
import { useTipoServicios } from '../../hooks/tipoServicio.hooks';
import { useLocalidades } from '../../hooks/localidades.hooks';
import { MAX_IMAGES, validateImages, validateVideo } from './inmuebleMedia';
import FormSubmitButton from './FormSubmitButton';

const addInmuebleApi = async ({ formData, imagenes, video }) => {
  const PATH = 'http://localhost:3000/api/inmuebles';
  const response = await axios.post(PATH, formData, { withCredentials: true });
  const inmueble = response.data.data;
  const uploads = [];

  if (imagenes.length > 0) {
    const data = new FormData();
    imagenes.forEach((imagen) => data.append('imagen', imagen));
    uploads.push(
      axios.post(`${PATH}/${inmueble.id}/imagen`, data, {
        withCredentials: true,
      }),
    );
  }

  if (video) {
    const data = new FormData();
    data.append('video', video);
    uploads.push(
      axios.post(`${PATH}/${inmueble.id}/video`, data, {
        withCredentials: true,
      }),
    );
  }

  let errorMedios = '';
  try {
    await Promise.all(uploads);
  } catch (err) {
    console.error(err);
    errorMedios =
      err.response?.data?.message || 'No se pudieron subir todos los archivos.';
  }

  return { ...inmueble, errorMedios };
};

// Título de cada sección del form
function Seccion({ titulo, children }) {
  return (
    <div className="mb-4">
      <h6 className="text-primary text-uppercase fw-bold border-bottom pb-2 mb-3">
        {titulo}
      </h6>
      <CRow className="g-3">{children}</CRow>
    </div>
  );
}

// Label + input en una columna de la grilla
function Campo({ id, label, col = 6, children }) {
  return (
    <CCol md={col} xs={12}>
      <CFormLabel htmlFor={id} className="fw-semibold mb-1">
        {label}
      </CFormLabel>
      {children}
    </CCol>
  );
}

export default function FormCrearInmueble() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { propietarios } = usePropietarios();
  const { tiposervicios } = useTipoServicios();
  const { localidades } = useLocalidades();
  const [formData, setFormData] = useState({
    tipo: '',
    mtrs: '',
    descripcion: '',
    precioDolar: '',
    direccionCalle: '',
    direccionNumero: '',
    fechaConstruccion: '',
    fechaPublicacion: '',
    requisitos: '',
    propietario: '',
    tipoServicio: '',
    localidad: '',
    // campos opcionales por tipo
    piso: '',
    depto: '',
    precioExpensas: '',
    cantAmbientes: '',
    cantBanios: '',
    patio: false,
    pileta: false,
    balcon: false,
    techo: false,
    tipoVehiculo: '',
    nroParcela: '',
    zonificacion: '',
  });

  const [showModal, setShowModal] = useState(false);
  const [imagenes, setImagenes] = useState([]);
  const [video, setVideo] = useState(null);
  const [mediaError, setMediaError] = useState('');
  const imageInputRef = useRef(null); // Referencia al input de imágenes para poder resetearlo
  const videoInputRef = useRef(null); // Referencia al input de imágenes para poder resetearlo
  const submitLockRef = useRef(false); // Bloquea el submit hasta que la mutación termine
  // useMutation para crear un inmueble y subir sus medios
  const { mutate, error, isPending } = useMutation({
    mutationFn: addInmuebleApi,
    onSuccess: (data) => {
      queryClient.invalidateQueries(['inmuebles']);
      setFormData(data);
      setShowModal(true);
    },
    onError: (err) => {
      console.error(err);
    },
    onSettled: () => {
      submitLockRef.current = false;
    },
  });

  const opcionesPropietarios =
    propietarios
      ?.map((pro) => ({
        value: pro.id,
        label: `${pro.nombrePropietario} ${pro.apellidoPropietario}`,
      }))
      .sort((a, b) => a.label.localeCompare(b.label)) || [];

  const opcionesTipoServicio =
    tiposervicios
      ?.map((tipoS) => ({
        value: tipoS.id,
        label: tipoS.nombreTipoServicio,
      }))
      .sort((a, b) => a.label.localeCompare(b.label)) || [];

  const opcionesLocalidades =
    localidades
      ?.map((loc) => ({
        value: loc.id,
        label: loc.nombre,
      }))
      .sort((a, b) => a.label.localeCompare(b.label)) || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isPending) return;

    const fileError = validateImages(imagenes) || validateVideo(video);
    if (fileError) {
      setMediaError(fileError);
      return;
    }

    const baseData = {
      tipo: formData.tipo,
      mtrs: Number(formData.mtrs),
      descripcion: formData.descripcion,
      precioDolar: Number(formData.precioDolar),
      direccionCalle: formData.direccionCalle,
      direccionNumero: Number(formData.direccionNumero),
      fechaConstruccion: formData.fechaConstruccion,
      fechaPublicacion: formData.fechaPublicacion,
      requisitos: formData.requisitos,
      propietario: Number(formData.propietario),
      tipoServicio: Number(formData.tipoServicio),
      localidad: Number(formData.localidad),
    };

    // Agregar SOLO campos del tipo específico
    if (formData.tipo === 'casa') {
      baseData.cantAmbientes = Number(formData.cantAmbientes);
      baseData.cantBanios = Number(formData.cantBanios);
      baseData.patio = formData.patio;
      baseData.pileta = formData.pileta;
    } else if (formData.tipo === 'departamento') {
      baseData.piso = Number(formData.piso);
      baseData.depto = formData.depto;
      baseData.precioExpensas = Number(formData.precioExpensas);
      baseData.cantAmbientes = Number(formData.cantAmbientes);
      baseData.cantBanios = Number(formData.cantBanios);
      baseData.balcon = formData.balcon;
    } else if (formData.tipo === 'cochera') {
      baseData.techo = formData.techo;
      baseData.tipoVehiculo = formData.tipoVehiculo;
    } else if (formData.tipo === 'terreno') {
      baseData.nroParcela = Number(formData.nroParcela);
      baseData.zonificacion = formData.zonificacion;
    }
    // Bloqueamos el submit hasta que la mutación termine
    submitLockRef.current = true;
    mutate({ formData: baseData, imagenes, video });
  };

  // Funciones para manejar cambios en los inputs de archivos y validaciones
  // Maneja la selección de nuevas imágenes (Hace las validaciones que corresponden)
  const handleImagesChange = (e) => {
    //Armamos un array con las imágenes actuales y las nuevas seleccionadas
    const files = [...imagenes, ...Array.from(e.target.files || [])];
    const validationError = validateImages(files) || validateVideo(video);
    setMediaError(validationError);
    setImagenes(files);
    e.target.value = '';
  };

  // Maneja la eliminación de una imagen seleccionada antes de subirla
  const handleRemoveImage = (indexToRemove) => {
    const files = imagenes.filter((_, index) => index !== indexToRemove);
    setImagenes(files);
    setMediaError(validateImages(files) || validateVideo(video));
    if (imageInputRef.current) imageInputRef.current.value = '';
  };
  // Maneja la selección de nuevos videos (Hace las validaciones que corresponden)
  const handleVideoChange = (e) => {
    const file = e.target.files?.[0] || null;
    const validationError = validateImages(imagenes) || validateVideo(file);
    setMediaError(validationError);
    setVideo(file);
    e.target.value = '';
  };
  // Maneja la eliminación de un video antes de subirlo
  const handleRemoveVideo = () => {
    setVideo(null);
    setMediaError(validateImages(imagenes));
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => {
      let newVal;
      if (type === 'checkbox') {
        newVal = checked;
      } else if (type === 'number') {
        newVal = value === '' ? '' : Number(value);
      } else {
        newVal = value;
      }
      return {
        ...prev,
        [name]: newVal,
      };
    });
  };
  const handleCloseModal = () => {
    setShowModal(false);
    navigate('/inmuebles');
  };
  const handleCancelar = () => {
    window.history.back();
  };

  const mostrarAmbientesBanios =
    formData.tipo === 'casa' || formData.tipo === 'departamento';

  return (
    <div className="mx-auto w-100" style={{ maxWidth: '900px' }}>
      <CCard className="shadow-sm border-0 my-4">
        <CCardHeader className="bg-primary text-white py-3">
          <h4 className="mb-0">Nuevo inmueble</h4>
          <small className="opacity-75">
            Los campos con * son obligatorios
          </small>
        </CCardHeader>

        <CCardBody className="p-4">
          <CForm onSubmit={handleSubmit}>
            {/* ---------- Datos generales ---------- */}
            <Seccion titulo="Datos generales">
              <Campo id="tipo" label="Tipo de inmueble *" col={6}>
                <CFormSelect
                  id="tipo"
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccioná un tipo</option>
                  <option value="casa">Casa</option>
                  <option value="departamento">Departamento</option>
                  <option value="cochera">Cochera</option>
                  <option value="terreno">Terreno</option>
                </CFormSelect>
              </Campo>

              <Campo id="mtrs" label="Superficie *" col={6}>
                <CInputGroup>
                  <CFormInput
                    type="number"
                    id="mtrs"
                    name="mtrs"
                    placeholder="Ej: 120"
                    value={formData.mtrs}
                    onChange={handleChange}
                    required
                  />
                  <CInputGroupText>m²</CInputGroupText>
                </CInputGroup>
              </Campo>

              <Campo id="descripcion" label="Descripción *" col={12}>
                <CFormInput
                  type="text"
                  id="descripcion"
                  name="descripcion"
                  placeholder="Descripción detallada del inmueble"
                  value={formData.descripcion}
                  onChange={handleChange}
                  required
                />
              </Campo>

              <Campo
                id="precioDolar"
                label="Precio según tipo de servicio (mensual, cuatrimestral, anual o total) *"
                col={12}
              >
                <CInputGroup>
                  <CInputGroupText>USD</CInputGroupText>
                  <CFormInput
                    type="number"
                    id="precioDolar"
                    name="precioDolar"
                    placeholder="Precio en dólares"
                    value={formData.precioDolar}
                    onChange={handleChange}
                    required
                  />
                </CInputGroup>
              </Campo>
            </Seccion>

            {/* ---------- Ubicación ---------- */}
            <Seccion titulo="Ubicación">
              <Campo id="direccionCalle" label="Calle *" col={8}>
                <CFormInput
                  type="text"
                  id="direccionCalle"
                  name="direccionCalle"
                  placeholder="Calle del inmueble"
                  value={formData.direccionCalle}
                  onChange={handleChange}
                  required
                />
              </Campo>

              <Campo id="direccionNumero" label="Número *" col={4}>
                <CFormInput
                  type="number"
                  id="direccionNumero"
                  name="direccionNumero"
                  placeholder="Ej: 1234"
                  value={formData.direccionNumero}
                  onChange={handleChange}
                  required
                />
              </Campo>

              <Campo id="localidad" label="Localidad *" col={12}>
                <CFormSelect
                  id="localidad"
                  name="localidad"
                  value={formData.localidad}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccioná una localidad</option>
                  {opcionesLocalidades.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>
                      {opcion.label}
                    </option>
                  ))}
                </CFormSelect>
              </Campo>
            </Seccion>

            {/* ---------- Fechas ---------- */}
            <Seccion titulo="Fechas">
              <Campo
                id="fechaConstruccion"
                label="Fecha de construcción *"
                col={6}
              >
                <CFormInput
                  type="date"
                  id="fechaConstruccion"
                  name="fechaConstruccion"
                  value={formData.fechaConstruccion}
                  onChange={handleChange}
                  required
                />
              </Campo>

              <Campo
                id="fechaPublicacion"
                label="Fecha de publicación (hoy o posterior) *"
                col={6}
              >
                <CFormInput
                  type="date"
                  id="fechaPublicacion"
                  name="fechaPublicacion"
                  value={formData.fechaPublicacion}
                  onChange={handleChange}
                  required
                />
              </Campo>
            </Seccion>

            {/* ---------- Propietario y servicio ---------- */}
            <Seccion titulo="Propietario y servicio">
              <Campo id="propietario" label="Propietario *" col={6}>
                <CFormSelect
                  id="propietario"
                  name="propietario"
                  value={formData.propietario}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccioná un propietario</option>
                  {opcionesPropietarios.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>
                      {opcion.label}
                    </option>
                  ))}
                </CFormSelect>
              </Campo>

              <Campo id="tipoServicio" label="Tipo de servicio *" col={6}>
                <CFormSelect
                  id="tipoServicio"
                  name="tipoServicio"
                  value={formData.tipoServicio}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccioná un tipo de servicio</option>
                  {opcionesTipoServicio.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>
                      {opcion.label}
                    </option>
                  ))}
                </CFormSelect>
              </Campo>

              <Campo id="requisitos" label="Requisitos" col={12}>
                <CFormInput
                  type="text"
                  id="requisitos"
                  name="requisitos"
                  placeholder="Requisitos del inmueble (opcional)"
                  value={formData.requisitos}
                  onChange={handleChange}
                />
              </Campo>
            </Seccion>

            {/* ---------- Detalles según tipo ---------- */}
            {formData.tipo !== '' && (
              <Seccion titulo={`Detalles de ${formData.tipo}`}>
                {formData.tipo === 'departamento' && (
                  <>
                    <Campo id="piso" label="Piso *" col={4}>
                      <CFormInput
                        type="number"
                        id="piso"
                        name="piso"
                        value={formData.piso}
                        onChange={handleChange}
                        placeholder="Ej: 3"
                        required
                      />
                    </Campo>
                    <Campo id="depto" label="Depto / sección *" col={4}>
                      <CFormInput
                        type="text"
                        id="depto"
                        name="depto"
                        value={formData.depto}
                        onChange={handleChange}
                        placeholder="Ej: B"
                        required
                      />
                    </Campo>
                    <Campo id="precioExpensas" label="Expensas *" col={4}>
                      <CInputGroup>
                        <CInputGroupText>$</CInputGroupText>
                        <CFormInput
                          type="number"
                          id="precioExpensas"
                          name="precioExpensas"
                          placeholder="Pesos"
                          value={formData.precioExpensas}
                          onChange={handleChange}
                          required
                        />
                      </CInputGroup>
                    </Campo>
                  </>
                )}

                {mostrarAmbientesBanios && (
                  <>
                    <Campo id="cantAmbientes" label="Ambientes *" col={6}>
                      <CFormInput
                        type="number"
                        id="cantAmbientes"
                        name="cantAmbientes"
                        value={formData.cantAmbientes}
                        onChange={handleChange}
                        placeholder="Cantidad de ambientes"
                        required
                      />
                    </Campo>
                    <Campo id="cantBanios" label="Baños *" col={6}>
                      <CFormInput
                        type="number"
                        id="cantBanios"
                        name="cantBanios"
                        value={formData.cantBanios}
                        onChange={handleChange}
                        placeholder="Cantidad de baños"
                        required
                      />
                    </Campo>
                  </>
                )}

                {formData.tipo === 'departamento' && (
                  <CCol xs={12}>
                    <CFormSwitch
                      id="balcon"
                      name="balcon"
                      label="Tiene balcón"
                      checked={formData.balcon}
                      onChange={handleChange}
                    />
                  </CCol>
                )}

                {formData.tipo === 'casa' && (
                  <>
                    <CCol xs={6}>
                      <CFormSwitch
                        id="patio"
                        name="patio"
                        label="Tiene patio"
                        checked={formData.patio}
                        onChange={handleChange}
                      />
                    </CCol>
                    <CCol xs={6}>
                      <CFormSwitch
                        id="pileta"
                        name="pileta"
                        label="Tiene pileta"
                        checked={formData.pileta}
                        onChange={handleChange}
                      />
                    </CCol>
                  </>
                )}

                {formData.tipo === 'cochera' && (
                  <>
                    <Campo id="tipoVehiculo" label="Tipo de vehículo *" col={8}>
                      <CFormInput
                        type="text"
                        id="tipoVehiculo"
                        name="tipoVehiculo"
                        value={formData.tipoVehiculo}
                        onChange={handleChange}
                        placeholder="Vehículos permitidos en la cochera"
                        required
                      />
                    </Campo>
                    <CCol md={4} xs={12} className="d-flex align-items-end">
                      <CFormSwitch
                        id="techo"
                        name="techo"
                        label="Tiene techo"
                        checked={formData.techo}
                        onChange={handleChange}
                      />
                    </CCol>
                  </>
                )}

                {formData.tipo === 'terreno' && (
                  <>
                    <Campo id="nroParcela" label="Número de parcela *" col={6}>
                      <CFormInput
                        type="number"
                        id="nroParcela"
                        name="nroParcela"
                        value={formData.nroParcela}
                        onChange={handleChange}
                        placeholder="Número de parcela"
                        required
                      />
                    </Campo>
                    <Campo id="zonificacion" label="Zonificación *" col={6}>
                      <CFormInput
                        type="text"
                        id="zonificacion"
                        name="zonificacion"
                        value={formData.zonificacion}
                        onChange={handleChange}
                        placeholder="Residencial, comercial..."
                        required
                      />
                    </Campo>
                  </>
                )}
              </Seccion>
            )}
            <Seccion titulo="Imágenes y video">
              <Campo
                id="imagen"
                label={`Imágenes (hasta ${MAX_IMAGES}, 2 MB cada una)`}
                col={12}
              >
                <CFormInput
                  type="file"
                  id="imagen"
                  accept=".jpg,.jpeg,.png,.webp"
                  multiple
                  ref={imageInputRef}
                  onChange={handleImagesChange}
                />
                <small className="text-body-secondary">
                  Formatos válidos: JPG, PNG y WebP.
                </small>
                {imagenes.length > 0 && (
                  <ul className="list-group mt-2">
                    {imagenes.map((imagen, index) => (
                      <li
                        key={`${imagen.name}-${imagen.lastModified}-${index}`}
                        className="list-group-item d-flex justify-content-between align-items-center gap-2"
                      >
                        <span className="text-truncate">{imagen.name}</span>
                        <CButton
                          type="button"
                          color="danger"
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveImage(index)}
                        >
                          Quitar
                        </CButton>
                      </li>
                    ))}
                  </ul>
                )}
              </Campo>
              <Campo id="video" label="Video opcional (MP4, hasta 15 MB)" col={12}>
                <CFormInput
                  ref={videoInputRef}
                  type="file"
                  id="video"
                  accept="video/mp4,.mp4"
                  onChange={handleVideoChange}
                />
                {video && (
                  <div className="d-flex justify-content-between align-items-center gap-2 mt-2">
                    <span className="text-truncate">{video.name}</span>
                    <CButton
                      type="button"
                      color="danger"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveVideo}
                    >
                      Quitar
                    </CButton>
                  </div>
                )}
              </Campo>
              {mediaError && (
                <CCol xs={12}>
                  <div className="alert alert-danger py-2" role="alert">
                    {mediaError}
                  </div>
                </CCol>
              )}
            </Seccion>
            {error && (
              <div className="alert alert-danger py-2" role="alert">
                {error.response?.data?.message || error.message}
              </div>
            )}

            {/* ---------- Botones ---------- */}
            <div className="d-flex justify-content-end gap-2 pt-3 border-top">
              <CButton
                type="button"
                color="secondary"
                variant="outline"
                onClick={handleCancelar}
              >
                Cancelar
              </CButton>
              <FormSubmitButton
                type="submit"
                color="primary"
                className="px-4"
                loading={isPending}
              >
                Guardar
              </FormSubmitButton>
            </div>
          </CForm>

          {/* Modal de create exitoso */}
          <CModal
            visible={showModal}
            onClose={handleCloseModal}
            alignment="center"
          >
            <CModalHeader>
              <CModalTitle>Guardado exitoso</CModalTitle>
            </CModalHeader>
            <CModalBody>
              <p className="mb-0">
                <strong>{formData?.tipo}</strong> guardado/a correctamente
              </p>
              {formData?.errorMedios && (
                <p className="text-danger mt-2 mb-0">
                  {formData.errorMedios}
                </p>
              )}
            </CModalBody>
            <CModalFooter>
              <CButton color="primary" onClick={handleCloseModal}>
                Cerrar
              </CButton>
            </CModalFooter>
          </CModal>
        </CCardBody>
      </CCard>
    </div>
  );
}
