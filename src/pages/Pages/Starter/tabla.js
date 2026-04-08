import React, { useMemo } from 'react';
import TableContainerServer from '../../../Components/Common/TableContainerServer';
const tabla = () => {
  const columns = useMemo(
    () => [
      { accessorKey: 'name', header: 'Nombre' },
      { accessorKey: 'email', header: 'Email' },
      { accessorKey: 'status', header: 'Estado' },
    ],
    []
  );

  const fetchData = async ({ pageIndex, pageSize, sorting, columnFilters, globalFilter }) => {
    const params = new URLSearchParams();
    params.set('page', String(pageIndex + 1)); // backend suele usar 1-based
    params.set('pageSize', String(pageSize));
    params.set('global', globalFilter ?? '');
    params.set('sorting', JSON.stringify(sorting));
    params.set('filters', JSON.stringify(columnFilters));

    const res = await fetch(`/api/users?${params.toString()}`);
    if (!res.ok) throw new Error('Error consultando /api/users');

    // Espera: { rows: [...], totalRows: 123 }
    return await res.json();
  };

  return (
    <TableContainerServer
      columns={columns}
      fetchData={fetchData}
      isGlobalFilter
      SearchPlaceholder="Buscar usuarios..."
      tableClass="table align-middle table-nowrap mb-0"
      theadClass="table-light"
      divClass="table-responsive"
      customPageSize={10}
    />
  );
};
export default tabla;
