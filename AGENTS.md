# ContApp — Instrucciones del proyecto

## Fuente de verdad

Antes de cambiar código, consulta las secciones relevantes de [docs/CONTAPP_DOCUMENTO_MAESTRO.md](docs/CONTAPP_DOCUMENTO_MAESTRO.md). Respeta los identificadores RF, RN, RNF, CA y BL; si existe una contradicción, solicita aclaración. Las decisiones pendientes no se consideran aprobadas.

## Arquitectura y reglas obligatorias

- Android primero, React Native + Expo (SDK 58), TypeScript estricto, Expo Router.
- Clean Architecture y monolito modular; dominio independiente de UI, SDK, SQLite y Supabase. Adaptadores detrás de puertos; sin microservicios inicialmente.
- Local-first: SQLite cifrada con SQLCipher, claves en SecureStore, PostgreSQL en Supabase como estado compartido confirmado. No almacenar datos financieros reales hasta implementar seguridad y migraciones.
- El workspace delimita propiedad y acceso. Un admin familiar nunca puede ver datos personales ajenos. Validar autorización en servidor con RLS y RPC; no descargar datos no autorizados.
- Doble partida, montos exactos (unidades mínimas enteras), asientos publicados inmutables, reversión explícita. Compromisos y escenarios no alteran el saldo real.
- Sincronización mediante outbox transaccional, IDs idempotentes, control optimista y cursor seguro de commits. No usar last-write-wins para movimientos financieros.
- Objetivo de infraestructura gratuita, sin contratar servicios de pago ni exponer secretos. No usar service_role en el APK.
- No añadir información real de usuarios, tokens, notas financieras ni exportaciones al repositorio público.

## Flujo de trabajo

- Implementar según backlog priorizado: BL-01, BL-02, BL-03, etc.; respetar dependencias.
- Asociar cambios con requisitos y criterios de aceptación; actualizar docs y decisiones (ADR) cuando proceda.
- Ejecutar `npm run typecheck`, `npm run lint` y `npm test` antes de publicar cambios.
- Usar migraciones versionadas y pruebas de privacidad, integridad y sincronización antes de habilitar operaciones reales.
- No declarar requisitos terminados si no se han probado. Indicar el estado de las funcionalidades pendientes.

Consulta documentación oficial de Expo SDK 58: https://docs.expo.dev/versions/v58.0.0/
