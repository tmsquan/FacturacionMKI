module.exports = {
  BASE_PATH: process.env.PUBLIC_URL,
  REPORTING_URL: process.env.REACT_APP_REPORTING,

  api: {
    API_URL: process.env.REACT_APP_API_URL,
    API_URL_PUBLIC: process.env.REACT_APP_API_URL_PUBLIC,
    API_KEY: process.env.REACT_APP_API_KEY,
    MAIN_API_URL: process.env.REACT_APP_MAIN_API_URL,
    API_AGENT: 'APP_NAME',
  },
  LOCAL_STORAGE: {
    PERSIST_KEY: 'neosSysStore',
    SECRET_KEY: 'oooPs_PandaDev25$$',
  },
  LOCAL_STORAGE_SHELL: {
    PERSIST_KEY: 'neosSysStoreShell',
    SECRET_KEY: 'ooPs_PandaDev25$$',
  },
};
