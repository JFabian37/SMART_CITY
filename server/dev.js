import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// `npm run preview`: sirve también el build de Vite (dist/) desde Express,
// igual que en producción, para probar todo en un solo puerto.
if (process.argv.includes('--static')) {
  const dist = path.resolve(__dirname, '../dist');
  if (!fs.existsSync(dist)) {
    console.error('No existe dist/. Ejecuta primero: npm run build');
    process.exit(1);
  }
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`EcoClasifica API escuchando en http://localhost:${PORT}/api/health`);
});
