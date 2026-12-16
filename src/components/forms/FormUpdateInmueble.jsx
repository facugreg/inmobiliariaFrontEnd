import { CFormSelect, CButton, CCard, CCardTitle, CCardBody, CCol, CForm, CFormInput, CFormLabel, CRow, CModal, CModalHeader, CModalTitle, CModalFooter } from '@coreui/react';
import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import useInmueble from '../../pages/admin/inmueble/getInmueble';
import { usePropietarios } from '../../hooks/propietarios.hooks';
import { useTipoServicios } from '../../hooks/tipoServicio.hooks';
import {
  MAX_IMAGES,
  validateImages,
  validateVideo,
} from './inmuebleMedia';
import FormSubmitButton from './FormSubmitButton';


const updateInmuebleApi = async ({ id, formData, mediaIdsToDelete }) => {
  const response = await axios.put(`http://localhost:3000/api/inmuebles/${id}`, formData, {withCredentials: true});

  const deletedMediaIds = [];
  for (const mediaId of mediaIdsToDelete) {
    try {
      await axios.delete(`http://localhost:3000/api/imagenes/${mediaId}`, {
        withCredentials: true,
      });
      deletedMediaIds.push(mediaId);
    } catch (error) {
      if (error.response?.status === 404) {
        deletedMediaIds.push(mediaId);
        continue;
      }
      error.deletedMediaIds = deletedMediaIds;
      throw error;
    }
  }

  return response.data?.data ?? response.data;
};

const getMediosApi = async (id) => {
  const response = await axios.get(`http://localhost:3000/api/inmuebles/${id}/imagenes`);
  return response.data?.data ?? [];
};

//Funcion para subir imagenes y videos --> Toma id del inmueble, tipo de medio (imagen o video) y los archivos a subir
//Luego hace un POST para subir los archivos al inmueble
const uploadMedioApi = async ({ id, mediaType, files }) => {
  const data = new FormData();
  const isVideo = mediaType === 'video';
  const fieldName = isVideo ? 'video' : 'imagen';
  files.forEach((file) => data.append(fieldName, file));
  const endpoint = isVideo ? 'video' : 'imagen';

  await axios.post(`http://localhost:3000/api/inmuebles/${id}/${endpoint}`, data, {
    withCredentials: true,
  });
};

export function FormUpdateInmueble({ id }) {   
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  // Solo los campos EDITABLES
  const [formData, setFormData] = useState({
    mtrs: "",
    descripcion: "",
    precioDolar:"",
    fechaConstruccion: "",
    fechaPublicacion: "",
    requisitos: "",
    propietario: "",
    tipoServicio: "",
    // campos opcionales por tipo (editables)
    depto: "",
    cantAmbientes: "",
    cantBanios: "",
    precioExpensas:"",
    patio: false,
    pileta: false,
    balcon: false,
    techo: false,
    tipoVehiculo: "",
    nroParcela: "",
    zonificacion: "",
  });
  
  const [showModal, setShowModal] = useState(false);
  // Estados para manejar la subida de imágenes y videos
  const [imagenesNuevas, setImagenesNuevas] = useState([]);
  const [videoNuevo, setVideoNuevo] = useState(null);
  const [mediaUploadError, setMediaUploadError] = useState('');
  const [mediosAEliminar, setMediosAEliminar] = useState([]);
  const submitLockRef = useRef(false);
  // Referencias a los inputs de archivos para poder resetearlos después de subir o quitar archivos
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const { inmueble, isLoading } = useInmueble(id);
  const {
    data: medios = [],
    isLoading: mediosLoading,
    error: mediosError,
  } = useQuery({
    queryKey: ['inmueble', id, 'medios'],
    queryFn: () => getMediosApi(id),
    enabled: Boolean(id),
  });
  // Mutación para subir imágenes o videos
  const uploadMedio = useMutation({
    mutationFn: uploadMedioApi,
    onSuccess: (_, { mediaType }) => {
      if (mediaType === 'image') {
        setImagenesNuevas([]);
        if (imageInputRef.current) imageInputRef.current.value = '';
      } else {
        setVideoNuevo(null);
        if (videoInputRef.current) videoInputRef.current.value = '';
      }
      setMediaUploadError('');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['inmueble', id, 'medios'] });
    },
  });
  const [tipo, setTipo] = useState('');
  const { propietarios } = usePropietarios();
  const { tiposervicios} = useTipoServicios();
  const opcionesPropietarios = propietarios
  ?.map((pro) => ({
    value: pro.id,
    label: `${pro.nombrePropietario} ${pro.apellidoPropietario}`,
  }))
  .sort((a, b) => a.label.localeCompare(b.label))|| [];

  const opcionesTipoServicio = tiposervicios?.map((tipoS) => ({
  value: tipoS.id,
  label: tipoS.nombreTipoServicio,
})).sort((a, b) => a.label.localeCompare(b.label)) || [];

  // Calcular la cantidad de imágenes y videos actuales para determinar cuántos más se pueden subir
  const mediosVisibles = medios.filter(
    (medio) => !mediosAEliminar.includes(medio.id),
  );
  const mediosPendientes = medios.filter((medio) =>
    mediosAEliminar.includes(medio.id),
  );
  const cantidadImagenes = mediosVisibles.filter(
    (medio) => medio.mediaType !== 'video',
  ).length;
  const cantidadVideos = mediosVisibles.filter(
    (medio) => medio.mediaType === 'video',
  ).length;
  const imagenesDisponibles = Math.max(0, MAX_IMAGES - cantidadImagenes);

  // Funciones para manejar cambios en los inputs de archivos y validaciones
  // Maneja la selección de nuevas imágenes (Hace las validaciones que corresponden)
  const handleNewImagesChange = (e) => {
    const files = [...imagenesNuevas, ...Array.from(e.target.files || [])];
    setImagenesNuevas(files);
    setMediaUploadError(validateImages(files, imagenesDisponibles));
    e.target.value = '';
  };

  // Maneja la eliminación de una imagen seleccionada antes de subirla
  const handleRemoveNewImage = (indexToRemove) => {
    const files = imagenesNuevas.filter((_, index) => index !== indexToRemove);
    setImagenesNuevas(files);
    setMediaUploadError(
      validateImages(files, imagenesDisponibles) || validateVideo(videoNuevo),
    );
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  // Maneja la selección de un nuevo video (Hace las validaciones que corresponden)
  const handleNewVideoChange = (e) => {
    const file = e.target.files?.[0] || null;
    setVideoNuevo(file);
    setMediaUploadError(
      validateImages(imagenesNuevas, imagenesDisponibles) || validateVideo(file),
    );
    e.target.value = '';
  };

  // Función para subir imágenes seleccionadas
  const handleUploadMedia = () => {
    const validationError = validateImages(imagenesNuevas, imagenesDisponibles);
    if (validationError || imagenesNuevas.length === 0) {
      setMediaUploadError(validationError);
      return;
    }

    // Si pasa las validaciones, se procede a subir las imágenes
    setMediaUploadError('');
    uploadMedio.mutate({ id, mediaType: 'image', files: imagenesNuevas });
  };

  // Función para subir un video seleccionado
  const handleUploadVideo = () => {
    const validationError =
      cantidadVideos + (videoNuevo ? 1 : 0) > 1
        ? 'Cada inmueble puede tener como máximo 1 video.'
        : validateVideo(videoNuevo);

    if (validationError || !videoNuevo) {
      setMediaUploadError(validationError);
      return;
    }

    // Si pasa las validaciones, se procede a subir el video
    setMediaUploadError('');
    uploadMedio.mutate({ id, mediaType: 'video', files: [videoNuevo] });
  };

  useEffect(() => {
    if (inmueble) {
      console.log('inmueble.tipo:', inmueble.tipo);
      setTipo(inmueble.tipo);
      
      const baseData = {
        descripcion: inmueble.descripcion,
        mtrs: inmueble.mtrs,
        precioDolar: inmueble.precioDolar,
        requisitos: inmueble.requisitos || '',
        propietario: inmueble.propietario?.id || '',
        tipoServicio: inmueble.tipoServicio?.id || '',
        fechaConstruccion: inmueble.fechaConstruccion?.split('T')[0] || '',
        fechaPublicacion: inmueble.fechaPublicacion?.split('T')[0] || '',
      };

      // Agrega solo los campos EDITABLES del tipo específico
      if (inmueble.tipo === 'departamento') {
        baseData.depto = inmueble.depto || '';
        baseData.precioExpensas = inmueble.precioExpensas || 0;
        baseData.cantAmbientes = inmueble.cantAmbientes || 0;
        baseData.cantBanios = inmueble.cantBanios || 0;
        baseData.balcon = inmueble.balcon || false;
      } else if (inmueble.tipo === 'casa') {
        baseData.cantAmbientes = inmueble.cantAmbientes || 0;
        baseData.cantBanios = inmueble.cantBanios || 0;
        baseData.patio = inmueble.patio || false;
        baseData.pileta = inmueble.pileta || false;
      } else if (inmueble.tipo === 'cochera') {
        baseData.techo = inmueble.techo || false;
        baseData.tipoVehiculo = inmueble.tipoVehiculo || '';
      } else if (inmueble.tipo === 'terreno') {
        baseData.nroParcela = inmueble.nroParcela || 0;
        baseData.zonificacion = inmueble.zonificacion || '';
      }

      setFormData(baseData);
    }
  }, [inmueble]);

  const { mutate, isError, error, isPending } = useMutation({
    mutationFn: updateInmuebleApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inmueble', id] });
      queryClient.invalidateQueries({ queryKey: ['inmueble', id, 'medios'] });
      setMediosAEliminar([]);
      setShowModal(true);
    },
    onError: (err) => {
      console.error('Error completo:', err);
      console.error('Respuesta del servidor:', err.response?.data);
      if (err.deletedMediaIds?.length) {
        setMediosAEliminar((current) =>
          current.filter((mediaId) => !err.deletedMediaIds.includes(mediaId)),
        );
        queryClient.invalidateQueries({
          queryKey: ['inmueble', id, 'medios'],
        });
      }
    },
    onSettled: () => {
      submitLockRef.current = false;
    },
  });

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isPending) return;
    
    // CLAVE: Empezamos con TODOS los datos del inmueble original
    // y solo sobreescribimos los campos editables
    const dataToSend = {
      tipo: tipo,
      
      // Campos NO editables (del inmueble original)
      direccionCalle: inmueble.direccionCalle,
      direccionNumero: inmueble.direccionNumero,
      localidad: inmueble.localidad?.id || inmueble.localidad,
      
      // Campos editables (del formulario)
      descripcion: formData.descripcion,
      mtrs: Number(formData.mtrs),
      precioDolar: Number(formData.precioDolar),
      requisitos: formData.requisitos,
      fechaConstruccion: formData.fechaConstruccion ? new Date(formData.fechaConstruccion).toISOString() : undefined,
      fechaPublicacion: formData.fechaPublicacion ? new Date(formData.fechaPublicacion).toISOString() : undefined,
      propietario: Number(formData.propietario),
      tipoServicio: Number(formData.tipoServicio),
    };

    // Campos específicos por tipo (solo editables)
    if (tipo === 'departamento') {
      dataToSend.piso = inmueble.piso; // NO editable
      dataToSend.depto = formData.depto;
      dataToSend.precioExpensas = Number(formData.precioExpensas);
      dataToSend.cantAmbientes = Number(formData.cantAmbientes);
      dataToSend.cantBanios = Number(formData.cantBanios);
      dataToSend.balcon = formData.balcon;
    } else if (tipo === 'casa') {
      dataToSend.cantAmbientes = Number(formData.cantAmbientes);
      dataToSend.cantBanios = Number(formData.cantBanios);
      dataToSend.patio = formData.patio;
      dataToSend.pileta = formData.pileta;
    } else if (tipo === 'cochera') {
      dataToSend.techo = formData.techo;
      dataToSend.tipoVehiculo = formData.tipoVehiculo;
    } else if (tipo === 'terreno') {
      dataToSend.nroParcela = Number(formData.nroParcela);
      dataToSend.zonificacion = formData.zonificacion;
    }

    console.log('Enviando:', dataToSend);
    submitLockRef.current = true;
    mutate({ id, formData: dataToSend, mediaIdsToDelete: mediosAEliminar });
  };

  if (isLoading) return <p>Cargando datos...</p>;
  if (!inmueble || !tipo) return <p>Cargando información del inmueble...</p>;

  return (
    <CCard className="p-3 w-100 bg-light">
      <CCardBody>
        <CCardTitle>Modificar Inmueble</CCardTitle>
        
        {/* Mostrar datos NO editables */}
        <div className="mb-4 p-3 bg-white rounded">
          <h6 className="text-muted mb-3">Información fija del inmueble:</h6>
          <p className="mb-1"><strong>Tipo:</strong> {tipo ? tipo.charAt(0).toUpperCase() + tipo.slice(1) : 'N/A'}</p>
          <p className="mb-1"><strong>Dirección:</strong> {inmueble.direccionCalle} {inmueble.direccionNumero}</p>
          <p className="mb-1"><strong>Localidad:</strong> {inmueble.localidad?.nombre || 'N/A'}</p>
          {tipo === 'departamento' && (
            <p className="mb-1"><strong>Piso:</strong> {inmueble.piso}</p>
          )}
        </div>

        <section className="mb-4 p-3 bg-white rounded" aria-label="Medios del inmueble">
          <h6 className="text-muted mb-3">Imágenes y videos actuales</h6>
          {mediosLoading && <p>Cargando medios...</p>}
          {mediosError && (
            <p className="text-danger">
              No se pudieron cargar los medios: {mediosError.message}
            </p>
          )}
          {!mediosLoading && mediosVisibles.length === 0 && mediosPendientes.length === 0 && <p>Este inmueble no tiene archivos asociados.</p>}
          <div className="d-flex flex-wrap gap-3">
            {mediosVisibles.map((medio) => (
              <div key={medio.id} className="border rounded p-2" style={{ width: '180px' }}>
                {medio.mediaType === 'video' ? (
                  <video
                    src={medio.url}
                    controls
                    preload="none"
                    className="w-100"
                    style={{ height: '110px', objectFit: 'cover' }}
                  />
                ) : (
                  <img
                    src={medio.url}
                    alt={`Imagen del inmueble ${medio.id}`}
                    className="w-100"
                    style={{ height: '110px', objectFit: 'cover' }}
                  />
                )}
                <CButton
                  type="button"
                  color="danger"
                  size="sm"
                  className="w-100 mt-2"
                  disabled={uploadMedio.isPending || isPending}
                  onClick={() =>
                    setMediosAEliminar((current) =>
                      current.includes(medio.id)
                        ? current
                        : [...current, medio.id],
                    )
                  }
                >
                  Marcar para eliminar {medio.mediaType === 'video' ? 'video' : 'imagen'}
                </CButton>
              </div>
            ))}
          </div>
          {mediosPendientes.length > 0 && (
            <div className="alert alert-warning mt-3 mb-0" role="status">
              <p className="mb-2">Se eliminarán al guardar:</p>
              <ul className="list-group">
                {mediosPendientes.map((medio) => (
                  <li
                    key={medio.id}
                    className="list-group-item d-flex justify-content-between align-items-center gap-2"
                  >
                    <span>
                      {medio.mediaType === 'video' ? 'Video' : 'Imagen'} {medio.id}
                    </span>
                    <CButton
                      type="button"
                      color="secondary"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() =>
                        setMediosAEliminar((current) =>
                          current.filter((mediaId) => mediaId !== medio.id),
                        )
                      }
                    >
                      Deshacer
                    </CButton>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-4 border-top pt-3">
            <p className="mb-2">
              Imágenes: {cantidadImagenes}/{MAX_IMAGES} · Videos: {cantidadVideos}/1
            </p>
            <div className="mb-3">
              <CFormLabel htmlFor="nuevasImagenes">
                Agregar imágenes (JPG, PNG o WebP; máximo 2 MB cada una)
              </CFormLabel>
              <CFormInput
                ref={imageInputRef}
                type="file"
                id="nuevasImagenes"
                accept=".jpg,.jpeg,.png,.webp"
                multiple
                disabled={
                  Boolean(mediosError) ||
                  mediosLoading ||
                  imagenesDisponibles === 0 ||
                  mediosAEliminar.length > 0 ||
                  uploadMedio.isPending ||
                  isPending
                }
                onChange={handleNewImagesChange}
              />
              {imagenesNuevas.length > 0 && (
                <ul className="list-group mt-2">
                  {imagenesNuevas.map((imagen, index) => (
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
                        disabled={uploadMedio.isPending || isPending}
                        onClick={() => handleRemoveNewImage(index)}
                      >
                        Quitar
                      </CButton>
                    </li>
                  ))}
                </ul>
              )}
              {imagenesNuevas.length > 0 && (
                <CButton
                  type="button"
                  color="primary"
                  className="mt-2"
                  disabled={
                    Boolean(mediosError) ||
                    uploadMedio.isPending ||
                    mediosAEliminar.length > 0 ||
                    mediosLoading ||
                    isPending ||
                    Boolean(mediaUploadError)
                  }
                  onClick={handleUploadMedia}
                >
                  {uploadMedio.isPending ? 'Subiendo archivo...' : 'Subir imágenes'}
                </CButton>
              )}
              {imagenesDisponibles === 0 && (
                <small className="text-body-secondary">
                  Ya se alcanzó el límite de imágenes. Eliminá alguna para liberar espacio.
                </small>
              )}
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="nuevoVideo">
                Agregar video (MP4; máximo 15 MB)
              </CFormLabel>
              <CFormInput
                ref={videoInputRef}
                type="file"
                id="nuevoVideo"
                accept="video/mp4,.mp4"
                disabled={
                  Boolean(mediosError) ||
                  mediosLoading ||
                  cantidadVideos > 0 ||
                  mediosAEliminar.length > 0 ||
                  uploadMedio.isPending ||
                  isPending
                }
                onChange={handleNewVideoChange}
              />
              {cantidadVideos > 0 && (
                <small className="text-body-secondary">
                  Ya se alcanzó el límite de videos. Eliminá el video actual para reemplazarlo.
                </small>
              )}
              {videoNuevo && (
                <>
                  <div className="d-flex justify-content-between align-items-center gap-2 mt-2">
                    <span className="text-truncate">{videoNuevo.name}</span>
                    <CButton
                      type="button"
                      color="danger"
                      variant="outline"
                      size="sm"
                      disabled={uploadMedio.isPending || isPending}
                      onClick={() => {
                        setVideoNuevo(null);
                        setMediaUploadError(validateImages(imagenesNuevas, imagenesDisponibles));
                        if (videoInputRef.current) videoInputRef.current.value = '';
                      }}
                    >
                      Quitar
                    </CButton>
                  </div>
                  <CButton
                    type="button"
                    color="primary"
                    className="mt-2 d-block"
                    disabled={
                      Boolean(mediosError) ||
                      uploadMedio.isPending ||
                      mediosAEliminar.length > 0 ||
                      mediosLoading ||
                      isPending ||
                      Boolean(mediaUploadError)
                    }
                    onClick={handleUploadVideo}
                  >
                    {uploadMedio.isPending ? 'Subiendo archivo...' : 'Subir video'}
                  </CButton>
                </>
              )}
            </div>
            {mediaUploadError && (
              <p className="text-danger" role="alert">{mediaUploadError}</p>
            )}
            {uploadMedio.isError && (
              <p className="text-danger" role="alert">
                No se pudo subir el archivo:{' '}
                {uploadMedio.error?.response?.data?.message || uploadMedio.error.message}
              </p>
            )}
          </div>
        </section>

        <CForm onSubmit={handleSubmit} className="mt-3">
          <CRow>
            <CFormLabel htmlFor="descripcion">Descripción*</CFormLabel>
            <CFormInput
              type="text"
              id="descripcion"
              placeholder='Descripción detallada de su inmueble'
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="mb-3"
              required
            />
          </CRow>
          <CRow>
            <CFormLabel htmlFor="precioDolar">Precio según tipo de servicio (mensual, cuatrimestral, anual o total)*</CFormLabel>
            <CFormInput
              type="number"
              id="precioDolar"
              name="precioDolar"
              placeholder="precio en dolares (usd)"
              value={formData.precioDolar}
              onChange={handleChange}
              required
              className="mb-3"
            />
          </CRow>
          <CRow>
            <CFormLabel htmlFor="mtrs">Metros Cuadrados*</CFormLabel>
            <CFormInput
              type="number"
              id="mtrs"
              name="mtrs"
              placeholder="Metros cuadrados del inmueble"
              value={formData.mtrs}
              onChange={handleChange}
              required
              className="mb-3"
            />
          </CRow>

          <CRow>
            <CFormLabel htmlFor='requisitos'>Requisitos</CFormLabel>
            <CFormInput
              type="text"
              name="requisitos"
              id='requisitos'
              placeholder="Requisitos del inmueble"
              value={formData.requisitos}
              onChange={handleChange}
              className="mb-3"
            />
          </CRow>

          <CRow>
            <CCol md={6}>              
              <CFormLabel htmlFor="propietario">Propietario</CFormLabel>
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
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="tipoServicio">Tipo de servicio</CFormLabel>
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
            </CCol>
          </CRow>

          <CRow>
            <CCol md={6}>
              <CFormLabel htmlFor='fechaConstruccion'>Fecha de Construcción*</CFormLabel>
              <CFormInput
                type="date"
                name="fechaConstruccion"
                id='fechaConstruccion'
                value={formData.fechaConstruccion}
                onChange={handleChange}
                className="mb-3"
                required
              />
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor='fechaPublicacion'>Fecha de Publicación*</CFormLabel>
              <CFormInput
                type="date"
                name="fechaPublicacion"
                id='fechaPublicacion'
                value={formData.fechaPublicacion}
                onChange={handleChange}
                className="mb-3"
                required
              />
            </CCol>
          </CRow>

          {/* Campos específicos por tipo */}
          {tipo === "departamento" && (
            <>
              <CRow>
                <CFormLabel htmlFor="depto">Número o Sección de Departamento</CFormLabel>
                <CFormInput
                  type="text"
                  id="depto"
                  name="depto"
                  value={formData.depto}
                  onChange={handleChange}
                  placeholder="Ej: A, B, 1, 2"
                  className="mb-3"
                />
              </CRow>
              <CRow>
                <CFormLabel htmlFor="precioExpensas">Precio de las expensas*</CFormLabel>
                <CFormInput
                  type="number"
                  id="precioExpensas"
                  name="precioExpensas"
                  placeholder="precio de expensas (pesos)"
                  value={formData.precioExpensas}
                  onChange={handleChange}
                  required
                  className="mb-3"
                />
              </CRow>
              <CRow>
                <CCol md={6}>
                  <CFormLabel htmlFor="cantAmbientes">Cantidad de Ambientes*</CFormLabel>
                  <CFormInput
                    type="number"
                    id="cantAmbientes"
                    name="cantAmbientes"
                    value={formData.cantAmbientes}
                    onChange={handleChange}
                    className="mb-3"
                    required
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel htmlFor="cantBanios">Cantidad de Baños*</CFormLabel>
                  <CFormInput
                    type="number"
                    id="cantBanios"
                    name="cantBanios"
                    value={formData.cantBanios}
                    onChange={handleChange}
                    className="mb-3"
                    required
                  />
                </CCol>
              </CRow>
              <CRow>
                <CCol>
                  <div className="form-check mb-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="balcon"
                      name="balcon"
                      checked={formData.balcon}
                      onChange={handleChange}
                    />
                    <CFormLabel className="form-check-label" htmlFor="balcon">
                      Tiene Balcón
                    </CFormLabel>
                  </div>
                </CCol>
              </CRow>
            </>
          )}

          {tipo === "casa" && (
            <>
              <CRow>
                <CCol md={6}>
                  <CFormLabel htmlFor="cantAmbientes">Cantidad de Ambientes*</CFormLabel>
                  <CFormInput
                    type="number"
                    id="cantAmbientes"
                    name="cantAmbientes"
                    value={formData.cantAmbientes}
                    onChange={handleChange}
                    className="mb-3"
                    required
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel htmlFor="cantBanios">Cantidad de Baños*</CFormLabel>
                  <CFormInput
                    type="number"
                    id="cantBanios"
                    name="cantBanios"
                    value={formData.cantBanios}
                    onChange={handleChange}
                    className="mb-3"
                    required
                  />
                </CCol>
              </CRow>
              <CRow>
                <CCol md={6}>
                  <div className="form-check mb-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="patio"
                      name="patio"
                      checked={formData.patio}
                      onChange={handleChange}
                    />
                    <CFormLabel className="form-check-label" htmlFor="patio">
                      Tiene Patio
                    </CFormLabel>
                  </div>
                </CCol>
                <CCol md={6}>
                  <div className="form-check mb-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="pileta"
                      name="pileta"
                      checked={formData.pileta}
                      onChange={handleChange}
                    />
                    <CFormLabel className="form-check-label" htmlFor="pileta">
                      Tiene Pileta
                    </CFormLabel>
                  </div>
                </CCol>
              </CRow>
            </>
          )}

          {tipo === "cochera" && (
            <>
              <CRow>
                <CCol md={6}>
                  <div className="form-check mb-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="techo"
                      name="techo"
                      checked={formData.techo}
                      onChange={handleChange}
                    />
                    <CFormLabel className="form-check-label" htmlFor="techo">
                      Tiene Techo
                    </CFormLabel>
                  </div>
                </CCol>
              </CRow>
              <CRow>
                <CFormLabel htmlFor="tipoVehiculo">Tipo de Vehículo*</CFormLabel>
                <CFormInput
                  type="text"
                  id="tipoVehiculo"
                  name="tipoVehiculo"
                  value={formData.tipoVehiculo}
                  onChange={handleChange}
                  placeholder="Tipos de vehículo permitidos en la cochera"
                  className="mb-3"
                  required
                />
              </CRow>
            </>
          )}

          {tipo === "terreno" && (
            <>
              <CRow>
                <CFormLabel htmlFor="nroParcela">Número de Parcela*</CFormLabel>
                <CFormInput
                  type="number"
                  id="nroParcela"
                  name="nroParcela"
                  value={formData.nroParcela}
                  onChange={handleChange}
                  placeholder="Número de parcela"
                  className="mb-3"
                  required
                />
              </CRow>
              <CRow>
                <CFormLabel htmlFor="zonificacion">Zonificación</CFormLabel>
                <CFormInput
                  type="text"
                  id="zonificacion"
                  name="zonificacion"
                  value={formData.zonificacion}
                  onChange={handleChange}
                  placeholder="Ej: residencial, comercial, industrial"
                  className="mb-3"
                />
              </CRow>
            </>
          )}

          {isError && (
            <div className="alert alert-danger mb-3">
              Error al actualizar: {error?.response?.data?.message || error.message}
            </div>
          )}

          <CRow className="justify-content-end">
            <CCol xs="auto">
              <CButton 
                type="button" 
                color="secondary" 
                className="mt-3" 
                disabled={isPending}
                onClick={() => navigate('/inmuebles')}
              >
                Cancelar
              </CButton>
            </CCol>
            <CCol xs="auto">
              <FormSubmitButton
                type="submit"
                color="primary"
                className="mt-3"
                loading={isPending}
              >
                Guardar Cambios
              </FormSubmitButton>
            </CCol>
          </CRow>
        </CForm>

        <CModal visible={showModal} onClose={() => setShowModal(false)}>
          <CModalHeader>
            <CModalTitle>Guardado Exitoso</CModalTitle>
          </CModalHeader>
          <CModalFooter>
            <CButton color="primary" onClick={() => navigate('/inmuebles')}>
              Aceptar
            </CButton>
          </CModalFooter>
        </CModal>
      </CCardBody>
    </CCard>
  );
}