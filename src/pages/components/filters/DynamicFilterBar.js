import { useMemo, useState, useEffect } from 'react';
import { Accordion, AccordionItem, Collapse } from 'reactstrap';
import classnames from 'classnames';

/**
 * Componente de barra de filtros dinámico y reutilizable
 *
 * @param {Object} props
 * @param {Array} props.filterConfig - Configuración de los filtros
 * @param {Function} props.onChange - Callback cuando cambian los filtros
 * @param {Boolean} props.defaultOpen - Si el acordeón inicia abierto (default: true)
 *
 * Ejemplo de filterConfig:
 * [
 *   {
 *     key: 'estadoId',
 *     label: 'Estado',
 *     type: 'select', // 'select' | 'multiselect' | 'daterange' | 'text'
 *     icon: 'ri-flag-2-line',
 *     options: [
 *       { value: '', label: 'Todos' },
 *       { value: '1', label: 'Activo' },
 *       { value: '2', label: 'Inactivo' }
 *     ],
 *     defaultValue: '',
 *     col: 'col-12 col-md-6 col-lg-4' // clases de columna (opcional)
 *   }
 * ]
 */
export default function DynamicFilterBar({
  filterConfig = [],
  onChange,
  defaultOpen = true,
  isExport = false,
  onExport = () => {},
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [filters, setFilters] = useState(() => {
    // Inicializar filtros con valores por defecto
    const initial = {};
    filterConfig.forEach((config) => {
      initial[config.key] = config.defaultValue ?? (config.type === 'multiselect' ? [] : '');
    });
    return initial;
  });

  const toggle = () => setIsOpen(!isOpen);

  // Helper: obtener label de un valor
  const getLabel = (config, value) => {
    if (!value) return '—';

    if (config.type === 'multiselect') {
      if (!Array.isArray(value) || value.length === 0) return 'Ninguno';
      return value.map((v) => config.options.find((o) => o.value === v)?.label || v).join(', ');
    }

    if (config.type === 'daterange') {
      if (!value.from && !value.to) return 'Sin rango';
      return `${value.from || '...'} - ${value.to || '...'}`;
    }

    return config.options?.find((o) => String(o.value) === String(value))?.label ?? value;
  };

  // Generar chips de filtros activos
  const chips = useMemo(() => {
    const out = [];

    filterConfig.forEach((config) => {
      const value = filters[config.key];

      let isActive = false;

      if (config.type === 'multiselect') {
        isActive = Array.isArray(value) && value.length > 0;
      } else if (config.type === 'daterange') {
        isActive = value?.from || value?.to;
      } else {
        isActive = value !== '' && value !== null && value !== undefined;
      }

      if (isActive) {
        out.push({
          key: config.key,
          title: config.label,
          value: value,
          label: getLabel(config, value),
        });
      }
    });

    return out;
  }, [filters, filterConfig]);

  // Aplicar filtros y notificar al padre
  const apply = (nextFilters) => {
    setFilters(nextFilters);
    onChange?.(nextFilters);
  };

  // Cambiar un filtro específico
  const setOne = (key, value) => {
    apply({ ...filters, [key]: value });
  };

  // Limpiar un filtro específico
  const clearOne = (key) => {
    const config = filterConfig.find((c) => c.key === key);
    const defaultValue = config?.defaultValue ?? (config?.type === 'multiselect' ? [] : '');
    apply({ ...filters, [key]: defaultValue });
  };

  // Limpiar todos los filtros
  const clearAll = () => {
    const resetFilters = {};
    filterConfig.forEach((config) => {
      resetFilters[config.key] = config.defaultValue ?? (config.type === 'multiselect' ? [] : '');
    });
    apply(resetFilters);
  };

  // Renderizar contador de filtros activos
  const activeCount = chips.length;

  return (
    <Accordion
      className="lefticon-accordion custom-accordion-border accordion-border-box accordion-success"
      id="accordionDynamicFilters"
    >
      <AccordionItem>
        <h2 className="accordion-header" id="accordionFilterHeader">
          <button
            className={classnames('accordion-button', { collapsed: !isOpen })}
            type="button"
            onClick={toggle}
            style={{ cursor: 'pointer' }}
          >
            <div className="d-flex align-items-center gap-2 w-100">
              <i className="ri-filter-3-line fs-5"></i>
              <div className="fw-semibold">Filtros</div>

              {activeCount > 0 && (
                <span className="badge bg-primary rounded-pill ms-2">{activeCount}</span>
              )}

              {/* Empuja el botón a la derecha */}
              {isExport && (
                <div className="ms-auto d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                    onClick={(e) => {
                      e.stopPropagation(); // evita toggle del accordion
                      // 👉 tu lógica de exportación
                      onExport?.();
                    }}
                  >
                    <i className="ri-download-2-line"></i>
                    <span className="d-none d-sm-inline">Exportar</span>
                  </button>
                </div>
              )}
            </div>
          </button>
        </h2>

        <Collapse isOpen={isOpen} className="accordion-collapse">
          <div className="accordion-body">
            {/* Botón limpiar */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={clearAll}
                disabled={!chips.length}
              >
                <i className="ri-eraser-line me-1"></i>
                Limpiar todos
              </button>
            </div>

            {/* Grid de filtros */}
            <div className="row g-3">
              {filterConfig.map((config) => (
                <div key={config.key} className={config.col || 'col-12 col-md-6 col-lg-4'}>
                  <FilterField
                    config={config}
                    value={filters[config.key]}
                    onChange={(value) => setOne(config.key, value)}
                    getLabel={(val) => getLabel(config, val)}
                  />
                </div>
              ))}
            </div>

            {/* Chips de filtros aplicados */}
            <div className="mt-3">
              <div className="small text-secondary mb-2 fw-semibold">Filtros aplicados</div>

              {!chips.length ? (
                <div className="text-secondary small fst-italic">
                  Ninguno (mostrando todos los registros)
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {chips.map((c) => (
                    <span
                      key={c.key}
                      className="badge bg-info-subtle text-info border border-info rounded-pill px-3 py-2"
                    >
                      <span className="me-2">
                        <strong>{c.title}:</strong> {c.label}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm p-0 align-baseline text-info"
                        onClick={() => clearOne(c.key)}
                        aria-label={`Quitar filtro ${c.title}`}
                        style={{ lineHeight: 1 }}
                      >
                        <i className="ri-close-line"></i>
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Collapse>
      </AccordionItem>
    </Accordion>
  );
}

/**
 * Componente interno para renderizar cada campo de filtro
 */
function FilterField({ config, value, onChange, getLabel }) {
  const { key, label, type, icon, options, placeholder } = config;
  //console.log(value);

  // Calcular el badge según el tipo y valor
  const getBadgeInfo = () => {
    let isActive = false;
    let displayText = '';

    if (type === 'multiselect') {
      isActive = Array.isArray(value) && value.length > 0;
      displayText = isActive
        ? `${value.length} seleccionado${value.length > 1 ? 's' : ''}`
        : 'Ninguno';
    } else if (type === 'daterange') {
      isActive = value?.from || value?.to;
      displayText = isActive ? 'Rango activo' : 'Sin rango';
    } else if (type === 'text') {
      isActive = value && value.trim() !== '';
      displayText = isActive ? 'Filtrado' : 'Todos';
    } else {
      isActive = value !== '' && value !== null && value !== undefined && value !== '-1';
      displayText = isActive ? getLabel(value) : options?.[0]?.label || 'Todos';
    }

    return {
      className: isActive ? 'text-bg-primary' : 'text-bg-light border text-secondary',
      text: displayText,
    };
  };

  const badgeInfo = getBadgeInfo();

  return (
    <>
      {/* Header con label y badge */}
      <div className="d-flex align-items-center justify-content-between mb-1">
        <label className="form-label mb-0 small text-secondary fw-semibold">{label}</label>
        <span className={`badge rounded-pill ${badgeInfo.className}`}>{badgeInfo.text}</span>
      </div>

      {/* Campo según tipo */}
      {type === 'select' && (
        <div className="input-group input-group-sm">
          {icon && (
            <span className="input-group-text bg-light-subtle">
              <i className={icon}></i>
            </span>
          )}
          <select
            className="form-select"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          >
            {options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {type === 'multiselect' && (
        <div className="input-group input-group-sm">
          {icon && (
            <span className="input-group-text bg-light-subtle">
              <i className={icon}></i>
            </span>
          )}
          <select
            className="form-select"
            multiple
            value={Array.isArray(value) ? value : []}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions, (opt) => opt.value);
              onChange(selected);
            }}
            size={Math.min(options?.length || 3, 5)}
          >
            {options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {type === 'text' && (
        <div className="input-group input-group-sm">
          {icon && (
            <span className="input-group-text bg-light-subtle">
              <i className={icon}></i>
            </span>
          )}
          <input
            type="text"
            className="form-control"
            placeholder={placeholder || `Buscar por ${label.toLowerCase()}...`}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => onChange('')}
            >
              <i className="ri-close-line"></i>
            </button>
          )}
        </div>
      )}

      {type === 'daterange' && (
        <div className="d-flex gap-2">
          <div className="input-group input-group-sm">
            {icon && (
              <span className="input-group-text bg-light-subtle">
                <i className={icon}></i>
              </span>
            )}
            <input
              type="date"
              className="form-control"
              placeholder="Desde"
              value={value?.from || ''}
              onChange={(e) => onChange({ ...value, from: e.target.value })}
            />
          </div>
          <div className="input-group input-group-sm">
            <input
              type="date"
              className="form-control"
              placeholder="Hasta"
              value={value?.to || ''}
              onChange={(e) => onChange({ ...value, to: e.target.value })}
            />
          </div>
        </div>
      )}
    </>
  );
}
