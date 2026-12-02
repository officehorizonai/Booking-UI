const CopyWebpackPlugin = require("copy-webpack-plugin")
const CracoLessPlugin = require("craco-less")
const TerserPlugin = require("terser-webpack-plugin") // <-- thêm dòng này
const path = require("path")
// Don't open the browser during development
process.env.BROWSER = "none"

module.exports = {
  plugins: [
    {
      plugin: CracoLessPlugin,
      options: {
        lessLoaderOptions: {
          lessOptions: {
            modifyVars: {
              "@primary-color": "#961212",
              "@text-color": "#000000",
              "@color-error": "rgba(231, 105, 95, 1)",
              "@color-success": "rgba(82, 203, 103, 1)",
              "@place-holder-text": "rgba(29, 68, 73, 0.32)",
              "@border-color": "#e8e8e8",
              "@reject-color": "#961212",
              "@approve-color": "#1E854A",
              "@border-primary-color": "rgba(110, 186, 196, 0.4)",
              "@layout-bg-color": "#F4F2F2",
              "@padding-md": "16px",
              "@control-padding-horizontal": "@padding-md",
              "@height-lg": "44px",
              "@screen-md-min": "600px",
              "@screen-sm": "600px",
              "@primary-6": "black",
              "@error-color": "#f5222d",
              "@text-color-secondary": "#fff",
              "@border-color-base": "#dee2e6",
            },
            javascriptEnabled: true,
          },
        },
      },
    },
  ],
  webpack: {
    alias: {
      "@components": path.join(path.resolve(__dirname, "./src/components")),
      "@assets": path.join(path.resolve(__dirname, "./src/assets")),
      "@models": path.join(path.resolve(__dirname, "./src/models")),
      "@lib": path.join(path.resolve(__dirname, "./src/lib")),
      "@scenes": path.join(path.resolve(__dirname, "./src/scenes")),
      "@services": path.join(path.resolve(__dirname, "./src/services")),
      "@stores": path.join(path.resolve(__dirname, "./src/stores")),
      "@utils": path.join(path.resolve(__dirname, "./src/utils")),
      "@hooks": path.join(path.resolve(__dirname, "./src/hooks")),
      "@styles": path.join(path.resolve(__dirname, "./src/styles")),
    },
    plugins: [],
    configure: (webpackConfig, { env, paths }) => {
      if (!webpackConfig.plugins) {
        config.plugins = []
      }

      webpackConfig.plugins.push(
        process.env.NODE_ENV === "production"
          ? new CopyWebpackPlugin({
            patterns: [
              {
                from: "node_modules/@microsoft/signalr/dist/browser/signalr.min.js",
              },
              {
                from: "node_modules/abp-web-resources/Abp/Framework/scripts/libs/abp.signalr-client.js",
                to: "assets/abp.signalr-client.js",
              },
              {
                from: "src/lib/abp.js",
              },
            ],
          })
          : new CopyWebpackPlugin({
            patterns: [
              {
                from: "node_modules/@microsoft/signalr/dist/browser/signalr.min.js",
              },
              {
                from: "node_modules/abp-web-resources/Abp/Framework/scripts/libs/abp.signalr-client.js",
                to: "assets/abp.signalr-client.js",
              },
              {
                from: "src/lib/abp.js",
              },
            ],
          })
      )

      // 🔥 Thêm phần xóa console khi build production
      if (env === "production") {
        webpackConfig.optimization.minimizer = [
          new TerserPlugin({
            terserOptions: {
              compress: {
                drop_console: true,
                drop_debugger: true,
              },
            },
            extractComments: false,
          }),
        ]
      }

      return webpackConfig
    },
  },
  module: {
    rules: [
      {
        test: /\.svg$/,
        use: ["@svgr/webpack"],
      },
    ],
  },
}
