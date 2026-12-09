import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const PATH = 'http://localhost:3000/api/inmuebles/calles';

const getCalles = async (localidad) => {
  const params = localidad ? { localidad } : {};
  const res = await axios.get(PATH, { params });
  return res.data.data;
};

// Calles de los inmuebles cargados. Si se pasa una localidad, solo las de esa localidad.
// La clave empieza con 'inmuebles': cuando se crea o borra un inmueble, la lista se actualiza sola.
export const useCalles = (localidad) => {
  const { data } = useQuery({
    queryKey: ['inmuebles', 'calles', localidad || 'todas'],
    queryFn: () => getCalles(localidad),
    refetchOnWindowFocus: false,
  });

  return { calles: data || [] };
};
