# DreamVacation - Sistema de Gestión de Ventas

Sistema de gestión de ventas de paquetes turísticos desarrollado con Next.js, TypeScript, PostgreSQL y Prisma.

## Características

### ✅ Fase 1 (MVP) - Completada
- ✅ Autenticación básica con NextAuth.js
- ✅ Registro de clientes y paquetes turísticos
- ✅ Dashboard principal con estadísticas básicas
- ✅ Interfaz de registro de ventas
- ✅ Sistema de seguimiento de comunicaciones
- ✅ Base de datos PostgreSQL con Prisma ORM

### ✅ Fase 2 - Completada
- ✅ Dashboard con métricas avanzadas
- ✅ APIs robustas con autenticación
- ✅ Sistema de seguimiento mejorado
- ✅ Interfaz responsive optimizada

### ✅ Fase 3 - Completada
- ✅ Sistema de reportes avanzados con múltiples métricas
- ✅ Sistema de notificaciones integrado
- ✅ APIs CRUD completas para todas las entidades
- ✅ Filtros y búsquedas avanzadas
- ✅ Análisis de tendencias y conversión
- ✅ Integración de datos en tiempo real

### 🚀 Próximas Fases
- **Fase 4**: Integraciones con WhatsApp/Email, sistema de archivos, chat en tiempo real
- **Fase 5**: Dashboard administrativo avanzado, gestión de roles, reportes automatizados

## Tecnologías Utilizadas

- **Frontend**: Next.js 14+ con TypeScript
- **Styling**: Tailwind CSS
- **Base de datos**: PostgreSQL
- **ORM**: Prisma
- **Autenticación**: NextAuth.js
- **Iconos**: Lucide React
- **Hash de contraseñas**: bcryptjs

## Estructura del Proyecto

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # Configuración de autenticación
│   │   ├── bookings/              # CRUD de reservas
│   │   ├── dashboard/             # Estadísticas del dashboard
│   │   ├── reports/               # Sistema de reportes avanzados
│   │   └── users/                 # Gestión de usuarios
│   ├── dashboard/
│   │   ├── registro/              # Registro de nuevas ventas
│   │   ├── seguimiento/           # Seguimiento de comunicaciones
│   │   ├── reportes/              # Reportes y análisis
│   │   └── page.tsx               # Dashboard principal
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                   # Página de login
├── components/
│   ├── AuthProvider.tsx           # Proveedor de autenticación
│   └── Notifications.tsx          # Sistema de notificaciones
├── lib/
│   ├── auth.ts                    # Configuración de NextAuth
│   └── prisma.ts                  # Cliente de Prisma
├── types/
│   └── next-auth.d.ts             # Tipos de NextAuth
└── prisma/
    ├── schema.prisma              # Esquema de base de datos
    └── seed/
        └── seed.ts                # Datos de prueba
```

## Configuración de la Base de Datos

### Modelos Principales

1. **User**: Agentes de ventas
2. **Customer**: Clientes
3. **TravelPackage**: Paquetes turísticos
4. **Booking**: Reservas/Ventas

### Campos Importantes

**Booking** incluye:
- Datos del cliente y paquete
- Información de viaje (fechas, hotel, habitaciones)
- Seguimiento (chatId, callId, términos aceptados)
- Estado del contrato

## Instalación y Configuración

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd dream-vacation-sales
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Editar `.env.local` con tus credenciales:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/dreamvacation"
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key-here
   ```

4. **Configurar la base de datos**
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

5. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```

## Uso del Sistema

### 1. Autenticación
- Acceso desde la página principal (`/`)
- Autenticación básica (será mejorada en próximas fases)

### 2. Dashboard Principal
- Vista general de estadísticas
- Acceso rápido a funcionalidades principales
- Navegación a diferentes módulos

### 3. Registro de Ventas
- Formulario completo para datos del cliente
- Información detallada del paquete turístico
- Carga de documentos (contratos PDF)

### 4. Seguimiento
- Gestión de IDs de chat y llamadas
- Control de aceptación de términos
- Estado de envío de contratos

## Scripts Disponibles

```bash
npm run dev          # Desarrollo
npm run build        # Construcción para producción
npm run start        # Servidor de producción
npm run lint         # Linting
npx prisma studio    # Interfaz visual de base de datos
```

## Estructura de Base de Datos

### Relaciones Principales
- Un **Usuario** puede tener múltiples **Bookings**
- Un **Cliente** puede tener múltiples **Bookings**
- Un **Paquete Turístico** puede estar en múltiples **Bookings**

### Estados del Sistema
- **BookingStatus**: PENDING, CONFIRMED, CANCELLED, COMPLETED
- **Role**: ADMIN, AGENT

## Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Roadmap

### Fase 2 (Próximamente)
- [ ] Implementar autenticación completa con NextAuth.js
- [ ] Dashboard con métricas en tiempo real
- [ ] Gestión de archivos PDF
- [ ] API endpoints completos

### Fase 3 (Futuro)
- [ ] Integraciones con WhatsApp Business API
- [ ] Sistema de notificaciones por email
- [ ] Reportes avanzados con gráficos
- [ ] Sistema de permisos por roles

## Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para detalles.

## Contacto

Para preguntas o soporte, contacta al equipo de desarrollo.
