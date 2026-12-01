# EcoClasifica · Smart City Perú

Clasificador inteligente de residuos sólidos (**plástico, cartón, vidrio, orgánico** y **no aprovechable**) para módulos de reciclaje en el Perú.

Trabajo final del curso **Taller de Desarrollo de Aplicaciones con Machine Learning — SENATI**.

**Fase 1 (Google Colab):** limpieza y análisis del dataset del MINAM con Pandas + Matplotlib → [notebook](https://colab.research.google.com/drive/1tg2RXKpRnb7Wsd_kGf8AXzJgwjTVbUVi?usp=sharing).
**Fase 2 (esta app):** desarrollada en 4 partes, una por integrante (un commit cada una):

| Parte | Qué agrega | Archivos principales |
|---|---|---|
| **1 · Base, backend e inicio** | Configuración (Vite, Tailwind, Vercel), API Express completa, navbar, hero con KPIs 2024, resumen del problema, footer | `server/`, `api/`, `src/App.jsx`, `src/components/layout/{Navbar,Hero,Footer}.jsx`, `src/sections/inicio.jsx` |
| **2 · Dashboard de contexto** | Los 20 gráficos de Matplotlib con filtros, buscador y lightbox | `src/components/dashboard/`, `public/graficos/`, `src/sections/dashboard.jsx` |
| **3 · Metodología y guía de reciclaje** | Limpieza de datos, 33 subtipos → 6 clases, justificación del modelo, contenedores NTP 900.058 | `src/components/layout/{MethodologySection,GuideSection}.jsx`, `src/sections/{metodologia,guia}.jsx` |
| **4 · Clasificador IA** | Cámara y subir imagen, Teachable Machine / TensorFlow.js, MobileCLIP, historial | `src/components/classifier/`, `src/services/`, `src/hooks/useCamera.js`, `scripts/`, `src/sections/clasificador.jsx` |

Cada parte es independiente: **se agrega sola a la página y al navbar** al copiar sus archivos (ver [Trabajo en equipo](#6-trabajo-en-equipo-4-partes)).

**Datos:** *Composición anual de residuos sólidos domiciliarios a nivel distrital, 2019–2024* — MINAM, Plataforma Nacional de Datos Abiertos (11,310 registros, 1,891 distritos, licencia ODC-By).

---

## Stack

- **Frontend:** React 19 + Vite 8 + Tailwind CSS 4 + Lucide Icons
- **IA en el navegador:** TensorFlow.js (modelo exportado desde Teachable Machine) y, mientras no haya modelo propio, **MobileCLIP** zero-shot con transformers.js
- **Backend:** Node.js + Express 5, la misma app corre en local y como Serverless Function en Vercel
- **Despliegue:** Vercel (`vercel.json` + carpeta `api/`)

## Estructura

```
SMART_CITY/
├── api/
│   └── index.js                 # Entrada de Vercel: exporta la app Express
├── server/
│   ├── app.js                   # App Express (rutas /api/*, CORS, errores)
│   ├── dev.js                   # Servidor local (puerto 3001) y modo preview
│   ├── data/
│   │   ├── charts.js            # Catálogo de los 20 gráficos (hallazgo, conclusión, implicancia ML, KPI)
│   │   ├── classes.js           # 4+1 clases y contenedores NTP 900.058
│   │   └── summary.js           # KPIs, dataset, limpieza, composición, regiones
│   ├── routes/                  # health, summary, charts, classifications
│   └── store/
│       └── classificationsStore.js  # Historial en memoria (reemplazable por una BD)
├── public/
│   ├── graficos/                # P01…P20 .png exportados desde Colab
│   └── favicon.svg
├── src/
│   ├── App.jsx                  # Registra solo las secciones de src/sections/
│   ├── sections/                # Una sección por archivo: { id, label, order } + componente
│   ├── config/project.js        # Nombre, integrantes y enlaces
│   ├── services/classifier.js   # Teachable Machine (TF.js) → MobileCLIP → modo demo
│   ├── services/clip-prompts.json  # Vectores de texto de MobileCLIP (generados por scripts/)
│   ├── hooks/                   # useApi, useCamera, useActiveSection
│   ├── lib/                     # cliente de la API, colores y utilidades de clases
│   └── components/
│       ├── layout/              # Navbar, Hero, Metodología, Guía, Footer
│       ├── dashboard/           # Filtros, tarjetas, lightbox de gráficos
│       ├── classifier/          # Cámara, subir imagen, resultado, historial
│       └── ui/                  # SectionHeader, Skeleton, ErrorState, Bin
├── .env.example
├── vercel.json
└── vite.config.js
```

---

## 1. Instalar

Requisitos: **Node.js 22 o superior** y Git.

```bash
npm install
cp .env.example .env      # en Windows (PowerShell): Copy-Item .env.example .env
```

Para agregar a los demás integrantes edita `integrantes` en `src/config/project.js`.

## 2. Gráficos de la Fase 1 (`public/graficos/`)

Los 20 PNG ya vienen incluidos (exportados del notebook). Si vuelves a ejecutar el notebook y quieres reemplazarlos:

1. En Colab, ejecuta todo y descarga `fase1_resultados.zip`.
2. Descomprímelo y copia **el contenido** de la carpeta `graficos/` dentro de `public/graficos/`:

   ```bash
   # macOS / Linux / Git Bash
   unzip fase1_resultados.zip -d fase1 && cp fase1/graficos/*.png public/graficos/
   ```
   ```powershell
   # Windows PowerShell
   Expand-Archive fase1_resultados.zip -DestinationPath fase1; Copy-Item fase1\graficos\*.png public\graficos\
   ```

3. Los nombres deben ser exactamente `P01_generacion_total.png` … `P20_histograma_reciclables_dia.png` (están listados en `server/data/charts.js`). Si falta alguno, la tarjeta muestra un aviso con el nombre del archivo esperado.

## 3. Modelo de Teachable Machine (`.env`)

1. Entra a [teachablemachine.withgoogle.com](https://teachablemachine.withgoogle.com/train/image) → **Proyecto de imagen → Modelo de imagen estándar**.
2. Crea estas clases (la app reconoce los nombres con o sin tilde): `Plástico`, `Cartón`, `Vidrio`, `Orgánico`, `No aprovechable`.
   - Usa una **cantidad parecida de fotos por clase**: el análisis de la Fase 1 muestra que los datos reales están desbalanceados (56.8% orgánico frente a 7.3% plástico).
   - Incluye bolsas plásticas y tecnopor en **No aprovechable** (el MINAM no los considera aprovechables).
3. **Entrenar modelo → Exportar modelo → TensorFlow.js → Subir (enlace compartible)** y copia la URL.
4. Pégala en `.env`:

   ```env
   VITE_MODEL_URL=https://teachablemachine.withgoogle.com/models/TU_ID/
   ```

   También puedes **descargar** el modelo, descomprimirlo en `public/modelo/` (con `model.json`, `metadata.json` y `weights.bin`) y usar `VITE_MODEL_URL=/modelo/`.

5. Reinicia `npm run dev`. El clasificador mostrará **«Modelo del equipo cargado · 5 clases»**.

### ¿Qué motor usa el clasificador?

La app usa el primero que esté disponible y lo indica en pantalla:

| Motor | Cuándo | Indicador |
|---|---|---|
| **Modelo del equipo** (Teachable Machine + TensorFlow.js) | `VITE_MODEL_URL` configurada | «Modelo del equipo cargado» |
| **IA preentrenada MobileCLIP** (zero-shot, transformers.js) | Sin `VITE_MODEL_URL`, o si esa URL falla | «IA preentrenada · MobileCLIP» |
| **Modo demo** (simulación por colores) | Solo si no hay internet para descargar MobileCLIP | «Modo demo» |

MobileCLIP no necesita entrenamiento: compara la foto con descripciones de cada clase («a glass bottle», «a banana peel», «a plastic shopping bag»…) y suma las probabilidades por clase. La primera vez descarga unos 45 MB desde Hugging Face y después queda en la caché del navegador. Las descripciones están en `scripts/generar-embeddings-clip.mjs`; si las cambias, vuelve a generar los vectores con:

```bash
node scripts/generar-embeddings-clip.mjs
```

## 4. Ejecutar en local

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API Express: <http://localhost:3001/api/health> (Vite reenvía `/api` a Express)

Para probar el build de producción en un solo puerto: `npm run preview` → <http://localhost:3001>.

> La cámara solo funciona en `localhost` o en HTTPS (Vercel ya usa HTTPS).

## 5. API (`/api`)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| GET | `/api/summary` | KPIs 2024, dataset, limpieza, composición, regiones, clases (contenedor, ejemplos, consejos) y contenedores NTP |
| GET | `/api/charts` | Los 20 gráficos: `id`, `codigo`, `titulo`, `tipo`, `categoria`, `imagen`, `hallazgo`, `conclusion`, `implicanciaML`, `kpi`. Filtros opcionales `?tipo=lineas&q=plastico` |
| GET | `/api/charts/:id` | Un gráfico (`P01`…`P20`) |
| GET | `/api/classifications?limit=10` | Total, conteo por clase y por contenedor, confianza promedio e historial reciente |
| POST | `/api/classifications` | Registra una clasificación |

Ejemplo de registro:

```bash
curl -X POST http://localhost:3001/api/classifications \
  -H "Content-Type: application/json" \
  -d '{"clase":"plastico","confianza":0.93,"fuente":"camara","modo":"modelo"}'
```

`clase`: `plastico | carton | vidrio | organico | no_aprovechable` · `fuente`: `camara | archivo` · `modo`: `modelo | zeroshot | demo`.

El historial se guarda **en memoria** con datos iniciales de ejemplo (marcados como `ejemplo: true`). En Vercel cada instancia serverless tiene su propia memoria y se reinicia sola; para persistir de verdad, reemplaza las funciones de `server/store/classificationsStore.js` por consultas a una base de datos, sin tocar las rutas.

## 6. Trabajo en equipo (4 partes)

Repositorio: <https://github.com/JFabian37/SMART_CITY> · Página publicada: <https://ecoclasifica-lime.vercel.app>

La **parte 1** es la base y ya funciona sola. Las partes 2, 3 y 4 solo **agregan archivos nuevos**, así que no chocan entre sí y se pueden subir en cualquier orden. Cada integrante recibe un ZIP con sus archivos y un `LEEME.txt`:

```bash
git clone https://github.com/JFabian37/SMART_CITY.git   # la primera vez
cd SMART_CITY
git pull                                    # trae lo último antes de empezar
# copia el contenido de la carpeta "archivos" del ZIP dentro del repositorio
npm install
npm run dev                                 # revisa que tu sección aparezca
git add -A
git commit -m "feat: parte N - descripción"
git push                                    # si dice "rejected": git pull --rebase y otra vez git push
```

Para subir cambios hace falta ser **colaborador** del repositorio (el dueño lo invita en *Settings → Collaborators*).

Para agregar una sección nueva en el futuro basta con crear un archivo en `src/sections/` que exporte `section = { id, label, order }` y un componente: aparece sola en la página y en el navbar.

## 7. Desplegar en Vercel

Publicado en **<https://ecoclasifica-lime.vercel.app>**. Con el repositorio conectado a Vercel (*Project → Settings → Git*), cada `git push` a `main` vuelve a desplegar producción.

**Para crear el proyecto desde cero (web):**

1. En [vercel.com/new](https://vercel.com/new) importa el repositorio de GitHub.
2. Vercel detecta Vite gracias a `vercel.json` (build `npm run build`, salida `dist`). No cambies nada más.
3. En **Environment Variables** agrega `VITE_MODEL_URL` (opcional; sin ella se usa MobileCLIP).
4. **Deploy.**

**Desde la terminal:**

```bash
npm i -g vercel
vercel          # primera vez: vincula el proyecto y crea una vista previa
vercel --prod   # producción
```

Notas:

- `vercel.json` reescribe `/api/*` hacia `api/index.js`, así el frontend y la API comparten dominio: **no hay problemas de CORS ni de rutas**.
- Las variables `VITE_*` se incrustan al compilar: si cambias `VITE_MODEL_URL`, vuelve a desplegar.
- Comprueba el despliegue en `https://TU-PROYECTO.vercel.app/api/health`.

---

## Créditos

- Datos: Ministerio del Ambiente (MINAM) — Dirección General de Gestión de Residuos Sólidos. Plataforma Nacional de Datos Abiertos del Perú. Licencia Open Data Commons Attribution.
- Código de colores: NTP 900.058:2019 *Gestión de residuos. Código de colores para el almacenamiento de residuos sólidos* (INACAL), ámbito municipal.
