import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import FormReset from '../components/forms/FormReset';
import { useResetPassword } from '../hooks/usuarios.hooks';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const resetMutation = useResetPassword();

  const onSubmit = (data) => {
    resetMutation.mutate(
      { token, password: data.password },
      {
        onSuccess: () => {
          toast.success('Contraseña actualizada');
          setTimeout(() => navigate('/login'), 500);
        },
        onError: () => {
          toast.error('El link es inválido o expiró');
        },
      },
    );
  };

  if (!token) {
    return <p className="text-center mt-5">Link inválido</p>;
  }

  return (
    <>
      <FormReset onSubmit={onSubmit} loading={resetMutation.isPending} />
      <ToastContainer position="top-right" autoClose={3000} closeOnClick />
    </>
  );
}

export default ResetPassword;
