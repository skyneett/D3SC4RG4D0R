# El Descargador

Aplicación web para convertir enlaces de YouTube en archivos MP3 o MP4, con una interfaz de libro antiguo, progreso en tiempo real y descargas temporales.

No usa base de datos ni cuentas. Los trabajos viven en memoria y los archivos se borran del servidor a los 10 minutos.

## Requisitos

- Node.js 20 o superior
- npm
- `yt-dlp` en el `PATH`
- `ffmpeg` en el `PATH`

En Windows:

```powershell
winget install yt-dlp.yt-dlp
winget install Gyan.FFmpeg
```

Comprueba que funcionan:

```powershell
yt-dlp --version
ffmpeg -version
```

Si acabas de instalarlos, cierra y abre la terminal para que se actualice el `PATH`.

## Instalación

```powershell
npm run setup
Copy-Item .env.example .env
```

`.env` es opcional: los valores por defecto funcionan sin crearlo.

Los assets visuales ya están incluidos en `client/public/assets/`. Para regenerarlos:

```powershell
npm run assets
```

## Desarrollo

Un solo comando para API y cliente:

```powershell
npm run dev
```

- API: `http://localhost:3001`
- Cliente Vite: `http://localhost:5173`
- Vite redirige `/api` al puerto 3001.

También puedes ejecutarlos por separado:

```powershell
npm run dev:server
npm run dev:client
```

## Producción

```powershell
npm run build
npm start
```

Abre `http://localhost:3001`. Express sirve la compilación de `client/dist` y la API en el mismo puerto.

## Configuración

Variables disponibles en `.env`:

| Variable | Por defecto | Descripción |
| --- | --- | --- |
| `PORT` | `3001` | Puerto de la API y de la SPA compilada. |
| `CLIENT_ORIGIN` | `http://localhost:5173,http://localhost:4173` | Orígenes permitidos por CORS, separados por coma. |
| `RATE_LIMIT_MAX` | `40` | Solicitudes por IP cada 15 minutos. |
| `MAX_CONCURRENT` | `2` | Descargas simultáneas. |
| `MAX_FILESIZE_MB` | `500` | Tamaño máximo por archivo. |
| `MAX_DOWNLOAD_MINUTES` | `30` | Tiempo máximo por descarga. |
| `TMP_TTL_MINUTES` | `10` | Vida de los archivos temporales. |
| `TRUST_PROXY` | desactivado | Ponlo en `1` detrás de un proxy inverso. |
| `DEBUG_YTDLP` | desactivado | Imprime el stderr de yt-dlp en la consola del servidor. |

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Estado del servidor y de los binarios. |
| `POST` | `/api/info` | Metadatos del video. Cuerpo: `{ "url": "..." }`. |
| `POST` | `/api/download` | Crea un trabajo. Cuerpo: `{ "url", "format", "quality", "title" }`. |
| `GET` | `/api/progress/:id` | Progreso por SSE. |
| `GET` | `/api/file/:id` | Descarga el archivo terminado. |

Formatos y calidades:

- MP3: `320K`, `192K`, `128K`
- MP4: `best`, `1080`, `720`, `480`

Solo se aceptan videos individuales de `youtube.com`, `youtu.be` y `music.youtube.com`. Las listas y los canales se rechazan.

Ejemplo:

```powershell
$body = @{ url = "https://www.youtube.com/watch?v=jNQXAC9IVRw" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3001/api/info -ContentType "application/json" -Body $body
```

## Cómo funciona

1. El cliente valida el enlace y pide los metadatos con `yt-dlp --dump-single-json`.
2. Al iniciar la descarga se crea un trabajo en una cola en memoria.
3. El servidor ejecuta `yt-dlp` con `ffmpeg` para convertir a MP3 o fusionar MP4.
4. El progreso se envía al navegador por Server-Sent Events.
5. Al terminar, el archivo se sirve desde `/api/file/:id`.
6. Un limpiador borra archivos y trabajos antiguos cada minuto.

Los trabajos se pierden al reiniciar el servidor. No hay historial persistente.

## Estructura

```text
server/
  index.js              Entrada de Express, estáticos y SPA
  routes/download.js    API y SSE
  services/ytdlp.js     Cola, procesos, progreso y archivos
  utils/validateUrl.js  Validación estricta de YouTube
  utils/cleanup.js      Limpieza de temporales
  tmp/                  Archivos de descarga
client/
  src/components/       Interfaz del libro, formulario y secciones
  src/hooks/            Descarga, SSE y sonido
  src/lib/              Cliente HTTP, validación y formato
  src/styles/           Tokens de diseño y estilos globales
  public/assets/        Portada, OG, retrato, texturas y sellos
scripts/
  generate-assets.mjs   Generador de assets con sharp
```

## Verificación

Comprobado en Windows con Node 22, `yt-dlp 2026.11.23` y `ffmpeg 9.1`:

- `npm run build` termina correctamente.
- `/api/health` detecta ambos binarios.
- Descarga real MP3 128K y MP4 480 del video `jNQXAC9IVRw`.
- Entrega de archivo con `Content-Disposition` correcto.
- Interfaz probada en escritorio y móvil con Playwright.
- Build de GitHub Pages probado con `VITE_BASE=/D3SC4RG4D0R/`; HTML, CSS y assets responden bajo esa subruta.
- CORS probado con `Origin: https://skyneett.github.io`.
- El Dockerfile y el despliegue en Render no se pudieron probar localmente porque Docker no está instalado.

## Problemas comunes

**`yt-dlp no está instalado o no está en PATH`**

Abre una terminal nueva o refresca el `PATH`:

```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
```

**YouTube pide verificación**

YouTube puede bloquear algunas descargas. Actualiza yt-dlp:

```powershell
yt-dlp -U
```

Si el video es privado, tiene restricciones de edad o pertenece a una lista, el proyecto no lo admite.

**`ffmpeg` no encontrado**

Comprueba `ffmpeg -version` y reinstala con `winget install Gyan.FFmpeg`. Reinicia la terminal.

**El puerto 3001 está ocupado**

Cambia `PORT` en `.env` o cierra el proceso que lo está usando.

**El archivo devuelve 410**

Pasaron más de 10 minutos o el servidor se reinició. Vuelve a descargarlo.

## Despliegue: GitHub Pages + Render

El frontend es estático y se publica en GitHub Pages. El backend necesita un proceso Node con `yt-dlp` y `ffmpeg`, por eso se despliega en Render.

### Backend en Render

1. En Render, crea un **Blueprint** y conecta el repositorio.
2. Render detecta `render.yaml` y crea el servicio Docker `d3sc4rg4d0r-api`.
3. Espera a que el health check `/api/health` responda.
4. Copia la URL pública, por ejemplo `https://d3sc4rg4d0r-api.onrender.com`.

El blueprint configura `CLIENT_ORIGIN=https://skyneett.github.io,http://localhost:5173,http://localhost:4173`, `TRUST_PROXY=1` y un límite de 200 MB por archivo. Si cambias de dominio, actualiza `CLIENT_ORIGIN` sin incluir la ruta.

El plan gratuito de Render suspende el servicio por inactividad. La primera petición puede tardar en despertar y YouTube puede bloquear descargas desde IPs de datacenter.

### Frontend en GitHub Pages

1. En GitHub, abre **Settings > Pages** y elige **Source: GitHub Actions**.
2. En **Settings > Secrets and variables > Actions > Variables**, crea `VITE_API_URL` con la URL de Render, sin `/api`:
   `https://d3sc4rg4d0r-api.onrender.com`
3. Haz push a `main` o ejecuta el workflow **Deploy to GitHub Pages**.

La URL publicada será `https://skyneett.github.io/D3SC4RG4D0R/`. El workflow compila con `VITE_BASE=/D3SC4RG4D0R/` automáticamente.

Variables del cliente:

| Variable | Por defecto | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | vacío | URL del backend en producción. En desarrollo se usa `/api` con el proxy de Vite. |
| `VITE_BASE` | `/` | Subruta del sitio. El workflow de Pages la establece en `/<repositorio>/`. |

Si el workflow falla con `Falta la variable de repositorio VITE_API_URL`, crea esa variable y vuelve a ejecutarlo.

## Aviso legal

Descarga solo contenido propio o para el que tengas permiso. Respeta los términos de YouTube y los derechos de autor. Este proyecto no está afiliado a YouTube.
