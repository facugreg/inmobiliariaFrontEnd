import axios from 'axios';
import { useQueries } from '@tanstack/react-query';
import { CardComprarAlquilar } from './CardComprarAlquilar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CardssComprarAlquilar({ inmuebles }) {
  // Realizar consultas para obtener los medios de cada inmueble (despues vemos de unificar todos los endpoints en un archivo)
  const consultasMedios = useQueries({
    queries: inmuebles.map((inmueble) => ({
      queryKey: ['inmueble', inmueble.id, 'medios'],
      queryFn: async () => {
        const response = await axios.get(
          `http://localhost:3000/api/inmuebles/${inmueble.id}/imagenes`,
        );
        return response.data?.data ?? [];
      },
      enabled: Boolean(inmueble.id),
    })),
  });

  return (
    <>
      <div className="d-flex flex-column gap-3">
        {inmuebles.map((inmueble, index) => (
          <CardComprarAlquilar
            key={inmueble.id}
            inmueble={inmueble}
            medios={consultasMedios[index]?.data ?? []}
            mediosError={consultasMedios[index]?.isError ?? false}
          />
        ))}
      </div>
      <ToastContainer position="top-right" autoClose={3000} closeOnClick />
    </>
  );
}


