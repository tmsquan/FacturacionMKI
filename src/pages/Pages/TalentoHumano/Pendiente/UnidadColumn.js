import React from "react";
import { Link } from "react-router-dom";
import { Card, CardBody, UncontrolledCollapse } from "reactstrap";

/**
 * UnidadColumn — columna del kanban de empleados por unidad.
 * Sigue la misma estructura visual de StaffColumn (plantilla Velzon).
 *
 * Props:
 *   unidad  — { id, title, bgColor, total, subItems[] }
 *   index   — índice numérico para IDs únicos de toggler
 */
const UnidadColumn = ({ unidad, index }) => {
  const headerId = `unidad-col-${index}`;

  return (
    <div className="col">

      {/* ── Header: nombre de unidad + conteo ── */}
      <Card>
        <Link
          to="#"
          className={`card-header bg-${unidad.bgColor}-subtle`}
          id={headerId}
        >
          <h5 className="card-title text-uppercase fw-semibold mb-1 fs-15">
            {unidad.title}
          </h5>
          <p className="text-muted mb-0">
            <span className="fw-medium">{unidad.total} Empleados</span>
          </p>
        </Link>
      </Card>

      {/* ── Lista de empleados colapsable ── */}
      <UncontrolledCollapse toggler={`#${headerId}`} defaultOpen={false}>

        {unidad.subItems.length === 0 && (
          <Card className="mb-1">
            <CardBody className="text-center text-muted py-3">
              <i className="ri-user-line fs-4 d-block mb-1"></i>
              Sin empleados
            </CardBody>
          </Card>
        )}

        {unidad.subItems.map((emp) => (
          <Card key={emp.id} className="mb-1">
            <CardBody className="py-2">
              <div className="d-flex align-items-center gap-2">

                {/* Avatar con inicial */}
                <div
                  className={`avatar-xs rounded-circle bg-${unidad.bgColor}-subtle
                    d-flex align-items-center justify-content-center flex-shrink-0`}
                >
                  <span className={`text-${unidad.bgColor} fw-semibold fs-12`}>
                    {emp.nombre.charAt(0)}
                  </span>
                </div>

                <div className="flex-grow-1 overflow-hidden">
                  <h6 className="fs-13 mb-0 text-truncate">{emp.nombre}</h6>
                  <small className="text-muted">Cód. {emp.codigo}</small>
                </div>

              </div>
            </CardBody>
          </Card>
        ))}

      </UncontrolledCollapse>
    </div>
  );
};

export default UnidadColumn;