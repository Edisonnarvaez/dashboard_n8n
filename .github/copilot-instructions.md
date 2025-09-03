<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## 🎯 PROYECTO DREAMVACATION - ESTADO ACTUAL

### ✅ FASES COMPLETADAS

- [x] **Fase 1 (MVP)**: Sistema básico de gestión de ventas
	<!-- Autenticación, registro de ventas, dashboard básico -->

- [x] **Fase 2**: Dashboard avanzado y APIs robustas
	<!-- Métricas avanzadas, sistema de seguimiento mejorado -->

- [x] **Fase 3**: Sistema de reportes y notificaciones completo
	<!-- Reportes avanzados, sistema de notificaciones, CRUD completo -->

### ✅ RESOLUCIÓN DE PROBLEMAS COMPLETADA

- [x] **APIs con renderizado dinámico**: Configuración `export const dynamic = 'force-dynamic'`
- [x] **Autenticación centralizada**: Configuración authOptions en `/lib/auth.ts`
- [x] **Loop infinito de reportes**: useCallback y dependencias corregidas en seguimiento
- [x] **Compilación exitosa**: Build sin errores de TypeScript
- [x] **Sistema de notificaciones**: Lucide React instalado y funcionando
- [x] **Servidor estable**: Sin loops infinitos ni errores de renderizado

### 🎯 SISTEMA COMPLETAMENTE FUNCIONAL

**Status:** ✅ TODAS LAS FUNCIONALIDADES CORE OPERATIVAS
- Autenticación y autorización
- Dashboard con métricas en tiempo real
- Registro de ventas completo
- Seguimiento de reservas con filtros
- Sistema de reportes avanzados
- Notificaciones integradas
- APIs CRUD completamente funcionales

### 🚀 PRÓXIMA FASE 4 - INTEGRACIONES AVANZADAS

- [ ] **Sistema de archivos**: Upload y gestión de contratos PDF
- [ ] **Integración WhatsApp**: API de mensajería y notificaciones
- [ ] **Chat en tiempo real**: WebSocket para comunicación
- [ ] **Dashboard administrativo**: Gestión de usuarios y permisos
- [ ] **Reportes automatizados**: Envío programado de reportes
- [ ] **Sistema de backup**: Automatización de respaldos

### 📋 ESPECIFICACIONES TÉCNICAS

- **Framework**: Next.js 14+ con App Router
- **Lenguaje**: TypeScript estricto
- **Base de datos**: PostgreSQL con Prisma ORM
- **Autenticación**: NextAuth.js con JWT
- **Estado**: React Hooks y Context API
- **Styling**: Tailwind CSS con diseño responsive
- **APIs**: REST con validación y manejo de errores

### 🔍 CONSIDERACIONES DE DESARROLLO

1. **Usar authOptions de `/lib/auth.ts`** para todas las APIs
2. **Añadir `export const dynamic = 'force-dynamic'`** en APIs que usen session
3. **Implementar sistema de notificaciones** con useNotifications hook
4. **Mantener tipado estricto** en todos los componentes
5. **Seguir patrones de nomenclatura** consistentes

### 📦 DEPENDENCIAS CRÍTICAS

```json
{
  "next": "14.2.18",
  "next-auth": "^4.24.7",
  "@prisma/client": "^5.14.0",
  "lucide-react": "^0.542.0",
  "bcryptjs": "^2.4.3",
  "tailwindcss": "^3.4.1"
}
```

### ⚡ COMANDOS DE DESARROLLO

- `npm run dev`: Servidor de desarrollo
- `npm run build`: Build de producción
- `npm run db:seed`: Poblar base de datos
- `npm run db:studio`: Interface gráfica de Prisma
