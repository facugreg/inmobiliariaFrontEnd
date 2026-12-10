import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ComprarAlquilar } from './ComprarAlquilar'
import useInmuebles from '../admin/inmueble/getInmuebles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('../../components/forms/FormSolicitudVisita', () => ({
  default: () => null
}))

// Mock de los hooks
vi.mock('../admin/inmueble/getInmuebles', () => ({
  default: vi.fn(() => ({
    inmuebles: [
      {
        id: 1,
        mtrs: 150,
        descripcion: 'Casa amplia con jardín',
        precioDolar: 100000,
        direccionCalle: 'Pellegrini',
        direccionNumero: 1234,
        fechaConstruccion: new Date('2020-01-15'),
        fechaPublicacion: new Date('2024-01-10'),
        tipo: 'casa',
        propietario: { id: 1, nombrePropietario: 'Juan' },
        tipoServicio: { id: 1, nombre: 'Venta' },
        localidad: { id: 1, nombre: 'Rosario' },
        imagenes: [],
        // Campos específicos de Casa
        cantAmbientes: 3,
        cantBanios: 2,
        patio: true,
        pileta: false
      },
      {
        id: 2,
        mtrs: 80,
        descripcion: 'Departamento céntrico',
        precioDolar: 80000,
        direccionCalle: 'San Martín',
        direccionNumero: 567,
        fechaConstruccion: new Date('2018-05-20'),
        fechaPublicacion: new Date('2024-02-01'),
        tipo: 'departamento',
        propietario: { id: 2, nombrePropietario: 'María' },
        tipoServicio: { id: 2, nombre: 'Alquiler' },
        localidad: { id: 2, nombre: 'Funes' },
        imagenes: [],
        // Campos específicos de Departamento
        piso: 5,
        depto: 'B',
        precioExpensas: 5000,
        cantAmbientes: 2,
        cantBanios: 1,
        balcon: true
      }
    ],
    isLoading: false,
    isError: false
  }))
}))

vi.mock('../../hooks/localidades.hooks', () => ({
  useLocalidades: vi.fn(() => ({
    localidades: [
      { id: 1, nombre: 'Rosario' },
      { id: 2, nombre: 'Funes' }
    ]
  }))
}))

vi.mock('../../hooks/calles.hooks.js', () => ({
  useCalles: vi.fn(() => ({ calles: [] }))
}))

vi.mock('../../hooks/tipoServicio.hooks.js', () => ({
  useTipoServicios: vi.fn(() => ({
    tiposervicios: [
      { id: 1, nombreTipoServicio: 'Venta' },
      { id: 2, nombreTipoServicio: 'Alquiler' }
    ]
  }))
}))

describe('ComprarAlquilar - Test de Integración', () => {
  
  const queryClient = new QueryClient()
  
  const renderWithProviders = (component) => {
    return render(
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          {component}
        </QueryClientProvider>
      </BrowserRouter>
    )
  }
  
  test('renderiza los filtros correctamente', () => {
    renderWithProviders(<ComprarAlquilar />)

    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }))
    expect(screen.getByLabelText('Calle')).toBeInTheDocument()
    expect(screen.getByLabelText('Tipo de inmueble')).toBeInTheDocument()
    expect(screen.getByLabelText('Tipo de servicio')).toBeInTheDocument()
    expect(screen.getByLabelText('Ciudad')).toBeInTheDocument()
  })

  test('muestra todos los inmuebles sin filtrar por servicio inicialmente', () => {
    renderWithProviders(<ComprarAlquilar />)
    
    expect(screen.getByText(/casa amplia/i)).toBeInTheDocument()
    expect(screen.getByText(/departamento céntrico/i)).toBeInTheDocument()
    expect(useInmuebles).toHaveBeenCalledWith({ soloPublicados: true })
  })

  test('el buscador actualiza cuando el usuario escribe', () => {
    renderWithProviders(<ComprarAlquilar />)

    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }))
    const input = screen.getByLabelText('Calle')
    fireEvent.change(input, { target: { value: 'Pellegrini' } })
    expect(input.value).toBe('Pellegrini')
  })

  test('los filtros cambian cuando el usuario selecciona una opción', () => {
  renderWithProviders(<ComprarAlquilar />)
  
  fireEvent.click(screen.getByRole('button', { name: 'Filtros' }))
  const selectTipo = screen.getByLabelText('Tipo de inmueble')
  
  fireEvent.change(selectTipo, { target: { value: 'casa' } })
  expect(selectTipo.value).toBe('casa')
  })

  test('el filtro de servicio ofrece todos por defecto y permite elegir uno', () => {
    renderWithProviders(<ComprarAlquilar />)
    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }))

    const selectServicio = screen.getByLabelText('Tipo de servicio')
    expect(selectServicio.value).toBe('')
    expect(selectServicio.options[0].textContent).toBe('Todos')

    fireEvent.change(selectServicio, { target: { value: 'Venta' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }))

    expect(useInmuebles).toHaveBeenLastCalledWith({
      tipoServicio: 'Venta',
      soloPublicados: true,
    })
  })
})