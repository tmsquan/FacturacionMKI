import { useState, useEffect, useCallback } from 'react';
import { Pagination, PaginationItem, PaginationLink } from 'reactstrap';

/**
 * @param {Number} rows Tamaño de página
 * @param {Number} currentPage Página actual
 * @param {Number} totalRecords Total de registros
 * @param {Array[Number]} rowsPerPageOptions Opciones de filas por página
 * @param {Function} onPage Callback con { currentPage, pageSize }
 */
const PaginatorServer = ({
  rows = 10,
  currentPage = 1,
  totalRecords = 0,
  rowsPerPageOptions = [10, 50, 100],
  onPage = () => {},
}) => {
  const [pagination, setPagination] = useState({
    pageSize: !rows ? 10 : rows,
    currentPage: currentPage,
    pageCount: 0,
    totalRecords: !totalRecords ? 0 : totalRecords,
    firstRowOnPage: 0,
    lastRowOnPage: 0,
    rowsPerPageOptions: rowsPerPageOptions || [10, 50, 100],
  });
  /*const pageSize = Math.max(1, Number(rows)); // evita división por cero
    const pageCount = Math.ceil(totalRecords / pageSize);
    const currentPageSafe = Math.max(1, Math.min(currentPage, pageCount)); // asegura que esté dentro del rango
    const firstRowOnPage = totalRecords === 0 ? 0 : (currentPageSafe - 1) * pageSize + 1;
    const lastRowOnPage = Math.min(currentPageSafe * pageSize, totalRecords);*/

  const handlePageChange = useCallback(
    (goToPage) => {
      var totalPage = pagination.pageCount;
      if (goToPage > 0 && goToPage <= totalPage) {
        pagination.currentPage = goToPage;
        //setPagination(pagination)
        onPage(pagination);
      }
    },
    [pagination, onPage]
  );
  /*const handlePageChange = (page) => {
    if (page > 0 && page <= pagination.pageCount) {
      onPage({ currentPage: page, pageSize });
    }
  };*/

  const handlePageSizeChange = (event) => {
    const newSize = Number(event.target.value);
    onPage({ currentPage: 1, pageSize: newSize }); // Siempre reiniciar a la página 1
  };

  useEffect(() => {
    //Setting
    const pageSize = !rows ? 10 : rows;
    const totalLines = !totalRecords ? 0 : totalRecords;

    setPagination((prev) => {
      let lastRow = currentPage * pageSize;
      if (lastRow > totalLines) lastRow = totalLines;

      const pageCount = Math.ceil(totalLines / pageSize);
      const firstRowOnPage = currentPage * pageSize - pageSize + 1;
      const lastRowOnPage = lastRow;

      const pag = {
        ...prev,
        pageSize,
        currentPage,
        pageCount,
        firstRowOnPage,
        lastRowOnPage,
        totalRecords: totalLines,
      };

      return pag;
    });
  }, [rows, totalRecords, currentPage]);

  return (
    <div className="">
      <div className="d-flex flex-sm-row flex-column align-self-center justify-content-between">
        <Pagination>
          <PaginationItem disabled={pagination.currentPage === 1}>
            <PaginationLink onClick={() => handlePageChange(1)}>{'<<'}</PaginationLink>
          </PaginationItem>
          <PaginationItem disabled={pagination.currentPage === 1}>
            <PaginationLink onClick={() => handlePageChange(pagination.currentPage - 1)}>
              ← Ant.
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink>
              Página{' '}
              <strong>
                {pagination.currentPage} de {pagination.pageCount}
              </strong>
            </PaginationLink>
          </PaginationItem>
          <PaginationItem disabled={pagination.currentPage === pagination.pageCount}>
            <PaginationLink onClick={() => handlePageChange(pagination.currentPage + 1)}>
              Sig. →
            </PaginationLink>
          </PaginationItem>
          <PaginationItem disabled={pagination.currentPage === pagination.pageCount}>
            <PaginationLink onClick={() => handlePageChange(pagination.pageCount)}>
              {'>>'}
            </PaginationLink>
          </PaginationItem>
        </Pagination>

        <div className="flex-grow-1">
          <div className="d-flex flex-row align-self-center justify-content-end">
            <div className="me-2 align-self-center">
              Mostrando <b>{pagination.firstRowOnPage}</b> a <b>{pagination.lastRowOnPage}</b> de{' '}
              <b>{pagination.totalRecords}</b>
            </div>
            <select
              className="form-select form-select-sm"
              style={{ maxWidth: '5rem' }}
              onChange={handlePageSizeChange}
              value={pagination.pageSize}
            >
              {rowsPerPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
              <option value={pagination.totalRecords}>Todo</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaginatorServer;
