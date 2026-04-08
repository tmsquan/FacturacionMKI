// ========================================
// EJEMPLOS AVANZADOS - DynamicFilterBar
// ========================================

import React, { useState, useEffect, useMemo } from 'react';
import DynamicFilterBar from './DynamicFilterBar';

// ========================================
// EJEMPLO 1: Filtros Dependientes
// ========================================
// Cuando un filtro afecta las opciones de otro

export function EjemploFiltrosDependientes() {
  const [filters, setFilters] = useState({});
  const [provincias, setProvincias] = useState([]);
  const [municipios, setMunicipios] = useState([]);

  // Cargar provincias al inicio
  useEffect(() => {
    // Simular carga de provincias
    setProvincias([
      { value: '1', label: 'San Salvador' },
      { value: '2', label: 'La Libertad' },
      { value: '3', label: 'Santa Ana' }
    ]);
  }, []);

  // Cargar municipios cuando cambia la provincia
  useEffect(() => {
    if (filters.provinciaId) {
      // Simular carga de municipios según provincia
      const municipiosPorProvincia = {
        '1': [
          { value: '1-1', label: 'San Salvador Centro' },
          { value: '1-2', label: 'Mejicanos' }
        ],
        '2': [
          { value: '2-1', label: 'Santa Tecla' },
          { value: '2-2', label: 'Antiguo Cuscatlán' }
        ],
        '3': [
          { value: '3-1', label: 'Santa Ana Centro' },
          { value: '3-2', label: 'Metapán' }
        ]
      };
      setMunicipios(municipiosPorProvincia[filters.provinciaId] || []);
    } else {
      setMunicipios([]);
    }
  }, [filters.provinciaId]);

  const filterConfig = [
    {
      key: 'provinciaId',
      label: 'Provincia',
      type: 'select',
      icon: 'ri-map-pin-line',
      options: [
        { value: '', label: 'Todas' },
        ...provincias
      ],
      defaultValue: '',
      col: 'col-12 col-md-6'
    },
    {
      key: 'municipioId',
      label: 'Municipio',
      type: 'select',
      icon: 'ri-building-line',
      options: [
        { value: '', label: filters.provinciaId ? 'Todos' : 'Seleccione provincia primero' },
        ...municipios
      ],
      defaultValue: '',
      col: 'col-12 col-md-6'
    }
  ];

  const handleFilterChange = (newFilters) => {
    // Si cambia la provincia, resetear el municipio
    if (newFilters.provinciaId !== filters.provinciaId) {
      newFilters.municipioId = '';
    }
    setFilters(newFilters);
  };

  return (
    <DynamicFilterBar
      filterConfig={filterConfig}
      onChange={handleFilterChange}
    />
  );
}

// ========================================
// EJEMPLO 2: Filtros con Carga Dinámica desde API
// ========================================

export function EjemploFiltrosDinamicos() {
  const [filters, setFilters] = useState({});
  const [catalogos, setCatalogos] = useState({
    estados: [],
    carreras: [],
    ciclos: []
  });

  // Cargar catálogos al montar el componente
  useEffect(() => {
    const fetchCatalogos = async () => {
      try {
        // Cargar en paralelo todos los catálogos
        const [estados, carreras, ciclos] = await Promise.all([
          fetch('/api/catalogos/estados').then(r => r.json()),
          fetch('/api/catalogos/carreras').then(r => r.json()),
          fetch('/api/catalogos/ciclos').then(r => r.json())
        ]);

        setCatalogos({
          estados: estados.data,
          carreras: carreras.data,
          ciclos: ciclos.data
        });
      } catch (error) {
        console.error('Error cargando catálogos:', error);
      }
    };

    fetchCatalogos();
  }, []);

  const filterConfig = [
    {
      key: 'estadoId',
      label: 'Estado',
      type: 'select',
      icon: 'ri-flag-2-line',
      options: [
        { value: '', label: 'Todos' },
        ...catalogos.estados.map(e => ({
          value: e.id.toString(),
          label: e.nombre
        }))
      ],
      defaultValue: '',
      col: 'col-12 col-md-4'
    },
    {
      key: 'carreraId',
      label: 'Carrera',
      type: 'select',
      icon: 'ri-graduation-cap-line',
      options: [
        { value: '', label: 'Todas' },
        ...catalogos.carreras.map(c => ({
          value: c.id.toString(),
          label: c.nombre
        }))
      ],
      defaultValue: '',
      col: 'col-12 col-md-4'
    },
    {
      key: 'cicloId',
      label: 'Ciclo',
      type: 'select',
      icon: 'ri-calendar-line',
      options: [
        { value: '', label: 'Todos' },
        ...catalogos.ciclos.map(c => ({
          value: c.id.toString(),
          label: c.nombre
        }))
      ],
      defaultValue: '',
      col: 'col-12 col-md-4'
    }
  ];

  return (
    <DynamicFilterBar
      filterConfig={filterConfig}
      onChange={setFilters}
    />
  );
}

// ========================================
// EJEMPLO 3: Filtros con Persistencia en URL
// ========================================

import { useHistory, useLocation } from 'react-router-dom';

export function EjemploFiltrosConURL() {
  const history = useHistory();
  const location = useLocation();

  // Leer filtros desde URL al cargar
  const getFiltersFromURL = () => {
    const params = new URLSearchParams(location.search);
    return {
      estado: params.get('estado') || '',
      carrera: params.get('carrera') || '',
      fechaDesde: params.get('fechaDesde') || '',
      fechaHasta: params.get('fechaHasta') || ''
    };
  };

  const [filters, setFilters] = useState(getFiltersFromURL);

  // Actualizar URL cuando cambian los filtros
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);

    // Construir query string
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        if (typeof value === 'object') {
          // Para daterange
          if (value.from) params.append(`${key}Desde`, value.from);
          if (value.to) params.append(`${key}Hasta`, value.to);
        } else {
          params.append(key, value);
        }
      }
    });

    // Actualizar URL sin recargar la página
    history.push({
      pathname: location.pathname,
      search: params.toString()
    });
  };

  const filterConfig = [
    {
      key: 'estado',
      label: 'Estado',
      type: 'select',
      icon: 'ri-flag-2-line',
      options: [
        { value: '', label: 'Todos' },
        { value: 'activo', label: 'Activo' },
        { value: 'inactivo', label: 'Inactivo' }
      ],
      defaultValue: filters.estado
    }
  ];

  return (
    <DynamicFilterBar
      filterConfig={filterConfig}
      onChange={handleFilterChange}
    />
  );
}

// ========================================
// EJEMPLO 4: Filtros con Validación
// ========================================

export function EjemploFiltrosConValidacion() {
  const [filters, setFilters] = useState({});
  const [errors, setErrors] = useState({});

  const filterConfig = [
    {
      key: 'fechaRango',
      label: 'Rango de Fechas',
      type: 'daterange',
      icon: 'ri-calendar-line',
      defaultValue: { from: '', to: '' },
      col: 'col-12'
    },
    {
      key: 'edad',
      label: 'Edad',
      type: 'text',
      icon: 'ri-user-line',
      placeholder: 'Edad mínima...',
      defaultValue: ''
    }
  ];

  const validateFilters = (newFilters) => {
    const newErrors = {};

    // Validar rango de fechas
    if (newFilters.fechaRango?.from && newFilters.fechaRango?.to) {
      const from = new Date(newFilters.fechaRango.from);
      const to = new Date(newFilters.fechaRango.to);
      
      if (from > to) {
        newErrors.fechaRango = 'La fecha inicial no puede ser mayor que la final';
      }
      
      // Validar que no sea más de 1 año
      const diffMonths = (to - from) / (1000 * 60 * 60 * 24 * 30);
      if (diffMonths > 12) {
        newErrors.fechaRango = 'El rango no puede ser mayor a 1 año';
      }
    }

    // Validar edad
    if (newFilters.edad) {
      const edad = parseInt(newFilters.edad);
      if (isNaN(edad) || edad < 0 || edad > 150) {
        newErrors.edad = 'Edad inválida';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFilterChange = (newFilters) => {
    if (validateFilters(newFilters)) {
      setFilters(newFilters);
      // Aplicar filtros...
    }
  };

  return (
    <div>
      <DynamicFilterBar
        filterConfig={filterConfig}
        onChange={handleFilterChange}
      />
      
      {/* Mostrar errores de validación */}
      {Object.keys(errors).length > 0 && (
        <div className="alert alert-danger mt-2">
          {Object.entries(errors).map(([key, message]) => (
            <div key={key}>{message}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========================================
// EJEMPLO 5: Filtros con Búsqueda Avanzada
// ========================================

export function EjemploFiltrosAvanzados() {
  const [filters, setFilters] = useState({});
  const [data, setData] = useState([]);

  const filterConfig = [
    {
      key: 'busquedaGlobal',
      label: 'Búsqueda Global',
      type: 'text',
      icon: 'ri-search-line',
      placeholder: 'Buscar en todos los campos...',
      defaultValue: '',
      col: 'col-12'
    },
    {
      key: 'estado',
      label: 'Estado',
      type: 'multiselect',
      icon: 'ri-flag-2-line',
      options: [
        { value: '1', label: 'Activo' },
        { value: '2', label: 'Inactivo' },
        { value: '3', label: 'Pendiente' }
      ],
      defaultValue: [],
      col: 'col-12 col-md-4'
    },
    {
      key: 'prioridad',
      label: 'Prioridad',
      type: 'select',
      icon: 'ri-alert-line',
      options: [
        { value: '', label: 'Todas' },
        { value: 'alta', label: 'Alta' },
        { value: 'media', label: 'Media' },
        { value: 'baja', label: 'Baja' }
      ],
      defaultValue: '',
      col: 'col-12 col-md-4'
    },
    {
      key: 'fechaCreacion',
      label: 'Fecha de Creación',
      type: 'daterange',
      icon: 'ri-calendar-line',
      defaultValue: { from: '', to: '' },
      col: 'col-12 col-md-4'
    }
  ];

  // Aplicar filtros complejos
  const filteredData = useMemo(() => {
    let result = [...data];

    // Búsqueda global
    if (filters.busquedaGlobal) {
      const searchTerm = filters.busquedaGlobal.toLowerCase();
      result = result.filter(item =>
        Object.values(item).some(value =>
          String(value).toLowerCase().includes(searchTerm)
        )
      );
    }

    // Filtro multiselect de estados
    if (filters.estado?.length > 0) {
      result = result.filter(item =>
        filters.estado.includes(String(item.estadoId))
      );
    }

    // Filtro de prioridad
    if (filters.prioridad) {
      result = result.filter(item =>
        item.prioridad === filters.prioridad
      );
    }

    // Filtro de rango de fechas
    if (filters.fechaCreacion?.from || filters.fechaCreacion?.to) {
      result = result.filter(item => {
        const itemDate = new Date(item.fechaCreacion);
        const from = filters.fechaCreacion.from ? new Date(filters.fechaCreacion.from) : null;
        const to = filters.fechaCreacion.to ? new Date(filters.fechaCreacion.to) : null;

        if (from && itemDate < from) return false;
        if (to && itemDate > to) return false;
        return true;
      });
    }

    return result;
  }, [data, filters]);

  return (
    <div>
      <DynamicFilterBar
        filterConfig={filterConfig}
        onChange={setFilters}
      />
      
      <div className="mt-3">
        <p>Mostrando {filteredData.length} de {data.length} registros</p>
      </div>
    </div>
  );
}

// ========================================
// EJEMPLO 6: Filtros con Guardado de Preferencias
// ========================================

export function EjemploFiltrosConPreferencias() {
  const STORAGE_KEY = 'tabla-filtros-preferencias';

  // Cargar filtros guardados
  const loadSavedFilters = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      console.error('Error loading saved filters:', error);
      return {};
    }
  };

  const [filters, setFilters] = useState(loadSavedFilters);

  const filterConfig = [
    {
      key: 'estado',
      label: 'Estado',
      type: 'select',
      icon: 'ri-flag-2-line',
      options: [
        { value: '', label: 'Todos' },
        { value: '1', label: 'Activo' },
        { value: '2', label: 'Inactivo' }
      ],
      defaultValue: filters.estado || ''
    }
  ];

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    
    // Guardar en localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newFilters));
    } catch (error) {
      console.error('Error saving filters:', error);
    }
  };

  const clearSavedFilters = () => {
    localStorage.removeItem(STORAGE_KEY);
    setFilters({});
  };

  return (
    <div>
      <DynamicFilterBar
        filterConfig={filterConfig}
        onChange={handleFilterChange}
      />
      
      <button
        className="btn btn-sm btn-outline-secondary mt-2"
        onClick={clearSavedFilters}
      >
        Limpiar preferencias guardadas
      </button>
    </div>
  );
}

// ========================================
// EJEMPLO 7: Integración Completa con Tabla Server-Side
// ========================================

export function EjemploCompletoServerSide() {
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState({
    data: [],
    totalRecords: 0,
    currentPage: 1,
    pageSize: 10,
    search: ''
  });

  const filterConfig = [
    {
      key: 'estado',
      label: 'Estado',
      type: 'select',
      icon: 'ri-flag-2-line',
      options: [
        { value: '', label: 'Todos' },
        { value: '1', label: 'Activo' },
        { value: '2', label: 'Inactivo' }
      ],
      col: 'col-12 col-md-3'
    },
    {
      key: 'categorias',
      label: 'Categorías',
      type: 'multiselect',
      icon: 'ri-list-check',
      options: [
        { value: '1', label: 'Categoría A' },
        { value: '2', label: 'Categoría B' },
        { value: '3', label: 'Categoría C' }
      ],
      defaultValue: [],
      col: 'col-12 col-md-3'
    },
    {
      key: 'fecha',
      label: 'Fecha',
      type: 'daterange',
      icon: 'ri-calendar-line',
      defaultValue: { from: '', to: '' },
      col: 'col-12 col-md-6'
    }
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {
        page: dataSource.currentPage,
        pageSize: dataSource.pageSize,
        search: dataSource.search,
        estado: filters.estado,
        categorias: filters.categorias?.join(','),
        fechaDesde: filters.fecha?.from,
        fechaHasta: filters.fecha?.to
      };

      const response = await fetch('/api/data?' + new URLSearchParams(params));
      const result = await response.json();

      setDataSource(prev => ({
        ...prev,
        data: result.data,
        totalRecords: result.totalRecords
      }));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 500); // Debounce de 500ms

    return () => clearTimeout(timer);
  }, [filters, dataSource.currentPage, dataSource.pageSize, dataSource.search]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    // Resetear a página 1 cuando cambian los filtros
    setDataSource(prev => ({ ...prev, currentPage: 1 }));
  };

  return (
    <div>
      <DynamicFilterBar
        filterConfig={filterConfig}
        onChange={handleFilterChange}
      />
      
      {loading ? (
        <div>Cargando...</div>
      ) : (
        <>
          <table>
            {/* Renderizar tabla con dataSource.data */}
          </table>
          <p>Total: {dataSource.totalRecords} registros</p>
        </>
      )}
    </div>
  );
}
