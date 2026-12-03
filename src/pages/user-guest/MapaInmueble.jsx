import { CCard } from '@coreui/react';

export const MapaInmueble = ({ direccion }) => {
  const query = encodeURIComponent(direccion);

  return (
    <CCard className="mb-4 overflow-hidden">
      <iframe
        title="Ubicación del inmueble"
        src={`https://www.google.com/maps?q=${query}&output=embed`}
        width="100%"
        height="250"
        style={{ border: 0 }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${query}`}
        target="_blank"
        rel="noreferrer"
        className="text-center p-2"
      >
        Abrir en Google Maps
      </a>
    </CCard>
  );
};
