import React from "react";
import { Card, CardBody, Input, Label } from "reactstrap";
import avatar1 from "../../../..//assets/images/users/avatar-1.jpg";

/**
 * ProfileSidebar
 * Props:
 *   user            — objeto del usuario logueado (useProfile)
 *   datosPersonales — respuesta del API con empleado.plaza y empleado.unidad
 *   fotoPerfil      — { url } del slice Archivos
 *   loadingFoto     — boolean
 *   errorFoto       — string | null
 *   onSubirFoto     — handler del input file
 *   onCerrarError   — callback para limpiar errorFoto
 */
const ProfileSidebar = ({
  user,
  datosPersonales,
  fotoPerfil,
  loadingFoto,
  errorFoto,
  onSubirFoto,
  onCerrarError,
}) => {
  return (
    <Card className="card-bg-fill">
      <CardBody className="p-4">
        <div className="text-center">
          <div className="profile-user position-relative d-inline-block mx-auto mb-4">

            {/* Foto de perfil */}
            <img
              src={fotoPerfil?.url || avatar1}
              className="rounded-circle avatar-xl img-thumbnail user-profile-image"
              alt="usuario-perfil"
              onError={(e) => { e.target.src = avatar1; }}
              style={{ width: "120px", height: "120px", objectFit: "cover" }}
            />

            {/* Spinner de carga */}
            {loadingFoto && (
              <div className="position-absolute top-50 start-50 translate-middle">
                <div className="spinner-border spinner-border-sm text-primary" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
              </div>
            )}

            {/* Botón editar foto */}
            <div className="avatar-xs p-0 rounded-circle profile-photo-edit">
              <Input
                id="profile-img-file-input"
                type="file"
                className="profile-img-file-input"
                onChange={onSubirFoto}
                accept="image/png,image/jpeg,image/jpg"
                disabled={loadingFoto}
                style={{ display: "none" }}
              />
              <Label
                htmlFor="profile-img-file-input"
                className="profile-photo-edit avatar-xs"
                style={{ cursor: loadingFoto ? "not-allowed" : "pointer" }}
              >
                <span className="avatar-title rounded-circle bg-light text-body">
                  {loadingFoto
                    ? <i className="ri-loader-4-line ri-spin"></i>
                    : <i className="ri-camera-fill"></i>
                  }
                </span>
              </Label>
            </div>
          </div>

          {/* Nombre y puesto */}
          <h5 className="fs-16 mb-1">{user?.usuario2}</h5>
          <p className="text-muted mb-0">
            {datosPersonales?.empleado?.plaza?.nombre || ""}{" "}
            {datosPersonales?.empleado?.unidad?.nombre ? `/ ${datosPersonales.empleado.unidad.nombre}` : ""}
          </p>

          {/* Error foto */}
          {errorFoto && (
            <div className="alert alert-danger alert-dismissible fade show mt-2" role="alert">
              <small>{errorFoto}</small>
              <button type="button" className="btn-close" onClick={onCerrarError}></button>
            </div>
          )}

          <small className="text-muted d-block mt-2">
            Formatos permitidos: JPG, PNG (máx. 5MB)
          </small>
        </div>
      </CardBody>
    </Card>
  );
};

export default ProfileSidebar;