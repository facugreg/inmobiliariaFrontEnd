import { useState } from 'react';
import { CFormInput, CFormLabel } from '@coreui/react';


const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();


const coincide = (label, busqueda) => {
  const texto = normalizar(label);
  return texto.startsWith(busqueda) || texto.includes(` ${busqueda}`);
};


export function ComboBox({
  id,
  label,
  options,
  value,
  onChange,
  placeholder,
  allowFreeText = false,
}) {
  const [abierto, setAbierto] = useState(false);
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState('');
  const [indiceActivo, setIndiceActivo] = useState(-1);

  const seleccionada = options.find((o) => String(o.value) === String(value));

  // Mientras no se escribe, el campo muestra lo que está elegido; al escribir, lo tipeado
  let textoMostrado = texto;
  if (!editando) {
    textoMostrado = allowFreeText ? (value ?? '') : (seleccionada?.label ?? '');
  }

  const busqueda = normalizar(texto);
  const visibles =
    editando && busqueda
      ? options.filter((o) => coincide(o.label, busqueda))
      : options;

  const cerrar = () => {
    setEditando(false);
    setAbierto(false);
    setIndiceActivo(-1);
  };

  const elegir = (opcion) => {
    onChange(opcion.value);
    cerrar();
  };

  const alEscribir = (e) => {
    const nuevoTexto = e.target.value;
    setTexto(nuevoTexto);
    setEditando(true);
    setAbierto(true);
    setIndiceActivo(-1);
    if (allowFreeText) {
      onChange(nuevoTexto);
    } else if (nuevoTexto === '') {
      onChange(''); // borrar el texto borra la selección
    }
  };

  const alSalir = () => {
    if (editando && !allowFreeText) {
      // Si lo escrito es exactamente una opción, se elige; si no, se descarta
      const exacta = options.find(
        (o) => normalizar(o.label) === normalizar(texto),
      );
      if (exacta) onChange(exacta.value);
    }
    cerrar();
  };

  const alTeclear = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setAbierto(true);
      setIndiceActivo((i) => Math.min(i + 1, visibles.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndiceActivo((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && abierto && indiceActivo >= 0) {
      e.preventDefault();
      elegir(visibles[indiceActivo]);
    } else if (e.key === 'Escape') {
      setAbierto(false);
    }
  };

  return (
    <div className="position-relative">
      <CFormLabel htmlFor={id}>{label}</CFormLabel>
      <CFormInput
        id={id}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        value={textoMostrado}
        onChange={alEscribir}
        onFocus={() => setAbierto(true)}
        onClick={() => setAbierto(true)}
        onBlur={alSalir}
        onKeyDown={alTeclear}
        role="combobox"
        aria-expanded={abierto}
        aria-controls={`${id}-lista`}
        aria-autocomplete="list"
      />
      {abierto && (
        <div
          id={`${id}-lista`}
          role="listbox"
          className="list-group position-absolute w-100 shadow"
          style={{ zIndex: 1050, maxHeight: 220, overflowY: 'auto' }}
        >
          {visibles.length === 0 && (
            <span className="list-group-item text-body-secondary">
              {options.length === 0 ? 'No hay opciones' : 'Sin coincidencias'}
            </span>
          )}
          {visibles.map((opcion, i) => (
            <button
              key={String(opcion.value)}
              type="button"
              role="option"
              aria-selected={String(opcion.value) === String(value)}
              className={`list-group-item list-group-item-action ${
                i === indiceActivo ? 'active' : ''
              }`}
              // mousedown (y no click) para elegir antes de que el campo pierda el foco
              onMouseDown={(e) => {
                e.preventDefault();
                elegir(opcion);
              }}
            >
              {opcion.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}