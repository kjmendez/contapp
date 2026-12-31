# ContApp — Documento maestro de producto y arquitectura

> Versión 1.0 · Especificación de referencia del proyecto. Conversión del documento Word a Markdown, sin modificación de alcance ni de decisiones.

DOCUMENTO MAESTRO DE PRODUCTO Y ARQUITECTURA

ContApp

Gestión financiera personal y familiar

Especificación funcional · Arquitectura local-first · Modelo de datos · Seguridad · Plan de entrega

| Versión | Fecha | Estado |
| --- | --- | --- |
| 1.0 | 30 de diciembre de 2026 | Propuesta para validación |

Plataforma inicial: Android  •  React Native + Expo  •  SQLite + Supabase PostgreSQL

Objetivo: registrar, compartir y proyectar las finanzas familiares preservando la autonomía y privacidad de cada integrante, incluso sin conectividad.

Elaborado para el proyecto ContApp

## 01  Control documental y alcance

| Campo | Definición |
| --- | --- |
| Propósito | Documento rector para diseño, desarrollo, pruebas y evolución del producto. |
| Audiencia | Product Owner, ingeniería, UX/UI, QA y responsable de infraestructura. |
| Estado | Propuesta v1.0; ninguna implementación ni despliegue fue realizada. |
| Prioridad | P0: imprescindible para MVP; P1: siguiente entrega; P2: evolución. |
| Moneda base | BOB (boliviano); USD y otras monedas mediante tipos de cambio registrados. |
| Contexto | Uso inicial de una familia; diseño reutilizable para múltiples familias independientes. |
| Revisión | Aprobación del alcance, reglas de privacidad y contabilidad antes de iniciar implementación. |

### Mapa del documento

| Sección | Contenido |
| --- | --- |
| 02 | Visión, usuarios y alcance |
| 03 | Modelo de privacidad y permisos |
| 04 | Especificación funcional y requisitos |
| 05 | Reglas de negocio y motor de doble partida |
| 06 | Planificación, proyecciones y simulación |
| 07 | Casos de uso y flujos |
| 08 | Arquitectura, componentes y contratos |
| 09 | Modelo lógico, físico y diccionario de datos |
| 10 | Seguridad y políticas RLS |
| 11 | Sincronización local-first |
| 12 | Experiencia de usuario y reportes |
| 13 | Requisitos no funcionales |
| 14 | Pruebas y criterios de aceptación |
| 15 | Backlog priorizado y roadmap |
| 16 | Operación, costos y riesgos |
| 17 | Decisiones, glosario y referencias |

Importante:  Las prioridades, umbrales y estimaciones son propuestas iniciales, no decisiones ya aprobadas. La especificación incluye diseño técnico, no un esquema SQL listo para producción.

## 02  Visión, usuarios y alcance

### Objetivos de producto

- Conocer en todo momento cuánto dinero existe, dónde se encuentra, qué obligaciones están pendientes y qué saldo se espera en fechas futuras.
- Registrar operaciones personales y familiares sin conexión; sincronizar de forma segura al recuperar internet.
- Coordinar gastos y metas con otros integrantes sin exponer cuentas privadas, escenarios, notas ni reportes no autorizados.
- Evitar doble contabilización y preservar trazabilidad financiera, con ajustes explícitos e integridad transaccional.
- Comenzar con infraestructura recurrente de Bs 0 dentro de las cuotas gratuitas, sin dependencia de un servidor propio.
### Actores y necesidades

| Actor | Necesidad | Permisos típicos |
| --- | --- | --- |
| Propietario personal | Control independiente y privacidad | Acceso exclusivo a su espacio personal. |
| Administrador familiar | Organizar la familia, invitar y gestionar permisos | Administra el espacio familiar, nunca las finanzas privadas ajenas. |
| Gestor familiar | Registrar y planificar sin depender de otro | Gestiona todas las cuentas del espacio familiar. |
| Lector familiar | Consultar información autorizada | Solo lectura del espacio compartido. |
| Responsable técnico | Mantener seguridad, migraciones y restauraciones | Privilegios operativos auditados, separados del rol familiar. |

### Alcance de entregas

| Entrega | Incluye |
| --- | --- |
| MVP (P0) | Identidad, espacios, miembros, cuentas, categorías, ingresos, gastos, transferencias, dashboard, compromisos simples, exportación, seguridad, sincronización y recuperación. |
| Incremento 2 (P1) | Recurrencias avanzadas, pagos parciales, presupuestos, créditos y cuotas, metas, proyecciones multi-periodo, escenarios. |
| Incremento 3 (P2) | Patrimonio detallado, conciliación, adjuntos, multimoneda avanzada, importación, OCR y asistente inteligente. |
| Fuera de alcance inicial | Integración bancaria automática, pagos reales, procesamiento de tarjetas, recomendaciones de inversión, facturación fiscal, web/iOS, IA generativa. |
| Restricción | ContApp registra y simula; no custodia ni transfiere dinero real. |

### Indicadores de éxito del producto

| Métrica | Objetivo inicial |
| --- | --- |
| Adopción | Cada miembro autorizado puede completar una operación sin asistencia. |
| Registro | Gasto simple en ≤ 30 s, medido en prueba de usuario. |
| Privacidad | 0 accesos cruzados a espacios privados en pruebas negativas. |
| Integridad | 100% de asientos publicados balanceados y operaciones idempotentes. |
| Disponibilidad local | Registrar y consultar datos autorizados sin red tras inicio de sesión inicial. |
| Recuperación | Restaurar datos sincronizados en un nuevo dispositivo; reconocer explícitamente los no sincronizados. |

## 03  Modelo de privacidad y permisos

El espacio financiero (workspace) constituye el límite de propiedad, visibilidad y autorización. Un usuario puede pertenecer a varios espacios; no existe un rol familiar con acceso global a la persona.

### Tipos de espacio

| Tipo | Propiedad | Visibilidad y reglas |
| --- | --- | --- |
| PERSONAL | Un único usuario propietario | Solo su propietario; no admite invitaciones ni cambio a familiar. |
| FAMILY | Familia con uno o más administradores | Todos los miembros activos ven los datos del espacio; gestores pueden operar. |
| GROUP (P1) | Subgrupo elegido (ej. pareja) | Espacio separado para compartir selectivamente; evita permisos ambiguos por fila. |
| ALL (vista) | No es un espacio persistido | Consolidación de los espacios actualmente autorizados, nunca de todos los usuarios. |

### Matriz de autorización

| Acción | Personal (dueño) | Admin familiar | Gestor | Lector |
| --- | --- | --- | --- | --- |
| Ver, exportar datos del espacio | Sí | Sí | Sí | Sí |
| Crear cuentas y categorías | Sí | Sí | Sí | No |
| Registrar y revertir movimientos | Sí | Sí | Sí | No |
| Crear pagos, metas y escenarios | Sí | Sí | Sí | No |
| Invitar / retirar integrantes | No aplica | Sí | No | No |
| Cambiar roles / datos del espacio | No aplica | Sí | No | No |
| Archivar espacio familiar | No aplica | Sí, confirmación | No | No |
| Consultar datos privados ajenos | No | No | No | No |

### Reglas de compartición

- Visibilidad privada por defecto para un usuario nuevo. La pantalla de alta muestra claramente el espacio destino; no se comparte automáticamente.
- Compartir una cuenta selectivamente se resolverá mediante un espacio GROUP dedicado en P1; el MVP no permite ACL por cuenta para evitar inconsistencias entre saldos y reportes.
- Un movimiento solo pertenece a un espacio. Una transferencia entre espacios se registra como dos operaciones independientes enlazadas únicamente si ambos destinos lo permiten; no expone etiquetas ni identificadores privados al otro espacio.
- No se oculta un gasto de una cuenta compartida: el saldo compartido revelaría el movimiento. Para privacidad, debe usarse una cuenta personal. La contribución familiar se registra como aporte agregado consentido.
- Cambiar visibilidad exige una acción explícita de publicación/copia con previsualización de datos y trazabilidad, sin trasladar por defecto el historial. Un dato previamente compartido pudo ser visto o exportado.
- Invitación de un solo uso, expiración propuesta 48 h y aceptación autenticada. El último administrador no puede retirarse sin transferir su rol.
- Al revocar acceso se bloquea la nube inmediatamente; en un teléfono desconectado no se puede garantizar borrado remoto inmediato. Se aplica vencimiento local de acceso y purga al reconectar.
### Ejemplo de aislamiento

| Registro | Espacio | Integrante A | Integrante B | Integrante C |
| --- | --- | --- | --- | --- |
| Pago colegio | Familia | Ve | Ve | Ve si miembro |
| Sueldo y cuenta propia de Integrante A | Personal Integrante A | Ve | No | No |
| Compra sorpresa de pareja | Personal pareja | No | Ve | No |
| Ahorro viaje de pareja | Grupo pareja (P1) | Ve | Ve | No |
| Informe consolidado de Integrante A | Vista local | Ve datos autorizados | No | No |

## 04  Especificación funcional

Cada requisito tiene identificador estable; la prioridad permite planificar entregas y los criterios CA de la sección 14 comprueban el comportamiento.

| ID | Pri. | Requisito funcional / resultado esperado |
| --- | --- | --- |
| RF-01 | P0 | Registro, inicio/cierre de sesión, recuperación y verificación de identidad; iniciar sesión por primera vez con internet. |
| RF-02 | P0 | Crear automáticamente espacio personal; crear espacios familiares con nombre, moneda base, zona horaria y propietario inicial. |
| RF-03 | P0 | Invitar, aceptar, rechazar, retirar miembros y gestionar roles; registrar cambios de permisos con fecha. |
| RF-04 | P0 | Cambiar contexto personal/familiar/consolidado; indicar siempre el espacio activo y evitar consolidaciones no autorizadas. |
| RF-05 | P0 | Crear, editar nombre, moneda, tipo y archivar cuentas; saldo inicial mediante asiento de apertura. |
| RF-06 | P0 | Administrar categorías de ingresos y gastos, jerarquía y estado; impedir ciclos y duplicados del mismo padre. |
| RF-07 | P0 | Registrar ingreso o gasto: importe positivo, moneda, cuenta, fecha, categoría, descripción opcional y responsable; guardar borrador o publicar. |
| RF-08 | P0 | Transferir entre cuentas del mismo espacio; evitar que transferencias se computen como gasto/ingreso; confirmar destino y moneda. |
| RF-09 | P0 | Listar, buscar y filtrar movimientos por espacio, fecha, cuenta, tipo y categoría; detalle con estado de sincronización. |
| RF-10 | P0 | Permitir ajustes y reversión de asientos publicados; conservar original y motivo; no borrar físicamente asientos. |
| RF-11 | P0 | Dashboard: saldos, ingresos/gastos, flujo neto, obligaciones pendientes; distinguir pendiente de sincronizar y datos confirmados. |
| RF-12 | P0 | Registrar compromisos futuros únicos (cobro/pago), fecha, importe, cuenta y categoría; estados y recordatorio local. |
| RF-13 | P0 | Registrar cumplimiento total de un compromiso y vincular el asiento real; evitar doble efecto en proyección. |
| RF-14 | P0 | Operar offline con DB local persistente y outbox; enviar y recibir cambios autorizados, tolerar cortes. |
| RF-15 | P0 | Exportar los datos autorizados de un espacio en CSV/JSON con filtros; ofrecer respaldo cifrado separado. |
| RF-16 | P0 | Bloqueo local por PIN/biometría, gestión de sesiones y dispositivos, privacidad en notificaciones y pantalla reciente. |
| RF-17 | P1 | Definir compromisos periódicos diarios, semanales, mensuales o anuales, número de cuotas/fecha fin y excepciones. |
| RF-18 | P1 | Gestionar pagos parciales, adelantados y reprogramados; mostrar pendiente y vencidos, conciliados con asientos. |
| RF-19 | P1 | Crear presupuestos por periodo/categoría, alertas de umbral y comparación real vs planificado. |
| RF-20 | P1 | Administrar préstamos, tarjetas/cuotas, calendario de principal, interés y comisiones; mostrar saldo insoluto. |
| RF-21 | P1 | Configurar metas de ahorro, fecha objetivo y aportes; mostrar progreso sin duplicar fondos reservados. |
| RF-22 | P1 | Proyectar caja por día, mes, año y horizontes de hasta 5 años; detectar saldo mínimo/fechas deficitarias. |
| RF-23 | P1 | Crear escenarios privados o compartidos con variables de ingresos, gastos, fechas, inflación y tasas; comparar con base. |
| RF-24 | P1 | Soportar grupo selectivo; aportar entre espacios sin exponer datos de cuenta de origen privada. |
| RF-25 | P1 | Soportar operaciones BOB y USD; tipo de cambio explícito, importe en moneda origen/destino y valoración consolidada. |
| RF-26 | P1 | Notificar vencimientos y desviaciones, con control de privacidad, zona horaria y permisos de notificación. |
| RF-27 | P1 | Reportes de flujos, tendencias, categorías, presupuesto, metas y deuda; exportaciones filtradas. |
| RF-28 | P2 | Registrar activos no líquidos, valoración histórica y pasivos; calcular patrimonio neto sin duplicar créditos. |
| RF-29 | P2 | Adjuntar comprobantes con límites, acceso por espacio y borrado de objetos huérfanos; importación con vista previa. |
| RF-30 | P2 | Conciliación manual de saldos bancarios vs registros; ajustes explícitos con motivo. |
| RF-31 | P2 | OCR, voz y analítica asistida: sugerencias que el usuario confirma, sin acceso a datos fuera de su autorización. |
| RF-32 | P0 | Gestionar conflictos: mostrar cambios incompatibles, conservar borrador rechazado y permitir reintento o descarte informado. |

### Catálogos y estados

| Entidad | Valores iniciales |
| --- | --- |
| Cuenta | Efectivo, ahorro, corriente, billetera, tarjeta, préstamo, inversión, por cobrar, por pagar; clasificada activo/pasivo. |
| Transacción | DRAFT, POSTED, REVERSED; sincronización independiente: LOCAL_PENDING, SYNCED, CONFLICT, REJECTED. |
| Compromiso | OPEN, PARTIAL, PAID, CANCELLED; vencido se deriva de fecha y pendiente > 0. |
| Escenario | DRAFT, SAVED, ARCHIVED. No cambia asientos reales. |
| Miembro | INVITED (invitación), ACTIVE, REVOKED; acceso solo ACTIVE. |
| Categorías base | Salario, negocio, otros ingresos; hogar, salud, alimentación, educación, transporte, servicios, ocio, deuda, ahorro. |

## 05  Reglas de negocio y motor financiero

### Reglas transversales

| ID | Regla verificable |
| --- | --- |
| RN-01 | Cada objeto financiero tiene workspace_id obligatorio y referencias coherentes con el mismo espacio. Las operaciones entre espacios son un caso de uso separado. |
| RN-02 | Importe de operación positivo. Las entradas usan dirección débito/crédito; nunca float. Unidades mínimas enteras y definición de decimales por moneda. |
| RN-03 | La fecha efectiva determina periodo financiero; created_at/updated_at son trazabilidad del servidor en UTC. Calendario en zona America/La_Paz por defecto. |
| RN-04 | Publicar exige dos o más entradas contables y total débitos = total créditos en moneda base. En P0, solo misma moneda. |
| RN-05 | Un asiento publicado es inmutable; corrección mediante asiento compensatorio y, si procede, nuevo asiento. |
| RN-06 | Transferencia entre activos no representa ingreso ni gasto. Pago de tarjeta/préstamo reduce pasivo; solo intereses/comisiones son gasto. |
| RN-07 | Saldo inicial se publica contra cuenta de patrimonio de apertura; no incrementa ingresos. |
| RN-08 | Borradores, compromisos, presupuestos y escenarios no afectan saldos reales. |
| RN-09 | Cada ocurrencia de recurrencia tiene clave única (regla + fecha nominal) y no se genera dos veces. |
| RN-10 | Aplicación de pago vinculada a asiento real y obligación; importe aplicado no supera pendiente ni monto disponible del pago, salvo anticipo separado. |
| RN-11 | Categorías/cuentas referenciadas no se eliminan; se archivan. Las cuentas con saldo pueden archivarse solo tras advertencia y política explícita. |
| RN-12 | Los reportes excluyen borradores y anulaciones lógicas; suman original y reversión para obtener neto; siempre aplican autorización. |
| RN-13 | Saldo reservado es subconjunto de liquidez; no es un gasto. Aportes a una meta no duplican ingresos. |
| RN-14 | Una operación se confirma en servidor exactamente una vez por operation_id dentro del actor; versión no coincide → conflicto y ningún cambio. |
| RN-15 | No se mezcla BOB y USD sin tipo de cambio documentado. Se guarda tasa y valor base histórico; redondeo determinista, diferencias explícitas. |
| RN-16 | Las reglas de acceso se validan en servidor al leer y escribir, aunque haya sesión válida o rol admin familiar. |
| RN-17 | Un saldo de activo puede ser negativo si la cuenta lo permite; si no, bloquear en publicación en servidor con política de sobregiro. |
| RN-18 | La fecha de compromiso no es fecha efectiva del pago real; si vence, no crear asiento automático sin autorización/configuración explícita. |
| RN-19 | La reversión de un pago vinculado revierte también su aplicación a obligación, reabre el pendiente y conserva trazabilidad. |
| RN-20 | No se registra importe de otra persona sin consentimiento de compartir; no se infiere ni se revela información privada en agregados. |

### Modelo contable interno

Cada espacio mantiene su libro independiente. El usuario opera con cuentas visibles y categorías; el motor resuelve cuentas internas de ingresos, gastos, patrimonio y ajustes. Las cuentas tienen naturaleza ACTIVO, PASIVO, PATRIMONIO, INGRESO o GASTO. El saldo normal es D − C en activos/gastos y C − D en pasivos/patrimonio/ingresos.

| Operación (BOB) | Debe | Haber | Efecto en flujo |
| --- | --- | --- | --- |
| Apertura Bs 2.000 | Banco 2.000 | Patrimonio inicial 2.000 | Ninguno |
| Sueldo Bs 5.000 | Banco 5.000 | Ingreso salario 5.000 | +5.000 |
| Compra efectivo Bs 100 | Gasto alimentación 100 | Efectivo 100 | −100 |
| Transferencia Bs 500 | Efectivo 500 | Banco 500 | 0 consolidado |
| Compra a crédito Bs 300 | Gasto hogar 300 | Tarjeta (pasivo) 300 | Gasto devengado; sin salida de caja inmediata |
| Pago tarjeta Bs 300 | Tarjeta 300 | Banco 300 | Salida caja; no gasto adicional |
| Cuota préstamo Bs 700 | Pasivo 600 + interés 100 | Banco 700 | −700 caja, gasto 100 |
| Reversión de compra Bs 100 | Efectivo 100 | Gasto alimentación 100 | Compensa original |

### Precisión monetaria

Persistir amount_minor como BIGINT en PostgreSQL e INTEGER en SQLite. En API transmitir importes como strings decimales enteros; TypeScript usa BigInt o librería decimal, no number si supera rango seguro. Tasa FX NUMERIC(24,12) y representación textual local. En P1 las entradas incluyen moneda propia, importe nativo y equivalente base; cierre de débitos/créditos se valida en moneda base. Revaluaciones son operaciones separadas y no alteran el historial.

### Cálculos y controles

- Saldo a fecha = saldo normal de todas las entradas POSTED y compensatorias con effective_date ≤ fecha. No persistir saldo editable; materializar una caché recalculable solo por rendimiento.
- Flujo de resultados = ingresos reconocidos − gastos reconocidos; flujo de caja = entradas/salidas en cuentas líquidas, excluyendo transferencias internas entre cuentas líquidas. Mostrar ambos indicadores con nombre inequívoco.
- Liquidez = suma de activos líquidos autorizados en moneda base. Disponible = liquidez − reservas vigentes; no restar dos veces una obligación ya reservada.
- Patrimonio neto = activos − pasivos; excluir cuentas nominales de ingreso/gasto y evitar duplicar el préstamo como pasivo externo.
- La publicación se realiza mediante una única operación atómica (cabecera, entradas, aplicaciones, idempotencia y change feed). Bloquear concurrencia sobre recursos afectados; rechazar asientos desbalanceados.
## 06  Planificación, proyección y simulación

### Compromisos y recurrencias

Un compromiso representa un cobro o pago futuro y contiene concepto, categoría, cuenta prevista, dirección, importe, moneda, fechas, estado y, opcionalmente, recurrencia. Una regla genera ocurrencias dentro de una ventana móvil (propuesta 18 meses) y bajo demanda para horizontes mayores; nunca publica movimientos por adelantado.

| Caso | Comportamiento |
| --- | --- |
| Mensual día 31 | Si el mes no tiene día 31, usar último día del mes sin cambiar el día nominal de la siguiente ocurrencia. |
| Cuota por número | Generar n ocurrencias; detener cuando alcance n o fecha fin, lo que ocurra primero. |
| Cambio de vencimiento | Mantener la clave nominal; cambiar due_date efectiva y registrar motivo. |
| Cambio monto futuro | Versionar regla desde fecha de vigencia; conservar ocurrencias pagadas y las editadas explícitamente. |
| Pago parcial | Aplicar 400 de 1.000 → pendiente 600, estado PARTIAL; el pago real afecta caja cuando se publica. |
| Cancelación | No elimina pagos reales; excluye solo porción pendiente de la proyección. |
| Pago en exceso | Solicitar tratamiento explícito (anticipo separado o cargo adicional), nunca pendiente negativo. |

### Motor de proyección

A fecha de corte t0, partir del saldo real líquido confirmado (o confirmado más operaciones locales pendientes, etiquetado como provisional). Por cada fecha posterior: saldo[t] = saldo[t−1] + cobros pendientes[t] − pagos pendientes[t] + otros supuestos netos[t]. Usar una única fuente de eventos por obligación; una parte ya pagada se refleja en saldo inicial o pago real, no en pendiente futuro. Para vencidos sin fecha futura asumida, ubicarlos en t0+1 o como cola de vencidos según configuración visible.

| Mes | Saldo inicial | Cobros | Pagos | Saldo final |
| --- | --- | --- | --- | --- |
| Enero | 10.000 | 12.000 | 9.000 | 13.000 |
| Febrero | 13.000 | 12.000 | 10.500 | 14.500 |
| Marzo | 14.500 | 12.000 | 11.000 | 15.500 |
| Marzo alternativo | 14.500 | 12.000 | 19.000 | 7.500 |

Ejemplo ficticio en BOB: compra extraordinaria de Bs 8.000 en marzo reduce el saldo final de Bs 15.500 a Bs 7.500; no cambia el saldo real. El cálculo por día detecta déficits intrames que podrían quedar ocultos en agregados mensuales.

### Escenarios What-if

| Elemento | Especificación |
| --- | --- |
| Base | Instantánea versionada de saldo de corte, compromisos pendientes, supuestos, FX y fecha de cálculo. |
| Modificadores | Añadir, retirar, ajustar monto/frecuencia/fecha; variaciones porcentuales de ingresos y gastos; compra puntual y cuotas. |
| Resultados | Serie de saldos, primer déficit, saldo mínimo, saldo final, cobertura de compromisos, diferencia contra base. |
| Visibilidad | Escenario personal o compartido, en un único espacio; no copiar eventos privados a escenarios familiares. |
| Promoción | El usuario puede convertir un supuesto en compromiso nuevo con vista previa, confirmación e idempotencia; no en asiento real. |
| Reproducibilidad | Guardar versión de fórmula, datos de entrada relevantes, horizonte y moneda; opción actualizar base o mantener snapshot. |

### Presupuestos, crédito y objetivos

- Presupuesto por periodo y categoría; no se resta automáticamente de caja si los pagos esperados ya se incluyen. Comparar resultados devengados con límite, mostrando desviación y umbral.
- Préstamo: almacenar principal, tasa, tipo de interés, frecuencia, fecha de inicio, cuotas y comisiones. P1 soporta primeramente cronograma ingresado manualmente y cuota fija con amortización definida; nuevas convenciones requieren validación.
- Meta: importe, fecha, saldo objetivo y aportes vinculados a movimientos o reservas. El cumplimiento se calcula a partir de aportes netos y no es un ingreso adicional.
- Las proyecciones son estimaciones condicionadas a supuestos, no garantías ni asesoramiento financiero. Permitir modificar tasas, inflación y tipo de cambio sin alterar cifras reales.
## 07  Casos de uso y flujos

### CU-01 · Alta e inicio de sesión

Actor: Usuario  |  Precondición: Conexión inicial disponible

Flujo principal: Registrar/verificar identidad → crear perfil y espacio personal en una transacción idempotente → registrar dispositivo → descargar snapshot autorizado → abrir inicio.

Alternativas: Identidad duplicada: recuperación; sin red: informar que primera autenticación requiere conexión.

Resultado: Sesión y espacio personal únicos.  |  Trazabilidad: RF-01,02,16; CA-01

### CU-02 · Crear familia e invitar

Actor: Admin  |  Precondición: Sesión online

Flujo principal: Crear espacio FAMILY → asignar ADMIN al creador → generar invitación con expiración → destinatario autenticado acepta → alta membresía y snapshot.

Alternativas: Token vencido/usado: rechazar; último admin no puede dejar espacio.

Resultado: Miembros activos según rol.  |  Trazabilidad: RF-02,03; CA-02

### CU-03 · Crear cuenta y apertura

Actor: Gestor/propietario  |  Precondición: Espacio activo y permiso

Flujo principal: Elegir tipo, moneda y nombre → introducir saldo inicial → validar → crear cuenta y asiento de apertura si distinto de cero.

Alternativas: Nombre inválido, moneda incompatible o rol lector: rechazar.

Resultado: Cuenta visible y saldo trazable.  |  Trazabilidad: RF-05; CA-03

### CU-04 · Registrar gasto sin internet

Actor: Gestor/propietario  |  Precondición: Caché cifrado y acceso local vigente

Flujo principal: Seleccionar espacio y cuenta → categoría, fecha, importe → confirmar → persistir cabecera/entradas/outbox en transacción local → mostrar provisional → sincronizar al reconectar.

Alternativas: Saldo restringido insuficiente: conflicto; permiso revocado: rechazar, no publicar; corte durante ACK: reintentar mismo operation_id.

Resultado: Movimiento único confirmado o conflicto visible.  |  Trazabilidad: RF-07,14,32; CA-04,06,08

### CU-05 · Transferir dinero

Actor: Gestor/propietario  |  Precondición: Dos cuentas habilitadas del mismo espacio

Flujo principal: Seleccionar origen y destino → validar moneda/importe → crear asiento balanceado → publicar.

Alternativas: Misma cuenta o saldo no permitido: rechazo; otra moneda fuera de P0: derivar a flujo P1.

Resultado: Afecta saldos, no resultado.  |  Trazabilidad: RF-08; CA-05

### CU-06 · Corregir movimiento

Actor: Gestor/propietario  |  Precondición: Asiento publicado accesible

Flujo principal: Abrir detalle → solicitar reversión y motivo → generar contrapartida → opcionalmente registrar reemplazo.

Alternativas: Ya revertido: mostrar estado, evitar duplicado; conflicto de versión: refrescar.

Resultado: Historial intacto, saldo consistente.  |  Trazabilidad: RF-10; CA-07

### CU-07 · Planificar y cumplir obligación

Actor: Gestor/propietario  |  Precondición: Cuenta/categoría habilitada

Flujo principal: Ingresar concepto, vencimiento, monto → guardar compromiso → marcar pago → registrar asiento y aplicación juntos.

Alternativas: Si P1 pago parcial: actualizar saldo pendiente; cancelación sin pago no modifica caja.

Resultado: Obligación actualizada y caja afectada una vez.  |  Trazabilidad: RF-12,13,17,18; CA-10,11

### CU-08 · Crear simulación

Actor: Gestor/propietario  |  Precondición: Proyección base disponible

Flujo principal: Elegir horizonte → agregar gasto hipotético o variar ingreso → calcular comparación → guardar escenario en espacio autorizado.

Alternativas: Sin tipo de cambio: mostrar datos faltantes; no permitir publicación implícita.

Resultado: Base y escenario comparables, registros reales intactos.  |  Trazabilidad: RF-22,23; CA-12

### CU-09 · Retirar miembro

Actor: Admin  |  Precondición: Sesión online y otro admin si necesario

Flujo principal: Seleccionar miembro → confirmar → invalidar membresía y subir versión de acceso → bloquear API → avisar dispositivos → purgar al sincronizar.

Alternativas: Dispositivo sin red: acceso local expira; operaciones pendientes no se envían si revocado.

Resultado: Sin acceso remoto; eliminación local en próxima validación.  |  Trazabilidad: RF-03,14,16; CA-09

### CU-10 · Recuperar en nuevo dispositivo

Actor: Usuario  |  Precondición: Autenticación online válida

Flujo principal: Registrar dispositivo → validar membresías → descargar snapshot consistente → recrear DB local cifrada → continuar sincronización.

Alternativas: Datos que nunca llegaron al servidor no se recuperan salvo respaldo propio; token inválido: rechazar.

Resultado: Datos sincronizados recuperados.  |  Trazabilidad: RF-14,15,16; CA-13

### CU-11 · Exportar reporte

Actor: Miembro autorizado  |  Precondición: Espacio y filtro válidos

Flujo principal: Seleccionar periodo y formato → consultar solo registros autorizados → previsualizar → crear archivo → confirmar compartir.

Alternativas: Sin permiso o acceso vencido: bloquear; advertir que CSV no es cifrado.

Resultado: Reporte autorizado y auditado cuando online.  |  Trazabilidad: RF-15,27; CA-14

### CU-12 · Resolver conflicto

Actor: Gestor/propietario  |  Precondición: Operación pendiente rechazada/versionada

Flujo principal: Mostrar versión local y confirmada permitida → elegir descartar, recrear como nueva operación o ajustar → enviar nueva operación.

Alternativas: Sin permiso: no mostrar datos nuevos del espacio; no reintentar automáticamente.

Resultado: No se sobrescribe información financiera.  |  Trazabilidad: RF-32; CA-08

## 08  Arquitectura de software

Monolito modular, Clean Architecture + Ports & Adapters, con dominio financiero independiente de React Native, SQLite y Supabase. Local-first significa que la aplicación lee y registra localmente, mientras el servidor confirma un estado compartido y aplica invariantes y permisos.

### Vista de componentes

| Capa | Responsabilidad | Tecnología / interfaces |
| --- | --- | --- |
| Presentación | Pantallas, formularios, navegación, indicadores y validación de UX | React Native, Expo Router, Zustand para UI. |
| Aplicación | Casos de uso, comandos, consultas, coordinación transaccional | TypeScript: CreateExpense, PostEntry, PullChanges. |
| Dominio | Entidades, objetos de valor, reglas, cálculos puros | Money, Workspace, LedgerEntry, Recurrence, Forecast. |
| Puertos | Contratos abstractos de persistencia y sincronización | LedgerRepository, UnitOfWork, Clock, AuthPort, SyncPort. |
| Adaptador local | Persistir estado, consultar read models, outbox | expo-sqlite + SQLCipher + Drizzle (opcional). |
| Adaptador remoto | Autenticación, RPC, push/pull, snapshots | Supabase JS, HTTPS/JWT, Realtime como señal opcional. |
| Backend | Validación canónica y operaciones atómicas | PostgreSQL, RLS, funciones/RPC; Edge Functions solo para tareas específicas. |
| Operación | Migraciones, copias, compilación y pruebas | Supabase CLI, Git, Android Studio, CI según cuotas. |

```text
 UI / Expo Router ────────► Casos de uso ────────► Dominio
                                  │                   │
                                  ▼                   ▼
                            Puertos abstractos (interfaces)
                                  │
                 ┌────────────────┴────────────────┐
                 ▼                                 ▼
       SQLite cifrado + outbox                Sync adapter
                 ▲                                 │ HTTPS/JWT
                 └──────────── Merge local ◄───────┤
                                                   ▼
                                Supabase Auth + RPC/PostgREST
                                                   │
                                  PostgreSQL + RLS + change feed
```

Dependencias de código apuntan hacia dominio y aplicación. La composición (composition root) inyecta adaptadores. SQLite es fuente de lectura de la app; PostgreSQL es autoridad de datos compartidos confirmados. Una operación de dominio puede validarse localmente y volver a validarse de manera independiente en servidor.

### Contextos delimitados y patrones

| Contexto | Entidades / servicios | Patrones |
| --- | --- | --- |
| Identity & Access | Perfil, Workspace, Member, Device | Policy, Repository. |
| Ledger | Account, Journal, Entry, Money | Aggregate, Unit of Work, Value Object. |
| Planning | Commitment, Recurrence, PaymentApplication | Factory y Strategy por recurrencia. |
| Budget & Goals | Budget, Goal, Reservation | Specification, servicios de dominio. |
| Forecast | Scenario, ForecastEngine, Assumptions | Strategy y cálculo determinista puro. |
| Sync | Outbox, Conflict, Cursor | Transactional Outbox, idempotent consumer, optimistic concurrency. |
| Reports | Read models y MetricsService | CQRS ligero (sin buses ni microservicios). |

### Estructura de repositorio

```text
contapp/
  app/                     # rutas Expo y composición
    (auth)/  (tabs)/  _layout.tsx
  src/
    modules/
      identity/  workspaces/  ledger/  planning/
      budgets/  goals/  forecast/  reporting/
      # cada módulo: domain/, application/, infrastructure/, presentation/
    core/
      ports/  money/  clock/  validation/  security/  sync/
    infrastructure/
      sqlite/  supabase/  migrations/  adapters/
    shared/                # UI, tema, tipos sin dependencias de negocio
  supabase/
    migrations/  tests/  functions/  seed.sql
  tests/                   # dominio, integración, E2E
  docs/                    # ADR, especificaciones, diagramas
  app.config.ts  package.json  tsconfig.json
```

### Contratos de servicio propuestos

| Contrato | Solicitud / respuesta | Reglas de servidor |
| --- | --- | --- |
| bootstrap() | Dispositivo, schema_version → permisos, snapshot id, cursor | Auth JWT; entrega datos únicamente autorizados. |
| create_workspace() | Nombre, tipo, moneda, operation_id → id/version | Valida actor; crea membresía y cuentas internas. |
| invite_member() | Workspace, rol, destino → invitación | Online; token de un uso; admin. |
| accept_invite() | Token → membresía y versión | Identidad destinataria, expiración, uso único. |
| post_transaction() | Operation ID, workspace, tipo, fecha, monto, cuentas, expected versions → confirmación | Genera/verifica entradas; no confiar en actor ni saldo del cliente. |
| apply_payment() | Compromiso, asiento nuevo, monto aplicado, operation_id | Atomicidad; saldo pendiente y concurrencia. |
| reverse_transaction() | Original, motivo, operation_id, versión → reversión | Solo una reversión completa por original. |
| push_batch() | Lista de comandos versionados → resultado por comando | Orden por dependencia; operaciones independientes; límites. |
| pull_changes() | Cursor opaco, límite → cambios, next_cursor, access_epoch | Filtra por permisos actuales; entrega tombstones y lotes completos. |
| export_snapshot() | Scope, cursor/fecha, formato → datos | Mismo filtro que lecturas normales; no expone secretos. |

Errores normalizados: VALIDATION_ERROR, FORBIDDEN, CONFLICT, NOT_FOUND_OR_FORBIDDEN, SESSION_EXPIRED, SCHEMA_UNSUPPORTED, TEMPORARY_UNAVAILABLE. Respuestas de autorización no distinguen existencia de registros privados. Paginar, limitar tamaño de lote y versionar el contrato; claves y tokens no se escriben en logs.

## 09  Modelo de datos detallado

Modelo lógico/relacional compartido conceptualmente por PostgreSQL y SQLite. Los nombres son una propuesta de diseño; las migraciones físicas, políticas y constraints se implementarán y probarán posteriormente.

### Convenciones e invariantes

- PK UUID generada en cliente para entidades offline; usuario referenciado por auth.users.id. Identificadores opacos no sustituyen autorización.
- Campos comunes para entidades sincronizables: id UUID PK, workspace_id UUID NOT NULL, created_by UUID, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, version BIGINT NOT NULL, deleted_at TIMESTAMPTZ NULL si aplica. created_by y timestamps canónicos de servidor; asientos publicados no se eliminan.
- FK compuestas (workspace_id, id) para referencias entre entidades financieras. Índice/UNIQUE en (workspace_id,id) para integridad; no permitir cambiar workspace_id. En SQLite activar foreign_keys y validar constraints equivalentes.
- Fecha efectiva DATE, instantes UTC, enums CHECK o catálogos. BOB=2 decimales; importes en unidades mínimas. NUMERIC de tasas en Postgres, TEXT decimal exacto en SQLite.
- En tablas siguientes «comunes» significa campos anteriores salvo excepción. N = NOT NULL salvo donde se indica ?. U = UNIQUE. PK/FK se declaran explícitamente; los importes se expresan en minor.
### Diagrama de relaciones principales

```text
 auth.users 1──1 profiles      profiles 1──N devices
 profiles 1──N workspace_members N──1 workspaces
 workspaces 1──N workspace_invitations
 workspaces 1──N ledger_accounts 1──N journal_entries
 workspaces 1──N categories 1──N journal_transactions
 journal_transactions 1──N journal_entries
 journal_transactions 1──N payment_applications N──1 scheduled_payments
 workspaces 1──N commitments 1──N recurrence_rules
 commitments 1──N scheduled_payments
 workspaces 1──N budgets 1──N budget_items
 workspaces 1──N loans 1──N loan_installments
 workspaces 1──N savings_goals 1──N goal_contributions
 workspaces 1──N scenarios 1──N scenario_items
 workspaces 1──N audit_logs / change_events
```

### 9.1 Identidad, espacios y catálogos

| Tabla / fase | Campos principales (tipo) | Restricciones e índices |
| --- | --- | --- |
| profiles · P0 | id UUID PK FK auth.users; display_name TEXT; locale TEXT; timezone TEXT; created_at timestamptz; updated_at timestamptz | Solo propietario escribe; miembros comparten nombre mínimo mediante vista/RPC autorizada. |
| devices · P0 | id UUID PK; user_id UUID FK; label TEXT; platform TEXT; last_seen_at timestamptz?; revoked_at timestamptz? | Índice user_id; no almacenar tokens; revocación comprobada por comandos. |
| workspaces · P0 | id UUID PK; type TEXT; owner_id UUID FK?; name TEXT; base_currency CHAR(3) FK; timezone TEXT; access_epoch BIGINT; version BIGINT; created_at; archived_at? | U owner_id WHERE type PERSONAL; personal owner obligatorio; family/group membresía; immutable type. |
| workspace_members · P0 | workspace_id UUID FK; user_id UUID FK; role TEXT; status TEXT; joined_at; revoked_at?; version BIGINT | PK compuesta (workspace_id,user_id); índice (user_id,status); roles ADMIN/GESTOR/LECTOR; último admin protegido. |
| workspace_invitations · P0 | id UUID PK; workspace_id FK; invited_by FK; intended_identity TEXT; role TEXT; token_hash TEXT U; expires_at; consumed_at?; status TEXT | Token hash, no token en logs; índice (workspace_id,status,expires_at); destinatario verificado. |
| currencies · P0 | code CHAR(3) PK; name TEXT; decimals SMALLINT; enabled BOOLEAN | decimals entre 0 y 6; BOB inicial y USD P1; lectura autenticada. |
| categories · P0 | comunes; parent_id UUID FK?; name TEXT; kind TEXT; ledger_account_id UUID FK?; active BOOLEAN | U espacio/padre/kind/nombre normalizado (incluye null raíz); jerarquía acíclica; kind INCOME/EXPENSE. |
| account_types · P0 | code TEXT PK; label TEXT; nature TEXT; is_liquid BOOLEAN; active BOOLEAN | Catálogo controlado por migraciones; coherencia con cuentas. |
| exchange_rates · P1 | comunes; from_currency FK; to_currency FK; rate NUMERIC(24,12); effective_date DATE; source TEXT | rate > 0; U espacio/origen/destino/fecha/fuente; sin mutar tasa histórica usada. |

### 9.2 Libro financiero

| Tabla / fase | Campos principales (tipo) | Restricciones e índices |
| --- | --- | --- |
| ledger_accounts · P0 | comunes; name TEXT; code TEXT; account_type FK; nature TEXT; currency FK; is_liquid BOOLEAN; is_internal BOOLEAN; overdraft_allowed BOOLEAN; archived_at? | U espacio/code; naturaleza y moneda inmutables tras movimiento; índice espacio/archived_at. |
| journal_transactions · P0 | comunes sin deleted_at; kind TEXT; status TEXT; effective_date DATE; description TEXT?; category_id FK?; reversal_of UUID FK?; reason TEXT?; operation_id UUID; posted_at? | U (created_by,operation_id); U reversal_of cuando no null; índice (workspace_id,effective_date,status); POSTED inmutable; no DELETE. |
| journal_entries · P0 | id UUID PK; workspace_id FK; transaction_id UUID FK; account_id UUID FK; side CHAR(1); amount_minor BIGINT; currency FK; base_amount_minor BIGINT; fx_rate_id FK?; line_no INT | CHECK side D/C; amount > 0; base > 0; U (transaction_id,line_no); índices account_id y transaction_id; inmutable tras publicación. |
| payment_applications · P0/P1 | comunes; scheduled_payment_id UUID FK; transaction_id UUID FK; applied_minor BIGINT; reversal_of UUID FK? | U reversión de aplicación; check positivo; P0 aplica total; índice obligación; validación de moneda/suma en RPC. |
| transfer_links · P1 | id UUID PK; user_id FK; source_transaction_id FK?; target_transaction_id FK?; created_at | Privada del actor; si pierde acceso, ocultar vínculo. Dos libros balanceados independientes; nunca exponer FK del destino en transacción compartida. |
| attachments · P2 | comunes; transaction_id FK; object_path TEXT; mime_type TEXT; bytes BIGINT; sha256 TEXT; status TEXT | Bucket privado, ruta por espacio/objeto; tamaño/mime válidos; política Storage y accesos por URL temporal. |

### 9.3 Planificación, deuda, presupuesto y ahorro

| Tabla / fase | Campos principales (tipo) | Restricciones e índices |
| --- | --- | --- |
| commitments · P0 | comunes; title TEXT; direction TEXT; category_id FK?; account_id FK?; amount_minor BIGINT; currency FK; start_date DATE; end_date DATE?; active BOOLEAN | Dirección IN/OUT; importe > 0; fecha fin ≥ inicio; índice workspace/active. |
| recurrence_rules · P1 | comunes; commitment_id FK; frequency TEXT; interval INT; weekday INT?; nominal_day INT?; max_occurrences INT?; until DATE?; effective_from DATE; revision INT | interval > 0; U (commitment_id,revision); límites de generación. |
| scheduled_payments · P0 | comunes; commitment_id FK; rule_id FK?; nominal_date DATE; due_date DATE; expected_minor BIGINT; currency FK; status TEXT; override_reason TEXT? | U (commitment_id,nominal_date); índice (workspace_id,due_date,status); pendiente derivado por aplicaciones; estado consistente. |
| budgets · P1 | comunes; name TEXT; period_start DATE; period_end DATE; currency FK; active BOOLEAN | start ≤ end; índice espacio/periodo. |
| budget_items · P1 | comunes; budget_id FK; category_id FK; limit_minor BIGINT; alert_pct SMALLINT | U (budget_id,category_id); monto ≥ 0; umbral 0–100. |
| loans · P1 | comunes; liability_account_id FK; lender TEXT; principal_minor BIGINT; currency FK; annual_rate NUMERIC(18,8)?; method TEXT; start_date DATE; term INT?; status TEXT | Principal > 0; una cuenta pasivo por préstamo o subcuenta; método MANUAL/FIXED; tasa no negativa para método fijo. |
| loan_installments · P1 | comunes; loan_id FK; scheduled_payment_id FK; installment_no INT; principal_minor BIGINT; interest_minor BIGINT; fee_minor BIGINT | U (loan_id,installment_no); importes ≥ 0; suma debe igualar monto del compromiso. |
| savings_goals · P1 | comunes; name TEXT; target_minor BIGINT; currency FK; target_date DATE?; status TEXT; account_id FK? | target > 0; índice espacio/status. |
| goal_contributions · P1 | comunes; goal_id FK; transaction_id FK?; reservation_id FK?; contributed_minor BIGINT; direction TEXT | Exactamente un mecanismo de aporte; no duplicar transacción/reserva; dirección ADD/REMOVE. |
| reservations · P1 | comunes; account_id FK; commitment_id FK?; goal_id FK?; reserved_minor BIGINT; release_date DATE?; status TEXT | Como máximo uno de compromiso/meta; suma de reservas válida conforme política de liquidez. |

### 9.4 Escenarios, patrimonio, auditoría y sincronización

| Tabla / fase | Campos principales (tipo) | Restricciones e índices |
| --- | --- | --- |
| scenarios · P1 | comunes; name TEXT; cutoff_date DATE; horizon_end DATE; base_snapshot JSONB; assumptions JSONB; formula_version TEXT; status TEXT | Snapshot solo datos de ese espacio; tamaño limitado; fecha fin ≥ corte. |
| scenario_items · P1 | comunes; scenario_id FK; action TEXT; target_payment_id FK?; date DATE; amount_minor BIGINT?; percent NUMERIC?; rule JSONB? | Acciones ADD/REMOVE/REPLACE/SHIFT/MULTIPLY; especificación discriminada; validación según acción. |
| assets · P2 | comunes; name TEXT; kind TEXT; acquisition_date DATE?; linked_account_id FK?; currency FK | Evitar doble conteo con libro; activo archivado no se borra. |
| asset_valuations · P2 | comunes; asset_id FK; value_minor BIGINT; valuation_date DATE; source TEXT? | U asset/date/source; no negativo; última valoración a corte. |
| audit_logs · P0 | id UUID PK; workspace_id FK?; actor_id FK; action TEXT; entity_type TEXT; entity_id UUID?; happened_at; result TEXT; metadata JSONB | Append-only; no descripciones, tokens ni detalles privados fuera del ámbito; acceso restringido. |
| processed_operations · P0 | actor_id UUID; operation_id UUID; workspace_id FK; request_hash TEXT; result JSONB minimizado; committed_at | PK actor/operation; si hash diferente rechazar; no devolver resultado antiguo tras revocación. |
| change_events · P0 | seq BIGINT PK; workspace_id FK; batch_id UUID; entity_type TEXT; entity_id UUID; action TEXT; entity_version BIGINT; payload JSONB; committed_at | Secuencia publicada en orden de commit mediante escritor serializado; índice (workspace_id,seq); lotes atómicos; acceso exclusivo RPC. |
| sync_access_events · P0 | seq BIGINT PK; user_id FK; workspace_id FK; action TEXT; access_epoch BIGINT; committed_at | Solo propio usuario; incluir revocación sin payload financiero; coordinar cursor con change_events. |
| sync_outbox · local P0 | operation_id UUID PK; user_id UUID; workspace_id UUID; command_type TEXT; payload TEXT; expected_version BIGINT?; depends_on UUID?; state TEXT; attempts INT; next_retry_at?; created_at TEXT; error_code TEXT? | SQLite cifrada; ACTIVE/PENDING/SENDING/ACK/CONFLICT/REJECTED; índice estado/reintento. |
| sync_state · local P0 | user_id UUID PK; cursor TEXT; access_epoch TEXT; last_success_at TEXT?; schema_version INT; lease_expires_at TEXT; snapshot_id TEXT? | Cursor por identidad y permisos; guardar en misma transacción que aplicación de cambios. |
| sync_conflicts · local P0 | id UUID PK; operation_id FK; reason TEXT; local_payload TEXT; remote_projection TEXT?; status TEXT; created_at TEXT | No persistir datos remotos si no autorizado; purgar según permisos. |
| workspace_cache · local P0 | workspace_id UUID PK; user_id UUID; role TEXT; cache_access_epoch BIGINT; lease_expires_at TEXT | Caché autorizada, cifrada; controla UI/offline; no reemplaza RLS. |

### 9.5 Índices, restricciones y migraciones

- Consultas principales: movimientos por (workspace_id, effective_date DESC, id); entradas por (workspace_id, account_id); compromisos por (workspace_id, due_date, status); membresías por (user_id, status, workspace_id).
- Incluir índices para columnas usadas por RLS; comprobar planes EXPLAIN en entorno de prueba. FKs compuestas sobre el espacio, CHECK de montos y estados, unique para operaciones y reversión.
- No usar triggers como sustituto de autorización. Validación de balance y límites de pago por RPC transaccional con constraints/triggers de defensa adicional; no se permiten escrituras directas al libro.
- Migraciones SQL versionadas ascienden en entornos local/test → nube. SQLite aplica migraciones idempotentes/transaccionales antes de sincronizar; app incompatible se bloquea de sync sin borrar outbox.
- Política de evolución expand/contract: añadir columnas opcionales y adaptar clientes, luego endurecer; rollback mediante migración correctiva y respaldo previo, no destrucción de datos.
- El feed tiene retención definida (propuesta 90 días); cursor caducado obliga a reconstruir snapshot tras preservar operaciones locales pendientes. Mantener idempotencia durante vida útil de operaciones/asientos; no eliminar claves sin estrategia de deduplicación.
## 10  Seguridad, privacidad y RLS

### Modelo de amenazas y controles

| Amenaza | Control |
| --- | --- |
| Lectura directa de datos ajenos vía API | RLS default deny, auth.uid() y membresía activa; pruebas con JWT de usuarios diferentes. |
| Escalada de roles / escritura de otro espacio | RPC valida actor y rol en DB; negar actualización directa de membresías e IDs; FK compuestas. |
| Filtración de datos en reportes, feed, adjuntos | RLS también en tablas hijas, vistas security_invoker cuando corresponda, RPC y Storage con autorización. |
| Teléfono perdido o compartido | SQLCipher, clave aleatoria en SecureStore/Keystore, PIN/biometría, bloqueo al cambiar usuario, ocultar notificaciones. |
| Tokens expuestos | TLS, SecureStore, no service_role/secret key en APK, redacción de logs, revocación de dispositivo. |
| Cliente manipulado / asientos desbalanceados | Servidor recalcula entradas y valida comandos; proteger tablas del libro contra INSERT/UPDATE directos. |
| Revocación offline | Lease local limitado (propuesta 7 días); validar permisos en reconexión y purgar; no es borrado remoto garantizado. |
| Operador del proyecto | Acceso privilegiado puede leer datos del servidor; no afirmar privacidad E2E. Restringir operadores y proteger respaldos. |

### Matriz de políticas

| Recurso | SELECT | INSERT / UPDATE / DELETE |
| --- | --- | --- |
| profiles | Propio; vista de nombre compartido mínimo | Propio, columnas permitidas. |
| workspaces | Personal dueño o miembro activo | RPC crea/archiva; admin familiar no modifica owner personal. |
| workspace_members | Propio o compañeros activos del mismo espacio | Solo RPC admin; aceptar invitación por RPC; sin borrado directo. |
| accounts / categories / commitments | Miembro activo o propietario | Gestor/admin/propietario mediante RPC validada; archivar. |
| journal_transactions / entries | Autorización del espacio y coherencia con padre | Sin DML directo autenticado; post/reverse RPC; inmutabilidad. |
| scheduled_payments / aplicaciones | Autorización de espacio | RPC valida pago y saldo; no modificar aplicaciones confirmadas. |
| budgets / goals / scenarios | Autorización del espacio | RPC para gestor/admin; escenarios personales solo dueño. |
| audit_logs | RPC de auditoría autorizada y minimizada | Solo servidor (append-only). |
| change_events / processed_operations | Sin acceso directo; RPC filtra por permisos presentes | Solo servidor. |
| Storage | Bucket privado; validar espacio del objeto | Gestor/propietario; acceso temporal; no revelar nombres ajenos. |

### Ejemplo conceptual de política PostgreSQL

La función privada puede usar SECURITY DEFINER únicamente para evitar recursión de RLS al consultar membresías. Debe pertenecer a un rol dedicado con permisos mínimos, usar nombres plenamente calificados, search_path fijo, no interpolar SQL y no aceptar user_id externo. Revocar EXECUTE público; conceder solo a roles necesarios. El ejemplo no constituye migración completa.

```sql
create schema if not exists app_private;
create or replace function app_private.can_read_ws(p_ws uuid)
returns boolean language sql stable security definer
set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.workspaces w
    where w.id = p_ws and w.archived_at is null and (
      (w.type = 'PERSONAL' and w.owner_id = auth.uid())
      or (w.type in ('FAMILY','GROUP') and exists (
        select 1 from public.workspace_members m
        where m.workspace_id = w.id and m.user_id = auth.uid()
          and m.status = 'ACTIVE'
      ))
    )
  );
$$;
revoke all on function app_private.can_read_ws(uuid) from public;
grant usage on schema app_private to authenticated;
grant execute on function app_private.can_read_ws(uuid) to authenticated;

alter table public.journal_transactions enable row level security;
revoke insert, update, delete on public.journal_transactions
  from anon, authenticated;
revoke all on public.journal_transactions from anon;
grant select on public.journal_transactions to authenticated;
create policy journal_read on public.journal_transactions
  for select to authenticated
  using (app_private.can_read_ws(workspace_id));
```

Para tablas editables mediante DML directo (si se habilitan en el futuro), aplicar USING para fila existente y WITH CHECK para fila nueva con can_write_ws, además de restricciones de columnas/espacio. En MVP se prefiere escritura RPC. Para journal_entries habilitar SELECT RLS, revocar DML y validar FK al padre/ cuenta. Funciones SECURITY DEFINER de escritura deben verificar actor, dispositivo, permiso, hash, versiones, invariantes y acotar devolución dentro de una transacción.

### Seguridad móvil y recuperación

- Compilar development build y APK firmado para SQLCipher: Expo Go no soporta SQLCipher [R3]. Usar clave aleatoria por perfil local, protegida con SecureStore; jamás hardcodear credenciales.
- Excluir caché cifrada y claves incompatibles de Auto Backup; SecureStore Android no conserva claves tras desinstalar [R4]. Restablecer sesión y reconstruir desde servidor. Biometría puede invalidar acceso a una clave: diseñar recuperación sin depender exclusivamente de ella.
- Al cerrar sesión revocar/limpiar tokens y cerrar DB. Ofrecer sincronizar pendientes o exportar respaldo cifrado antes de borrar; al cambiar identidad no reutilizar caché. Bloquear acceso a espacios expirados incluso sin red.
- PIN con limitación de intentos y fallback seguro; notificaciones genéricas (p. ej. «Tienes un vencimiento») sin importes por defecto; deshabilitar capturas para pantallas sensibles si se aprueba UX.
- RLS protege de otros usuarios, no de operadores con privilegios. E2E se evalúa como ADR futuro según recuperación, colaboración y búsqueda.
## 11  Sincronización local-first

### Protocolo funcional

El patrón Outbox evita que se confirme una modificación local sin registrar intención de sincronizar. La app lee sus vistas locales y muestra estados pendientes. El servidor no confía en el cliente: confirma operaciones, genera auditoría y publica cambios consistentes.

| Paso | Acción | Garantía |
| --- | --- | --- |
| 1 · Local | Validar dominio, generar UUID, escribir cabecera/entradas provisionales y outbox en una transacción SQLite. | No queda movimiento sin intención de envío. |
| 2 · Activación | Al iniciar, volver a foreground, recibir señal de conectividad o accion manual. | No se asume ejecución de fondo continua en Android. |
| 3 · Acceso | Renovar sesión si corresponde; consultar versión de permisos/device y lease; purgar ámbitos revocados. | Evita subir pendientes no autorizados y recibir datos nuevos indebidos. |
| 4 · Push | Ordenar dependencias, enviar lote acotado; operation_id estable; backoff con jitter. | Reintentos no duplican operaciones. |
| 5 · Servidor | Validar auth/RLS y permiso actual; comparar expected_version; adquirir locks; aplicar comando, registrar deduplicación y eventos atómicamente. | Todo o nada por comando. Conflictos explícitos. |
| 6 · Pull | Obtener cambios por cursor opaco; incluir altas/bajas de membresía y tombstones; límites por lote completo. | No perder cambios por relojes o paginación. |
| 7 · Merge | Aplicar lote canónico SQLite, resolver ACK y actualizar cursor junto a las filas; conservar overlays pendientes. | Si hay caída se reintenta sin duplicar ni saltar cursor. |
| 8 · UI | Mostrar última sync, pendientes, errores y botón sincronizar. | Transparencia sobre qué es real confirmado/local provisional. |

### Orden de commits y cursor: punto crítico

Un BIGSERIAL por sí solo no garantiza orden de confirmación: transacción A puede obtener secuencia 10, B 11 y B confirmar antes. Diseño inicial para volumen familiar: todas las escrituras sincronizables y de membresía pasan por RPC, adquieren un lock transaccional común del feed antes de asignar secuencia, y lo mantienen hasta commit. Las secuencias se publican por lotes opacos con una marca de agua confirmada; huecos por rollback son admisibles. Alternativa futura: CDC basado en LSN/commit, previa validación.

bootstrap genera una instantánea consistente y su marca de agua en la misma transacción o sesión de snapshot materializado, filtrada por membresía actual. Tras alta de un espacio nuevo, descargar snapshot de todo el ámbito (no solo deltas desde cursor anterior). Tras revocación, enviar evento de acceso propio sin datos financieros y eliminar caché; ante cambio de access_epoch entre páginas descartar snapshot parcial y repetir. El cursor debe avanzar sobre eventos examinados, incluidos los filtrados, sin exponer secuencias de registros privados como información útil.

### Matriz de conflictos

| Situación | Resolución |
| --- | --- |
| Mismo UUID / operation_id y mismo hash | Respuesta idempotente si actor aún autorizado; verificar correspondencia; no duplicar efecto. |
| Mismo operation_id con payload distinto | Rechazar; no aceptar una clave reutilizada para otro comando. |
| Dos gastos independientes | Aceptar ambos si invariantes (incluyendo saldo restringido) se cumplen. |
| Dos ediciones del mismo borrador | La primera confirmada gana; segunda CONFLICT con versión autorizada; usuario decide. |
| Dos pagos contra misma obligación | Lock sobre obligación, comprobar pendiente; segundo rechaza exceso o registra importe permitido tras confirmación. |
| Transferencia con saldo insuficiente | Rechazar toda operación sin saldos parcialmente ajustados; mostrar motivo. |
| Anulación/reversión de movimiento ya revertido | Rechazar o responder idempotentemente si mismo operation_id. |
| Pérdida de permiso | FORBIDDEN, purgar ámbito, eliminar o aislar pendiente según consentimiento y política; no conservar contenido accesible al revocado. |
| Cursor vencido / migración incompatible | Resnapshot autorizado, preservar comandos de ámbitos aún permitidos y revalidar versiones. |

### Estados y reintento

```text
PENDING -> SENDING -> ACK/SYNCED
              |-> TEMP_ERROR -> PENDING (backoff)
              |-> CONFLICT   -> resolver -> comando nuevo / descartar
              |-> REJECTED   -> corregir o descartar según permiso
```

Valores iniciales: 50 comandos por lote, 200 eventos por página sin dividir transacciones, backoff 1 s a 5 min, reintento al volver conexión; ajustar con medición. Realtime actúa como señal de invalidación, nunca como única fuente de verdad. Un timeout posterior al commit se resuelve reenviando el mismo ID. Las operaciones provisionales se presentan separadas de las confirmadas y el saldo se recalcula tras reconciliar.

## 12  Experiencia de usuario y reportes

### Mapa de navegación Android

| Pantalla | Contenido / interacción |
| --- | --- |
| Acceso | Login, registro, recuperar contraseña, bloqueo biométrico/PIN, estado offline. |
| Inicio | Selector visible de espacio; saldo, flujo, saldo disponible, próximos vencimientos; accesos rápidos. |
| Cuentas | Lista por tipo, moneda y saldo; alta, detalle, historial, transferir, archivar. |
| Movimientos | Filtros, búsqueda, detalle, gasto/ingreso/transferencia, estado, reversión. |
| Agenda | Vista lista/calendario, vencidos, compromisos planificados, marcar pago, recordatorios. |
| Planificación | Presupuestos, créditos, cuotas, metas, reglas recurrentes. |
| Proyecciones | Selector horizonte, gráfico caja, meses críticos, comparación escenarios. |
| Familia | Miembros, permisos, invitaciones, grupos (P1); confirmar cambios. |
| Configuración | Moneda, zona horaria, bloqueo, exportación, sincronización, dispositivos, privacidad. |

### Flujo de registro rápido

| Campo | Comportamiento |
| --- | --- |
| Espacio | Visible e inequívoco; privado por defecto en primera alta; si el usuario cambia, confirmar cuando el movimiento se compartirá. |
| Tipo | Ingreso, gasto, transferencia; formularios condicionales. |
| Monto | Teclado decimal; formato Bs; validación de precisión y > 0. |
| Cuenta/categoría | Solo opciones del espacio activo y autorizadas; búsqueda de categorías. |
| Fecha | Hoy local por defecto; permitir fecha anterior; futura → sugerir compromiso. |
| Detalle | Nota opcional; evitar incluir datos bancarios sensibles en campos libres. |
| Confirmación | Resumen con visibilidad; guardar offline, mostrar «Pendiente de sincronizar» cuando corresponda. |

### Indicadores, fórmulas y filtros

| Indicador | Definición |
| --- | --- |
| Ingresos y gastos del periodo | Suma neta de entradas de cuentas nominales, incluyendo ajustes. Separar flujo caja. |
| Flujo de caja neto | Entradas − salidas de cuentas líquidas, excluyendo transferencias internas líquidas. |
| Saldo y disponible | Activos líquidos; disponible = líquidos − reservas activas, sin duplicar obligaciones. |
| Compromisos próximos | Suma pendiente por rango de vencimiento, dirección OUT; vencidos aparte. |
| Tasa de ahorro | Resultado neto / ingresos cuando ingresos > 0; en otro caso N/A. |
| Ejecución presupuestaria | Gasto neto categoría / límite si límite > 0; mostrar N/A si 0. |
| Patrimonio neto | Activos valorados − pasivos; FX a fecha de corte; sin duplicaciones. |
| Avance de meta | Aportes netos vinculados / target; mostrar excedentes sin falsear el monto. |
| Capacidad de pago proyectada | Saldo mínimo por horizonte y primera fecha de déficit; explicitar supuestos. |

Toda métrica aplica espacio, periodo, moneda, estado y fecha de corte. Mostrar no disponible en divisiones por cero y tipos de cambio faltantes. Una vista consolidada no suma cuentas dos veces, no revela documentos privados ni se convierte automáticamente en reporte familiar.

## 13  Requisitos no funcionales

| ID | Requisito / objetivo (a validar en piloto) |
| --- | --- |
| RNF-01 | Seguridad: ejecutar suite de autorización para todas las tablas/RPC/Storage expuestas; cero fugas entre usuarios y roles. |
| RNF-02 | Integridad: 100% de transacciones publicadas balanceadas; reversión, aplicación e idempotencia atómicas. |
| RNF-03 | Offline: alta, edición de borrador, consulta y planificación tras autenticación inicial, sin conectividad hasta vencimiento de lease. |
| RNF-04 | Rendimiento: en dispositivo de referencia Android medio, abrir dashboard local p95 ≤ 2 s y persistir operación p95 ≤ 500 ms con 20.000 movimientos. |
| RNF-05 | Sincronización: con 50 operaciones pendientes y conexión estable, objetivo p95 ≤ 30 s; medir en piloto, no SLA de proveedor. |
| RNF-06 | Capacidad: volumen inicial 10 miembros/espacio y 100.000 asientos por familia; paginación y medición del consumo real. |
| RNF-07 | Disponibilidad: operación local si Supabase no disponible; informar estado y reintentar. No prometer disponibilidad 24/7 del plan gratuito. |
| RNF-08 | Recuperación: RPO propuesto 24 h para copia administrativa diaria si operable; restauración objetivo ≤ 4 h en prueba. Pendientes no sincronizados requieren respaldo local. |
| RNF-09 | Privacidad: caché cifrada, TLS, secretos fuera del APK, límites de sesión y logs minimizados; notificaciones genéricas por defecto. |
| RNF-10 | Mantenibilidad: módulos independientes, puertos explícitos, lint, typecheck, pruebas unitarias; dominio no importa Expo ni Supabase. |
| RNF-11 | Compatibilidad: validar en al menos dos versiones de Android soportadas por SDK elegido y un teléfono físico; gestionar migraciones. |
| RNF-12 | Accesibilidad: usar texto escalable, contraste adecuado, targets táctiles, etiquetas de lector y no depender solo de color. |
| RNF-13 | Observabilidad: correlación operation_id, estado de sync, latencia, errores sanitizados, tamaño de cola; sin importes ni notas en telemetría. |
| RNF-14 | Portabilidad: PostgreSQL estándar, backup exportable, interfaces intercambiables; no acoplar dominio a APIs proveedor. |
| RNF-15 | Costo: no activar planes pagos o servicios externos sin decisión; alertas de utilización al 70% y 85%; revisar cuotas mensualmente. |
| RNF-16 | Calidad: tests de reglas monetarias, concurrencia, autorización, migraciones, reconexión y recuperación; pipeline reproducible. |
| RNF-17 | Consistencia eventual: una vez confirmado y sincronizado, dos dispositivos autorizados convergen al mismo estado/cursor; diferenciar provisional. |
| RNF-18 | Localización: español Bolivia, BOB, calendario local y fechas ISO internas; posibilidad de otros idiomas. |

## 14  Criterios de aceptación y estrategia de pruebas

Cada escenario debe ejecutarse tanto en UI como, cuando corresponda, contra RPC con JWT real de prueba. Se indican criterios mínimos de aceptación; QA ampliará casos de frontera y datos.

| ID / refs | Dado / cuando | Entonces (resultado verificable) |
| --- | --- | --- |
| CA-01 · RF01/02/16 | Usuario nuevo, login online repetido | Un perfil y un espacio personal; al reiniciar acceso protegido; no recibe datos ajenos. |
| CA-02 · RF02/03 | Admin crea familia e invita a otro usuario | Acepta una vez con identidad válida; expirada/reutilizada falla; lector no puede invitar. |
| CA-03 · RF05/06 | Cuenta con apertura Bs 2.000 y categoría | Saldo Bs 2.000; ingreso de periodo 0; categoría válida; cuenta archivada no recibe nuevos registros. |
| CA-04 · RF07/09/11/14 | Gasto Bs 100 sin red y cierre abrupto | Asiento local y outbox persisten juntos; saldo provisional baja 100; al reconectar se confirma una vez. |
| CA-05 · RF08 | Banco Bs 1.000, efectivo Bs 100; transferir 300 | Banco 700, efectivo 400; total 1.100; ingresos y gastos no cambian. |
| CA-06 · RF14 | Servidor confirma y respuesta se pierde; reenvío | Mismo operation_id retorna resultado autorizado; una sola transacción, un solo efecto. |
| CA-07 · RF10 | Gasto confirmado Bs 100, reversión | Original y contrapartida permanecen; efecto neto 0; segunda reversión distinta rechazada. |
| CA-08 · RF32 | Dos dispositivos cambian borrador versión 4 | Uno confirma versión 5; otro CONFLICT; no sobrescritura y se conserva intención autorizada. |
| CA-09 · RF03/04/16 | Admin familiar intenta leer cuenta privada ajena; se revoca miembro | API devuelve cero/deniega, inclusive vistas/feed; revocado sin acceso nube; purga en reconexión y bloqueo tras lease. |
| CA-10 · RF12/13 | Compromiso Bs 1.000, registrar pago total | Antes: saldo real intacto, pendiente 1.000. Después: caja −1.000, pendiente 0; proyección no duplica. |
| CA-11 · RF17/18 | Recurrencia mensual día 31 y pago parcial 400 de 1.000 | Ocurrencia febrero último día; siguiente nominal 31; pendiente 600, estado PARTIAL; reintentos no duplican. |
| CA-12 · RF22/23 | Base marzo saldo 15.500; escenario gasto 8.000 | Escenario 7.500; base 15.500; tabla ledger sin cambios; compartición explícita. |
| CA-13 · RF14/15/16 | Nuevo teléfono y usuario autenticado | Snapshot autorizado restaura con mismas cifras confirmadas; pendientes originales no sincronizados identificados. |
| CA-14 · RF15/27 | Usuario exporta espacio familiar filtrado | Archivo contiene solo filas autorizadas y periodo; no incluye tokens ni personales ajenos. |
| CA-15 · RF19/21 | Presupuesto 1.000, gasto 820; meta 8.000, aportes 5.200 | Ejecución 82%; avance 65%; aporte no incrementa ingresos ficticios. |
| CA-16 · RF20/25 | Cuota 700 = principal 600 + interés 100; tipo cambio requerido | Pasivo baja 600, caja baja 700, gasto 100; sin FX no se consolida multimoneda. |
| CA-17 · RF24 | Grupo pareja con dos miembros y tercer familiar excluido | Tercero no accede a grupo ni a feed/reportes; aporte compartido no expone origen privado. |
| CA-18 · RF26 | Recordatorio con dispositivo bloqueado | Texto genérico; al abrir requiere desbloqueo; respeta fecha local. |
| CA-19 · RF28/29/30/31 | Patrimonio/adjunto/conciliación/IA P2 | Sin doble conteo, acceso privado, ajuste trazable y sugerencia confirmada; tests detallados antes de entrega P2. |
| CA-20 · RF14 | Push/pull pierde red, llega lote fuera de orden o cursor caduca | Merge atómico; reintento/rebootstrap sin pérdida de comandos ni omisión de cambios. |
| CA-21 · RF07/13 | Dos pagos concurrentes de obligación 1.000 por 800 cada uno | Una confirma; otra conflicto por exceso. Pendiente 200, saldo consistente. |
| CA-22 · RNF04/05 | Dataset 20.000 movimientos + 50 pendientes | Medir p95 en dispositivo de referencia; dentro de objetivo o justificar y corregir. |
| CA-23 · RF14/16 | Cerrar sesión en dispositivo compartido; otro usuario ingresa | DB anterior cerrada y no accesible; exportar/sync pendientes antes de eliminación informada. |
| CA-24 · RNF08 | Copia cifrada restaurada en entorno aislado | Comparar conteos, checksums y balances; verificar permisos, Auth y referencias. |
| CA-25 · RNF01/02 | Llamada fuerza workspace ajeno, monto desbalanceado, rol elevado o DML directo | Rechazo sin efectos secundarios ni filtración. |

### Pirámide de pruebas y definición de terminado

| Nivel | Cobertura |
| --- | --- |
| Unitarias | Money, asientos, saldo, reversión, recurrencia fin de mes/año bisiesto, pagos, forecast, divisa, redondeo. |
| Integración SQLite | Migraciones, atomicidad outbox, conflict overlays, cierre de app, cifrado y separación por perfil. |
| Integración PostgreSQL | RLS con 4 identidades; RPC, idempotencia, concurrencia, constraints, snapshot/cursor, permisos y auditoría. |
| E2E Android | Flujos CU01–CU12, modo avión, dos teléfonos, revocación, expiración, reinicio, pérdida de ACK y recuperación. |
| Pruebas operativas | Cuotas, rendimiento, respaldo y restauración; revisión de claves APK y logs. |
| DoD | Código revisado, lint/typecheck, tests verdes, migraciones reproducibles, documentación y CA demostrados; no defectos críticos de privacidad/integridad. |

## 15  Backlog priorizado y roadmap

Estimación orientativa en puntos relativos (SP, no equivalen a días). P0 debe quedar utilizable y seguro antes de P1; dependencias representan prerrequisitos técnicos, no fechas garantizadas.

| Historia / épica | Pri. · SP | Entrega verificable, dependencias y criterio |
| --- | --- | --- |
| BL-01 · Fundaciones | P0 · 5 | Repo, Expo Router, TS, build Android y CI; sin dependencia; RNF10/11. |
| BL-02 · Modelo financiero | P0 · 8 | Money, ledger, catálogos, migraciones SQLite/PostgreSQL; BL01; CA03/05/07. |
| BL-03 · Identidad | P0 · 5 | Auth, perfil, dispositivo, espacio personal; BL01; CA01. |
| BL-04 · Espacios familiares | P0 · 8 | Invitaciones, membresías, roles y RLS; BL02/03; CA02/09/25. |
| BL-05 · Cifrado local | P0 · 5 | SQLCipher, SecureStore, sesión/lease; BL01/03; CA23. |
| BL-06 · Cuentas y categorías | P0 · 5 | Alta, apertura, listado y archivo; BL02/04/05; CA03. |
| BL-07 · Movimientos | P0 · 8 | Ingreso/gasto, transferencia, borradores, reversión; BL06; CA04/05/07. |
| BL-08 · RPC financiero | P0 · 8 | Publicación atómica, locks, validación, idempotencia; BL02/04; CA06/25. |
| BL-09 · Sync push/pull | P0 · 13 | Outbox, feed, permisos, snapshot, cursor, merge; BL05/08; CA04/06/09/20. |
| BL-10 · Conflictos | P0 · 5 | Estado de operación, recuperación, resolución manual; BL09; CA08. |
| BL-11 · Dashboard | P0 · 5 | Saldos, filtros, provisional y consolidado autorizado; BL06/07/09; CA03/04/09. |
| BL-12 · Compromisos básicos | P0 · 8 | Agenda, pago único y reversión; BL07/08/09; CA10. |
| BL-13 · Export/backups | P0 · 5 | CSV/JSON, respaldo cifrado y prueba de restauración; BL04/09; CA13/14/24. |
| BL-14 · Release piloto | P0 · 8 | Pruebas RLS, E2E dos móviles, monitoreo, APK firmado; BL01–13; CA22/25. |
| BL-15 · Recurrencia | P1 · 8 | Reglas y ocurrencias, excepciones, pagos parciales; BL12; CA11/21. |
| BL-16 · Presupuestos | P1 · 5 | Periodos, categorías, alertas; BL11; CA15. |
| BL-17 · Préstamos | P1 · 8 | Cuotas y separación de principal/interés; BL15; CA16. |
| BL-18 · Metas/reservas | P1 · 5 | Aportes, saldo comprometido; BL12/16; CA15. |
| BL-19 · Proyecciones | P1 · 8 | Motor de flujos, horizonte y déficits; BL15/18; CA12. |
| BL-20 · Escenarios | P1 · 8 | Snapshots, supuestos, simulador; BL19; CA12. |
| BL-21 · Grupos | P1 · 5 | Espacios selectivos y aporte cruzado seguro; BL04/09; CA17. |
| BL-22 · FX | P1 · 8 | Monedas, tasas y consolidación; BL02/08/19; CA16. |
| BL-23 · Reportes/alertas | P1 · 5 | Indicadores ampliados y notificación privada; BL15–20; CA14/18. |
| BL-24 · Patrimonio | P2 · 5 | Activos, valoración y pasivos; BL17/22; CA19. |
| BL-25 · Comprobantes/importación | P2 · 8 | Adjuntos privados e importación controlada; BL04/09; CA19. |
| BL-26 · Conciliación | P2 · 8 | Comparación manual, ajustes; BL07; CA19. |
| BL-27 · IA | P2 · 13 | OCR, voz, sugerencias con confirmación, permisos; BL23/25; CA19. |

### Roadmap por incrementos

| Fase | Objetivo | Salida y puerta de control |
| --- | --- | --- |
| 1 · Semanas 1–2 | Diseño y base | ADR, UX, modelo, prototipo vertical autenticado. Aprobar privacidad y motor. |
| 2 · Semanas 3–5 | Registro local | Libro, cuentas, categorías, movimientos, tests dominio y SQLite. |
| 3 · Semanas 6–9 | Nube y sincronización | RLS, RPC, sincronización y pruebas multiusuario; sin fugas ni duplicados. |
| 4 · Semanas 10–12 | MVP familiar | Compromisos básicos, dashboard, respaldo y piloto de 2–4 miembros. |
| 5 · Semanas 13–16+ | Planificación avanzada | Recurrencias, metas, presupuestos, proyección y escenarios; reestimar tras piloto. |
| 6 · Posterior | Evolución | FX, reportes, patrimonio y automatización según valor y capacidad. |

Estimación tentativa para una persona con dedicación parcial y experiencia previa; no comprometida. La sincronización segura puede ampliar este calendario. Priorizar un prototipo vertical de gasto offline y confirmación remota en etapas 1–2 para reducir riesgo temprano.

## 16  Operación, costos y riesgos

### Infraestructura objetivo: Bs 0 recurrentes

| Componente | Propuesta y condición |
| --- | --- |
| Android | React Native + Expo, Android Studio/Gradle; compilación local gratuita, APK firmado para familia; conservar keystore. |
| Local | SQLite + SQLCipher mediante build nativa; SecureStore; sin servicios recurrentes. |
| Nube | Supabase Free, PostgreSQL/Auth/API; 500 MB DB, 50.000 MAU, 5 GB egress, 1 GB archivos y 2 proyectos activos según plan consultado [R1]. |
| Entornos | Desarrollo local CLI con Docker; proyecto Free de piloto y otro de prueba si cuota lo permite. Evitar datos familiares reales en test. |
| CI / distribución | Git y runner gratuito dentro de cuota o compilación local; no requiere EAS cloud. Publicación en Play Store no presupuestada. |
| Respaldo | Free no incluye backup diario automático; exportaciones manuales o script de operador y copias cifradas fuera del proveedor [R2]. |
| Limitación | Supabase Free puede pausar tras 1 semana de inactividad [R1]; app local seguirá si lease válido. Reactivación y sincronización posterior. |
| Escalamiento | Alertas al 70%/85%, revisar tamaño feed/índices/adjuntos y cuotas. No activar pago sin aprobación; revisar condiciones antes de lanzar. |

### Estimación de volumen y operación

Ejemplo de capacidad (no garantía): 4 personas × 10 operaciones/día × 365 = 14.600 operaciones/año; con 2 enlaces del diario por operación, ~29.200 entradas. Si cada operación completa más índices/feed consume de 3 a 8 KB, el crecimiento estimado sería 43,8–116,8 MB/año sin adjuntos, antes de otras tablas y mantenimiento. Medir pg_total_relation_size y egress reales; depurar feed conforme retención, limitar archivos y exportar antes de 85%.

| Frecuencia | Actividad |
| --- | --- |
| Cada compilación | Lint, typecheck, pruebas unitarias, contratos, migraciones y revisión de dependencias. |
| Diaria (objetivo) | Backup lógico cifrado por responsable o tarea local; verificar salida, conservar rotación. |
| Semanal | Revisar outbox/errores, tamaño DB, accesos, caducidad de sesión y estado de nube. |
| Mensual | Probar restauración en entorno aislado (incluyendo esquema, usuarios/Auth y Storage por separado), verificar balances y permisos. |
| Antes de actualización | Respaldar DB, ensayar migración, mantener compatibilidad de cliente, APK anterior y rollback correctivo. |

Backups administrativos incluyen datos privados: limitar el acceso a un operador técnico de confianza, no al administrador familiar por su rol. Exportaciones de usuario se limitan a espacios propios/autorizados. Supabase CLI permite dump lógico, pero validar por separado autenticación, objetos Storage, configuración, claves y restauración; objetos no se incluyen automáticamente en backup de base [R2].

### Matriz de riesgos

| Riesgo | Nivel | Mitigación |
| --- | --- | --- |
| Acceso a datos privados ajenos | Crítico | RLS + RPC + pruebas negativas; revisión de feed, vistas y exportaciones. |
| Fallo de integridad financiera | Crítico | Doble partida, tests, constraints, locks y reversión; bloquea release. |
| Pérdida de pendientes offline | Alto | Outbox durable, estado visible y respaldo local; no borrar sin aviso. |
| Colisión/omisión en sync | Alto | Idempotencia, cursor commit-safe, snapshot y pruebas de interrupción. |
| Pausa y cuota gratuita | Alto | Local-first, alertas, copia externa, plan de reactivación y evaluación de alternativas. |
| Dispositivo perdido o miembro revocado offline | Alto | Cifrado y lease; purga online, evitar prometer eliminación remota. |
| Aumento de complejidad del MVP | Alto | Primero núcleo y prototipo vertical; evitar microservicios y ACL por fila. |
| Cambio de dependencias | Medio | Versiones fijadas, actualizaciones controladas, tests de build y migración. |
| Forecast interpretado como certeza | Medio | Supuestos visibles, fechas, escenarios, advertencia de estimación. |

## 17  Decisiones, pendientes y referencias

### Registro inicial de decisiones (ADR)

| ADR | Decisión propuesta | Consecuencia |
| --- | --- | --- |
| ADR-01 | Expo/React Native + TypeScript | Reutilizar experiencia React; Android primero y build nativa para cifrado. |
| ADR-02 | SQLite cifrada + Supabase PostgreSQL | Dos motores compatibles lógicamente, necesidad de migraciones y sync explícito. |
| ADR-03 | Workspace como límite de privacidad | Simplifica RLS; compartir subconjunto mediante GROUP, no permisos por movimiento compartido. |
| ADR-04 | Doble partida simplificada | Consistencia y trazabilidad; cuentas internas no visibles por defecto. |
| ADR-05 | Servidor autoridad confirmada, cliente local-first | UX offline; conflicto explícito y validación duplicada. |
| ADR-06 | RPC transaccional para escrituras | Control de invariantes, auditoría e idempotencia; revisar SECURITY DEFINER. |
| ADR-07 | Sin microservicios ni backend dedicado P0 | Menos operación/costo; puerto para NestJS/.NET a futuro. |
| ADR-08 | Sin E2E P0, cifrado local y RLS | Privacidad entre miembros, no frente a operador privilegiado; evaluar E2E. |
| ADR-09 | Compromisos y escenarios independientes del libro | No afectan saldo real hasta publicación de asiento. |
| ADR-10 | Proyección por fecha y moneda base histórica | Explica déficits, exige supuestos y tipo de cambio correcto. |

### Decisiones pendientes de aprobación

- Confirmar si todos los integrantes familiares serán gestores por defecto y quién tendrá función administrativa; lector opcional.
- Confirmar privacidad por espacio y si se requiere compartir selectivamente cuentas desde P0 o P1; evitar registros ocultos dentro de una cuenta compartida.
- Definir qué datos personales se respaldan en nube y si el usuario desea modo exclusivamente local en fase futura.
- Validar duración de lease offline (propuesta 7 días), recuperación de PIN, política de sobregiros y notificaciones.
- Aprobar alcance multimoneda: MVP BOB, USD en P1; criterios de FX y tasas de préstamos.
- Definir frecuencia real de backup y responsable técnico, límites de almacenamiento y eventual presupuesto de escalamiento.
- Acordar fecha piloto, dispositivo de referencia, dedicación y revisión final de requisitos/roadmap.
### Glosario

| Término | Significado |
| --- | --- |
| Workspace | Ámbito independiente de propiedad, colaboración y permisos. |
| Asiento / entrada | Cabecera de operación y sus líneas de débito/crédito. |
| RLS | Row Level Security: autorización de filas en PostgreSQL. |
| Outbox | Cola transaccional durable de comandos locales pendientes. |
| Cursor / snapshot | Marca de posición en cambios confirmados / instantánea coherente autorizada. |
| Idempotencia | Repetir la misma operación produce un solo efecto confirmado. |
| Lease | Vigencia local acotada de autorización offline. |
| E2E encryption | Cifrado extremo a extremo; el operador nube no debería conocer texto claro. |
| RPO / RTO | Pérdida máxima de datos objetivo / tiempo de recuperación objetivo. |
| MVP | Producto mínimo utilizable que cumple reglas de seguridad e integridad. |

### Referencias técnicas oficiales

Consulta de documentación: 30/12/2026. Las cuotas y SDK cambian; verificar al configurar el proyecto. Las propuestas de diseño se distinguen de las capacidades documentadas.

[R1] Supabase — Pricing & Fees. https://supabase.com/pricing

[R2] Supabase — Database Backups. https://supabase.com/docs/guides/platform/backups

[R3] Expo — SQLite y SQLCipher. https://docs.expo.dev/versions/latest/sdk/sqlite/

[R4] Expo — SecureStore y persistencia Android. https://docs.expo.dev/versions/latest/sdk/securestore/

[R5] Supabase — Row Level Security (auth.uid, políticas, vistas). https://supabase.com/docs/guides/database/postgres/row-level-security

[R6] Supabase — Free plan database-only cost. https://supabase.com/kb/faqs/platform/database-only-cost

### Cierre

Próxima actividad recomendada: validar las decisiones pendientes, aprobar el MVP, crear un ADR de sincronización y diseñar migraciones iniciales (identidad, espacios, libro y outbox). Construir una prueba de concepto de gasto offline, segundo teléfono y privacidad real con tres usuarios antes de ampliar módulos.
