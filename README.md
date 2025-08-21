# Validador RIPS - Sistema de Validación de Archivos RIPS

## Descripción

Este es un sistema avanzado de validación de archivos RIPS (Registro Individual de Prestación de Servicios de Salud) para el cumplimiento de facturación en salud de Colombia. El sistema valida archivos JSON contra las especificaciones RIPS definidas en las Resoluciones 2275 y 2804 de 2023.

## Características Principales

### 🚀 Funcionalidades Core
- **Carga de archivos**: Drag & drop con soporte para archivos hasta 30MB
- **Validación en tiempo real**: Motor de validación RIPS con retroalimentación detallada
- **Visor JSON**: Resaltado de sintaxis con navegación a errores
- **Historial de validaciones**: Almacenamiento local de validaciones previas
- **Exportación**: Generación de reportes de validación en múltiples formatos
- **Atajos de teclado**: Ctrl+O (abrir), Ctrl+Enter (validar), Ctrl+S (guardar), Ctrl+F (buscar)

### 🎨 Interfaz Moderna
- **Diseño responsivo**: Adaptable a móviles y escritorio
- **Modo oscuro**: Soporte completo para temas claro/oscuro
- **Componentes UI**: Biblioteca shadcn/ui con componentes accesibles
- **Animaciones**: Transiciones suaves con Tailwind CSS
- **Accesibilidad**: Navegación por teclado y soporte para lectores de pantalla

### 🔧 Arquitectura Técnica
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Base de datos**: PostgreSQL con Drizzle ORM
- **Estilos**: Tailwind CSS con variables CSS
- **Estado**: TanStack Query para gestión de estado del servidor
- **Validación**: Zod schemas para validación de tipos

## Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- PostgreSQL (opcional, para persistencia)

### Instalación Local

1. **Clonar o descargar el proyecto**
   ```bash
   # Si tienes git
   git clone <url-del-proyecto>
   cd rips-validator
   
   # O descomprimir el archivo ZIP descargado
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno** (opcional)
   ```bash
   # Crear archivo .env en la raíz del proyecto
   echo "DATABASE_URL=postgresql://usuario:password@localhost:5432/rips_db" > .env
   ```

4. **Ejecutar en modo desarrollo**
   ```bash
   npm run dev
   ```

5. **Acceder a la aplicación**
   - Abrir http://localhost:5000 en el navegador

### Construcción para Producción

```bash
# Construir la aplicación
npm run build

# Ejecutar en producción
npm start
```

## Estructura del Proyecto

```
rips-validator/
├── client/                     # Frontend React
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   │   ├── ui/           # Componentes shadcn/ui
│   │   │   ├── file-upload.tsx
│   │   │   ├── header.tsx
│   │   │   ├── json-viewer.tsx
│   │   │   ├── validation-progress.tsx
│   │   │   └── validation-results.tsx
│   │   ├── hooks/            # Hooks personalizados
│   │   │   ├── use-rips-validator.ts
│   │   │   ├── use-validation-history.ts
│   │   │   └── use-toast.ts
│   │   ├── lib/              # Utilidades y configuración
│   │   │   ├── rips-validator.ts
│   │   │   ├── queryClient.ts
│   │   │   └── utils.ts
│   │   ├── pages/            # Páginas de la aplicación
│   │   │   ├── home.tsx
│   │   │   └── not-found.tsx
│   │   ├── App.tsx           # Componente principal
│   │   ├── main.tsx          # Punto de entrada
│   │   └── index.css         # Estilos globales
│   └── index.html
├── server/                    # Backend Express
│   ├── index.ts              # Servidor principal
│   ├── routes.ts             # Rutas API
│   ├── storage.ts            # Capa de almacenamiento
│   └── vite.ts               # Configuración Vite
├── shared/                   # Tipos compartidos
│   └── schema.ts             # Esquemas Zod y tipos TypeScript
├── package.json              # Dependencias y scripts
├── vite.config.ts            # Configuración Vite
├── tailwind.config.ts        # Configuración Tailwind
├── tsconfig.json             # Configuración TypeScript
└── README.md                 # Este archivo
```

## Uso de la Aplicación

### Validación de Archivos RIPS

1. **Cargar archivo**:
   - Arrastrar y soltar un archivo JSON
   - O hacer clic en "Seleccionar archivo"
   - Máximo 30MB por archivo

2. **Revisar validación**:
   - Ver errores y advertencias en tiempo real
   - Navegar a líneas específicas con errores
   - Revisar estadísticas de validación

3. **Exportar resultados**:
   - Descargar reporte de validación
   - Guardar historial local

### Reglas de Validación RIPS

El sistema implementa las siguientes validaciones según las resoluciones colombianas:

#### Campos Obligatorios
- `numeroFactura`: Número único de factura
- `fechaEmision`: Fecha en formato YYYY-MM-DD
- `valorNeto`: Valor numérico positivo
- `servicios`: Array de servicios prestados
- `prestador`: Información del prestador
- `usuario`: Datos del usuario/paciente

#### Validaciones de Formato
- Números de factura: Formato alfanumérico
- Fechas: ISO 8601 (YYYY-MM-DD)
- Valores monetarios: Números positivos con decimales
- Códigos: Según catálogos oficiales RIPS

#### Validaciones de Negocio
- Coherencia entre servicios y valores
- Rangos de fechas válidos
- Códigos de diagnóstico CIE-10
- Códigos de procedimientos CUPS

## Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Ejecutar en modo desarrollo

# Construcción
npm run build        # Construir para producción
npm start           # Ejecutar versión de producción

# Utilidades
npm run check       # Verificar tipos TypeScript
npm run db:push     # Sincronizar esquema de base de datos
```

## Tecnologías Utilizadas

### Frontend
- **React 18**: Biblioteca de interfaz de usuario
- **TypeScript**: Tipado estático
- **Vite**: Herramienta de construcción rápida
- **Tailwind CSS**: Framework de estilos utilitarios
- **shadcn/ui**: Biblioteca de componentes accesibles
- **TanStack Query**: Gestión de estado del servidor
- **Wouter**: Enrutamiento ligero
- **React Hook Form**: Gestión de formularios
- **Zod**: Validación de esquemas

### Backend
- **Node.js**: Runtime de JavaScript
- **Express**: Framework web minimalista
- **TypeScript**: Tipado estático para el servidor
- **Drizzle ORM**: ORM type-safe para PostgreSQL
- **Zod**: Validación de datos del servidor

### Herramientas de Desarrollo
- **ESLint**: Linting de código
- **Prettier**: Formateo de código
- **PostCSS**: Procesamiento de CSS
- **Autoprefixer**: Prefijos CSS automáticos

## Configuración Avanzada

### Base de Datos PostgreSQL

Si deseas usar persistencia con PostgreSQL:

1. **Instalar PostgreSQL** localmente o usar un servicio en la nube
2. **Configurar la URL de conexión** en `.env`:
   ```
   DATABASE_URL=postgresql://usuario:password@localhost:5432/rips_db
   ```
3. **Ejecutar migraciones**:
   ```bash
   npm run db:push
   ```

### Variables de Entorno

```bash
# .env
DATABASE_URL=postgresql://...     # URL de PostgreSQL
NODE_ENV=development             # Ambiente (development/production)
PORT=5000                       # Puerto del servidor
```

### Personalización de Temas

Los colores se pueden personalizar en `client/src/index.css`:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  /* ... más variables */
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... variables para modo oscuro */
}
```

## Soporte y Contribución

### Reportar Problemas
- Crear un issue describiendo el problema
- Incluir pasos para reproducir el error
- Proporcionar archivos RIPS de ejemplo (sin datos sensibles)

### Contribuir
1. Fork del repositorio
2. Crear branch para nueva funcionalidad
3. Hacer commit de cambios
4. Crear Pull Request

## Licencia

MIT License - ver archivo LICENSE para detalles

## Changelog

### v2.0.0 (Actual)
- ✅ Interfaz React moderna con TypeScript
- ✅ Soporte para archivos hasta 30MB
- ✅ Validación RIPS completa según resoluciones 2023
- ✅ Visor JSON con resaltado de sintaxis
- ✅ Modo oscuro y diseño responsivo
- ✅ Atajos de teclado y accesibilidad
- ✅ Historial de validaciones
- ✅ Exportación de reportes

### v1.0.0 (Original)
- ✅ Validación básica de archivos RIPS
- ✅ Interfaz HTML/CSS/JS simple
- ✅ Validación de campos obligatorios