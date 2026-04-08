import { jwtDecode } from 'jwt-decode';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
const MySwal = withReactContent(Swal);
export function Pattern() {
  const decimal = {
    value: /^\d+(\.\d{1,2})?$/, // solo números enteros o con hasta 2 decimales
    message: 'Ingrese un número válido (ej. 100 o 100.50)',
  };
  const integer = {
    value: /^\d+$/, // solo enteros positivos
    message: 'Ingrese un número entero válido',
  };
  const integerSigned = {
    value: /^-?\d+$/,
    message: 'Ingrese un número entero válido (puede ser negativo)',
  };
  const decimalSigned = {
    value: /^-?\d+(\.\d{1,2})?$/,
    message: 'Ingrese un número decimal válido (ej. -10.50 o 100)',
  };
  const email = {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Ingrese un correo electrónico válido',
  };
  const phone = {
    value: /^\d{8,15}$/,
    message: 'Ingrese un número de teléfono válido',
  };
  const letters = {
    value: /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/,
    message: 'Solo se permiten letras',
  };
  const password = {
    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    message: 'Debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo',
  };
  const url = {
    value: /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/,
    message: 'Ingrese una URL válida',
  };
  const edadEntera = {
    value: /^(?:0|[1-9]\d?|1[01]\d|120)$/,
    message: 'Ingrese una edad válida (0 a 120) en número entero',
  };

  return {
    decimal,
    integer,
    integerSigned,
    decimalSigned,
    email,
    phone,
    letters,
    password,
    url,
    edadEntera,
  };
}
export function useAutoLogout(token) {
  const navigate = useNavigate();

  if (!token) return;
  useEffect(() => {
    const decoded = jwtDecode(token);
    const expiresAt = decoded.exp * 1000;
    const delay = expiresAt - Date.now();

    if (delay <= 0) {
      navigate('/logout');
    } else {
      const timeout = setTimeout(() => {
        navigate('/logout');
      }, delay);

      return () => clearTimeout(timeout);
    }
  }, [navigate]);
}
//function para refrescar el tokenlocal
export const refreshToken = (token) => {
  if (!token) {
    return false;
  }
  const res = read(token);

  if (res.exp < Math.round(Date.now() / 1000)) {
    return false;
  }

  return encodeToken(res.data);
};
//function para lleer el token y poder validarlo
function read(token) {
  //const secret = `${localToken.SECRET}`;

  const respuesta = jwtDecode(token);

  return respuesta;
}
export const base64ToBlob = (base64, contentType = '') => {
  const byteCharacters = atob(base64);
  const byteArrays = [];

  for (let i = 0; i < byteCharacters.length; i += 512) {
    const slice = byteCharacters.slice(i, i + 512);
    const byteNumbers = new Array(slice.length);

    for (let j = 0; j < slice.length; j++) {
      byteNumbers[j] = slice.charCodeAt(j);
    }

    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
};

export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

//para obtener solo los modulos de la app seleccionada
export const getModulos = (objeto) => {
  const codigosUnicos = new Set();
  const arregloUnico = objeto.filter((obj) => {
    // Si el mod_codigo no se ha visto antes
    if (!codigosUnicos.has(obj.mod_codigo)) {
      // Se añade al Set
      codigosUnicos.add(obj.mod_codigo);
      // Y se retorna true para mantener el objeto en el nuevo arreglo
      return true;
    }
    // Si ya se vio, se retorna false y se omite el objeto
    return false;
  });

  return arregloUnico || [];
};
export const parseValue = (valor) => {
  // Intentar convertirlo a número
  const numero = Number(valor);

  // Si es un número válido, devolverlo como número
  if (!isNaN(numero)) {
    return numero; // tipo number
  }

  // Si no es número, devolverlo como string
  return valor; // tipo string
};
export const toDecimal2 = (valor) => {
  if (valor === null || valor === undefined || valor === '') return 0;
  return Number(parseFloat(valor).toFixed(2));
};
export const formatDecimal = (e) => {
  if (
    !(
      (e.key >= '0' && e.key <= '9') || // números
      e.key === '.' || // punto decimal
      e.key === 'Backspace' || // borrar
      e.key === 'Tab' || // tabulación
      e.key === 'ArrowLeft' || // flechas
      e.key === 'ArrowRight'
    )
  ) {
    e.preventDefault();
  }
};
export const formatInteger = (e) => {
  if (
    !(
      (e.key >= '0' && e.key <= '9') || // números
      e.key === 'Backspace' || // borrar
      e.key === 'Tab' || // tabulación
      e.key === 'ArrowLeft' || // flechas
      e.key === 'ArrowRight'
    )
  ) {
    e.preventDefault();
  }
};
export const formatIntegerSigned = (e) => {
  if (
    !(
      (e.key >= '0' && e.key <= '9') ||
      e.key === '-' || // signo negativo
      e.key === 'Backspace' ||
      e.key === 'Tab' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight'
    )
  ) {
    e.preventDefault();
  }
};
export const verificarGuardado = (response) => {
  if (response) {
    MySwal.fire({
      icon: 'success',
      title: 'Guardado',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
    }); //.then(() => navigate("/estudiante_pro_ni"));
  } else {
    // Manejo de error si la API responde con fallo
    MySwal.fire({
      icon: 'error',
      title: 'Error al guardar',
      text: result.message || 'Intente nuevamente',
      showConfirmButton: true,
      confirmButtonText: 'Entendido',
    });
  }
};
export const getBadgeClass = (codigo) => {
  const classes = {
    1: 'bg-secondary-subtle text-secondary', // gris
    2: 'bg-info-subtle text-info', // celeste
    3: 'bg-danger-subtle text-danger', // rojo
    4: 'bg-primary-subtle text-primary', // azul
    5: 'bg-warning-subtle text-warning', // amarillo
    6: 'bg-success-subtle text-success', // verde
  };

  return `badge ${classes[codigo] || 'bg-light text-dark'}`; // default si no coincide
};
export const getIconClass = (codigo) => {
  const classes = {
    1: 'ri-information-fill text-secondary', // gris
    2: 'ri-alarm-fill text-info', // celeste
    3: 'ri-spam-fill text-warning', // rojo
    4: 'ri-check-double-fill text-success', // azul
    5: 'ri-spam-fill text-warning', // amarillo
    6: 'ri-check-double-fill text-success', // verde
  };

  return `${classes[codigo] || 'ri-information-fill text-dark'}`; // default si no coincide
};
