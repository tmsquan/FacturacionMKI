// APP1 - craco.config.js (Remote Application)
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = {
  devServer: {
    port: 3001,

    //historyApiFallback: true, // Simplificado
    //esto le movi cristian
    // ✅ CRÍTICO: Decirle que cualquier ruta que no sea un archivo
    // sirva el index.html desde la raíz
    historyApiFallback: {
      index: '/index.html',
      disableDotRule: true,
    },
    static: {
      directory: require('path').join(__dirname, 'public'),
      publicPath: '/',
    },
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    },
    setupMiddlewares: (middlewares, devServer) => {
      if (!devServer) {
        throw new Error('webpack-dev-server is not defined');
      }

      devServer.app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, content-type, Authorization');
        next();
      });

      return middlewares;
    },
  },
  webpack: {
    configure: (webpackConfig) => {
      const isProduction = process.env.NODE_ENV === 'production';

      // const publicPath = 'auto'
      const publicPath =
        /*isProduction 
        ? 'http://192.168.3.220:8998/'
        : (process.env.REACT_APP_MFE_PUBLIC_PATH || */ '/'; //'auto';

      // Forzar en múltiples lugares
      webpackConfig.output.publicPath = publicPath;

      // También forzar en el HTMLWebpackPlugin si existe
      const HtmlWebpackPlugin = webpackConfig.plugins.find((plugin) => plugin.constructor.name === 'HtmlWebpackPlugin');

      //esto le movi cristian
      //if (HtmlWebpackPlugin && isProduction) {
      if (HtmlWebpackPlugin) {
        // ✅ Aplicar en ambos modos, no solo producción
        HtmlWebpackPlugin.userOptions = {
          ...HtmlWebpackPlugin.userOptions,
          publicPath: publicPath,
        };
      }

      // console.log('🔧 Module Federation publicPath:', publicPath);
      // console.log('🔧 Environment:', process.env.NODE_ENV);
      // console.log('🔧 Output publicPath:', webpackConfig.output.publicPath);

      webpackConfig.plugins.push(
        new ModuleFederationPlugin({
          name: 'app1',
          filename: 'remoteEntry.js',
          exposes: {
            './App': './src/AppWrapper.js',
          },
          shared: {
            react: {
              singleton: true,
              requiredVersion: '^18.0.0',
              strictVersion: false,
            },
            'react-dom': {
              singleton: true,
              requiredVersion: '^18.0.0',
              strictVersion: false,
            },
            'react-router-dom': {
              singleton: true,
              requiredVersion: '^6.0.0',
              strictVersion: false,
            },
            'react-redux': {
              singleton: true,
              strictVersion: false,
            },
            redux: {
              singleton: true,
              strictVersion: false,
            },
            '@reduxjs/toolkit': {
              singleton: true,
              strictVersion: false,
            },
          },
        })
      );

      return webpackConfig;
    },
  },
};
