// helpers/exportHelper.js

/**
 * Exporta una tabla de TanStack a CSV
 * @param {Object} table - Instancia de TanStack Table
 * @param {Function} rowMapper - Función para mapear cada fila a objeto exportable
 * @param {string} fileName - Nombre del archivo
 */
export const exportTableToCSV = (table, rowMapper, fileName = 'export') => {
  const visibleRows = table.getRowModel().rows;
  
  if (visibleRows.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  // Mapear filas usando la función personalizada
  const mappedRows = visibleRows.map(row => rowMapper(row.original));
  
  // Obtener headers del primer objeto
  const headers = Object.keys(mappedRows[0]);
  
  // Convertir a CSV
  const csvContent = [
    headers.join(','),
    ...mappedRows.map(row => 
      headers.map(header => `"${row[header] || ''}"`).join(',')
    )
  ].join('\n');

  // Descargar
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Exporta datos directos (sin TanStack Table) a CSV
 * @param {Array} data - Array de objetos
 * @param {Function} rowMapper - Función para mapear cada objeto
 * @param {string} fileName - Nombre del archivo
 */
export const exportDataToCSV = (data, rowMapper, fileName = 'export') => {
  if (!data || data.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  const mappedRows = data.map(rowMapper);
  const headers = Object.keys(mappedRows[0]);
  
  const csvContent = [
    headers.join(','),
    ...mappedRows.map(row => 
      headers.map(header => `"${row[header] || ''}"`).join(',')
    )
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};