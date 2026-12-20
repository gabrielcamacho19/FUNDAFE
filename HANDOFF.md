# HANDOFF — Sitio Web Oficial de FUNDAFE
**Fundación por la Vida, la Fe y la Esperanza (NIT 900.098.762-1)**  
**Cobertura:** Colombia (Alcance Comunitario Nacional)  
**Fecha de entrega:** 2026-12-19  
**Dominio destino:** `https://fundafe.org/`

---

## 1. Resumen Ejecutivo

Este proyecto entrega el sitio web institucional completo, moderno, responsivo y accesible (**WCAG 2.1 AA / AAA**) de **FUNDAFE**, replicando la estructura visual y experiencia de usuario de `fumdir.org` y re-diseñado íntegramente con:

- **Identidad visual 100% Mariposa FUNDAFE (cero amarillo):** paleta extraída directamente de los píxeles RGBA del ícono oficial de la mariposa de FUNDAFE (`#000F59` índigo real, `#002065` cobalto, `#006B94`/`#0076A3` cerúleo, `#00A4C2`/`#6EF0FF` cian luminoso y blanco puro `#FFFFFF`), sin ningún tono amarillo en todo el front-end.
- **Logotipo con letras blancas:** ícono oficial de la mariposa + tipografía `FUNDAFE` en **blanco puro (`#FFFFFF`)** en encabezado principal (dentro de cápsula azul índigo), encabezado fijo oscuro, menú móvil, insignia de *Sobre Nosotros* y pie de página.
- **Plugin dedicado de Lectura por Voz y Discapacidad Visual (`js/lector-voz.js`):** síntesis de voz en español, resaltado sincronizado bloque a bloque, lectura de `alt` de fotografías, modo lectura al enfocar (`Tab`) o pasar el cursor, resumen auditivo rápido, guía visual de lectura, cursor ampliado, tamaño de texto hasta `150%`, Modo Alto Contraste AAA (sin amarillo) y atajos de teclado.
- **Archivo local completo de Estados Financieros y Transparencia ESAL (2017–2024):** los **40 documentos PDF oficiales** publicados en `fundafe.org` (`49.85 MB`, verificados `%PDF` válidos, 0 errores) descargados y organizados por año dentro de `documentos/`, listos para funcionar sin depender de enlaces externos.
- **Privacidad y confidencialidad de los encargados:** se eliminó completamente el apartado de fundadores/directivos, todos los nombres propios, teléfonos personales, correos personales, dirección exacta y mapas GPS en todo el sitio. Todo el enfoque institucional está puesto en **qué hace FUNDAFE por las comunidades**.
- **Fotografía editorial coherente + espacio listo para fotos reales:** imágenes editoriales coherentes en `assets/img/` y un apartado dedicado de **Galería Comunitaria** con 6 espacios listos (`assets/img/mis-fotos/`) con vista previa local en el navegador.
- **Experiencia Móvil Premium (`390×844` y `360×800`):** barra fija inferior móvil (**`Leer en voz` · `Accesibilidad` · `Subir`**) con margen inferior en `body` para que **ningún botón quede oculto ni tape texto** y activar el lector de voz o el panel de accesibilidad tome un solo toque.

---

## 2. Arquitectura y Árbol de Archivos

Sitio multipágina **HTML5 + CSS3 + JavaScript ES6 puro** (sin dependencias de compilación ni frameworks pesados). Puede abrirse en cualquier servidor estático o subirse directamente por FTP/cPanel a `fundafe.org`, Netlify, Cloudflare Pages o GitHub Pages.

```text
FUNDAFE/
├── index.html                      # Página de inicio (12 secciones: Hero, Sobre Nosotros, Gestión/Trabajo, Ayudar, Programas, Cifras, Estados Financieros, Galería para tus fotos, Blog, Testimonios, Mapa y Footer)
├── sobre-nosotros.html             # Vocación social (desde 2006), Misión, Visión 2030 y sección profunda "Cómo mejoramos la vida en las comunidades" (sin nombres ni fundadores)
├── programas.html                  # Detalle de los 4 ejes programáticos de FUNDAFE
├── donaciones.html                 # Formas de donar (Davivienda + certificado ESAL, especie, voluntariado) y destino de recursos
├── sociedad-civil.html             # Panel de Estados Financieros 2023–2024 + repositorio filtrable con los 40 PDFs (2017–2024)
├── noticias.html                   # Historias comunitarias con filtro por categoría y lector modal accesible
├── contacto.html                   # Canal digital seguro (contacto@fundafe.org) y formulario accesible (PQRSF / Sociedad Civil / Donaciones), sin mapa ni dirección física
├── HANDOFF.md                      # Este documento de entrega técnica y operativa
├── css/
│   └── styles.css                  # Sistema de diseño completo, tokens de color de la mariposa, responsivo y modos WCAG AAA
├── js/
│   ├── main.js                     # Header fijo, menú móvil con trampa de foco, typing, tabs WAI-ARIA, carruseles, modales, filtros, galería y validación de formulario
│   └── lector-voz.js               # Plugin autónomo de Lectura por Voz y Accesibilidad Visual (auto-montado en todas las páginas)
├── assets/
│   └── img/
│       ├── fundafe-mariposa-192.png     # Ícono oficial transparente de la mariposa FUNDAFE
│       ├── fundafe-logo-oficial.png     # Respaldo del logo original de fundafe.org (no usado en front por tener texto amarillo)
│       ├── hero-fundafe.jpg             # Fotografía principal del Hero
│       ├── sobre-nosotros.jpg           # Fotografía circular de Sobre Nosotros
│       ├── manos-solidarias.jpg         # Banner ilustrado de manos en tonos azules/cian de la mariposa
│       ├── programa-seguridad-vial.jpg  # Eje 1: Educación y Seguridad Vial
│       ├── programa-adulto-mayor.jpg    # Eje 2: Atención a Adulto Mayor y Niñez
│       ├── programa-agropecuario.jpg    # Eje 3: Capacitación Técnica Agropecuaria
│       ├── programa-victimas.jpg        # Eje 4: Víctimas del Conflicto y Familias
│       ├── donaciones-hero.jpg          # Fondo hero de Donaciones e historia institucional
│       ├── testimonio-1.jpg             # Retrato Testimonio 1
│       ├── testimonio-2.jpg             # Retrato Testimonio 2
│       ├── testimonio-3.jpg             # Retrato Testimonio 3
│       └── mis-fotos/
│           ├── INSTRUCCIONES-FOTOS.txt  # Guía rápida para cargar fotos reales
│           └── galeria.json             # Manifiesto JSON de las 6 fotos reales de la galería (actualmente [])
└── documentos/                          # 40 PDFs oficiales verificados (49.85 MB totales)
    ├── 2024/ (3 PDFs)
    ├── 2023/ (3 PDFs)
    ├── 2022/ (3 PDFs)
    ├── 2021/ (3 PDFs)
    ├── 2020/ (5 PDFs)
    ├── 2019/ (7 PDFs)
    ├── 2018/ (7 PDFs)
    ├── 2017/ (7 PDFs)
    └── estatutos/ (2 PDFs)
```

---

## 3. Sistema de Diseño y Paleta Oficial (Mariposa FUNDAFE)

Todos los colores fueron verificados para cumplir **WCAG 2.1 AA (≥ 4.5:1 texto normal) y AAA** donde aplica, con **cero amarillo**:

| Token CSS | Hex | Rol de uso | Contraste verificado |
| --- | --- | --- | --- |
| `--butterfly-indigo` | `#000F59` | Títulos, bordes fuertes, botones primarios, superficies oscuras | `16.8:1` sobre `#FFFFFF` (AAA) |
| `--butterfly-royal` | `#002065` | Degradados profundos y paneles oscuros | `14.3:1` sobre `#FFFFFF` (AAA) |
| `--butterfly-cobalt` | `#003A82` | Transición de botones y círculos degradados | `10.7:1` sobre `#FFFFFF` (AAA) |
| `--butterfly-cerulean` | `#006B94` | Enlaces, antetítulos, acentos *serif italic* | `5.9:1` sobre `#FFFFFF` (AA+) |
| `--butterfly-cyan` | `#00A4C2` | Líneas curvas decorativas, bordes activos, gráficos | Uso gráfico / bordes |
| `--butterfly-light-cyan` | `#6EF0FF` | Resaltado en fondos oscuros, botón CTA oscuro y Modo AAA | `14.1:1` sobre `#061038` (AAA) |
| `--bg-soft-aqua` | `#EEF9FC` | Fondos alternados suaves | Base clara |
| `--text-on-dark` | `#FFFFFF` | Letras del logo `FUNDAFE` y textos sobre fondo índigo | `18.8:1` sobre `#061038` (AAA) |

**Tipografías (Google Fonts):**
- Títulos y UI: `Poppins` (`500, 600, 700, 800`)
- Cuerpo de lectura: `Open Sans` (`400, 600, 700`)
- Acentos editoriales cursivos: `Playfair Display Italic` (`600, 700`)

---

## 4. Plugin de Lectura por Voz y Discapacidad Visual (`js/lector-voz.js`)

Se carga en las 7 páginas y monta automáticamente el dock de accesibilidad (`Voz` y `Ayuda`) sin superponerse a contenido:

- **Lectura de página completa:** recorre semánticamente encabezados (`h1–h3`), párrafos, citas, listas, tablas y descripciones `alt` de fotografías en `<main>`.
- **Resaltado sincronizado (`.tts-reading-active`):** resalta y centra en pantalla el bloque exacto que se está leyendo en ese instante.
- **Control en vivo (`#tts-bar`):** controles `Anterior`, `Pausar / Reanudar`, `Siguiente`, `Velocidad (0.75x–1.5x)`, `Detener` y vista previa del texto leído.
- **Modo exploración para personas ciegas / baja visión:** activar *"Leer al enfocar (Tab) o pasar cursor"* verbaliza cada botón, enlace, encabezado o foto al navegar con teclado o ratón.
- **Atajos de teclado globales:**
  - `Alt + L`: Iniciar / Pausar lectura de página
  - `Alt + S`: Detener lectura
  - `Alt + N`: Avanzar al siguiente bloque
  - `Alt + P`: Retroceder al bloque anterior
  - `Alt + A`: Abrir / Cerrar panel de accesibilidad
  - `Alt + H`: Activar / Desactivar Modo Alto Contraste AAA
- **Persistencia:** las preferencias del usuario se guardan en `localStorage` bajo la clave `fundafe_voz_a11y_v2`.

> **Nota técnica sobre voces del sistema:** La calidad de la voz en español depende de las voces instaladas en el sistema operativo/navegador del visitante. El plugin prioriza automáticamente `es-CO`, luego `es-419` / `es-MX` / `es-US` y `es-ES`. En Windows con idioma inglés únicamente, se recomienda instalar el paquete de voz *Español (Colombia)* o *Español (México)* en *Configuración → Hora e idioma → Voz* para máxima naturalidad.

---

## 5. Inventario Completo de Documentos Locales (`documentos/` — 40 PDFs)

Todos los archivos han sido descargados de `https://fundafe.org/PDF/...`, renombrados sin espacios/acentos para máxima compatibilidad web y verificados (`%PDF` válidos):

### Estados Financieros, Dictamen y Renta (10 archivos — filtro `"Solo Estados Financieros"`)
1. `documentos/2024/estados-financieros-2024.pdf` — Estados Financieros Auditados 2024
2. `documentos/2023/estados-financieros-2023.pdf` — Estados Financieros 2023
3. `documentos/2022/estados-financieros-2022.pdf` — Estados Financieros 2022
4. `documentos/2021/estados-financieros-2021.pdf` — Estados Financieros 2021
5. `documentos/2020/estados-financieros-2020-2019.pdf` — Estados Financieros Comparativos 2020–2019
6. `documentos/2019/estados-financieros-2019.pdf` — Estados Financieros 2019
7. `documentos/2018/estados-financieros-2018.pdf` — Estados Financieros 2018
8. `documentos/2018/dictamen-revisor-fiscal-2018.pdf` — Dictamen de Revisoría Fiscal 2018
9. `documentos/2017/estados-financieros-2017.pdf` — Estados Financieros 2017
10. `documentos/2017/declaracion-renta-2017.pdf` — Declaración de Renta ESAL

### Informes de Gestión, Actas, Certificaciones y Estatutos (30 archivos adicionales)
- **2024:** `informe-gestion-2024.pdf`, `acta-20-2024.pdf`
- **2023:** `informe-gestion-2023.pdf`, `acta-19-2023.pdf`
- **2022:** `informe-gestion-2022.pdf`, `acta-2022.pdf`
- **2021:** `informe-gestion-2021.pdf`, `acta-2021.pdf`
- **2020:** `informe-gestion-2020.pdf`, `certificado-rte-2020.pdf`, `certificacion-cargos-directivos-2020.pdf`, `certificacion-antecedentes-2020.pdf`
- **2019:** `informe-gestion-2019.pdf`, `camara-comercio-2019.pdf`, `acta-15-2019.pdf`, `certificado-cumplimiento-2019.pdf`, `certificacion-antecedentes-2019.pdf`, `certificacion-no-pagos-2019.pdf`
- **2018:** `informe-resultados-2018.pdf`, `camara-comercio-2018.pdf`, `acta-14-2018.pdf`, `certificacion-pagos-directivos-2018.pdf`, `antecedentes-socios-2018.pdf`
- **2017:** `informe-resultados-2017.pdf`, `acta-13-2017.pdf`, `certificado-fundafe-2017.pdf`, `camara-comercio-2017.pdf`, `antecedentes-socios-2017.pdf`
- **Estatutos (`documentos/estatutos/`):** `acta-constitucion-2006.pdf`, `estatutos-fundafe.pdf`

---

## 6. Cómo Subir y Reemplazar Tus Fotografías Reales

### Opción A — Galería Comunitaria (`#galeria-fotos` en `index.html`)
1. Guarda hasta 6 fotografías reales en `assets/img/mis-fotos/` (por ejemplo `foto-1.jpg` a `foto-6.jpg`, recomendadas en formato JPG/WebP ≤ 400 KB cada una).
2. Edita `assets/img/mis-fotos/galeria.json` para registrarlas (así se cargan automáticamente sin generar errores 404):
```json
[
  { "src": "assets/img/mis-fotos/foto-1.jpg", "alt": "Jornada comunitaria solidaria de FUNDAFE" },
  { "src": "assets/img/mis-fotos/foto-2.jpg", "alt": "Taller de educación en seguridad vial" },
  { "src": "assets/img/mis-fotos/foto-3.jpg", "alt": "Entrega de mercados a adultos mayores" },
  { "src": "assets/img/mis-fotos/foto-4.jpg", "alt": "Capacitación agropecuaria con familias rurales" },
  { "src": "assets/img/mis-fotos/foto-5.jpg", "alt": "Campaña de útiles escolares y juguetes para niños" },
  { "src": "assets/img/mis-fotos/foto-6.jpg", "alt": "Equipo humano y voluntariado FUNDAFE" }
]
```
3. También puedes usar el botón **«Previsualizar foto»** de cada tarjeta directamente en el navegador para ver cómo lucen antes de subirlas al servidor.

### Opción B — Reemplazar fotos principales del sitio
Basta sustituir manteniendo el mismo nombre (y actualizar el atributo `alt` descriptivo en HTML para personas ciegas):
- Hero principal: `assets/img/hero-fundafe.jpg` (vertical 3:4, parte superior despejada)
- Sobre Nosotros (círculo): `assets/img/sobre-nosotros.jpg` (cuadrada 1:1)
- Programas: `programa-seguridad-vial.jpg`, `programa-adulto-mayor.jpg`, `programa-agropecuario.jpg`, `programa-victimas.jpg` (4:3)
- Hero Donaciones: `assets/img/donaciones-hero.jpg` (panorámica 16:9)
- Testimonios: `testimonio-1.jpg`, `testimonio-2.jpg`, `testimonio-3.jpg` (cuadrada 1:1)

---

## 7. Vista Previa Local y Despliegue a Producción (`https://fundafe.org/`)

### Vista previa local (Windows PowerShell)
```powershell
python -m http.server 8095 --bind 127.0.0.1 --directory "c:\Users\OsoGa\Downloads\FUNDAFE"
```
Luego abre `http://127.0.0.1:8095/` en tu navegador.

### Despliegue en hosting actual (`fundafe.org` por cPanel / FTP)
1. Respalda el contenido actual de `public_html/` (especialmente la carpeta `/PDF/` histórica si alguna entidad externa tiene enlaces directos a las URLs antiguas).
2. Sube el contenido completo de `FUNDAFE/` (`*.html`, `css/`, `js/`, `assets/`, `documentos/`) a `public_html/`.
3. **Opcional recomendado (redirecciones 301 en `.htaccess`)** para preservar URLs antiguas de `fundafe.org`:
```apache
RewriteEngine On
RewriteRule ^Nosotros/?$ /sobre-nosotros.html [R=301,L]
RewriteRule ^Qui%C3%A9nes-Somos/?$ /sobre-nosotros.html [R=301,L]
RewriteRule ^Contactos/?$ /contacto.html [R=301,L]
RewriteRule ^Sociedad-Civil/?$ /sociedad-civil.html [R=301,L]
```

### Despliegue alternativo gratuito (Netlify / Cloudflare Pages / GitHub Pages)
- Arrastra o conecta la carpeta raíz `FUNDAFE/` directamente; no requiere comando de build (`Publish directory: .`).

---

## 8. Pendientes Opcionales para el Equipo de FUNDAFE

1. **Revisión de privacidad en PDFs históricos (`documentos/`):** el código HTML/JS/CSS del sitio web no contiene nombres propios, teléfonos, correos personales, direcciones ni mapas. Ten presente que los 40 PDFs originales descargados de `fundafe.org` (actas, cámara de comercio, certificaciones de antecedentes) contienen los datos legales originales exigidos en su momento por la DIAN; antes de subir a producción, la entidad puede elegir publicar únicamente los **Estados Financieros** o versiones testadas de las actas según su política de privacidad actual.
2. **Fotografías reales:** subir las fotos reales de las brigadas y talleres en `assets/img/mis-fotos/` (o enviarlas por chat para integración inmediata).
3. **Correo institucional y backend para el formulario (`contacto.html`):** actualmente valida todos los campos de forma accesible y genera envío hacia `contacto@fundafe.org`. Se recomienda crear el buzón institucional `contacto@fundafe.org` en el hosting (para no exponer correos personales) y opcionalmente conectar el formulario a **Netlify Forms**, **Formspree** o un script PHP en servidor.
4. **Datos bancarios / Pasarela de donaciones (`donaciones.html`):** cuando la entidad lo autorice, agregar datos oficiales o enlace de pasarela en `#economico`.
5. **Actualización anual 2025/2026 (DIAN RTE):** al cerrar la vigencia 2025, crear `documentos/2025/` con los nuevos PDFs y añadirlos en `sociedad-civil.html` e `index.html`.

---

## 9. Correcciones Verificadas Durante QA

- **Fix navegación izquierda (`Inicio`, `Sobre FUNDAFE`, `Programas`):** se corrigió el bug en `.skip-links` (`styles.css`), cuyo contenedor invisible en `top: 0` interceptaba los clics del lado izquierdo del encabezado; ahora permanece en `top: -200px; pointer-events: none` hasta recibir foco por teclado (`:focus-within`).
- **Fix Lector de Voz:** añadido control de concurrencia (`speechToken` + retardo de `45ms` tras `speechSynthesis.cancel()`) para evitar que Chromium cierre la barra de lectura prematuramente.
- **Fix Alto Contraste AAA:** asegurado contraste `15.8:1` (texto negro `#000000` sobre cian `#6EF0FF`) en el botón principal del lector de voz y pestañas activas.
- **Fix Móvil (`390×844`):** barra fija inferior móvil (`Leer en voz · Accesibilidad · Subir`) con `padding-bottom: 72px` en `body` + botón `Menú` etiquetado en el encabezado superior, asegurando 0 botones ocultos y 0 solapamientos sobre el contenido.
- **Privacidad y Confidencialidad:** eliminados por completo nombres de fundadores/encargados, teléfonos, correo personal, dirección exacta y mapa GPS; reemplazado por la sección profunda *"Cómo mejoramos la vida en las comunidades"* en `sobre-nosotros.html` y el banner de alcance nacional en `index.html`.
- **Fix Cero 404:** migrada la galería de fotos vacías al manifiesto `assets/img/mis-fotos/galeria.json` y migrados los 40 PDFs a rutas locales `documentos/...`.
