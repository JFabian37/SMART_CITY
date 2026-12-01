// Punto de entrada para Vercel: la app Express se ejecuta como Serverless Function.
// vercel.json reescribe /api/* hacia esta función y Express resuelve la ruta.
import app from '../server/app.js';

export default app;
