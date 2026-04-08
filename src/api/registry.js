/**
 * Registro central de clientes HTTP.
 *
 * Convención:
 * - `primary` → axios por defecto configurado en helpers/api_helper.js (APIClient)
 * - `main`    → instancia axios.create en helpers/main_api_helper.js (MainAPIClient)
 *
 * Añadir una API nueva:
 * 1. Crear src/api/clients/<nombre>.js (ver clients/_example.extraApi.js)
 * 2. Importar aquí la instancia axios y la clase *Client
 * 3. Agregar entradas en HTTP_AXIOS_INSTANCES y HTTP_API_CLIENT_FACTORIES
 *
 * Los interceptores y setAuthorization / setMainApiAuthorization siguen viviendo en cada helper;
 * no se duplican aquí.
 */
import { APIClient, primaryAxios } from '../helpers/api_helper';
import { MainAPIClient, mainAxios } from '../helpers/main_api_helper';

/** Instancias de Axios ya configuradas (útil para casos puntuales o migraciones). */
export const HTTP_AXIOS_INSTANCES = {
  primary: primaryAxios,
  main: mainAxios,
};

const HTTP_API_CLIENT_FACTORIES = {
  primary: () => new APIClient(),
  main: () => new MainAPIClient(),
};

/**
 * @param {'primary' | 'main'} id
 * @returns {import('axios').AxiosInstance}
 */
export function getAxiosInstance(id) {
  const instance = HTTP_AXIOS_INSTANCES[id];
  if (!instance) {
    throw new Error(`[http] Axios no registrado: "${id}"`);
  }
  return instance;
}

/**
 * Misma semántica que `new APIClient()` / `new MainAPIClient()` según el id.
 * @param {'primary' | 'main'} id
 */
export function createHttpApiClient(id) {
  const factory = HTTP_API_CLIENT_FACTORIES[id];
  if (!factory) {
    throw new Error(`[http] Cliente API no registrado: "${id}"`);
  }
  return factory();
}
