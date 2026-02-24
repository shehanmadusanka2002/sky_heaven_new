import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: '/',

  server: {
    //   proxy: {
    //     '/skyheaven-0.1': {
    //       target: 'http://67.205.171.110:8080',
    //       changeOrigin: true,
    //       secure: false,
    //       rewrite: (path) => path.replace(/^\/skyheaven-0.1/, ''),
    //     },
    //   },
  },
});
