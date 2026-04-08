import React, { useState, useEffect } from 'react';
import {
  Col,
  Container,
  Row,
  Table,
  Input,
} from 'reactstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import {
  getPagProcesoNI,
  postSendCreEstudiante,
  postSendCreAdmision,
} from '../../../../helpers/backend_helper';
import { getBadgeClass, getIconClass } from '../../../../helpers/utils_helper';
import Loading from '../../../../Components/Common/Loading';
import PaginatorServer from '../../../../Components/Common/PaginatorServer';
import TableSearchNoResult from '../../../../Components/Common/TableSearchNoResult';
import CatchErrorAlert from '../../../../Components/Common/CatchErrorAlert';
import { PopoverWithButton } from '../../../../pages/components/popover/Popover';
import DynamicFilterBar from './DynamicFilterBar';

const MySwal = withReactContent(Swal);

const TableNiAll = ({ ciclo }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [dataSource, setDataSource] = useState({
    data: [],
    totalRows: 0,
    pageSize: 10,
    currentPage: 1,
    search: '',
    totalRecords: 0,
  });
  
  // Estado para los filtros
  const [filters, setFilters] = useState({});

  // Configuración de filtros dinámicos
  const filterConfig = [
    {
      key: 'estadoId',
      label: 'Estado General',
      type: 'select',
      icon: 'ri-flag-2-line',
      options: [
        { value: '', label: 'Todos' },
        { value: '1', label: 'En proceso' },
        { value: '2', label: 'Pendiente' },
        { value: '3', label: 'Rechazado' },
        { value: '4', label: 'Aprobado' },
        { value: '5', label: 'En revisión' },
        { value: '6', label: 'Completado' },
      ],
      defaultValue: '',
      col: 'col-12 col-md-6 col-lg-3'
    },
    {
      key: 'paquete',
      label: 'Paquete',
      type: 'select',
      icon: 'ri-box-3-line',
      options: [
        { value: '', label: 'Todos' },
        { value: 'SI', label: 'Con paquete' },
        { value: 'NO', label: 'Sin paquete' },
      ],
      defaultValue: '',
      col: 'col-12 col-md-6 col-lg-3'
    },
    {
      key: 'matricula',
      label: 'Matrícula',
      type: 'select',
      icon: 'ri-file-list-3-line',
      options: [
        { value: '', label: 'Todos' },
        { value: 'SI', label: 'Con matrícula' },
        { value: 'NO', label: 'Sin matrícula' },
      ],
      defaultValue: '',
      col: 'col-12 col-md-6 col-lg-3'
    },
    {
      key: 'medioCreacion',
      label: 'Medio de Creación',
      type: 'select',
      icon: 'ri-computer-line',
      options: [
        { value: '', label: 'Todos' },
        { value: '0', label: 'Presencial' },
        { value: '1', label: 'En línea' },
      ],
      defaultValue: '',
      col: 'col-12 col-md-6 col-lg-3'
    },
    // Ejemplo de filtro de texto
    {
      key: 'carnet',
      label: 'Carnet',
      type: 'text',
      icon: 'ri-barcode-line',
      placeholder: 'Buscar por carnet...',
      defaultValue: '',
      col: 'col-12 col-md-6 col-lg-4'
    },
    // Ejemplo de multiselect (si lo necesitas)
    /*
    {
      key: 'estadosMultiples',
      label: 'Estados Múltiples',
      type: 'multiselect',
      icon: 'ri-checkbox-multiple-line',
      options: [
        { value: '1', label: 'En proceso' },
        { value: '2', label: 'Pendiente' },
        { value: '3', label: 'Rechazado' },
      ],
      defaultValue: [],
      col: 'col-12 col-md-6 col-lg-4'
    },
    */
    // Ejemplo de rango de fechas (si lo necesitas)
    /*
    {
      key: 'fechaCreacion',
      label: 'Fecha de Creación',
      type: 'daterange',
      icon: 'ri-calendar-line',
      defaultValue: { from: '', to: '' },
      col: 'col-12 col-md-6 col-lg-4'
    },
    */
  ];

  // Función para construir parámetros de filtro para el API
  const buildFilterParams = () => {
    const params = {};
    
    // Aquí adaptas los filtros al formato que espera tu API
    if (filters.estadoId) params.codEstado = filters.estadoId;
    if (filters.paquete) params.paquete = filters.paquete;
    if (filters.matricula) params.matricula = filters.matricula;
    if (filters.medioCreacion) params.medioCreacion = filters.medioCreacion;
    if (filters.carnet) params.carnet = filters.carnet;
    
    // Para multiselect
    // if (filters.estadosMultiples?.length > 0) params.estados = filters.estadosMultiples.join(',');
    
    // Para daterange
    // if (filters.fechaCreacion?.from) params.fechaDesde = filters.fechaCreacion.from;
    // if (filters.fechaCreacion?.to) params.fechaHasta = filters.fechaCreacion.to;
    
    return params;
  };

  // fetchData con soporte para filtros
  const fetchData = async (codEstado = 7, allData = false) => {
    try {
      setIsLoading(true);

      const { pageSize, currentPage, search } = dataSource;
      const codcil = ciclo || 0;
      
      // Construir parámetros de filtro
      const filterParams = buildFilterParams();
      
      // Si allData es true, ignorar filtros específicos
      const finalCodEstado = allData ? 0 : (filterParams.codEstado || codEstado);

      // Aquí modificas tu llamada al API para incluir los filtros
      // Ejemplo: const res = await getPagProcesoNI(currentPage, pageSize, search, finalCodEstado, codcil, filterParams);
      const res = await getPagProcesoNI(currentPage, pageSize, search, finalCodEstado, codcil);

      if (!res.succeeded) {
        throw new Error(res.message);
      }
      const { data } = res;

      // Aplicar filtros del lado del cliente si el API no los soporta
      let filteredData = data.data;
      
      // Filtrar por paquete
      if (filters.paquete) {
        filteredData = filteredData.filter(item => item.paquete === filters.paquete);
      }
      
      // Filtrar por matrícula
      if (filters.matricula) {
        filteredData = filteredData.filter(item => item.matricula === filters.matricula);
      }
      
      // Filtrar por medio de creación
      if (filters.medioCreacion !== '' && filters.medioCreacion !== undefined) {
        filteredData = filteredData.filter(item => String(item.creado) === filters.medioCreacion);
      }
      
      // Filtrar por carnet
      if (filters.carnet) {
        const carnetLower = filters.carnet.toLowerCase();
        filteredData = filteredData.filter(item => 
          item.per_carnet_ni?.toLowerCase().includes(carnetLower) ||
          item.per_carnet?.toLowerCase().includes(carnetLower)
        );
      }

      setDataSource((prev) => ({
        ...prev,
        data: filteredData,
        totalRows: data.totalPages,
        totalRecords: filteredData.length, // Usar el total filtrado
        currentPage: data.currentPage,
      }));
    } catch (error) {
      setError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlerSendCredenciales = async (codper, tipo) => {
    const arr = {
      codper: Number(codper),
    };

    try {
      const confirmResult = await MySwal.fire({
        title: '¿Desea enviar las credenciales?',
        text: 'Una vez enviadas no podrá revertir esta acción.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, enviar',
        cancelButtonText: 'Cancelar',
      });

      if (!confirmResult.isConfirmed) {
        return;
      }

      MySwal.fire({
        title: 'Enviando',
        html: '<center>Espere...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      let result = {};
      if (tipo === 'admision') {
        result = await postSendCreAdmision(arr);
      } else if (tipo === 'estudiante') {
        result = await postSendCreEstudiante(arr);
      }

      MySwal.close();

      if (result) {
        MySwal.fire({
          icon: 'success',
          title: 'Enviado con éxito',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
          },
        });
      } else {
        MySwal.fire({
          icon: 'error',
          title: 'Error al enviar',
          text: result.message || 'Intente nuevamente',
          showConfirmButton: true,
          confirmButtonText: 'Entendido',
        });
      }
    } catch (er) {
      console.log('Error en observación:', er);
      MySwal.close();
    }
  };

  // Effect para cargar datos cuando cambian filtros, búsqueda, paginación o ciclo
  useEffect(() => {
    setIsLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      fetchData(7, true);
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
    //eslint-disable-next-line
  }, [dataSource.pageSize, dataSource.currentPage, dataSource.search, ciclo, filters]);

  // Handler cuando cambian los filtros
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    // Resetear a la página 1 cuando cambian los filtros
    setDataSource((prev) => ({
      ...prev,
      currentPage: 1,
    }));
  };

  return (
    <div className="tab-pane active sha-89 p-lg-3">
      <CatchErrorAlert innerException={error} onClean={setError} />
      
      {/* Barra de búsqueda */}
      <div className="search-box mb-3">
        <Input
          type="search"
          placeholder={`Buscar en ${dataSource.totalRecords} registros...`}
          className="form-control form-control-sm search bg-light border-primary"
          autoComplete="off"
          onChange={(e) => {
            const value = e.target.value;
            setDataSource((prev) => ({
              ...prev,
              search: value,
              currentPage: 1,
            }));
          }}
          id="search-bar"
          value={dataSource.search || ''}
        />
        <i className="ri-search-line search-icon"></i>
      </div>

      {!isLoading ? (
        <div className="">
          {/* Barra de filtros dinámica */}
          <div className="py-2">
            <Row>
              <Col xs={12}>
                <DynamicFilterBar
                  filterConfig={filterConfig}
                  onChange={handleFilterChange}
                  defaultOpen={true}
                />
              </Col>
            </Row>
          </div>

          {/* Tabla */}
          <div className="table-responsive mt-3">
            <Table borderless striped hover size="sm" className="align-middle table-nowrap mb-0">
              <thead>
                <tr>
                  <th scope="col">CARNET NI</th>
                  <th scope="col">CARNET REAL</th>
                  <th scope="col">NOMBRE</th>
                  <th scope="col">PAQUETE</th>
                  <th scope="col">MATRICULA</th>
                  <th scope="col">ESTADO</th>
                  <th scope="col">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                <TableSearchNoResult data={dataSource.data} />
                {dataSource.data.map((obj, idx) => (
                  <tr key={`t1${idx}`}>
                    <td className="fw-medium">{obj.per_carnet_ni}</td>
                    <td className="fw-medium">{obj.per_carnet}</td>
                    <td>
                      <div className="d-flex flex-column">
                        <span>{`${obj.per_nombres} ${obj.per_apellidos}`}</span>
                        <span className="fs-10 text-muted">
                          Medio: {obj.creado === 0 ? 'Presencial' : 'En línea'}
                        </span>
                      </div>
                    </td>
                    <td className="fw-medium">
                      {obj.paquete === 'NO' ? (
                        <span className="badge bg-danger-subtle text-danger">{obj.paquete}</span>
                      ) : (
                        <span className="badge bg-success-subtle text-success">{obj.paquete}</span>
                      )}
                    </td>
                    <td className="fw-medium">
                      {obj.matricula === 'NO' ? (
                        <span className="badge bg-danger-subtle text-danger">{obj.matricula}</span>
                      ) : (
                        <span className="badge bg-success-subtle text-success">
                          {obj.matricula}
                        </span>
                      )}
                    </td>
                    <td className="fw-medium">
                      <PopoverWithButton
                        id={`popDismiss-${obj.pro_codigo}`}
                        buttonText="Ver estados"
                        icon={
                          <i
                            className={`${getIconClass(
                              Number(obj.pro_codestado)
                            )} label-icon align-middle fs-16 me-2`}
                          ></i>
                        }
                        buttonColor="soft-info"
                        placement="bottom"
                        header="Estados"
                        trigger="focus"
                        buttonProps={{
                          size: 'sm',
                          className: 'btn-label rounded-pill',
                        }}
                        popoverProps={{ className: 'popover-wide' }}
                      >
                        <div className="container-fluid px-0">
                          <div className="row g-2 align-items-center">
                            <div className="col-6 fw-semibold">Estado General</div>
                            <div className="col-6">
                              <span
                                className={`${getBadgeClass(Number(obj.pro_codestado))} text-wrap`}
                                style={{
                                  whiteSpace: 'normal',
                                  overflowWrap: 'anywhere',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {obj.est_nombre}
                              </span>
                            </div>

                            <div className="col-6 fw-semibold">Admisión</div>
                            <div className="col-6">
                              <span
                                className={`${getBadgeClass(Number(obj.pro_sol_admision))} text-wrap`}
                                style={{
                                  whiteSpace: 'normal',
                                  overflowWrap: 'anywhere',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {obj.estado_admision}
                              </span>
                            </div>

                            <div className="col-6 fw-semibold">Socioeconómico</div>
                            <div className="col-6">
                              <span
                                className={`${getBadgeClass(
                                  Number(obj.pro_sol_socioeconomico)
                                )} text-wrap`}
                                style={{
                                  whiteSpace: 'normal',
                                  overflowWrap: 'anywhere',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {obj.estado_socioeconomico}
                              </span>
                            </div>
                          </div>
                        </div>
                      </PopoverWithButton>
                    </td>
                    <td className="fw-medium">
                      {obj.paquete === 'SI' ? (
                        showButtonType(obj) ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => handlerSendCredenciales(obj.pro_codper, 'estudiante')}
                          >
                            Reenviar Credenciales estudiante
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => handlerSendCredenciales(obj.pro_codper, 'admision')}
                          >
                            Reenviar Credenciales admisiones
                          </button>
                        )
                      ) : (
                        <span className="fw-semibold fs-6 text-muted">Pago pendiente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <PaginatorServer
              rows={dataSource.pageSize}
              currentPage={dataSource.currentPage}
              totalRecords={dataSource.totalRecords}
              onPage={({ currentPage, pageSize }) => {
                setDataSource((prev) => ({
                  ...prev,
                  pageSize,
                  currentPage,
                }));
              }}
            />
          </div>
        </div>
      ) : (
        <Loading message={`Buscando registro ...`} />
      )}
    </div>
  );
};

export default TableNiAll;

function showButtonType(obj) {
  if (
    (obj.paquete === 'SI' && obj.matricula === 'SI') ||
    !obj.per_carnet.includes('P')
  ) {
    return true;
  } else {
    return false;
  }
}
