::: {align="center"}
# ☕ BRUMA --- Café de Especialidad

**E-commerce de café de especialidad con catálogo filtrable, carrito,
favoritos, cupones, checkout y panel de gestión.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![React
Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?logo=firebase&logoColor=black)
![CSS
Modules](https://img.shields.io/badge/CSS-Modules-1572B6?logo=css3&logoColor=white)
:::

------------------------------------------------------------------------

## 📑 Tabla de contenidos

1.  [Descripción](#-descripción)
2.  [Funcionalidades](#-funcionalidades)
3.  [Stack tecnológico](#-stack-tecnológico)
4.  [Estructura del proyecto](#-estructura-del-proyecto)
5.  [Requisitos previos](#-requisitos-previos)
6.  [Instalación y puesta en marcha](#-instalación-y-puesta-en-marcha)
7.  [Variables de entorno](#-variables-de-entorno)
8.  [Scripts disponibles](#-scripts-disponibles)
9.  [Dependencias](#-dependencias)
10. [Usuarios de prueba](#-usuarios-de-prueba)
11. [Rutas de la aplicación](#-rutas-de-la-aplicación)
12. [Modelo de datos (Firestore)](#-modelo-de-datos-firestore)
13. [Carga de productos](#-carga-de-productos)
14. [Seguridad](#-seguridad)
15. [Despliegue](#-despliegue)
16. [Hoja de ruta](#-hoja-de-ruta)
17. [Autoría](#-autoría)

------------------------------------------------------------------------

## 📖 Descripción

**BRUMA** es una aplicación web de comercio electrónico para una marca
de café de especialidad tostado en Buenos Aires. Permite a los
visitantes explorar el catálogo, guardar favoritos y armar un carrito
sin necesidad de registrarse; al iniciar sesión, la información se
sincroniza con su cuenta y puede finalizar la compra. Los
administradores cuentan con un panel para gestionar productos y cupones
de descuento.

Es una **SPA (Single Page Application)** desarrollada con React y Vite,
que utiliza **Firebase** como backend (Authentication y Cloud
Firestore).

## ✨ Funcionalidades

### Para el cliente

-   **Catálogo de productos** con búsqueda por texto, filtros por tipo y
    precio, y ordenamiento (relevancia, precio ascendente/descendente,
    nombre).
-   **Filtros sincronizados con la URL** (`/productos?tipo=...&q=...`),
    por lo que cualquier búsqueda es compartible.
-   **Ficha de producto** con galería de imágenes, presentaciones y
    precios por formato, opciones de molienda, perfil sensorial y cita
    del tostador.
-   **Carrito de compras** con control de stock, barra de progreso de
    **envío gratis** (desde \$20.000) y aplicación de **cupones de
    descuento** (porcentaje o monto fijo).
-   **Favoritos** persistentes.
-   **Persistencia inteligente para invitados**: carrito y favoritos se
    guardan en `localStorage` y, al iniciar sesión, se **fusionan** con
    los datos guardados en la cuenta.
-   **Registro e inicio de sesión** con correo y contraseña.
-   **Checkout** protegido, con elección de medio de pago (transferencia
    o tarjeta) y registro del pedido.
-   **Mi cuenta**: datos del perfil e historial de compras.
-   **Club BRUMA**: sección de membresía con beneficios (15 % OFF y
    envíos bonificados en CABA y GBA) y **guía de molienda**.
-   Páginas institucionales: **Nosotros** (con el equipo) y
    **Contacto**.

### Para el administrador (`/gestion`)

-   Listado de productos con **indicadores** (total, en stock, agotados,
    unidades y valor del inventario).
-   **Alta, edición y eliminación** de productos, con carga de imágenes
    a ImgBB.
-   Búsqueda y filtrado por categoría; estado de stock (*En stock*,
    *Bajo stock*, *Agotado*).
-   **Exportación a CSV**.
-   **Gestión de cupones**: creación con validación (código único,
    formato alfanumérico, porcentaje ≤ 100 %), activación y eliminación.

### Experiencia y calidad

-   Diseño modular con **CSS Modules** por componente/página.
-   Atributos de accesibilidad (`role`, `aria-pressed`, etiquetas de
    formulario, mensajes de estado).
-   SEO básico y metadatos Open Graph / Twitter Card (`es_AR`).
-   Moneda y formatos localizados con `Intl.NumberFormat('es-AR')`.

## 🧰 Stack tecnológico

  ------------------------------------------------------------------------------
  Capa                                Tecnología
  ----------------------------------- ------------------------------------------
  Framework UI                        [React 19](https://react.dev/)

  Bundler / Dev server                [Vite 8](https://vite.dev/)

  Enrutamiento                        [React Router 7](https://reactrouter.com/)

  Autenticación y base de datos       [Firebase](https://firebase.google.com/)
                                      (Auth + Firestore)

  Scripts administrativos             `firebase-admin` (Node.js)

  Estilos                             CSS Modules

  Íconos                              `lucide-react`, `react-icons`

  Almacenamiento de imágenes          [ImgBB API](https://api.imgbb.com/)

  Calidad de código                   ESLint 10 (`react-hooks`, `react-refresh`)
  ------------------------------------------------------------------------------

## 🗂 Estructura del proyecto

    BRUMA/
    ├── public/
    │   ├── data/                 # productos.json (catálogo semilla) y equipo.json
    │   ├── img/                  # imágenes estáticas
    │   └── scripts/              # utilidades Node (importar / duplicar productos)
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── Auth/             # RutaProtegida, PlantillaAuth
    │   │   ├── Cart/             # CartProvider, CartContext, useCart, Cart
    │   │   ├── cupones/          # GestionCupones
    │   │   ├── Equipo/
    │   │   ├── Formulario/       # alta y edición de productos
    │   │   ├── Membresia/        # MembresiaClub, GuiaMolienda
    │   │   └── Productos/        # Filtros, ItemList, ProductoDetalle, etc.
    │   ├── context/              # AuthContext, FavoritosProvider
    │   ├── css/                  # CSS Modules
    │   ├── firebase/config.js    # inicialización de Firebase
    │   ├── pages/                # Home, Entrada, Checkout, MiCuenta, Gestion, ...
    │   ├── utils/                # filtrosCatalogos, useFavoritos
    │   ├── App.jsx               # definición de rutas
    │   └── main.jsx              # punto de entrada y providers
    ├── index.html
    ├── vite.config.js
    ├── vercel.json            # rewrites para React Router en Vercel
    ├── .env.example           # plantilla de variables (sin credenciales)
    └── package.json

**Árbol de proveedores** (`main.jsx`):

    BrowserRouter → AuthProvider → CartProvider → FavoritosProvider → App

## ✅ Requisitos previos

-   **Node.js** 20.19 o superior (requerido por Vite 8)
-   **npm** 10 o superior
-   Un proyecto de **Firebase** con *Authentication* (Email/Contraseña)
    y *Cloud Firestore* habilitados
-   (Opcional) Una API key de **ImgBB** para subir imágenes desde el
    panel de gestión

## 🚀 Instalación y puesta en marcha

``` bash
# 1. Clonar el repositorio
git clone https://github.com/Equi-Code/bruma-ecommerce.git
cd bruma-ecommerce

# 2. Instalar todas las dependencias declaradas en package.json
npm install

# 3. Crear el archivo local de variables de entorno
cp .env.example .env.local

# 4. Completar .env.local con las credenciales propias

# 5. Iniciar el servidor de desarrollo
npm run dev
```

`npm install` instala las dependencias de producción y desarrollo
definidas en `package.json`. No es necesario instalarlas una por una
cuando se clona el repositorio.

La aplicación quedará disponible en `http://localhost:5173`.

## 🔐 Variables de entorno

Crear un archivo `.env.local` o `.env` en la raíz del proyecto. Ambos
formatos son reconocidos por Vite; el archivo local debe estar excluido
de Git. Se puede partir de `.env.example`:

``` env
# Firebase (Configuración del proyecto → Tus apps → SDK)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# ImgBB — necesaria para subir imágenes desde /gestion
VITE_IMGBB_API_KEY=
```

> ⚠️ **Importante:** las variables con prefijo `VITE_` se incorporan al
> código del navegador durante la compilación. No deben contener
> secretos privados. La API Key de Firebase identifica el proyecto, pero
> la seguridad debe apoyarse en las reglas de Firestore, la
> configuración de Authentication y las restricciones correspondientes.
> En Vercel, cargar las mismas variables desde **Settings → Environment
> Variables** y generar un nuevo deployment para que los cambios tengan
> efecto.

## 📜 Scripts disponibles

  Comando             Descripción
  ------------------- --------------------------------------------
  `npm run dev`       Inicia el servidor de desarrollo con HMR
  `npm run build`     Genera la versión de producción en `dist/`
  `npm run preview`   Sirve localmente el build de producción
  `npm run lint`      Analiza el código con ESLint

## 📦 Dependencias

Las dependencias del proyecto se encuentran declaradas en
`package.json`. Al clonar el repositorio alcanza con ejecutar:

``` bash
npm install
```

El proyecto utiliza las siguientes bibliotecas y herramientas
principales:

  -----------------------------------------------------------------------
  Paquete / herramienta               Uso
  ----------------------------------- -----------------------------------
  `react` y `react-dom`               Interfaz y renderizado

  `react-router-dom`                  Navegación y rutas de la SPA

  `firebase`                          Firebase Authentication y Cloud
                                      Firestore desde el cliente

  `lucide-react` y `react-icons`      Iconografía

  `vite`                              Servidor de desarrollo y
                                      compilación

  `@vitejs/plugin-react`              Integración de React con Vite

  `eslint`                            Análisis estático y calidad de
                                      código

  `firebase-admin`                    Scripts administrativos de
                                      importación y duplicación de
                                      productos
  -----------------------------------------------------------------------

`firebase-admin` se utiliza en los scripts de mantenimiento de datos y
requiere credenciales de cuenta de servicio. No se debe incorporar esa
clave al frontend ni subirla al repositorio.

Para instalar dependencias manualmente en un proyecto nuevo, las
bibliotecas de ejecución principales son:

``` bash
npm install react react-dom react-router-dom firebase lucide-react react-icons
```

Y las herramientas de desarrollo y scripts:

``` bash
npm install -D vite @vitejs/plugin-react eslint firebase-admin
```

Estas listas describen las tecnologías utilizadas; las versiones exactas
y cualquier otra dependencia quedan determinadas por `package.json` y,
si está presente, `package-lock.json`. Para reproducir el entorno del
repositorio, priorizar siempre `npm install` (o `npm ci` cuando se
quiera instalar exactamente lo fijado en el lockfile).

------------------------------------------------------------------------

## 🧪 Usuarios de prueba

Para probar la aplicación se dispone de dos cuentas de demostración:

  ----------------------------------------------------------------------------------
  Rol                 Correo electrónico         Contraseña        Acceso
  ------------------- -------------------------- ----------------- -----------------
  **Administrador**   `adminreact@bruma.com`     `123456`          Panel de gestión
                                                                   (`/gestion`) de
                                                                   productos y
                                                                   cupones

  **Cliente**         `clientereact@bruma.com`   `123456`          Carrito, checkout
                                                                   (`/checkout`) y
                                                                   mi cuenta
                                                                   (`/mi-cuenta`)
  ----------------------------------------------------------------------------------

> 🔒 Estas credenciales son **solo para fines de prueba y demostración
> académica**. Antes de cualquier uso real, deben eliminarse o
> reemplazarse por cuentas con contraseñas seguras.

## 🧭 Rutas de la aplicación

  -----------------------------------------------------------------------
  Ruta                    Acceso                  Descripción
  ----------------------- ----------------------- -----------------------
  `/`                     Público                 Pantalla de entrada

  `/inicio`               Público                 Home

  `/productos`            Público                 Catálogo con filtros,
                                                  guía de molienda y
                                                  membresía

  `/producto/:id`         Público                 Detalle de producto

  `/carrito`              Público                 Carrito de compras

  `/favoritos`            Público                 Productos favoritos

  `/nosotros`             Público                 Sobre BRUMA y el equipo

  `/contacto`             Público                 Formulario de contacto

  `/login` · `/registro`  Público                 Autenticación

  `/mi-cuenta`            🔒 Usuario autenticado  Perfil e historial de
                                                  pedidos

  `/checkout`             🔒 Rol `cliente`        Confirmación del pedido

  `/gestion`              🔒 Rol `admin`          Panel de administración
  -----------------------------------------------------------------------

El acceso se controla con el componente `RutaProtegida`, que valida
sesión, usuario activo (`activo === true`) y rol.

## 🗄 Modelo de datos (Firestore)

### `usuarios/{uid}`

  Campo         Tipo      Descripción
  ------------- --------- ---------------------------------------
  `nombre`      string    Nombre del usuario
  `email`       string    Correo electrónico
  `rol`         string    `cliente` (por defecto) o `admin`
  `activo`      boolean   Habilita el acceso a rutas protegidas
  `carrito`     array     Ítems del carrito sincronizado
  `favoritos`   array     IDs de productos favoritos

### `productos/{id}`

Incluye, entre otros: `id`, `nombre`, `tipo`, `etiqueta`,
`presentacion`, `precio`, `stock`, `imagen`, `imagenes[]`,
`descripcion`, `lote`, `cita { texto, autor }`,
`presentaciones[] { label, detalle, precio }`, `moliendas[]`,
`perfilTexto` y `ficha` (origen, etc.).

### `cupones/{id}`

  Campo             Tipo      Descripción
  ----------------- --------- ------------------------------
  `codigo`          string    Código en mayúsculas (único)
  `tipoDescuento`   string    `porcentaje` o monto fijo
  `valor`           number    Porcentaje (≤ 100) o importe
  `activo`          boolean   Si el cupón puede utilizarse

### `pedidos/{id}`

`usuarioId`, `cliente { nombre, email }`,
`productos[] { productoId, nombre, precio, cantidad, subtotal }`,
`subtotal`, `descuento`, `cupon`, `total`, `metodoPago`, `estado`
(`pendiente`), `fechaCreacion`.

## 📦 Carga de productos

El catálogo semilla se encuentra en `public/data/productos.json` (30
productos: orígenes únicos, blends, ediciones limitadas, cápsulas,
descafeinado y packs). Para cargarlo en Firestore se incluyen utilidades
de Node:

``` bash
node public/scripts/importarProductos.cjs   # importa productos.json a Firestore
node public/scripts/duplicarProducto.cjs    # duplica un producto existente
```

Estos scripts usan **`firebase-admin`** y requieren un archivo
`serviceAccountKey.json` en la raíz del proyecto (Firebase Console →
Configuración → Cuentas de servicio → *Generar nueva clave privada*).
**Nunca debe subirse al repositorio.**

## 🛡 Seguridad

-   Los archivos `.env*` y `serviceAccountKey.json` están incluidos en
    `.gitignore`. Verificar siempre que no figuren en `git status` antes
    de hacer commit.
-   Las variables `VITE_*` se **incluyen en el bundle público**; no
    colocar en ellas secretos de servidor.
-   El control de roles en `RutaProtegida` es **solo de interfaz**. La
    protección real debe hacerse con **Reglas de Seguridad de
    Firestore**, por ejemplo:
    -   Solo `admin` puede escribir en `productos` y `cupones`.
    -   Cada usuario solo puede leer/modificar su propio documento en
        `usuarios`, **sin poder cambiar su campo `rol`**.
    -   Cada usuario solo puede leer sus propios `pedidos`.
-   Si la clave de cuenta de servicio llegara a exponerse, **revocarla y
    generar una nueva** desde la consola de Firebase.

### ⚠️ Aclaración importante sobre seguridad

Las reglas de Firestore descriptas arriba restringen bastante las
operaciones, pero existe una limitación que se deja explícita: como el
cliente puede reducir el stock, un usuario autenticado podría intentar
hacerlo sin una compra legítima. Además, esas reglas no verifican que la
cantidad descontada coincida exactamente con los productos del pedido.

Para una presentación académica puede servir como demostración
funcional, pero **no es una solución segura para ventas reales**. Para
un entorno productivo, el descuento de stock, el cálculo de precios y la
validación de cupones deberían resolverse del lado del servidor (por
ejemplo, con Cloud Functions o una transacción validada en backend).

## 🌍 Despliegue

El proyecto genera un sitio estático, apto para Vercel, Netlify o
Firebase Hosting.

``` bash
npm run build
```

Para Vercel, el repositorio incluye `vercel.json` con una regla de
rewrite hacia `/`, de modo que las rutas de React Router (por ejemplo,
`/productos`, `/gestion` o `/mi-cuenta`) se resuelvan desde la SPA al
abrirlas o refrescar el navegador. Si se modifica ese archivo, hay que
subirlo al repositorio y esperar un nuevo deployment.

En Vercel, configurar las variables `VITE_FIREBASE_*` y
`VITE_IMGBB_API_KEY` desde **Settings → Environment Variables** para los
entornos correspondientes y volver a desplegar. También agregar el
dominio publicado a **Firebase Authentication → Settings → Authorized
domains**.

## 🗺 Hoja de ruta

-   [x] Migrar la configuración de Firebase a variables de entorno.
-   [ ] Definir y versionar las Reglas de Seguridad de Firestore.
-   [ ] Validar stock, precios y cupones del lado del servidor (Cloud
    Functions) al confirmar el pedido.
-   [ ] Integrar pasarela de pago (Mercado Pago).
-   [ ] Panel de gestión de pedidos y cambio de estados.
-   [ ] Recuperación de contraseña.
-   [ ] Pruebas automatizadas (Vitest + Testing Library).
-   [ ] Migración a TypeScript.
-   [ ] Agregar la imagen `og:image` (`/img/bruma-og.jpg`) referenciada
    en `index.html`.

## 👥 Autoría

Desarrollado por **Ezequiel Riente \| EquiCode**.

Repositorio: <https://github.com/Equi-Code/bruma-ecommerce>

------------------------------------------------------------------------

::: {align="center"}
Hecho con ☕ en Buenos Aires.
:::
