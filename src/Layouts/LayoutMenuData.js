// LayoutMenuData.js
import React, { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useAuthSystem } from "../Components/Hooks/AuthHooks";
import { onGetAuthSistema, onUpdateCurrentModulo } from "../slices/thunks";

const Navdata = () => {
  const history = useNavigate();
  const dispatch = useDispatch();

  //State Hooks
  const { menuList, currentModulo, moduloList, GlobalMenuList } = useAuthSystem();

  // ✅ Detectar si estamos corriendo dentro del Shell (MFE)
  const shellBasePath =
    (typeof window !== "undefined" && window.__MFE_CONTEXT__?.shellBasePath) || "";

  // ✅ Normalizar rutas: en MFE => prefijar con /app1, en standalone => dejar igual
  const buildLink = useCallback(
    (link) => {
      const raw = (link ?? "").toString().trim();

      // links "dummy" del template
      if (!raw || raw === "#" || raw === "/#") return raw || "/#";

      // externos
      if (
        /^https?:\/\//i.test(raw) ||
        raw.startsWith("mailto:") ||
        raw.startsWith("tel:")
      ) {
        return raw;
      }

      // asegurar slash inicial
      const path = raw.startsWith("/") ? raw : `/${raw}`;

      // si no hay shellBasePath, estamos standalone
      if (!shellBasePath) return path;

      // evitar doble prefijo
      if (path === shellBasePath || path.startsWith(`${shellBasePath}/`)) return path;

      return `${shellBasePath}${path}`;
    },
    [shellBasePath]
  );

  //State Data
  const [stateVariableList, setStateVariableList] = useState([
    {
      id: "root",
      status: false,
    },
    { id: "dte-root", status: false },
    { id: "dte-facturas", status: false },
    { id: "inv-root", status: false },
    { id: "inv-mov", status: false },
  ]);

  const [iscurrentState, setIscurrentState] = useState("root");

  const moduloAppDropdown_onClick = useCallback(
    (e) => {
      const { data } = e;
      const { modulo } = data;
      dispatch(onUpdateCurrentModulo(modulo));
      //dispatch(onGetAuthSistema())
      const { mod_dashboard } = modulo;
      const dash = mod_dashboard?.trim() || "/dashboard";
      history(buildLink(dash));
    },
    [dispatch, history, buildLink]
  );

  function updateIconSidebar(e) {
    if (e && e.target && e.target.getAttribute("subitems")) {
      const ul = document.getElementById("two-column-menu");
      const iconItems = ul.querySelectorAll(".nav-icon.active");
      let activeIconItems = [...iconItems];
      activeIconItems.forEach((item) => {
        item.classList.remove("active");
        var id = item.getAttribute("subitems");
        if (document.getElementById(id))
          document.getElementById(id).classList.remove("show");
      });
    }
  }

  useEffect(() => {
    document.body.classList.remove("twocolumn-panel");
    stateVariableList.forEach((element) => {
      if (iscurrentState !== element.id) element.status = false;
    });
  }, [iscurrentState, stateVariableList]);

  const fx_SearchItemVarable = (id) => {
    var index = stateVariableList.findIndex((x) => x.id === id);
    //Temporal
    let temp_state = [...stateVariableList];
    let temp_element = { ...temp_state[index] };
    temp_element.status = !temp_element.status;
    temp_state[index] = temp_element;

    return temp_state;
  };

  let menuItems = [
    {
      label: "Menu",
      isHeader: true,
      isMod: true,
      parentId: currentModulo.mod_codigo,
    },
  ];

  /** Create Root Menu */
  const rootMenuCreate = (menuList) => {
    let menuItems = [];

    menuList = menuList || [];
    if (menuList.length === 0) return [];

    // Get Root Data For Mudulo
    var menuRoot = menuList.filter(
      (mes) => mes.opm_codmod === currentModulo.mod_codigo && mes.opm_opcion_padre === 0
    );

    menuRoot.forEach((mr) => {
      const { opm_codigo: itemID } = mr;
      const currentItemID = "main" + itemID;

      //Get sub data
      var index = stateVariableList.findIndex((x) => x.id === "main" + itemID);
      if (index <= -1) {
        stateVariableList.push({
          id: "main" + itemID,
          status: false,
        });
      }

      var itemMenu = {
        id: currentItemID,
        label: mr.opm_nombre,
        icon: "ri-stack-line",
        link: buildLink(mr.opm_ensamble_url?.trim() || "/#"),
        active: true,
        isDivisor: false,
        stateVariables: (stateVariableList.find((x) => x.id === currentItemID) || {})
          .status,
        click: function (e) {
          e.preventDefault();
          setStateVariableList(fx_SearchItemVarable(currentItemID));
          setIscurrentState(currentItemID);
          updateIconSidebar(e);
        },
      };

      //ChildNodes
      const subItems = menuList.filter((mes) => mes.opm_opcion_padre === itemID);
      if (subItems.length > 0) {
        itemMenu = {
          ...itemMenu,
          subItems: subChildMenuCreate(menuList, subItems),
        };
      }

      menuItems = [...menuItems, itemMenu];
    });
    return menuItems;
  };

  const subChildMenuCreate = (menuComplete, subItems) => {
    var subItemRoot = [];

    subItems = subItems || [];
    if (subItems.length === 0) return [];

    subItems.forEach((sub) => {
      const currentItemID = "main" + sub.opm_codigo;

      var itemMenu = {
        id: currentItemID,
        label: sub.opm_nombre,
        link: buildLink(sub.opm_ensamble_url?.trim() || "/#"),
        parentId: "main" + sub.opm_opcion_padre,
        active: sub.opm_activo,
        isDivisor: false,
        stateVariables:
          (stateVariableList.find((x) => x.id === currentItemID) || {}).status || false,
      };

      var childItems = menuComplete.filter(
        (mes) => mes.opm_opcion_padre === sub.opm_codigo
      );
      if (childItems.length > 0) {
        itemMenu["isChildItem"] = true;
        itemMenu["childItems"] = subChildMenuCreate(menuComplete, childItems);
        itemMenu["click"] = function (e) {
          e.preventDefault();
          setIscurrentState(currentItemID);
        };
      }
      subItemRoot = [...subItemRoot, itemMenu];
    });

    return subItemRoot;
  };

  var menuOptions = rootMenuCreate(menuList);
  menuItems = [...menuItems, ...menuOptions];

  const facturacionElectronicaMenu = {
    id: "dte-root",
    label: "Facturación Electrónica",
    icon: "ri-bill-line",
    link: "/#",
    active: true,
    isDivisor: false,
    stateVariables: (stateVariableList.find((x) => x.id === "dte-root") || {})
      .status,
    click: function (e) {
      e.preventDefault();
      setStateVariableList(fx_SearchItemVarable("dte-root"));
      setIscurrentState("dte-root");
      updateIconSidebar(e);
    },
    subItems: [
      {
        id: "dte-clientes",
        label: "Clientes",
        link: buildLink("/facturacion/clientes"),
        parentId: "dte-root",
        active: true,
        isDivisor: false,
        stateVariables: false,
      },
      {
        id: "dte-productos",
        label: "Productos",
        link: buildLink("/facturacion/productos"),
        parentId: "dte-root",
        active: true,
        isDivisor: false,
        stateVariables: false,
      },
      {
        id: "dte-facturas-wrap",
        label: "Facturas",
        link: "/#",
        parentId: "dte-root",
        active: true,
        isDivisor: false,
        isChildItem: true,
        stateVariables:
          (stateVariableList.find((x) => x.id === "dte-facturas") || {})
            .status || false,
        click: function (e) {
          e.preventDefault();
          setStateVariableList(fx_SearchItemVarable("dte-facturas"));
          setIscurrentState("dte-facturas");
        },
        childItems: [
          {
            label: "Listado de facturas",
            link: buildLink("/facturacion/facturas"),
            active: true,
          },
          {
            label: "Nueva Factura Electrónica",
            link: buildLink("/facturacion/facturas/nueva/01"),
            active: true,
          },
          {
            label: "Nuevo Crédito Fiscal",
            link: buildLink("/facturacion/facturas/nueva/03"),
            active: true,
          },
        ],
      },
    ],
  };

  menuItems = [...menuItems, facturacionElectronicaMenu];

  const inventarioMenu = {
    id: "inv-root",
    label: "Inventario",
    icon: "ri-stack-line",
    link: "/#",
    active: true,
    isDivisor: false,
    stateVariables: (stateVariableList.find((x) => x.id === "inv-root") || {})
      .status,
    click: function (e) {
      e.preventDefault();
      setStateVariableList(fx_SearchItemVarable("inv-root"));
      setIscurrentState("inv-root");
      updateIconSidebar(e);
    },
    subItems: [
      {
        id: "inv-dashboard",
        label: "📊 Dashboard Inventario",
        link: buildLink("/inventario"),
        parentId: "inv-root",
        active: true,
        isDivisor: false,
        stateVariables: false,
      },
      {
        id: "inv-bodegas",
        label: "🏭 Bodegas",
        link: buildLink("/inventario/bodegas"),
        parentId: "inv-root",
        active: true,
        isDivisor: false,
        stateVariables: false,
      },
      {
        id: "inv-productos",
        label: "📦 Stock de Productos",
        link: buildLink("/inventario/productos"),
        parentId: "inv-root",
        active: true,
        isDivisor: false,
        stateVariables: false,
      },
      {
        id: "inv-mov-wrap",
        label: "🔄 Movimientos",
        link: "/#",
        parentId: "inv-root",
        active: true,
        isDivisor: false,
        isChildItem: true,
        stateVariables:
          (stateVariableList.find((x) => x.id === "inv-mov") || {}).status ||
          false,
        click: function (e) {
          e.preventDefault();
          setStateVariableList(fx_SearchItemVarable("inv-mov"));
          setIscurrentState("inv-mov");
        },
        childItems: [
          {
            label: "Listado",
            link: buildLink("/inventario/movimientos"),
            active: true,
          },
          {
            label: "➕ Nuevo movimiento",
            link: buildLink("/inventario/movimientos/nuevo"),
            active: true,
          },
        ],
      },
      {
        id: "inv-kardex",
        label: "📋 Kardex",
        link: buildLink("/inventario/kardex"),
        parentId: "inv-root",
        active: true,
        isDivisor: false,
        stateVariables: false,
      },
    ],
  };

  menuItems = [...menuItems, inventarioMenu];

  return <React.Fragment>{menuItems}</React.Fragment>;
};

export default Navdata;
