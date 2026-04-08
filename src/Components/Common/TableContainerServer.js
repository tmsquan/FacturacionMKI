import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { CardBody, Col, Row, Table } from 'reactstrap';
import { Link } from 'react-router-dom';

import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';

import { rankItem } from '@tanstack/match-sorter-utils';

// Column Filter (igual que el tuyo)
const Filter = ({ column }) => {
  const columnFilterValue = column.getFilterValue();

  return (
    <>
      <DebouncedInput
        type="text"
        value={columnFilterValue ?? ''}
        onChange={(value) => column.setFilterValue(value)}
        placeholder="Search..."
        className="w-36 border shadow rounded"
        list={column.id + 'list'}
      />
      <div className="h-1" />
    </>
  );
};

// Global Filter (igual que el tuyo)
const DebouncedInput = ({ value: initialValue, onChange, debounce = 500, ...props }) => {
  const [value, setValue] = useState(initialValue);

  useEffect(() => setValue(initialValue), [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => onChange(value), debounce);
    return () => clearTimeout(timeout);
  }, [debounce, onChange, value]);

  return (
    <input
      {...props}
      value={value}
      className="form-control border-0 search"
      onChange={(e) => setValue(e.target.value)}
    />
  );
};

/**
 * TableContainerServer
 * - fetchData: función async que recibe el "query state" y devuelve { rows, totalRows }
 */
const TableContainerServer = ({
  columns,
  fetchData,
  isGlobalFilter,
  customPageSize = 10,
  tableClass,
  theadClass,
  trClass,
  thClass,
  divClass,
  SearchPlaceholder = 'Buscar...',
}) => {
  // Data viene del servidor
  const [data, setData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(false);

  // Estado de tabla (ahora sí lo controlamos nosotros para server-side)
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: customPageSize,
  });

  // (Opcional) fuzzy en front NO filtra data (lo hace el server),
  // pero lo dejamos para mantener API si quieres reutilizarlo.
  const fuzzyFilter = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value);
    addMeta({ itemRank });
    return itemRank.passed;
  };

  const pageCount = useMemo(() => {
    return Math.max(1, Math.ceil(totalRows / pagination.pageSize));
  }, [totalRows, pagination.pageSize]);

  const table = useReactTable({
    columns,
    data,

    // Estado controlado
    state: { columnFilters, globalFilter, sorting, pagination },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,

    // Server-side flags
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    manualGlobalFilter: true,
    pageCount,

    filterFns: { fuzzy: fuzzyFilter },

    getCoreRowModel: getCoreRowModel(),
  });

  const {
    getHeaderGroups,
    getRowModel,
    getCanPreviousPage,
    getCanNextPage,
    nextPage,
    previousPage,
    setPageIndex,
    getState,
  } = table;

  // Cuando cambian filtros/orden, normalmente conviene volver a la primera página
  useEffect(() => {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalFilter, JSON.stringify(columnFilters), JSON.stringify(sorting)]);

  // Fetch al servidor cada vez que cambia el "query state"
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const result = await fetchData({
          pageIndex: pagination.pageIndex,
          pageSize: pagination.pageSize,
          sorting,
          columnFilters,
          globalFilter,
        });

        if (cancelled) return;
        setData(result.rows);
        setTotalRows(result.totalRows);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchData, pagination.pageIndex, pagination.pageSize, sorting, columnFilters, globalFilter]);

  return (
    <Fragment>
      {isGlobalFilter && (
        <Row className="mb-3">
          <CardBody className="border border-dashed border-end-0 border-start-0">
            <form>
              <Row>
                <Col sm={5}>
                  <div className="search-box me-2 mb-2 d-inline-block col-12">
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={(value) => setGlobalFilter(value)}
                      placeholder={SearchPlaceholder}
                    />
                    <i className="bx bx-search-alt search-icon"></i>
                  </div>
                </Col>
              </Row>
            </form>
          </CardBody>
        </Row>
      )}

      <div className={divClass}>
        <Table hover className={tableClass}>
          <thead className={theadClass}>
            {getHeaderGroups().map((headerGroup) => (
              <tr className={trClass} key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={thClass}
                    onClick={header.column.getToggleSortingHandler()}
                    style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                  >
                    {header.isPlaceholder ? null : (
                      <>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === 'asc' ? ' ▲' : ''}
                        {header.column.getIsSorted() === 'desc' ? ' ▼' : ''}

                        {header.column.getCanFilter() ? (
                          <div>
                            <Filter column={header.column} />
                          </div>
                        ) : null}
                      </>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length}>Cargando...</td>
              </tr>
            ) : getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>Sin resultados</td>
              </tr>
            ) : (
              getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      <Row className="align-items-center mt-2 g-3 text-center text-sm-start">
        <div className="col-sm">
          <div className="text-muted">
            Página <span className="fw-semibold ms-1">{getState().pagination.pageIndex + 1}</span>{' '}
            de <span className="fw-semibold">{pageCount}</span> — Total{' '}
            <span className="fw-semibold">{totalRows}</span> registros
          </div>
        </div>

        <div className="col-sm-auto">
          <ul className="pagination pagination-separated pagination-md justify-content-center justify-content-sm-start mb-0">
            <li className={!getCanPreviousPage() ? 'page-item disabled' : 'page-item'}>
              <Link to="#" className="page-link" onClick={previousPage}>
                Previous
              </Link>
            </li>

            {Array.from({ length: pageCount }, (_, i) => i).map((item) => (
              <li className="page-item" key={item}>
                <Link
                  to="#"
                  className={
                    getState().pagination.pageIndex === item ? 'page-link active' : 'page-link'
                  }
                  onClick={() => setPageIndex(item)}
                >
                  {item + 1}
                </Link>
              </li>
            ))}

            <li className={!getCanNextPage() ? 'page-item disabled' : 'page-item'}>
              <Link to="#" className="page-link" onClick={nextPage}>
                Next
              </Link>
            </li>
          </ul>
        </div>
      </Row>
    </Fragment>
  );
};

export default TableContainerServer;
