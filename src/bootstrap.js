import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import { BrowserRouter } from "react-router-dom"
import { Provider } from "react-redux"
import { store, persistor } from "./slices"
import { PersistGate } from "redux-persist/integration/react"

//Lan
import "./i18n"

//Icons
import lottie from "lottie-web"
import { defineElement } from "lord-icon-element"
defineElement(lottie.loadAnimation)

//FlatPicker
import flatpickr from "flatpickr"
import "flatpickr/dist/themes/material_blue.css"
import { Spanish } from "flatpickr/dist/l10n/es.js"
flatpickr.localize(Spanish)

const configurePublicPath = () => {
  try {
    ////console.log("🔧 Configurando publicPath para standalone...")

    if (typeof window.__webpack_public_path__ !== "undefined") {
      window.__webpack_public_path__ = "/"
    }

    if (window.__webpack_require__ && window.__webpack_require__.p) {
      window.__webpack_require__.p = "/"
    }
  } catch (error) {
    console.warn("⚠️ Error configurando publicPath:", error.message)
  }
}

const normalizeStandaloneAuthStorage = () => {
  try {
    const SAFE_EMPTY = "{}"
    const keys = ["authUser", "userProfile", "userData"]

    keys.forEach((k) => {
      const raw = localStorage.getItem(k)
      if (raw === null) return

      if (raw === "null" || raw === "undefined" || raw === "") {
        localStorage.setItem(k, SAFE_EMPTY)
      ////console.log(`🔧 Normalizado ${k} en localStorage`)
      }

      try {
        JSON.parse(raw)
      } catch {
        localStorage.setItem(k, SAFE_EMPTY)
      ////console.log(`🔧 Corregido ${k} JSON inválido en localStorage`)
      }
    })
  } catch (e) {
    console.warn("⚠️ Error normalizando storage:", e)
  }
}

const LoadingComponent = (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "column",
      gap: "20px",
      backgroundColor: "#f8f9fa",
      zIndex: 9999,
    }}
  >
    <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
      <span className="visually-hidden">Loading...</span>
    </div>
    <div style={{ textAlign: "center" }}>
      <h5>🔄 Cargando aplicación...</h5>
      <small className="text-muted">Inicializando componentes</small>
    </div>
  </div>
)

const render = (containerId = "root") => {
////console.log("🚀 App1 Bootstrap - Iniciando renderizado standalone")

  // Configuraciones previas
  configurePublicPath()
  normalizeStandaloneAuthStorage()

  let container = document.getElementById(containerId)

  if (!container) {
    console.error("❌ No se encontró el contenedor:", containerId)
    container = document.createElement("div")
    container.id = containerId
    document.body.appendChild(container)
  ////console.log("✅ Contenedor creado:", containerId)
  }

  const root = ReactDOM.createRoot(container)

  const app = (
    <Provider store={store}>
      <PersistGate loading={LoadingComponent} persistor={persistor}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </PersistGate>
    </Provider>
  )

////console.log("🎯 Renderizando app en contenedor:", containerId)
  root.render(app)

  // Verificar que el renderizado fue exitoso
  setTimeout(() => {
    const renderedContainer = document.getElementById(containerId)
    if (renderedContainer && renderedContainer.children.length > 0) {
    ////console.log("✅ App1 Standalone renderizada correctamente")
    } else {
      console.error("❌ Fallo en el renderizado - contenedor vacío")
    }
  }, 100)
}

const initializeApp = () => {
////console.log("🎯 =================================")
////console.log("🎯 INICIALIZANDO APP1 - MODO STANDALONE")
////console.log("🎯 =================================")

  // Verificar prerrequisitos
////console.log("🔍 Verificando prerrequisitos...")
////console.log("- React disponible:", typeof React !== "undefined")
////console.log("- ReactDOM disponible:", typeof ReactDOM !== "undefined")
////console.log("- Store disponible:", !!store)
////console.log("- Persistor disponible:", !!persistor)

  try {
    render("root")
  ////console.log("✅ Renderizado iniciado correctamente")
  } catch (error) {
    console.error("❌ Error durante el renderizado:", error)
  }

////console.log("🎯 =================================")
}

//console.log("🔋 Bootstrap cargado")
//console.log("🔋 Document readyState:", document.readyState)
//console.log("🔋 Location:", window.location.href)

// Inicializar tan pronto como sea posible
if (document.readyState === "loading") {
////console.log("⏳ Esperando DOMContentLoaded...")
  document.addEventListener("DOMContentLoaded", () => {
  ////console.log("✅ DOMContentLoaded disparado")
    initializeApp()
  })
} else {
////console.log("✅ DOM ya está listo")
  initializeApp()
}