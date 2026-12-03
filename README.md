<div align="center">

<img src="client/public/assets/og-image.png" alt="El Descargador — Audio y video de YouTube guardados como en un libro antiguo" width="100%" />

# El Descargador

**Audio y video de YouTube, guardados como en un libro antiguo.**

Una aplicación de escritorio para Windows que convierte enlaces de YouTube en archivos MP3 o MP4 con una interfaz editorial, animaciones cuidadas y progreso en tiempo real. Todo ocurre en tu equipo: sin cuentas, sin servidores intermediarios y sin historial.

<br />

[![Descargar para Windows](https://img.shields.io/badge/DESCARGAR%20PARA%20WINDOWS-Instalador%20%C2%B7%20208%20MB-8B5E3C?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/skyneett/D3SC4RG4D0R/releases/latest)
[![Versión](https://img.shields.io/github/v/release/skyneett/D3SC4RG4D0R?style=for-the-badge&label=versi%C3%B3n&color=5B3A29)](https://github.com/skyneett/D3SC4RG4D0R/releases)
[![Descargas](https://img.shields.io/github/downloads/skyneett/D3SC4RG4D0R/total?style=for-the-badge&label=descargas&color=9B6A3F)](https://github.com/skyneett/D3SC4RG4D0R/releases)

[![Build](https://github.com/skyneett/D3SC4RG4D0R/actions/workflows/build.yml/badge.svg)](https://github.com/skyneett/D3SC4RG4D0R/actions/workflows/build.yml)
[![Electron](https://img.shields.io/badge/Electron-45-2B2E3A?style=flat-square&logo=electron&logoColor=9FEAF9)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011%20x64-0078D4?style=flat-square&logo=windows&logoColor=white)](#descargar)

<a href="#descargar">Descargar</a> ·
<a href="#la-interfaz">Interfaz</a> ·
<a href="#c%C3%B3mo-funciona">Cómo funciona</a> ·
<a href="#desarrollo">Desarrollo</a> ·
<a href="#firma-de-c%C3%B3digo">Firma de código</a>

</div>

---

## Descargar

### Instalador recomendado

<p align="center">
  <a href="https://github.com/skyneett/D3SC4RG4D0R/releases/latest">
    <img src="https://img.shields.io/badge/DESCARGAR%20INSTALADOR-Windows%2010%2F11%20x64-8B5E3C?style=for-the-badge&logo=windows&logoColor=white" alt="Descargar instalador para Windows" />
  </a>
</p>

| | |
| --- | --- |
| **Archivo** | `El-Descargador-Setup-1.0.0-x64.exe` |
| **Tamaño** | ≈ 208 MB |
| **Sistema** | Windows 10 u 11, 64 bits |
| **Incluye** | Electron, `yt-dlp`, `ffmpeg` y `ffprobe` |
| **No necesitas** | Node.js, Python, cuentas, claves API ni servidores |

También hay una **versión portable** sin instalación: `El-Descargador-Portable-1.0.0-x64.exe` (≈ 193 MB). Ambos archivos están en [Releases](https://github.com/skyneett/D3SC4RG4D0R/releases/latest).

> [!IMPORTANT]
> El ejecutable no está firmado digitalmente. Windows SmartScreen puede mostrar una advertencia la primera vez. Pulsa **Más información → Ejecutar de todas formas**. La firma de código es un proceso aparte y de pago; lo explico en [Firma de código](#firma-de-c%C3%B3digo).

---

## La interfaz

<p align="center">
  <img src="docs/screenshots/app-form.png" alt="Formulario de El Descargador abierto como un libro antiguo" width="100%" />
</p>

Una portada que se abre, papel con textura, tipografía editorial, sellos y transiciones pensadas para que descargar no se sienta como usar un formulario.

- **MP3 o MP4** con una sola elección.
- **Calidades claras**: 320, 192 y 128 kbps para audio; `best`, 1080, 720 y 480 para video.
- **Progreso real** por SSE: porcentaje, velocidad, ETA y tamaño.
- **Diseño responsive** y modo de movimiento reducido.
- **Sonido opcional** para la experiencia de apertura.

<details>
<summary><strong>Ver la página completa</strong></summary>
<br />
<p align="center">
  <img src="docs/screenshots/app.png" alt="Recorrido completo por la interfaz de El Descargador" width="100%" />
</p>
</details>

---

## Todo lo que necesitas

| | |
| --- | --- |
| **100 % local** | La descarga usa la conexión y la IP de tu equipo. No hay backend propio ni proxy de terceros. |
| **Sin cuentas** | No hay registro, base de datos, historial ni cookies de YouTube. |
| **Archivos temporales** | El servidor local borra las descargas a los 10 minutos. |
| **Cola controlada** | Hasta 2 descargas simultáneas, con límite de tamaño y tiempo. |
| **Aviso en vivo** | El progreso se escribe en la página sin recargar. |
| **Portable** | Instalador NSIS o `.exe` portable, sin dependencias externas. |

---

## Cómo funciona

1. Pegas un enlace individual de YouTube y la app pide los metadatos con `yt-dlp --dump-single-json`.
2. Eliges MP3 o MP4, la calidad y el título del archivo.
3. El servidor local encola el trabajo y ejecuta `yt-dlp`; `ffmpeg` convierte o fusiona el resultado.
4. El progreso viaja al navegador por Server-Sent Events.
5. Al terminar, el archivo se sirve desde el servidor local y se borra automáticamente a los 10 minutos.

```text
Electron
  └── Express local en 127.0.0.1:<puerto libre>
        ├── React + Vite (client/dist)
        ├── yt-dlp.exe
        └── ffmpeg.exe / ffprobe.exe
```

No se abre ningún puerto público. Electron busca un puerto libre y carga la interfaz desde `http://127.0.0.1:<puerto>/`.

---

## Desarrollo

### Requisitos

- Node.js 20 o superior
- npm
- Windows para empaquetar el instalador

No hace falta instalar `yt-dlp` ni `ffmpeg` globalmente: el proyecto los descarga en `resources/bin` con un script.

### Poner en marcha

```powershell
git clone https://github.com/skyneett/D3SC4RG4D0R.git
cd D3SC4RG4D0R
npm run setup
npm run dev
```

- API: `http://localhost:3001`
- Cliente Vite: `http://localhost:5173`

### Abrir como aplicación de escritorio

```powershell
npm run electron:dev
```

Este comando descarga los binarios si faltan, compila el cliente y abre Electron.

### Generar el instalador

```powershell
npm run electron:dist
```

Los artefactos quedan en `release-app/`:

- `El-Descargador-Setup-1.0.0-x64.exe`
- `El-Descargador-Portable-1.0.0-x64.exe`

### Scripts útiles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | API y cliente en modo desarrollo |
| `npm run build` | Compila el cliente con Vite |
| `npm run start` | Sirve la app compilada con Express |
| `npm run fetch:binaries` | Descarga Electron, `yt-dlp`, `ffmpeg` y `ffprobe` |
| `npm run electron:dev` | Abre la app de escritorio |
| `npm run electron:dist` | Genera instalador y portable |
| `npm run assets` | Regenera los assets visuales |

---

## Bajo el capó

| Capa | Tecnología |
| --- | --- |
| Escritorio | Electron 45 |
| Interfaz | React 18, Vite 6, Framer Motion, GSAP, Tone.js |
| Servidor local | Express 4 |
| Descarga y conversión | `yt-dlp`, `ffmpeg`, `ffprobe` |
| Progreso | Server-Sent Events |
| Empaquetado | electron-builder (NSIS + portable) |

<details>
<summary><strong>API local</strong></summary>

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Estado del servidor y de los binarios |
| `POST` | `/api/info` | Metadatos del video. Cuerpo: `{ "url": "..." }` |
| `POST` | `/api/download` | Crea un trabajo. Cuerpo: `{ "url", "format", "quality", "title" }` |
| `GET` | `/api/progress/:id` | Progreso por SSE |
| `GET` | `/api/file/:id` | Descarga el archivo terminado |

Formatos: MP3 `320K`, `192K`, `128K`; MP4 `best`, `1080`, `720`, `480`.

Solo se aceptan videos individuales de `youtube.com`, `youtu.be` y `music.youtube.com`. Las listas y los canales se rechazan.

</details>

---

## Estructura

```text
electron/
  main.cjs                 Proceso principal y servidor local
server/
  index.js                 Express, estáticos y SPA
  routes/download.js       API y SSE
  services/ytdlp.js        Cola, procesos, progreso y archivos
  utils/validateUrl.js     Validación estricta de YouTube
  utils/cleanup.js         Limpieza de temporales
client/
  src/components/          Interfaz del libro, formulario y secciones
  src/hooks/               Descarga, SSE y sonido
  src/lib/                 Cliente HTTP, validación y formato
  src/styles/              Tokens de diseño y estilos globales
  public/assets/           Portada, OG, retrato, texturas y sellos
scripts/
  fetch-binaries.ps1       Descarga Electron, yt-dlp y ffmpeg
  generate-assets.mjs      Generador de assets con sharp
resources/
  icon.ico                 Icono de la aplicación
  bin/                     Binarios descargados (no versionados)
docs/screenshots/          Capturas usadas en este README
```

---

## Verificación

Probado en Windows x64 con Node.js 22.14, Electron 45.6.0, `yt-dlp 2026.11.23` y `ffmpeg 9.1`:

- `npm run build` termina correctamente.
- La app empaquetada carga la interfaz desde el servidor local.
- `/api/health` detecta `yt-dlp` y `ffmpeg` incluidos.
- `/api/info` devuelve metadatos reales.
- Descarga MP3 verificada: 304.941 bytes, 19,005542 segundos.
- Instalador NSIS y portable generados.
- SmartScreen no se puede evitar sin firma de código.

---

## Firma de código

La firma Authenticode **no es obligatoria para ejecutar la app**, pero sí evita la advertencia inicial de SmartScreen y mejora la confianza de los usuarios. Normalmente cuesta dinero:

| Opción | Coste orientativo | Notas |
| --- | --- | --- |
| Certificado OV | ≈ US$129–300 / año | Válido para distribución pública; la reputación se construye con el tiempo |
| Certificado EV | ≈ US$349+ / año | Ya no evita SmartScreen al instante desde 2024 |
| Azure Artifact Signing | ≈ US$9,99 / mes | Requiere elegibilidad por país y suscripción de Azure |
| SignPath Foundation | Gratis para proyectos open source | Requiere licencia OSI y build automatizado; no configurado en este repo |

Si quieres publicar sin advertencias desde el primer día, la ruta más razonable para un proyecto abierto es solicitar firma gratuita a [SignPath Foundation](https://signpath.org/) o usar un certificado OV. La firma no cambia el código de la app: solo identifica al publicador.

---

## Privacidad y límites

- No hay cuentas, base de datos ni historial persistente.
- Los archivos temporales viven en la carpeta de datos de la app y se borran a los 10 minutos.
- La app no usa servidores propios para descargar: tu equipo habla directamente con YouTube.
- Solo funciona con videos individuales públicos. Listas, canales, videos privados o con restricción de edad pueden fallar.
- YouTube puede pedir verificación a algunas IPs. Actualizar `yt-dlp` suele resolverlo; las cookies de cuenta no están soportadas.

## Problemas comunes

**Windows muestra “Windows protegió tu PC”**

El ejecutable no está firmado. Pulsa **Más información → Ejecutar de todas formas**. Es la advertencia esperada de SmartScreen, no un error de la app.

**YouTube pide verificación o falla la descarga**

Actualiza `yt-dlp` desde una nueva versión o ejecuta `npm run fetch:binaries -- -Force` en desarrollo. Prueba con un video público e individual.

**El archivo devuelve 410**

Pasaron más de 10 minutos o cerraste la app. Vuelve a descargarlo.

**El puerto 3001 está ocupado**

Solo afecta al modo desarrollo. Cambia `PORT` en `.env` o cierra el proceso que lo usa.

**La app no abre una segunda ventana**

Es intencional: Electron usa una sola instancia. La ventana existente se restaura y recibe el foco.

---

## Aviso legal

Descarga solo contenido propio o para el que tengas permiso. Respeta los términos de YouTube y los derechos de autor. Este proyecto no está afiliado a YouTube.

<div align="center">

<br />

**El Descargador** · Archivo de medios · Vol. I

<sub>Hecho para conservar lo que importa.</sub>

</div>
