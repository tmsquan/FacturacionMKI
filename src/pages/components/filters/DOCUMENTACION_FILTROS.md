# DynamicFilterBar - Documentación

## 📋 Descripción

`DynamicFilterBar` es un componente de barra de filtros dinámico y completamente reutilizable que:

- ✅ Maneja automáticamente el estado de los filtros
- ✅ Soporta múltiples tipos de filtros (select, multiselect, text, daterange)
- ✅ Muestra chips de filtros activos
- ✅ Es totalmente configurable mediante props
- ✅ Responsive y con UI moderna
- ✅ Se integra fácilmente con cualquier tabla o listado

---

## 🚀 Uso Básico

```jsx
import DynamicFilterBar from './DynamicFilterBar';

function MiComponente() {
  const [filters, setFilters] = useState({});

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
      defaultValue: ''
    }
  ];

  return (
    <DynamicFilterBar
      filterConfig={filterConfig}
      onChange={setFilters}
    />
  );
}
```

---

## 📝 Props

| Prop | Tipo | Requerido | Default | Descripción |
|------|------|-----------|---------|-------------|
| `filterConfig` | `Array` | ✅ | `[]` | Configuración de los filtros |
| `onChange` | `Function` | ❌ | - | Callback cuando cambian los filtros |
| `defaultOpen` | `Boolean` | ❌ | `true` | Si el acordeón inicia abierto |

---

## 🎯 Configuración de Filtros (filterConfig)

Cada filtro se define con un objeto que contiene:

### Propiedades Comunes

| Propiedad | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `key` | `string` | ✅ | Identificador único del filtro |
| `label` | `string` | ✅ | Etiqueta visible del filtro |
| `type` | `string` | ✅ | Tipo de filtro (ver tipos disponibles) |
| `icon` | `string` | ❌ | Clase de icono de Remix Icon |
| `defaultValue` | `any` | ❌ | Valor inicial del filtro |
| `col` | `string` | ❌ | Clases de columna Bootstrap |

### Tipos de Filtros Disponibles

#### 1. **SELECT** (Lista desplegable simple)

```javascript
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
  defaultValue: '',
  col: 'col-12 col-md-6 col-lg-4'
}
```

**Valor retornado:** `string` (valor seleccionado)

---

#### 2. **MULTISELECT** (Selección múltiple)

```javascript
{
  key: 'categorias',
  label: 'Categorías',
  type: 'multiselect',
  icon: 'ri-checkbox-multiple-line',
  options: [
    { value: '1', label: 'Categoría A' },
    { value: '2', label: 'Categoría B' },
    { value: '3', label: 'Categoría C' }
  ],
  defaultValue: [],
  col: 'col-12 col-md-6 col-lg-4'
}
```

**Valor retornado:** `Array<string>` (array de valores seleccionados)

**Ejemplo de uso:**
```javascript
// filters.categorias = ['1', '3']
if (filters.categorias?.length > 0) {
  data = data.filter(item => 
    filters.categorias.includes(String(item.categoriaId))
  );
}
```

---

#### 3. **TEXT** (Campo de texto libre)

```javascript
{
  key: 'nombre',
  label: 'Nombre',
  type: 'text',
  icon: 'ri-search-line',
  placeholder: 'Buscar por nombre...',
  defaultValue: '',
  col: 'col-12 col-md-6 col-lg-4'
}
```

**Valor retornado:** `string` (texto ingresado)

**Ejemplo de uso:**
```javascript
if (filters.nombre) {
  data = data.filter(item => 
    item.nombre.toLowerCase().includes(filters.nombre.toLowerCase())
  );
}
```

---

#### 4. **DATERANGE** (Rango de fechas)

```javascript
{
  key: 'fechaCreacion',
  label: 'Fecha de Creación',
  type: 'daterange',
  icon: 'ri-calendar-line',
  defaultValue: { from: '', to: '' },
  col: 'col-12 col-md-6 col-lg-6'
}
```

**Valor retornado:** `Object` con estructura `{ from: string, to: string }`

**Ejemplo de uso:**
```javascript
if (filters.fechaCreacion?.from || filters.fechaCreacion?.to) {
  data = data.filter(item => {
    const fecha = new Date(item.fechaCreacion);
    const from = filters.fechaCreacion.from ? new Date(filters.fechaCreacion.from) : null;
    const to = filters.fechaCreacion.to ? new Date(filters.fechaCreacion.to) : null;
    
    if (from && fecha < from) return false;
    if (to && fecha > to) return false;
    return true;
  });
}
```

---

## 💡 Ejemplos Completos

### Ejemplo 1: Filtros para Tabla de Estudiantes

```javascript
const filterConfig = [
  {
    key: 'estado',
    label: 'Estado',
    type: 'select',
    icon: 'ri-flag-2-line',
    options: [
      { value: '', label: 'Todos' },
      { value: 'activo', label: 'Activo' },
      { value: 'inactivo', label: 'Inactivo' },
      { value: 'graduado', label: 'Graduado' }
    ],
    defaultValue: '',
    col: 'col-12 col-md-4'
  },
  {
    key: 'carrera',
    label: 'Carrera',
    type: 'select',
    icon: 'ri-graduation-cap-line',
    options: [
      { value: '', label: 'Todas' },
      { value: '1', label: 'Ingeniería' },
      { value: '2', label: 'Medicina' },
      { value: '3', label: 'Derecho' }
    ],
    defaultValue: '',
    col: 'col-12 col-md-4'
  },
  {
    key: 'carnet',
    label: 'Carnet',
    type: 'text',
    icon: 'ri-barcode-line',
    placeholder: 'Buscar por carnet...',
    defaultValue: '',
    col: 'col-12 col-md-4'
  }
];

function TablaEstudiantes() {
  const [filters, setFilters] = useState({});
  const [students, setStudents] = useState([]);

  // Aplicar filtros
  const filteredStudents = useMemo(() => {
    let result = students;
    
    if (filters.estado) {
      result = result.filter(s => s.estado === filters.estado);
    }
    
    if (filters.carrera) {
      result = result.filter(s => s.carreraId === filters.carrera);
    }
    
    if (filters.carnet) {
      result = result.filter(s => 
        s.carnet.toLowerCase().includes(filters.carnet.toLowerCase())
      );
    }
    
    return result;
  }, [students, filters]);

  return (
    <div>
      <DynamicFilterBar
        filterConfig={filterConfig}
        onChange={setFilters}
      />
      
      <Table data={filteredStudents} />
    </div>
  );
}
```

---

### Ejemplo 2: Filtros con Llamada a API

```javascript
function TablaConAPI() {
  const [filters, setFilters] = useState({});
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);

  const filterConfig = [
    {
      key: 'estadoId',
      label: 'Estado',
      type: 'select',
      icon: 'ri-flag-2-line',
      options: [
        { value: '', label: 'Todos' },
        { value: '1', label: 'Activo' },
        { value: '2', label: 'Inactivo' }
      ]
    },
    {
      key: 'fechaRango',
      label: 'Rango de Fechas',
      type: 'daterange',
      icon: 'ri-calendar-line',
      defaultValue: { from: '', to: '' }
    }
  ];

  // Fetch data cuando cambian los filtros
  useEffect(() => {
    const fetchData = async () => {
      const params = {
        page,
        ...filters,
        // Si el API espera formato diferente:
        fechaDesde: filters.fechaRango?.from,
        fechaHasta: filters.fechaRango?.to
      };
      
      const response = await api.getData(params);
      setData(response.data);
    };

    fetchData();
  }, [filters, page]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1); // Resetear a página 1
  };

  return (
    <div>
      <DynamicFilterBar
        filterConfig={filterConfig}
        onChange={handleFilterChange}
      />
      
      <Table data={data} />
    </div>
  );
}
```

---

### Ejemplo 3: Filtros con Server-Side Filtering

```javascript
function TablaServerSide() {
  const [filters, setFilters] = useState({});
  const [dataSource, setDataSource] = useState({
    data: [],
    totalRecords: 0,
    currentPage: 1,
    pageSize: 10
  });

  const filterConfig = [
    {
      key: 'paquete',
      label: 'Paquete',
      type: 'select',
      icon: 'ri-box-3-line',
      options: [
        { value: '', label: 'Todos' },
        { value: 'SI', label: 'Con paquete' },
        { value: 'NO', label: 'Sin paquete' }
      ]
    },
    {
      key: 'materias',
      label: 'Materias',
      type: 'multiselect',
      icon: 'ri-book-line',
      options: [
        { value: '1', label: 'Matemáticas' },
        { value: '2', label: 'Física' },
        { value: '3', label: 'Química' }
      ],
      defaultValue: []
    }
  ];

  const fetchData = async () => {
    // Construir parámetros para el API
    const params = {
      page: dataSource.currentPage,
      pageSize: dataSource.pageSize,
      paquete: filters.paquete,
      materias: filters.materias?.join(',') // Convertir array a string
    };

    const response = await api.getData(params);
    
    setDataSource(prev => ({
      ...prev,
      data: response.data,
      totalRecords: response.totalRecords
    }));
  };

  useEffect(() => {
    fetchData();
  }, [filters, dataSource.currentPage, dataSource.pageSize]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setDataSource(prev => ({ ...prev, currentPage: 1 }));
  };

  return (
    <DynamicFilterBar
      filterConfig={filterConfig}
      onChange={handleFilterChange}
    />
  );
}
```

---

## 🎨 Personalización de Estilos

### Modificar clases de columna

```javascript
{
  key: 'estado',
  label: 'Estado',
  type: 'select',
  // Controla el ancho del filtro
  col: 'col-12 col-md-6 col-lg-3 col-xl-2'
}
```

### Tamaños comunes

- **Full width**: `col-12`
- **Media pantalla**: `col-12 col-md-6`
- **Un tercio**: `col-12 col-md-6 col-lg-4`
- **Un cuarto**: `col-12 col-md-6 col-lg-3`

---

## ⚡ Performance y Optimización

### 1. Usar useMemo para filtros costosos

```javascript
const filteredData = useMemo(() => {
  return data.filter(item => {
    // Lógica de filtrado costosa
    if (filters.categoria && item.categoria !== filters.categoria) return false;
    if (filters.estado && item.estado !== filters.estado) return false;
    return true;
  });
}, [data, filters]); // Solo recalcular cuando cambian data o filters
```

### 2. Debounce para filtros de texto

```javascript
const [textFilter, setTextFilter] = useState('');
const [debouncedText, setDebouncedText] = useState('');

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedText(textFilter);
  }, 500);
  
  return () => clearTimeout(timer);
}, [textFilter]);

// Usar debouncedText en lugar de textFilter para filtrar
```

### 3. Paginación cuando hay muchos registros

Siempre combina filtros con paginación para grandes volúmenes de datos.

---

## 🔧 Troubleshooting

### Los filtros no se aplican

Asegúrate de:
1. Pasar correctamente el callback `onChange`
2. Usar el estado retornado para filtrar los datos
3. Verificar que las keys en filterConfig coincidan con tus datos

### Los chips no se muestran

Verifica que:
1. Los valores no estén vacíos
2. Para multiselect, el defaultValue sea un array `[]`
3. Para daterange, el defaultValue sea un objeto `{ from: '', to: '' }`

### Performance lento

Considera:
1. Implementar filtrado server-side
2. Usar useMemo para cálculos pesados
3. Implementar virtual scrolling para listas largas
4. Debounce para filtros de texto

---

## 📦 Dependencias

- React 16.8+
- reactstrap
- classnames
- Bootstrap 5 (para estilos)
- Remix Icon (para iconos)

---

## 🎯 Tips y Mejores Prácticas

1. **Siempre resetea a página 1** cuando cambien los filtros
2. **Usa iconos descriptivos** para mejorar UX
3. **Limita el número de filtros** a 6-8 para no abrumar al usuario
4. **Ordena los filtros** de más a menos usados
5. **Usa valores semánticos** en las options (evita códigos numéricos cuando sea posible)
6. **Muestra contadores** de resultados filtrados
7. **Implementa URL params** para filtros persistentes (opcional)

---

## 🚀 Próximas Mejoras Posibles

- [ ] Soporte para filtros de rango numérico
- [ ] Autocompletado para filtros de texto
- [ ] Guardar/cargar configuraciones de filtros
- [ ] Export de datos filtrados
- [ ] Filtros favoritos
- [ ] Modo compacto/expandido
- [ ] Soporte para operadores (AND/OR)

---

## 📄 Licencia

Este componente es de uso libre para tu proyecto.
