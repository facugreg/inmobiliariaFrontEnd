import { useState } from 'react';
import { useOneUsuario, useUpdateUsuario } from '../hooks/usuarios.hooks.js';
import FormPerfil from '../components/forms/FormPerfil.jsx';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Perfil({ userId }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: user, isLoading, error } = useOneUsuario(userId);
  const { mutate: updateUsuario } = useUpdateUsuario();
  
  if (isLoading) return <div>Cargando...</div>;
  if (error) {
    console.log(error);
    return <div>Error al cargar el perfil.</div>;
  }

  const handleUpdate = (updatedUser) => {
    setIsSubmitting(true);
    const updateUserComplete = { ...updatedUser, id: user.id };
    updateUsuario(updateUserComplete, {
      onSuccess: () => {
        setIsSubmitting(false);
        toast.success('Perfil actualizado con éxito');
      },
      onError: (error) => {
        console.error('Error al actualizar el perfil:', error);
        toast.error(
          error.response?.data?.message || 'No se pudo actualizar el perfil',
        );
        setIsSubmitting(false);
      },
    });
  };

  return (
    <>
    <FormPerfil user={user} onUpdate={handleUpdate} isSubmitting={isSubmitting} />
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={true}
      closeOnClick
      pauseOnHover
    />
    </>
  );
}