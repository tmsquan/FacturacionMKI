// solicitudes_helper.js

/**
 * Retorna un user nuevo sin el deber cuyo perde_coddeb === codDeb
 */
export function removeDeberFromUser(user, codDeb, codDoc) {
  return {
    ...user,
    deberes: (user?.deberes ?? []).filter((d) => {
      // Caso especial: coddeb = 3, solo se evalúa por documento
      if (d.perde_coddeb === 3) {
        return d.perde_coddoc !== codDoc; // se queda si NO es ese doc
      }

      // Caso normal: remover si coincide deber o doc (ajusta según tu necesidad)
      return d.perde_coddeb !== codDeb && d.perde_coddoc !== codDoc;
    }),
  };
}

/**
 * Actualiza la sesión (redux) quitando un deber específico.
 * Útil cuando tu API no devuelve el user completo.
 */
export function updateSessionRemovingDeber({
  codDeb,
  authUser,
  authToken,
  dispatch,
  loginSuccess,
  onAfter, // opcional: callback para limpiar state local u otras acciones
  codDoc = 0,
}) {
  const userSinDeber = removeDeberFromUser(authUser, codDeb, codDoc);

  dispatch(
    loginSuccess({
      user: userSinDeber,
      token: authToken,
    })
  );

  if (typeof onAfter === 'function') onAfter(userSinDeber);

  return userSinDeber; // por si lo querés usar
}

export function removeDeberFromUserAlone(user, codDeb, codDoc) {
  return (user?.deberes ?? []).filter((d) => {
    // Caso especial: coddeb = 3, solo se evalúa por documento
    if (d.perde_coddeb === 3) {
      return d.perde_coddoc !== codDoc; // se queda si NO es ese doc
    }

    // Caso normal: remover si coincide deber o doc (ajusta según tu necesidad)
    return d.perde_coddeb !== codDeb && d.perde_coddoc !== codDoc;
  });
}

export function updateSessionRemovingDeberAlone({
  codDeb,
  authUser,
  authToken,
  dispatch,
  updateDeberesSuccess,
  //onAfter, // opcional: callback para limpiar state local u otras acciones
  codDoc = 0,
}) {
  const userSinDeber = removeDeberFromUserAlone(authUser, codDeb, codDoc);

  dispatch(updateDeberesSuccess(userSinDeber));

  //if (typeof onAfter === 'function') onAfter(userSinDeber);

  return userSinDeber; // por si lo querés usar
}

/**
 * Versión “dinámica”: recibe un arreglo de codDeb para quitar varios deberes.
 */
export function updateSessionRemovingDeberes({ codDebs = [], authUser, authToken, dispatch, loginSuccess, onAfter }) {
  const setCods = new Set(codDebs);

  const userSinDeberes = {
    ...authUser,
    deberes: (authUser?.deberes ?? []).filter((d) => !setCods.has(d.perde_coddeb)),
  };

  dispatch(
    loginSuccess({
      user: userSinDeberes,
      token: authToken,
    })
  );

  if (typeof onAfter === 'function') onAfter(userSinDeberes);

  return userSinDeberes;
}

//Para documentos que mostrar
// Helpers
const uniq = (arr) => Array.from(new Set(arr));
const clean = (arr) => arr.filter((x) => Number.isInteger(x) && x > 0);
//7,8 - Resultado de PAES ó AVANZO
//25,26 - Documento Unico de Identidad (DUI) de la persona que pagara el estudio
//37,38 - Pasaporte
//33,34 - Certificaciòn de Notas
//25,26 - Documento Unico de Identidad (DUI) de la persona que pagara el estudio
const BASE_DOCS = {
  1: [1, 27, 5, 29, 31], //13,21
  default: [2, 28, 6, 30, 32], //14,22
};

// Reglas por tipo (así no mezclas todo en un ternario gigante)
const RULES = [
  // Tipo 1: doc 3 si es mayor de edad
  ({ tipoIngreso, mayorEdad, nacionalidad }) => (Number(nacionalidad) === 1 ? (tipoIngreso === '1' && mayorEdad ? [3] : []) : tipoIngreso === '1' ? [37] : []),
  ({ tipoIngreso, mayorEdad, nacionalidad }) => (Number(nacionalidad) === 1 ? (tipoIngreso !== '1' && mayorEdad ? [4] : []) : tipoIngreso !== '1' ? [38] : []),

  // Beca: 41 para tipo 1, 42 para otros
  /*({ tipoIngreso, datos }) => {
    const tieneBeca = Number(datos?.per_pro_bec_ni) > 0;
    if (!tieneBeca) return [];
    return tipoIngreso === "1" ? [41] : [42];
  },*/

  // NUEVA regla: si user.beneficio != null incluir 41 (solo ejemplo; si quieres que dependa del tipo también, lo ajustamos)
  //es decir si tiene beneficio en este ciclo o si entro con beneficio pide documentos del beneficio
  ({ tipoIngreso }) => (tipoIngreso === '1' ? [41] : []),
  ({ tipoIngreso }) => (tipoIngreso !== '1' ? [42] : []),
  //Por si es beca deportiva pide carta de la federacion
  /*({ tipoIngreso, user }) => {
    const beneficio = String(user?.beneficio ?? '')
      .toLowerCase()
      .trim();
    return tipoIngreso === '1' && beneficio.includes('deportiva') ? [15] : [];
  },
  ({ tipoIngreso, user }) => {
    const beneficio = String(user?.beneficio ?? '')
      .toLowerCase()
      .trim();
    return tipoIngreso !== '1' && beneficio.includes('deportiva') ? [16] : [];
  },
  ({ tipoIngreso, user }) => {
    const beneficio = String(user?.beneficio ?? '')
      .toLowerCase()
      .trim();
    return tipoIngreso === '1' && (beneficio.includes('academica') || beneficio.includes('colegio')) ? [9, 11] : [];
  },
  ({ tipoIngreso, user }) => {
    const beneficio = String(user?.beneficio ?? '')
      .toLowerCase()
      .trim();
    return tipoIngreso !== '1' && (beneficio.includes('academica') || beneficio.includes('colegio')) ? [10, 12] : [];
  },*/
  ({ tipoIngreso, discapacidad }) => (tipoIngreso === '1' && discapacidad !== '0' ? [17] : []), //si tiene discapacidad
  ({ tipoIngreso, discapacidad }) => (tipoIngreso !== '1' && discapacidad !== '0' ? [18] : []),
  //({ tipoIngreso, soc_colegiatura }) => (tipoIngreso === '1' && soc_colegiatura !== '0' ? [39] : []), //si pagaba colegiatura en bachillerato
  //({ tipoIngreso, soc_colegiatura }) => (tipoIngreso !== '1' && soc_colegiatura !== '0' ? [40] : []),
  //({ tipoIngreso, soc_ing_codconstancia }) => (tipoIngreso === '1' && ['0', '3'].includes(String(soc_ing_codconstancia)) ? [19] : []), //tipo de constancia de ingresos salariales
  //({ tipoIngreso, soc_ing_codconstancia }) => (tipoIngreso !== '1' && ['0', '3'].includes(String(soc_ing_codconstancia)) ? [20] : []),
  ({ tipoIngreso, nacionalidad }) => (tipoIngreso === '1' && Number(nacionalidad) === 1 ? [7] : []),
  ({ tipoIngreso, nacionalidad }) => (tipoIngreso !== '1' && Number(nacionalidad) === 1 ? [8] : []),
  ({ tipoIngreso, nacionalidad }) => (tipoIngreso === '1' && Number(nacionalidad) !== 1 ? [43] : []),
  ({ tipoIngreso, nacionalidad }) => (tipoIngreso !== '1' && Number(nacionalidad) !== 1 ? [44] : []),
];

/**
 * Decide qué documentos mostrar.
 * - Limpia ids inválidos (0, null, undefined)
 * - Elimina duplicados
 * - Ordena ascendente
 */
export function getDocumentosRequeridos({ datos, mayorEdad }) {
  const tipoIngreso = String(datos?.per_tipo_ingreso ?? '');
  const discapacidad = String(datos?.emr_pdiscapacidad ?? '0');
  const soc_colegiatura = String(datos?.soc_colegiatura ?? '0');
  const soc_ing_codconstancia = String(datos?.soc_ing_codconstancia ?? '1');
  const nacionalidad = String(datos?.pai_codigo ?? '1');
  //console.log('nacional', datos);

  const base = BASE_DOCS[tipoIngreso] ?? BASE_DOCS.default;

  const extras = RULES.flatMap((fn) => fn({ tipoIngreso, datos, mayorEdad: !!mayorEdad, discapacidad, soc_colegiatura, soc_ing_codconstancia, nacionalidad }));

  return uniq(clean([...extras, ...base])).sort((a, b) => a - b);
}
