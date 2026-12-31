# ContApp

Aplicación Android de gestión y planificación financiera personal y familiar. Diseñada para operación offline, privacidad por espacios financieros y sincronización segura.

**Estado:** fundación BL-01 (versión 0.1.0). La aplicación inicial es una pantalla de entrada del proyecto. No registra dinero ni sincroniza datos reales; autenticación, libro, base cifrada y políticas de servidor se implementarán en sus historias correspondientes.

## Tecnologías

React Native · Expo SDK 58 · Expo Router · TypeScript · SQLite/SQLCipher · Supabase PostgreSQL (planificado).

## Inicio local (Windows / macOS / Linux)

Requisitos: Git, Node.js LTS >=22.13, npm, Android Studio con SDK Android y JDK compatible con Expo SDK 58. Configura un emulador o un teléfono con depuración USB.

```bash
git clone https://github.com/kjmendez/contapp.git
cd contapp
npm ci
npm run android
```

`npm run android` genera/compila la aplicación nativa de desarrollo; requiere el entorno Android local. SQLCipher no está disponible en Expo Go. Después de instalar el build, para iniciar Metro:

```bash
npm start
```

La configuración Supabase se prepara con `.env.example`, pero no es necesaria para abrir la pantalla inicial. Solo se deben usar URL y clave publicable del proyecto; nunca claves privilegiadas. No se ha creado ni contratado ningún servicio de nube.

## Validaciones

```bash
npm run typecheck
npm run lint
npm test
npm run export:android
```

## Estructura

```text
app/                   # rutas Expo Router y composición
src/
  modules/             # contextos de negocio
  core/                # money, security, sync, ports
  infrastructure/      # adaptadores SQLite y Supabase
  shared/              # UI y tema
docs/                  # documento maestro y decisiones
supabase/              # migraciones y pruebas futuras
tests/                 # pruebas de la fundación
```

- [Documento maestro](docs/CONTAPP_DOCUMENTO_MAESTRO.md): fuente funcional y técnica, requisitos, reglas, casos de uso y backlog.
- [Instrucciones Codex](AGENTS.md): reglas de implementación.
- [Estado y siguientes tareas](docs/ESTADO.md): progreso real y orden de trabajo.

## Privacidad y costos

El repositorio es público: no publicar datos familiares, respaldos, credenciales ni archivos de base de datos. La meta de infraestructura es Bs 0 dentro de las cuotas del proveedor; no se garantiza disponibilidad del servicio gratuito. La app no realizará operaciones con dinero real.
