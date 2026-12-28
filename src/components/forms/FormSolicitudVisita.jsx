import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormInput,
  CFormTextarea,
  CButton,
  CFormLabel,
} from '@coreui/react';
import { useAuth } from '../../hooks/usuarios.hooks.js';
import { useCreateVisita, useUpdateVisita } from '../../hooks/visita.hooks';
import { toast } from 'react-toastify';

export default function FormSolicitudVisita({
  modalVisible,
  setModalVisible,
  idInmueble,
  initialData,
}) {
  const {user} = useAuth();
  //usamos mutateAsync para poder usar async/await y manejar errores con try/catch
  const { mutateAsync: createVisita } = useCreateVisita();
  const { mutateAsync: updateVisita } = useUpdateVisita();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      datevisita: '',
      descriptionvisita: '',
      usuario: user?.id,
      inmueble: idInmueble,
      telefonoContacto: '',
      estado: 'Pendiente',
    },
  });
  useEffect(() => {
    if (initialData?.id) {
      reset({
        datevisita: initialData.datevisitaISO, // valor en formato ISO para el input de tipo date para que se muestre correctamente en el formulario
        descriptionvisita: initialData.descriptionvisita,
        usuario: user?.id,
        inmueble: idInmueble,
        telefonoContacto: initialData.telefonoContacto,
      });
    } else {
      reset({
        datevisita: '',
        descriptionvisita: '',
        usuario: user?.id,
        inmueble: idInmueble,
        telefonoContacto: '',
      });
    }
  }, [initialData, user?.id, idInmueble, reset]);
  //Handlers
  const onSubmit = async (data) => {
    try {
      if (initialData?.id) {
        await updateVisita({
          id: initialData.id,
          ...data,
          datevisita: `${data.datevisita}T12:00:00`,
          usuario: Number(user?.id),
        });
        toast.success('Solicitud de visita actualizada correctamente.');
      } else {
        await createVisita({
          ...data,
          datevisita: `${data.datevisita}T12:00:00`,
          usuario: Number(user?.id),
          inmueble: Number(idInmueble),
          estado: 'Pendiente',
        });
        toast.success('Solicitud de visita enviada correctamente.');
      }

      setModalVisible(false);
    } catch (error) {
      console.error('Error al guardar la solicitud de visita:', error);
      toast.error(
        error.response?.data?.message ||
          (initialData?.id
            ? 'No se pudo actualizar la solicitud de visita.'
            : 'No se pudo enviar la solicitud de visita.'),
      );
    }
  };
  const handleCancel = () => {
    setModalVisible(false);
  };
  return (
    <CModal visible={modalVisible} onClose={handleCancel}>
      <CModalHeader>
        <CModalTitle>
          {initialData?.id
            ? 'Actualizar solicitud de visita'
            : 'Solicitar visita'}
        </CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CForm id="visita-form" onSubmit={handleSubmit(onSubmit)}>
          <CFormLabel htmlFor="datevisita">Fecha de la visita</CFormLabel>
          <CFormInput
            type="date"
            {...register('datevisita', {
              required: 'La fecha de visita es requerida',
            })}
            style={{
              border: errors.datevisita ? '1px solid red' : '1px solid #ddd',
            }}
            id="datevisita"
          />
          <CFormLabel htmlFor="telefonoContacto">
            Telefono de contacto
          </CFormLabel>
          <CFormInput
            type="text"
            {...register('telefonoContacto', {
              required: 'El telefono de contacto es requerido',
            })}
            style={{
              border: errors.telefonoContacto
                ? '1px solid red'
                : '1px solid #ddd',
            }}
            id="telefonoContacto"
          />
          {errors.telefonoContacto && (
            <p
              style={{
                color: 'red',
                fontSize: '0.8em',
                marginTop: '5px',
              }}
            >
              {errors.telefonoContacto.message}
            </p>
          )}
          <CFormLabel htmlFor="descriptionvisita">Descripcion</CFormLabel>
          <CFormTextarea
            type="text"
            {...register('descriptionvisita', { required: false })}
            style={{
              border: errors.descriptionvisita
                ? '1px solid red'
                : '1px solid #ddd',
            }}
            id="descriptionvisita"
          />
        </CForm>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={handleCancel}>
          Cancelar
        </CButton>
        <CButton
          //disabled={!isValid}
          color="primary"
          type="submit"
          form="visita-form"
        >
          {initialData?.id ? 'Actualizar solicitud ' : 'Solicitar visita'}
        </CButton>
      </CModalFooter>
    </CModal>
  );
}
