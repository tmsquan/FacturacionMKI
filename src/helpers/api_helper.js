import axios from 'axios';
import { api, BASE_PATH, LOCAL_STORAGE } from '../config';
import { blobToBase64 } from '../helpers/utils_helper.js';
import { logDOM } from '@testing-library/react';
import { env } from 'echarts';

// default
axios.defaults.baseURL = api.API_URL;
axios.defaults.headers.common['x-api-key'] = api.API_KEY;

// content type
axios.defaults.headers.post['Content-Type'] = 'application/json';
// intercepting to capture errors
axios.interceptors.response.use(
  function (response) {
    return response.data ? response.data : response;
  },
  async function (error) {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    let argumentException = error.response || { status: 0 };

    let message;
    let text = undefined;
    switch (argumentException.status) {
      case 500:
        text = undefined;
        if (argumentException.data) {
          if (typeof argumentException.data === 'string') text = argumentException.data;
          else if (argumentException.data instanceof Blob) {
            const blob = new Blob([argumentException.data], {
              type: 'text/plain',
            });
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
        console.log('api helper');
        document.location.href = `${BASE_PATH}/logout?q=1`;
        break;
      case 404:
        text = undefined;

        if (argumentException.data) {
          if (typeof argumentException.data === 'string') {
            text = argumentException.data;
          } else if (argumentException.data instanceof Blob) {
            const { data } = argumentException;
            const jsonText = await data.text();
            // Parsear el texto a objeto JSON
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
        message = (argumentException && argumentException.errors) || argumentException || responseError;
    }

    if (argumentException.status === 0) {
      message = '[API] Error de Conexión  ';
    }

    return Promise.reject(message);
  }
);
/**
 * Sets the default authorization
 * @param {*} token
 */
const setAuthorization = (token) => {
  axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  axios.defaults.headers.common['x-api-key'] = api.API_KEY; //api.API_KEY;
};

class APIClient {
  /**
   * Fetches data from given url
   */

  //  get = (url, params) => {
  //   return axios.get(url, params);
  // };
  get = (url, params) => {
    let response;
    let paramKeys = [];

    if (params) {
      Object.keys(params).map((key) => {
        paramKeys.push(key + '=' + params[key]);
        return paramKeys;
      });

      //const queryString = paramKeys && paramKeys.length ? paramKeys.join('&') : "";
      //response = axios.get(`${url}?${queryString}`, params);
      response = axios.get(`${url}`, params);
    } else {
      response = axios.get(`${url}`, params);
    }

    return response;
  };
  /**
   * post given data to url
   */
  create = (url, data) => {
    return axios.post(url, data);
  };
  createFile = (url, data) => {
    return axios.post(url, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  };
  /**
   * Updates data
   */
  update = (url, data) => {
    return axios.patch(url, data);
  };

  put = (url, data) => {
    return axios.put(url, data);
  };
  /**
   * Delete
   */
  delete = (url, config) => {
    return axios.delete(url, { ...config });
  };
  getFile = async (url, data) => {
    try {
      const res = await axios.post(url, data, { responseType: 'blob' });
      const blob = new Blob([res], { type: 'application/pdf' });
      const fileUrl = URL.createObjectURL(blob);
      //URL.revokeObjectURL(fileUrl);
      return fileUrl;
    } catch (error) {
      console.error('Error downloading file:', error);
      //throw error;
    }
  };
  getImg = async (url, data, tipo = 'blob') => {
    try {
      const res = await axios.post(url, data, { responseType: 'blob' });
      //const mimeType = await detectImageType(blob);
      const mimeType = res.headers?.['content-type'] || 'image/jpeg';
      const blob = new Blob([res], { type: mimeType });

      if (tipo == 'base64') {
        return blobToBase64(blob);
      }
      const fileUrl = URL.createObjectURL(blob);

      return fileUrl;
    } catch (error) {
      console.error('Error downloading imagen:', error);
      //throw error;
    }
  };
}
async function detectImgType(blob) {
  const buffer = await blob.slice(0, 4).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG: starts with FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: starts with 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }

  return 'application/octet-stream'; // fallback
}

const getLoggedinUser = () => {
  const user = sessionStorage.getItem(`persist:${LOCAL_STORAGE.PERSIST_KEY}`);
  if (!user) {
    return null;
  } else {
    return JSON.parse(user);
  }
};

/** Instancia de Axios usada por APIClient (misma referencia que `import axios`). */
export { APIClient, setAuthorization, getLoggedinUser, axios as primaryAxios };
