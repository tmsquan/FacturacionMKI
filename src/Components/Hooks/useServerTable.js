// hooks/useServerTable.js
import { useState, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from '@tanstack/react-table';

export function useServerTable({
  columns,
  fetchData,
  initialPageSize = 25,
}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  // Estados de la tabla
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);

  // Fetch data cuando cambien los parámetros
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await fetchData({
          pageIndex: pagination.pageIndex,
          pageSize: pagination.pageSize,
          sortBy: sorting,
          filters: columnFilters,
        });
        
        setData(response.data || []);
        setTotalCount(response.totalCount || 0);
        setPageCount(response.pageCount || 0);
      } catch (error) {
        console.error('Error loading data:', error);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [pagination.pageIndex, pagination.pageSize, sorting, columnFilters]);

  const table = useReactTable({
    data,
    columns,
    pageCount,
    state: {
      pagination,
      sorting,
      columnFilters,
    },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
  });

  return {
    table,
    loading,
    totalCount,
    flexRender, // Exportar para usar en el componente
  };
}