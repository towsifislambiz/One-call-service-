import fs from 'fs';
import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function resolveApkPath() {
  const candidates = [
    path.resolve('downloads/OneCallService.apk'),
    path.resolve('android/app/build/outputs/apk/debug/app-debug.apk'),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function apkDownloadPlugin(mode) {
  const middleware = (req, res, next) => {
    if (req.url && req.url.split('?')[0] === '/downloads/OneCallService.apk') {
      const apkPath = resolveApkPath();
      if (apkPath) {
        const stat = fs.statSync(apkPath);
        res.setHeader('Content-Type', 'application/vnd.android.package-archive');
        res.setHeader('Content-Disposition', 'attachment; filename="OneCallService.apk"');
        res.setHeader('Content-Length', stat.size);
        fs.createReadStream(apkPath).pipe(res);
        return;
      }
    }
    next();
  };

  return {
    name: 'onecall-apk-download',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
    closeBundle() {
      // Avoid copying APK inside dist/ when packaging the Android APK itself
      if (mode === 'capacitor') return;
      const apkPath = resolveApkPath();
      if (!apkPath) return;
      const outDir = path.resolve('dist/downloads');
      fs.mkdirSync(outDir, { recursive: true });
      fs.copyFileSync(apkPath, path.join(outDir, 'OneCallService.apk'));
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  define: {
    __APP_VERSION__: JSON.stringify(process.env.VITE_APP_VERSION || '1.0.0'),
  },
  plugins: [react(), apkDownloadPlugin(mode)],
  server: {
    host: true,
    port: 5174,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 5174,
    allowedHosts: true,
  },
}));
