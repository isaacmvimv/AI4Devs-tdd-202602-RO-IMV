---
name: tdd-candidatos-backend-jest
description: >-
  TDD backend candidatos: npm test, informe SUCCESS/ERROR en el chat, y siempre
  un fichero tests-unitarios-*.md nuevo bajo backend/src/tests. Trabajo permitido
  solo en esa carpeta (tests, Gherkin). No modificar ni corregir el resto del
  codebase. Úsalo para la skill, el prompt TDD o el estado de los tests.
---

# TDD: inserción de candidatos (backend)

**Instrucción al agente:** aplica las reglas de **«Alcance de edición y comportamiento»** en toda invocación de esta skill. El resto del documento (familias de tests, Gherkin, stack) es **referencia** para diseñar o ampliar la suite **solo dentro de** `backend/src/tests/`.

---

## Alcance de edición y comportamiento (obligatorio)

### Zona restringida: todo el codebase salvo `backend/src/tests/`

1. **Prohibido** crear, editar o borrar ficheros fuera de la carpeta **`backend/src/tests/`**. Sin excepciones habituales: no tocar `backend/src/application/**`, `backend/src/domain/**`, `backend/src/presentation/**`, `frontend/**`, `backend/package.json`, configuración de Jest en la raíz del backend, etc.
2. **Prohibido «arreglar» fallos alterando código de aplicación:** no cambiar implementación (p. ej. `validator.ts`, `candidateService.ts`) ni otros módulos de producción para que los tests pasen o dejen de fallar. La skill **no** sustituye a un cambio de producto pedido aparte.

### Zona permitida: únicamente `backend/src/tests/`

3. **Sí está permitido** crear, editar o borrar bajo **`backend/src/tests/`**, por ejemplo:
   - Ficheros `*.test.ts` (incluidos mocks y helpers **si** residen en esa carpeta o subcarpetas).
   - Definiciones Gherkin `*-definición.md`.
   - Informes de ejecución `tests-unitarios-YYYYMMDDThhmmssZ.md` (u otro nombre acordado en esa ruta).
4. **Contenido de los tests:** los tests importan y ejercitan código existente fuera de `backend/src/tests/` en **solo lectura**; la carga útil y las aserciones viven en la carpeta de tests.

### Ejecución e informe

5. **Ejecutar tests:** desde el directorio `backend`, ejecutar `npm test` (o el comando de test del proyecto) y usar la salida real de Jest.
6. **Informar en el chat:** responder con un informe en markdown que incluya como mínimo:
   - Resumen: total de tests, cuántos **SUCCESS**, cuántos **ERROR**, y el código de salida de `npm test` si aplica.
   - **Tabla obligatoria** con una fila por cada caso (`it`): **Feature** (`describe`), **Test** (`it`), **Estado** (`SUCCESS` o `ERROR`). Opcional: mensaje breve en ERROR.
7. **Informe en disco (obligatorio en cada ejecución de la skill):** tras `npm test`, crear **siempre** un fichero nuevo `backend/src/tests/tests-unitarios-YYYYMMDDThhmmssZ.md` (timestamp UTC único por corrida) con la misma información que el informe del chat: resumen, totales y tabla con estados **SUCCESS** / **ERROR** por cada `it`, según la ejecución real. No sustituye a la respuesta en el chat; ambos son obligatorios. No reutilizar el nombre de un informe ya existente en el repo para esa misma ejecución (cada invocación = nuevo timestamp).

---

## Prompt: suite de tests unitarios (TDD) — inserción de candidatos (referencia)

### Contexto y rol

Actúas como **QA Engineer** con sólida experiencia en **TDD**, **Jest**, **TypeScript** y **ts-jest**. Puedes diseñar y mantener la suite bajo `backend/src/tests/` conforme a las secciones siguientes, sin modificar el código de aplicación salvo instrucción explícita del usuario **fuera** de esta skill.

### Restricciones técnicas (obligatorias)

- **Stack fijo:** solo se permiten **dependencias ya declaradas** en el `package.json` del `backend` (p. ej. Jest, ts-jest, `@types/jest`, TypeScript, `@prisma/client`, Prisma CLI, etc.). **Prohibido** añadir paquetes nuevos (p. ej. no introducir `supertest`, `nock` u otros si no existen).
- **Ejecución:** la suite debe poder ejecutarse con:
  - `cd backend` y luego `npm test`
- **Herramienta:** Jest con **TypeScript** vía **ts-jest**; tipos con `@types/jest`.
- **No tocar la base de datos real en pruebas:** si un test implica acceso a datos, **mockear** el **Prisma Client** (patrón recomendado en la guía de Prisma sobre testing con Jest). Referencia: [https://www.prisma.io/blog/testing-series-1-8eRB5p0Y8o#mock-prisma-client](https://www.prisma.io/blog/testing-series-1-8eRB5p0Y8o#mock-prisma-client).

### Código y flujo a considerar (fuente de verdad, solo lectura)

- Validación y normalización de carga útil: `backend/src/application/validator.ts` (`validateCandidateData`, `normalizeCandidatePhone` exportado, reglas de nombre, email, móvil español, fechas, educación, experiencia, CV, filas vacías, bypass si viene `id`).
- Caso de uso: `backend/src/application/services/candidateService.ts` (`addCandidate` → `validateCandidateData` → `new Candidate` → `candidate.save()` y bucles a `Education` / `WorkExperience` / `Resume` con `save()`; manejo de error `P2002` y mensaje de email duplicado).
- Modelos con instancia propia de `PrismaClient`: `backend/src/domain/models/Candidate.ts`, `Education.ts`, `WorkExperience.ts`, `Resume.ts` (tenerlo en cuenta al mockear: todos importan de `@prisma/client`).
- API: `backend/src/presentation/controllers/candidateController.ts` (body → `addCandidate` → 201/400) y ruta bajo `POST` de candidatos según el proyecto.
- (Opcional como referencia de “forma” de payload) el armado y envío en `frontend/src/components/AddCandidateForm.js` (incluye normalización de fechas a `YYYY-MM-DD` y mapeo de `cv`).

### Alcance funcional de los tests (dos familias)

1. **Familia A — Recepción / validación de los datos (equivalente a lo que llega “desde el formulario” a nivel de dominio)**
   - Objetivo: asegurar que los datos aceptan o rechazan reglas de negocio **sin depender** de la persistencia.
   - Foco: llamadas directas a **`validateCandidateData`** (y, si aporta valor y evita duplicar lógica, a **`normalizeCandidatePhone`** donde aplique) con objetos que imiten el JSON del POST.
   - Mínimo por **familia**: **1 test happy path** y **al menos 2 tests** de **edge cases** u otros escenarios relevantes (límites, tipos, campos vacíos, email duplicado no aplica aquí si no hay DB, etc.).

2. **Familia B — Guardado en base de datos (lógica de orquestación con persistencia mockeada)**
   - Objetivo: asegurar el comportamiento de **`addCandidate`** al interactuar con **Prisma vía módulos mockeados** (nunca contra PostgreSQL real).
   - Casos: happy path (candidato mínimo, y variantes con `educations` / `workExperiences` / `cv` si se quiere reutilizar el mismo enfoque de mock); error **P2002** mapeado a *“The email already exists in the database”*; y al menos un escenario de error adicional (p. ej. error genérico de `create` o de `create` en educación/experiencia/resume según lo que se decida mockear a nivel de `prisma.candidate`, `prisma.education`, etc., coherente con el código de `addCandidate`).

### Documentación Gherkin

- Directorio: **`backend/src/tests/`**
- Nomenclatura: `nombre-test-definición.md` emparejado con `nombre-test.test.ts`.
- Formato: `Feature` / `Scenario` con Given-When-Then tabulados, entradas concretas y resultado observable.
- **Fuente de verdad (PO):** las definiciones Gherkin y los tests que las implementan reflejan el criterio del **product owner**. **Prohibido** debilitar expectativas (ni Gherkin ni aserciones) solo para que coincidan con bugs o lagunas de la implementación. Si el código no cumple la definición, el resultado correcto en Jest es **ERROR** hasta que se corrija la aplicación (cambio fuera de `backend/src/tests/`, solo con autorización explícita del usuario).

### Estilo de implementación (código de test)

- **Estructura AAA** en cada test.
- **Nombres de test** cortos y descriptivos.
- **Evitar duplicidad** entre familias A y B: validación en A; B centra mocks y orquestación.

### Tabla resumen en disco

- Ruta: **`backend/src/tests/tests-unitarios-YYYYMMDDThhmmssZ.md`** (un fichero **nuevo** por cada ejecución de la skill; obligatorio).
- Contenido: encabezado con fecha/hora de la corrida y comando; resumen global; tabla con feature, escenario, valores (si aplica), resultado esperado u observado, estado **SUCCESS** o **ERROR** por fila según `npm test`.

### Ubicación y nomenclatura de los archivos de test

- Ruta: `backend/src/tests/`
- Patrón: `nombre-corto.test.ts` (coherente con `nombre-corto-definición.md`).

### Criterio de aceptación (referencia)

- Cobertura de **dos familias** con mínimo **1 happy + ≥2 no-happy/edge** por familia.
- **Sin** alteración de datos reales en base de datos.
- Respeto estricto del **perímetro de edición** (solo `backend/src/tests/`).
- Cada ejecución de la skill: **chat + fichero** `tests-unitarios-*.md` nuevos con el resultado de `npm test` (véase punto 7 de «Ejecución e informe»).

### Nota práctica (para quien ejecute el prompt en este repo)

- Si Jest aún no está configurado con **ts-jest**, la configuración debe añadirse **solo** con `jest` + `ts-jest` ya listados, sin ampliar el stack (por ejemplo `ts-jest` en `transform` y `testMatch` apuntando a `**/*.test.ts` bajo `src/tests` o la ruta que se elija de forma coherente). **Nota:** ajustar `jest.config` en la raíz del backend implica tocar código **fuera** de `backend/src/tests/`; solo proceder si el usuario lo autoriza explícitamente en el mensaje.
