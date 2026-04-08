import axios from 'axios';
import { api } from '../config';
import { blobToBase64 } from '../helpers/utils_helper.js';

// === Lee la API key desde .env (CRA/CRACO usa el prefijo REACT_APP_) ===
const MAIN_API_KEY = (process.env.REACT_APP_MAIN_API_KEY || '').trim();

// Crear una instancia separada de axios para la API principal
const mainAxios = axios.create({
  baseURL: api.MAIN_API_URL,
  headers: {
    'Content-Type': 'application/json',
    // No pongas la key aquí "quemada"; la seteamos abajo si existe
  },
});

// Si hay API key definida en el .env, agrégala al header por defecto
if (MAIN_API_KEY) {
  mainAxios.defaults.headers.common['x-api-key'] = MAIN_API_KEY;
} else {
  // Opcional: deja un aviso en consola si no hay key
  // console.warn("[MainAPI] REACT_APP_MAIN_API_KEY no está definida.");
}

// Interceptor para la API principal
mainAxios.interceptors.response.use(
  (response) => (response.data ? response.data : response),
  async (error) => {
    // Manejo de errores similar al original
    const argumentException = error.response || { status: 0 };
    let message;
    let text = undefined;

    switch (argumentException.status) {
      case 500:
        text = undefined;
        if (argumentException.data) {
          if (typeof argumentException.data === 'string') text = argumentException.data;
          else if (argumentException.data instanceof Blob) {
            const blob = new Blob([argumentException.data], { type: 'text/plain' });
            await blob.text().then((texto) => {
              const json = JSON.parse(texto);
              text = (json.message || '') + ' ';
            });
          } else if (typeof argumentException.data === 'object') {
            const { data } = argumentException;
            const apiMessage = data?.message || '';
            text = apiMessage;
          }
        }
        message = text || ' Internal Server Error: ';
        break;
      case 401:
        message = 'Invalid credentials';
        //document.location.href = `${BASE_PATH}/logout`;
        //document.location.href = `${BASE_PATH}/logout?q=1`;
        break;
      case 404:
        text = undefined;
        if (argumentException.data) {
          if (typeof argumentException.data === 'string') {
            text = argumentException.data;
          } else if (argumentException.data instanceof Blob) {
            const { data } = argumentException;
            const jsonText = await data.text();
            const json = JSON.parse(jsonText);
            const apiMessage = json?.message || '';
            text = apiMessage;
          } else if (typeof argumentException.data === 'object') {
            const { data } = argumentException;
            text = data?.message || 'No se encontro';
          }
        }
        message = text || '404 - !Lo siento! La información que estas buscando no fue encontrada';
        break;
      default:
        message = (argumentException && argumentException.errors) || argumentException;
    }

    if (argumentException.status === 0) {
      message = '[API] Error de Conexión  ';
    }

    return Promise.reject(message);
  }
);

// Función para establecer autorización en la API principal
const setMainApiAuthorization = (token) => {
  if (token) {
    mainAxios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  } else {
    delete mainAxios.defaults.headers.common['Authorization'];
  }
};

const clearMainApiAuthorization = () => {
  delete mainAxios.defaults.headers.common['Authorization'];
};

// Clase APIClient para la API principal
class MainAPIClient {
  get = (url, params) => {
    let response;
    const paramKeys = [];

    if (params) {
      Object.keys(params).map((key) => {
        paramKeys.push(key + '=' + params[key]);
        return paramKeys;
      });
      response = mainAxios.get(`${url}`, params);
    } else {
      response = mainAxios.get(`${url}`, params);
    }

    return response;
  };

  create = (url, data) => {
    return mainAxios.post(url, data);
  };

  createFile = (url, data) => {
    return mainAxios.post(url, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  };

  update = (url, data) => {
    return mainAxios.patch(url, data);
  };

  put = (url, data) => {
    return mainAxios.put(url, data);
  };

  delete = (url, config) => {
    return mainAxios.delete(url, { ...config });
  };

  getFile = async (url, data) => {
    try {
      const res = await mainAxios.post(url, data, { responseType: 'blob' });
      const blob = new Blob([res], { type: 'application/pdf' });
      const fileUrl = URL.createObjectURL(blob);
      return fileUrl;
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  getImg = async (url, data, tipo = 'blob') => {
    try {
      const res = await mainAxios.post(url, data, { responseType: 'blob' });
      const mimeType = res.headers?.['content-type'] || 'image/jpeg';
      const blob = new Blob([res], { type: mimeType });

      if (tipo === 'base64') {
        return blobToBase64(blob);
      }
      const fileUrl = URL.createObjectURL(blob);
      return fileUrl;
    } catch (error) {
      console.error('Error downloading imagen:', error);
    }
  };
}

export { MainAPIClient, setMainApiAuthorization, clearMainApiAuthorization, mainAxios };
