import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Col, Container, Row, Table, Input } from 'reactstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import {
  getPagProcesoNI,
  postSendCreEstudiante,
  postSendCreAdmision,
} from '../../helpers/backend_helper';
import Loading from './Loading';
import PaginatorServer from './PaginatorServer';
import TableSearchNoResult from './TableSearchNoResult';
import CatchErrorAlert from './CatchErrorAlert';
import { PopoverWithButton } from '../../pages/components/popover/Popover';

const MySwal = withReactContent(Swal);

const TableMainContainer = ({ ciclo }) => {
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

  // fetchData específico para una tabla
  const fetchData = async (codEstado, allData = false) => {
    try {
      setIsLoading(true);

      const { pageSize, currentPage, search } = dataSource;
      const codcil = ciclo || 0;
      if (allData) codEstado = 0;

      const res = await getPagProcesoNI(currentPage, pageSize, search, codEstado, codcil);

      if (!res.succeeded) {
        throw new Error(res.message);
      }
      const { data } = res;

      setDataSource((prev) => ({
        ...prev,
        data: data.data,
        totalRows: data.totalPages,
        totalRecords: data.totalRecords,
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
      // Primero preguntar si desea enviar las credenciales
      const confirmResult = await MySwal.fire({
        title: '¿Desea enviar las credenciales?',
        text: 'Una vez enviadas no podrá revertir esta acción.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, enviar',
        cancelButtonText: 'Cancelar',
      });

      if (!confirmResult.isConfirmed) {
        // Si cancela, simplemente salir
        return;
      }
      // Mostrar el loading
      MySwal.fire({
        title: 'Enviando',
        html: '<center>Espere...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      // Esperar el resultado de la API
      let result = {};
      if (tipo === 'admision') {
        result = await postSendCreAdmision(arr);
      } else if (tipo === 'estudiante') {
        result = await postSendCreEstudiante(arr);
      }

      // Cerrar el loading
      MySwal.close();
      // Procesar la respuesta
      if (result) {
        MySwal.fire({
          icon: 'success',
          title: 'Enviado con exito',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
          },
        }); //.then(() => navigate("/estudiante_pro_ni"));
      } else {
        // Manejo de error si la API responde con fallo
        MySwal.fire({
          icon: 'error',
          title: 'Error al enviar',
          text: result.message || 'Intente nuevamente',
          showConfirmButton: true,
          confirmButtonText: 'Entendido',
        });
      }
    } catch (er) {
      console.log('este es el error observacion', er);
      MySwal.close();
    }
  };

  useEffect(() => {
    setIsLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      fetchData(7, true);
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
    //eslint-disable-next-line
  }, [dataSource.pageSize, dataSource.currentPage, dataSource.search, ciclo]);
  const getBadgeClass = (codigo) => {
    const classes = {
      1: 'bg-secondary-subtle text-secondary', // gris
      2: 'bg-info-subtle text-info', // celeste
      3: 'bg-danger-subtle text-danger', // rojo
      4: 'bg-primary-subtle text-primary', // azul
      5: 'bg-warning-subtle text-warning', // amarillo
      6: 'bg-success-subtle text-success', // verde
    };

    return `badge ${classes[codigo] || 'bg-light text-dark'}`; // default si no coincide
  };
  const getIconClass = (codigo) => {
    const classes = {
      1: 'ri-information-fill text-secondary', // gris
      2: 'ri-alarm-fill text-info', // celeste
      3: 'ri-spam-fill text-warning', // rojo
      4: 'ri-check-double-fill text-success', // azul
      5: 'ri-spam-fill text-warning', // amarillo
      6: 'ri-check-double-fill text-success', // verde
    };

    return `${classes[codigo] || 'ri-information-fill text-dark'}`; // default si no coincide
  };
  return (
    <div className="tab-pane active sha-89 p-lg-3">
      <CatchErrorAlert innerException={error} onClean={setError} />
      <div className="search-box">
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
              currentPage: 1, // reiniciar a página 1 si buscas
            }));
            //debouncedSetSearch(value.trim(), 7);
          }}
          id="search-bar"
          value={dataSource.search || ''}
        />
        <i className="ri-search-line search-icon"></i>
      </div>
      {!isLoading ? (
        <div className="table-responsive ">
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
                    <div className=" d-flex flex-column">
                      <span>{`${obj.per_nombres} ${obj.per_apellidos}`}</span>
                      <span className="fs-10 text-muted">
                        Medio: {obj.creado === 0 ? 'Presencial' : 'En linea'}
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
                      <span className="badge bg-success-subtle text-success">{obj.matricula}</span>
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
                          {' '}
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
      ) : (
        <Loading message={`Buscando registro ...`} />
      )}
    </div>
  );
};

export default TableMainContainer;

function showButtonType(obj) {
  if (
    (obj.paquete === 'SI' && obj.matricula === 'SI') ||
    !obj.per_carnet.includes('P') /*&& Number(obj.pro_codestado) >= 4*/
  ) {
    return true;
  } else {
    return false;
  }
}
