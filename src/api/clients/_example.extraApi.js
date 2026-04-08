/**
 * PLANTILLA (no importada por el bundle salvo que la registres en ../registry.js).
 *
 * Pasos:
 * 1. Copiar este archivo a p.ej. reportingApi.js
 * 2. Ajustar REACT_APP_* en .env y en config si centralizas URLs
 * 3. Pegar los mismos interceptors/headers que necesites desde main_api_helper.js
 *    o api_helper.js (sin alterar esos archivos)
 * 4. En registry.js: importar extraAxios + ExtraAPIClient y añadir a los mapas
 */
/*
import axios from 'axios';
import { api } from '../../config';

const extraAxios = axios.create({
  baseURL: api.MAIN_API_URL, // o process.env.REACT_APP_EXTRA_API_URL
  headers: { 'Content-Type': 'application/json' },
});

// extraAxios.interceptors.response.use(... copiar del helper que quieras igualar)

export { extraAxios };

export class ExtraAPIClient {
  get = (url, params) => extraAxios.get(`${url}`, params);
  create = (url, data) => extraAxios.post(url, data);
  createFile = (url, data) =>
    extraAxios.post(url, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  update = (url, data) => extraAxios.patch(url, data);
  put = (url, data) => extraAxios.put(url, data);
  delete = (url, config) => extraAxios.delete(url, { ...config });
}
*/
