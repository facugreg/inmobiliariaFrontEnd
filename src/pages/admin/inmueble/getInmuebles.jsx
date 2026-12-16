import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const PATH = 'http://localhost:3000/api/inmuebles';

const limpiarFiltros = (filtros) =>
  Object.fromEntries(
    Object.entries(filtros).filter(
      ([, valor]) => valor !== '' && valor !== null && valor !== undefined,
    ),
  );

const getInmuebles = async (params) => {
  const response = await axios.get(PATH, { params });
  return response.data.data;
};

// Los filtros llevan los mismos nombres que los parámetros de la API:
// tipo, localidad, calle, precioMin, precioMax, antiguedadMax, ambientes, banios,
// patio, pileta, balcon, tipoServicio y soloPublicados.
// Los nombres anteriores (tipoInmueble, query) siguen funcionando para no romper otras pantallas.
function useInmuebles({ tipoInmueble, query, ...filtros } = {}) {
  const params = limpiarFiltros({
    ...filtros,
    tipo: filtros.tipo ?? tipoInmueble,
    calle: filtros.calle ?? query,
  });

  const { data, isError, error, isLoading } = useQuery({
    queryKey: ['inmuebles', params],
    queryFn: () => getInmuebles(params),
    refetchOnWindowFocus: false,
  });

  return {
    inmuebles: data || [], // devuelvo este array vacío si no hay data
    isError,
    error,
    isLoading,
  };
}

// Función para eliminar un inmueble por su ID
export function useDeleteInmueble() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const response = await axios.delete(`${PATH}/${id}`, {
        withCredentials: true,
      });
      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['inmuebles'] }),
  });
}

export default useInmuebles;