import React, { useState, useEffect, useRef } from 'react';
import { Dropdown, DropdownMenu, DropdownToggle, Col, Row } from 'reactstrap';
import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from 'reselect';
import classnames from 'classnames';

import { onGetCiclos, onGetCarreras, onGetPlanes } from '../../slices/academica/thunk';
import { onSetContextoAcademico, onClearContextoAcademico, onRestoreContextoAcademico } from '../../slices/academica/thunk';
import { useProfile } from '../Hooks/UserHooks';

// ─── Selector ─────────────────────────────────────────────────────────────────
const selectProps = createSelector(
  (state) => state.Academica,
  (ac) => ({
    ciclos: ac.ciclos.items,
    carreras: ac.carreras.items,
    planes: ac.planes.items,
    contexto: ac.contextoNuevoHorario,
  })
);

// ─── Sub-componente: Select con buscador ──────────────────────────────────────
/**
 * SelectConBuscador
 * Props:
 *  - options: [{ value, label }]
 *  - value: valor seleccionado actualmente
 *  - onChange: fn({ value, label } | null)
 *  - placeholder: string
 *  - disabled: bool
 */
const SelectConBuscador = ({ options = [], value, onChange, placeholder = 'Seleccione...', disabled = false }) => {
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setAbierto(false);
        setBusqueda('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const opcionesFiltradas = options.filter((o) => o.label.toLowerCase().includes(busqueda.toLowerCase()));

  const seleccionado = options.find((o) => String(o.value) === String(value));

  const handleSelect = (opcion) => {
    onChange(opcion);
    setAbierto(false);
    setBusqueda('');
  };

  // Tomamos el fondo del dropdown-menu que ya funciona correctamente en el tema
  const panelStyle = {
    zIndex: 9999,
    top: 'calc(100% + 2px)',
    maxHeight: '220px',
    overflowY: 'auto',
    background: 'var(--vz-dropdown-bg)',
    border: '1px solid var(--vz-dropdown-border-color)',
    color: 'var(--vz-dropdown-color)',
  };

  const headerStyle = {
    background: 'var(--vz-dropdown-bg)',
    borderBottom: '1px solid var(--vz-dropdown-border-color)',
    position: 'sticky',
    top: 0,
  };

  const searchBgStyle = {
    background: 'var(--vz-dropdown-link-hover-bg)',
    color: 'var(--vz-dropdown-color)',
  };

  return (
    <div ref={wrapperRef} className="position-relative">
      {/* Trigger — mismo tag semántico que form-select */}
      <button
        type="button"
        className="form-select form-select-sm text-start w-100"
        style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.65 : 1 }}
        onClick={() => {
          if (!disabled) setAbierto(!abierto);
        }}
        disabled={disabled}
      >
        {seleccionado ? <span>{seleccionado.label}</span> : <span className="text-muted">{placeholder}</span>}
      </button>

      {/* Panel — hereda colores del tema via CSS variables */}
      {abierto && (
        <div className="position-absolute w-100 rounded shadow-sm" style={panelStyle}>
          {/* Buscador */}
          <div className="p-2" style={headerStyle}>
            <div className="input-group input-group-sm">
              <span className="input-group-text border-0" style={searchBgStyle}>
                <i className="ri-search-line text-muted"></i>
              </span>
              <input
                autoFocus
                type="text"
                className="form-control form-control-sm border-0"
                style={searchBgStyle}
                placeholder="Buscar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
              {busqueda && (
                <button
                  type="button"
                  className="btn btn-sm btn-link text-muted p-0 px-2 border-0"
                  style={searchBgStyle}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setBusqueda('');
                  }}
                >
                  <i className="ri-close-line"></i>
                </button>
              )}
            </div>
          </div>

          {/* Opción vacía */}
          <div className="px-3 py-2 text-muted dropdown-item" style={{ cursor: 'pointer', fontSize: '0.83rem' }} onMouseDown={() => handleSelect(null)}>
            {placeholder}
          </div>

          {/* Lista */}
          {opcionesFiltradas.length === 0 ? (
            <div className="px-3 py-2 text-muted" style={{ fontSize: '0.83rem' }}>
              Sin resultados
            </div>
          ) : (
            opcionesFiltradas.map((op) => (
              <div
                key={op.value}
                className={classnames('dropdown-item', {
                  active: String(op.value) === String(value),
                })}
                style={{ cursor: 'pointer', fontSize: '0.83rem' }}
                onMouseDown={() => handleSelect(op)}
              >
                {op.label}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ─── Componente principal ─────────────────────────────────────────────────────
const ContextoAcademicoDropdown = () => {
  const dispatch = useDispatch();
  const { userProfile: user } = useProfile();
  const { ciclos, carreras, planes, contexto } = useSelector(selectProps);

  const [isOpen, setIsOpen] = useState(false);

  const [tempCiclo, setTempCiclo] = useState(null);
  const [tempCarrera, setTempCarrera] = useState(null);
  const [tempPlan, setTempPlan] = useState(null);

  // ─── Al montar ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (user?.token) {
      dispatch(onRestoreContextoAcademico());
      dispatch(onGetCiclos());
      dispatch(onGetCarreras());
      dispatch(onGetPlanes());
    }
  }, [dispatch, user]);

  // ─── Sincronizar al abrir ────────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setTempCiclo(contexto.cilCodigo ? { value: contexto.cilCodigo, label: contexto.cilLabel, Mau: contexto.cilMau } : null);
      setTempCarrera(contexto.carCodigo ? { value: contexto.carCodigo, label: contexto.carNombre } : null);
      setTempPlan(contexto.plaCodigo ? { value: contexto.plaCodigo, label: contexto.plaNombre } : null);
    }
  }, [isOpen]);

  // console.log('contexto');
  // console.log(ciclos);

  // ─── Opciones formateadas ────────────────────────────────────────────────────
  const opcionesCiclos = ciclos.map((c) => ({
    value: c.cilCodigo,
    label: c.cilNombre || c.cilCodtic || c.nombre || String(c.cilCodigo),
    Mau: c.cilMau,
  }));

  const opcionesCarreras = carreras.map((c) => ({
    value: c.carCodigo,
    label: c.carNombre || c.nombre || String(c.carCodigo),
  }));

  // Planes filtrados por carrera usando plaCodCar = carCodigo
  const planesDeLaCarrera = tempCarrera ? planes.filter((p) => String(p.plaCodCar) === String(tempCarrera.value)) : [];

  const opcionesPlanes = planesDeLaCarrera.map((p) => ({
    value: p.plaCodigo,
    label: p.plaNombre || p.nombre || String(p.plaCodigo),
  }));

  // ─── Handlers ────────────────────────────────────────────────────────────────
  const handleCambioCarrera = (op) => {
    setTempCarrera(op);
    setTempPlan(null); // siempre resetear plan al cambiar carrera
  };

  const handleGuardar = () => {
    console.log('tempCiclo');
    console.log(tempCiclo);

    if (!tempCiclo) return; // solo ciclo es requerido
    dispatch(
      onSetContextoAcademico({
        cilCodigo: tempCiclo.value,
        cilLabel: tempCiclo.label,
        cilMau: tempCiclo.Mau,
        carCodigo: tempCarrera?.value ?? null,
        carNombre: tempCarrera?.label ?? '',
        plaCodigo: tempPlan?.value ?? null,
        plaNombre: tempPlan?.label ?? '',
        matCodigo: contexto.matCodigo,
        matNombre: contexto.matNombre,
      })
    );
    setIsOpen(false);
  };

  const handleLimpiar = () => {
    dispatch(onClearContextoAcademico());
    setTempCiclo(null);
    setTempCarrera(null);
    setTempPlan(null);
  };

  const tieneContexto = !!contexto.cilCodigo; // solo ciclo es requerido

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <Dropdown isOpen={isOpen} toggle={() => setIsOpen(!isOpen)} className="topbar-head-dropdown ms-1 header-item">
      <DropdownToggle
        tag="button"
        type="button"
        className={classnames('btn btn-icon btn-topbar btn-ghost-secondary rounded-circle position-relative', { 'text-primary': tieneContexto })}
        title={tieneContexto ? [contexto.cilLabel, contexto.carNombre, contexto.plaNombre].filter(Boolean).join(' · ') : 'Contexto académico'}
      >
        <i className="bx bx-filter-alt fs-22"></i>
        {tieneContexto && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success" style={{ fontSize: '0.55rem', padding: '2px 4px' }}>
            ✓
          </span>
        )}
      </DropdownToggle>

      <DropdownMenu className="dropdown-menu-lg p-0 dropdown-menu-end" style={{ minWidth: '340px' }}>
        {/* Header */}
        <div className="p-3 border-top-0 border-start-0 border-end-0 border-dashed border">
          <Row className="align-items-center">
            <Col>
              <h6 className="m-0 fw-semibold fs-15">Contexto Académico</h6>
              {tieneContexto && <small className="text-muted">{[contexto.cilLabel, contexto.carNombre].filter(Boolean).join(' · ')}</small>}
            </Col>
            {tieneContexto && (
              <div className="col-auto">
                <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleLimpiar}>
                  <i className="ri-delete-bin-line align-middle"></i> Limpiar
                </button>
              </div>
            )}
          </Row>
        </div>

        {/* Formulario */}
        <div className="p-3">
          {/* 3. CICLO — con buscador */}
          <div className="mb-3">
            <label className="form-label fw-medium fs-13">
              <i className="ri-calendar-2-line me-1 text-muted"></i>Ciclo
            </label>
            <SelectConBuscador options={opcionesCiclos} value={tempCiclo?.value || ''} placeholder="Seleccione un ciclo" onChange={(op) => setTempCiclo(op)} />
          </div>

          {/* 1. CARRERA — con buscador */}
          <div className="mb-3">
            <label className="form-label fw-medium fs-13">
              <i className="ri-book-open-line me-1 text-muted"></i>Carrera
            </label>
            <SelectConBuscador options={opcionesCarreras} value={tempCarrera?.value || ''} placeholder="Seleccione una carrera" onChange={handleCambioCarrera} />
          </div>

          {/* 2. PLAN — filtrado por plaCodCar = carCodigo */}
          <div className="mb-3">
            <label className="form-label fw-medium fs-13">
              <i className="ri-file-list-3-line me-1 text-muted"></i>Plan
              {tempCarrera && opcionesPlanes.length === 0 && (
                <small className="text-warning ms-2">
                  <i className="ri-alert-line"></i> Sin planes para esta carrera
                </small>
              )}
            </label>
            <select
              className="form-select form-select-sm"
              value={tempPlan?.value || ''}
              disabled={!tempCarrera || opcionesPlanes.length === 0}
              onChange={(e) => {
                const found = opcionesPlanes.find((p) => String(p.value) === e.target.value);
                setTempPlan(found || null);
              }}
            >
              <option value="">{!tempCarrera ? 'Primero seleccione una carrera' : 'Seleccione un plan'}</option>
              {opcionesPlanes.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Botón Aplicar */}
          <div className="d-flex justify-content-end">
            <button type="button" className="btn btn-primary btn-sm" onClick={handleGuardar} disabled={!tempCiclo}>
              <i className="ri-save-line me-1"></i>Aplicar
            </button>
          </div>
        </div>
      </DropdownMenu>
    </Dropdown>
  );
};

export default ContextoAcademicoDropdown;
