const numOr = (v, def) => {
  if (v === null || v === undefined || v === '') return def;
  const n = Number(v);
  return Number.isNaN(n) ? def : n;
};

export const buildParams = ({ page, pageSize, search }) => ({
  page: numOr(page, 1),
  limit: numOr(pageSize, 10), // en tu API usas limit
  search: search && search.trim() !== '' ? search.trim() : '',
});
