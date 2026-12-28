import React from "react";
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
} from "@coreui/react";

export function ModalNecesitaLogueo({showModal, setShowModal, cuerpo}) {
  return (
    <CModal visible={showModal} onClose={() => setShowModal(false)}>
          <CModalHeader>
            <CModalTitle>Acceso requerido</CModalTitle>
          </CModalHeader>
          <CModalBody>
            {cuerpo && <p>{cuerpo}</p>}
          </CModalBody>
          <CModalFooter>
            <CButton color="primary" onClick={() => setShowModal(false)}>
              Cerrar
            </CButton>
          </CModalFooter>
        </CModal>
  );
}