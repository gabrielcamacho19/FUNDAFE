# FUNDAFE — Sitio Web Oficial
**Fundación por la Vida, la Fe y la Esperanza** · *NIT 900.098.762-1 (Entidad Sin Ánimo de Lucro — ESAL, Colombia)*

Sitio web institucional multipágina desarrollado en **HTML5, CSS3 y JavaScript ES6 puro** (sin dependencias de compilación), diseñado con la identidad visual **100% Mariposa Morpho (cero amarillo)**, animaciones fluidas de alto rendimiento en GPU, transparencia financiera auditada (40 documentos PDF locales 2017–2024) y accesibilidad **WCAG 2.1 AA / AAA** con lector de voz integrado en español.

---

## Características Principales

- **Identidad Visual Mariposa Morpho (Cero Amarillo):** paleta índigo real (`#000F59`), cobalto (`#003A82`), cerúleo (`#006B94`), cian luminoso (`#00A4C2` / `#6EF0FF`) y blanco puro (`#FFFFFF`), con logotipo de letras blancas en toda la interfaz.
- **Animaciones de Pantalla y Microinteracciones GPU:**
  - Barra superior luminosa de progreso de lectura y anillo circular SVG de progreso en el botón *Volver arriba*.
  - Partículas luminosas y mariposas Morpho en vuelo sutil (`canvas`) con pausa automática fuera de pantalla y al ocultar la pestaña.
  - Hero coreografiado con curva S SVG autodibujable, destello cian viajero, efecto *Ken Burns* y paralaje suave.
  - Revelados escalonados multidireccionales en las 7 páginas, reflejo iridiscente interactivo al cursor, inclinación 3D sutil, contadores financieros en COP animados y transiciones direccionales en carruseles y filtros.
- **Plugin Integrado de Lectura por Voz y Discapacidad Visual (`js/lector-voz.js`):**
  - Síntesis de voz en español (`es-CO` / `es-419` / `es-ES`) con resaltado sincronizado bloque por bloque y ecualizador visual.
  - Lectura de descripciones `alt` de fotografías, modo exploración al enfocar (`Tab`) o pasar cursor, tamaño de texto hasta `150%`, guía de lectura, cursor ampliado, **Modo Alto Contraste AAA** y **Pausar Animaciones** (`a11y-reduce-motion`).
  - Atajos de teclado: `Alt + L` (Leer/Pausar), `Alt + S` (Detener), `Alt + N`/`P` (Siguiente/Anterior), `Alt + A` (Panel), `Alt + H` (Alto Contraste).
- **Transparencia ESAL y Archivo Documental Local (`documentos/`):** 40 archivos PDF oficiales (2017–2024) y estatutos alojados localmente con panel de cifras auditadas y filtro interactivo en `sociedad-civil.html`.
- **Enfoque Comunitario y Privacidad:** sin nombres personales, teléfonos privados ni direcciones físicas expuestas; canales digitales seguros hacia `contacto@fundafe.org`.

---

## Estructura del Proyecto

```text
FUNDAFE/
├── index.html              # Página principal (Hero, Sobre FUNDAFE, Gestión, Ayudar, Programas, Cifras, Financieros, Galería, Blog, Testimonios)
├── sobre-nosotros.html     # Vocación social desde 2006, Misión, Visión 2030 y metodología comunitaria
├── programas.html          # Detalle de los 4 ejes programáticos
├── donaciones.html         # Formas de donar, cuenta institucional, donaciones en especie y voluntariado
├── sociedad-civil.html     # Resumen financiero auditado 2023–2024 y repositorio filtrable de 40 PDFs ESAL
├── noticias.html           # Historias comunitarias con filtro por categoría y lector modal accesible
├── contacto.html           # Canal digital seguro y formulario accesible PQRSF
├── css/styles.css          # Sistema de diseño Morpho, animaciones GPU, responsivo y modos WCAG AAA
├── js/main.js              # Motor de animaciones, partículas Morpho, contadores, tabs, carruseles, filtros y modales
├── js/lector-voz.js        # Plugin autónomo de lectura por voz y accesibilidad visual
├── assets/img/             # Identidad gráfica, fotografía editorial y espacio de galería comunitaria (mis-fotos/)
├── documentos/             # 40 documentos oficiales ESAL en PDF (2017–2024 + estatutos)
└── HANDOFF.md              # Documentación técnica completa de entrega y operación
```

---

## Vista Previa Local

No requiere instalación de dependencias ni compilación. Desde la raíz del repositorio:

```powershell
python -m http.server 8096 --bind 127.0.0.1
```

Luego abre `http://127.0.0.1:8096/` en tu navegador.

## Despliegue

Compatible directamente con **GitHub Pages** (rama `main`, carpeta raíz `/`), **Netlify**, **Cloudflare Pages** o hosting tradicional cPanel/FTP. Consulta [HANDOFF.md](HANDOFF.md) para instrucciones detalladas de operación, carga de fotografías reales y redirecciones `.htaccess`.
