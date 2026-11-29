const path = require("path");
const nodeExternals = require("webpack-node-externals");
const { RunScriptWebpackPlugin } = require("run-script-webpack-plugin");

module.exports = (options, webpack) => ({
  entry: ["webpack/hot/poll?100", "./src/main.ts"],
  target: "node",
  externals: [
    nodeExternals({
      allowlist: ["webpack/hot/poll?100"],
    }),
  ],
  module: {
    rules: [
      {
        test: /.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  mode: "development",
  resolve: {
    ...options.resolve,
    alias: {
      ...options.resolve.alias,
      "@src": path.resolve(__dirname, "src"),
    },
    extensionAlias: { ".js": [".ts", ".js"] },
  },
  plugins: [
    new webpack.HotModuleReplacementPlugin(),
    new RunScriptWebpackPlugin({ name: "main.cjs", autoRestart: false }),
  ],
  output: {
    ...options.output,
    hotUpdateChunkFilename: "[id].[fullhash].hot-update.cjs",
    filename: "main.cjs",
  },
});
