import {Controller} from "react-hook-form";
import { CFormInput, CFormLabel } from "@coreui/react";

const InputPerfil = ({nombre, control, label, type, error, readOnly = false}) => {
  return(
    <>
    <CFormLabel htmlFor={nombre}>{label}</CFormLabel>
      <Controller name={nombre} control={control} render={({field}) => (
          <CFormInput {...field} type={type} id={nombre} invalid={!!error} readOnly={readOnly} className="bg-light mb-3"/>
    )}/>
    {error && <div className="text-danger">{error.message}</div>}
    </>
  )
}

export default InputPerfil;