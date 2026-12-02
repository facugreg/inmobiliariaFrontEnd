import { toast, ToastContainer } from 'react-toastify';
import FormRecuperar from '../components/forms/FormRecuperar';
import { useForgotPassword } from '../hooks/usuarios.hooks';

function RecuperarContrasena() {
  const forgotMutation = useForgotPassword();

  const onSubmit = (data) => {
    forgotMutation.mutate(data.email, {
      onSuccess: () => {
        toast.success('Si el email existe, te enviamos un link');
      },
      onError: () => {
        toast.error('Ocurrió un error, intentá de nuevo');
      },
    });
  };

  return (
    <>
      <FormRecuperar onSubmit={onSubmit} loading={forgotMutation.isPending} />
      <ToastContainer position="top-right" autoClose={3000} closeOnClick />
    </>
  );
}

export default RecuperarContrasena;
