import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const base = {
  position: 'top-right',
  autoClose: 3500,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const notify = {
  success: (msg, opts) => toast.success(msg, { ...base, ...opts }),
  error: (msg, opts) => toast.error(msg, { ...base, ...opts }),
  info: (msg, opts) => toast.info(msg, { ...base, ...opts }),
  warn: (msg, opts) => toast.warn(msg, { ...base, ...opts }),

  // para evitar duplicados
  once: (id, fn) => {
    if (!toast.isActive(id)) fn();
  },

  // actualizar un toast existente
  update: (id, type, msg, opts) =>
    toast.update(id, {
      render: msg,
      type, // "success" | "error" | "info" | "warning" | "default"
      isLoading: false,
      ...base,
      ...opts,
    }),
};
