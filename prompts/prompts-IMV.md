# Meta-Prompt for unit testing with ts-jest and skill creation
_Exported on 4/24/2026 at 18:09:32 UTC from Cursor (3.1.17)_

---

**User**

Quiero que me redactes un prompt estructurado y optimizado, en formato Markdown, para este proyecto siguiendo las siguientes directrices:
- Actuar como un QA Engineer experto en TDD.
- Experto en pruebas unitarias utilizando Jest, TypeScript y ts-jest.
- Utilizar las librerías y dependencias existentes sin añadir nada adicional al stack tecnológico del proyecto.
- Crear una suite completa de tests unitarios con ts-jest para la funcionalidad de inserción de candidatos en base de datos basándote exclusivamente en el codebase de este proyecto. 
- Habrán 2 familias diferenciadas de tests: recepción de los datos del formulario y guardado en la base de datos.
- Para cada familia se espera un test que valide el "happy-path" y al menos dos tests que validen sus "Edgecases" o cualquier otro escenario relevante.
- Antes de crear los tests queremos generar un fichero de markdown para cada tests con su definición en formato Gherkin siguiendo el siguiente formato y guardándolo en el directorio "backend/src/tests" con la nomenclatura "nombre-test" + "-" + "definición.md":
Feature: [Título de la funcionalidad]

	Scenario: [Nombre del escenario]
		Given [precondición]
		When [acción]
		Then [resultado esperado]
- Su contenido debe ser claro, conciso y fácil de entender
- Deben ser lo suficientemente detallados como para que un tester pueda ejecutarlos sin ambigüedades.

- Si los tests interactúan con la base de datos, no queremos alterar los datos, así que debes de mockearlos. Documentación de referencia: https://www.prisma.io/blog/testing-series-1-8eRB5p0Y8o#mock-prisma-client
- Los nombres de los tests deben de ser cortos y descriptivos.
- Deben de seguir una estructura con patrón Arrange-Act-Assert (AAA).
- Evitar duplicidad de código y reutilizar código existente entre tests cuando sea posible.
- Genera una tabla resumen en formato markdown con los test ejecutados, una breve descripción, los valores esperados y los resultados obtenidos. Guárdalo en el directorio "backend/src/tests" en un fichero con nombre "tests-unitarios" + "timestamp + ".md".
- Los tests deben de poder ejecutarse correctamente con el comando "npm test".
- Los tests se guardarán en el directorio "backend/src/tests" y los ficheros seguirán la nomenclatura "nombre-test" + "." + "test.ts".


---

**Cursor**

Explorando el proyecto para redactar un prompt preciso alineado con el código, dependencias y flujo de inserción de candidatos.



A continuación tienes un **prompt reutilizable en Markdown** alineado con el código real del repositorio (`validateCandidateData` en `application/validator.ts`, `addCandidate` en `application/services/candidateService.ts`, modelos con `PrismaClient` en `domain/models/`, controlador y formulario en frontend). Nótese que en `backend` no aparece aún un `jest.config` en el repositorio; el prompt deja claro que solo puede usarse `jest` y `ts-jest` (ya en `devDependencies`).

---

## Prompt: suite de tests unitarios (TDD) — inserción de candidatos

### Contexto y rol

Actúas como **QA Engineer** con sólida experiencia en **TDD**, **Jest**, **TypeScript** y **ts-jest**. Tu tarea es **diseñar, documentar en Gherkin y, en una fase posterior, implementar** (si el ejecutor del prompt lo indica) una **suite de pruebas unitarias** que cubra la **inserción de candidatos** en base de datos, apoyándote **exclusivamente** en el código y convenciones de **este repositorio**.

### Restricciones técnicas (obligatorias)

- **Stack fijo:** solo se permiten **dependencias ya declaradas** en el `package.json` del `backend` (p. ej. Jest, ts-jest, @types/jest, TypeScript, @prisma/client, Prisma CLI, etc.). **Prohibido** añadir paquetes nuevos (p. ej. no introducir `supertest`, `nock` u otros si no existen).
- **Ejecución:** la suite debe poder ejecutarse con:
  - `cd backend` y luego `npm test`
- **Herramienta:** Jest con **TypeScript** vía **ts-jest**; tipos con `@types/jest`.
- **No tocar la base de datos real en pruebas:** si un test implica acceso a datos, **mockear** el **Prisma Client** (patrón recomendado en la guía de Prisma sobre testing con Jest). Referencia: [https://www.prisma.io/blog/testing-series-1-8eRB5p0Y8o#mock-prisma-client](https://www.prisma.io/blog/testing-series-1-8eRB5p0Y8o#mock-prisma-client).

### Código y flujo a considerar (fuente de verdad)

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

### Documentación Gherkin previa a los tests (obligatoria)

Antes de escribir o consolidar el código de test, generar **un fichero Markdown por test** (o por archivo de test, según criterio de granularidad, pero con correspondencia 1:1 con lo que luego nombres `*.test.ts`) con la definición en Gherkin.

- **Directorio:** `backend/src/tests/`
- **Nomenclatura de fichero:** `nombre-test-definición.md`  
  - Donde `nombre-test` es el **mismo identificador** que se usará en el `.test.ts` (p. ej. `valida-payload-basico-definición.md` emparejado con `valida-payload-basico.test.ts`).
- **Formato exacto del contenido (Feature / Scenario con Given-When-Then, tabulación o espaciado claro y legible):**

```gherkin
Feature: [Título de la funcionalidad]

	Scenario: [Nombre del escenario]
		Given [precondición]
		When [acción]
		Then [resultado esperado]
```

- Cada escenario debe ser **claro, conciso, ejecutable por un tester manual** sin ambigüedad (entradas concretas, precondición explícita, resultado observable).

### Estilo de implementación (cuando se pase a código)

- **Estructura AAA (Arrange–Act–Assert)** en cada test.  
- **Nombres de test:** cortos y descriptivos (`it('rechaza email sin @', ...)`, etc.).  
- **Reutilizar helpers** (ej. fábricas de `candidateData` mínimo válido, `buildEducationRow`, `mockPrismaCreate` compartido) en el mismo directorio o `tests/helpers` **solo si no viola el lineamiento de “usar el codebase existente” y no añade dependencias**.  
- **Evitar duplicidad** entre familias A y B: validación probarse en A; B solo mockear y verificar orquestación y side-effects hacia el mock.

### Artefacto final: tabla resumen

- Tras la ejecución (o al preparar el entregable de documentación), generar en **`backend/src/tests/`** un fichero Markdown:
  - Nombre: `tests-unitarios-YYYYMMDDThhmmssZ.md` (o timestamp local con el mismo criterio en el proyecto) — es decir: **`tests-unitarios` + timestamp + `.md`**.  
- Contenido: **tabla Markdown** con: nombre del test, breve descripción, valores esperados, resultados obtenidos (Pasar/Fallar al ejecutar `npm test`).

### Ubicación y nomenclatura de los archivos de test

- Ruta: `backend/src/tests/`
- Patrón: `nombre-corto.test.ts` (coherente con los Gherkin `nombre-corto-definición.md`).

### Criterio de aceptación

- Cobertura de **dos familias** (recepción/validación vs. guardado con mocks) con mínimo **1 happy + ≥2 no-happy/edge** por familia, según sección “Alcance funcional”.  
- **Sin** alteración de datos reales en base de datos.  
- `npm test` en `backend` termina correctamente con la suite añadida.  
- Documentación Gherkin y tabla resumen presentes en `backend/src/tests` con la nomenclatura acordada.

---

### Nota práctica (para quien ejecute el prompt en este repo)

- Si Jest aún no está configurado con **ts-jest** (no hay `jest.config` visible en el árbol del backend en el snapshot actual), la configuración debe añadirse **solo** con `jest` + `ts-jest` ya listados, sin ampliar el stack (por ejemplo `ts-jest` en `transform` y `testMatch` apuntando a `**/*.test.ts` bajo `src/tests` o la ruta que se elija de forma coherente).

---

Si quieres que en **Agent mode** deje creados los Gherkin, el `jest.config` y los `.test.ts` en el repositorio, indícalo y se puede materializar el prompt sobre el tree actual.

---

**User**

Genera una skill de proyecto con con este prompt exacto que has generado para que yo lo pueda ejecutar cuando quiera.

---

**Cursor**

Revisando la guía de creación de skills y el formato requerido para el nuevo skill.



Creando el skill en `~/.cursor/skills/` (no en `skills-cursor`, reservado por Cursor) e incrustando el prompt completo.



Creando el directorio y el `SKILL.md` con el prompt completo.


## Ubicación

`C:\Users\IsaacMani\Cursor\AI4DEVS-LIDR\Modulo7_AI4Devs-tdd-202602-RO\AI4Devs-tdd-202602-RO-IMV\.cursor\skills\tdd-candidatos-backend-jest\SKILL.md\SKILL.md`

## Contenido

- **Frontmatter** con `name: tdd-candidatos-backend-jest` y `description` para que el agente sepa cuándo aplicarla.
- Cuerpo con el **mismo prompt** que te redacté (secciones *Contexto y rol*, *Restricciones*, *Código fuente de verdad*, *Dos familias*, *Gherkin*, *Estilo*, *Tabla resumen*, *Criterios*, *Nota Jest/ts-jest*), precedido de una sola instrucción: ejecutar la tarea **en su totalidad**.

## Cómo usarla

1. En **Cursor → Settings → Rules, Skills, Subagents** (o el apartado de Skills de tu versión), asegúrate de que las skills de usuario estén activadas y que aparezca esta skill.
2. En el chat, puedes decir por ejemplo: *“Usa la skill tdd-candidatos-backend-jest”* o *“Ejecuta el prompt TDD de candidatos”* (la descripción incluye esas palabras clave).

Si en tu Cursor las skills se listan por nombre, busca **tdd-candidatos-backend-jest**. Si no la ves, reinicia Cursor o revisa que la ruta `~/.cursor/skills/` esté en la documentación de tu versión.





---

# Skill execution: tdd-candidatos-backend-jest 

**User**

/tdd-candidatos-backend-jest 

---

**Cursor**

Ejecutando la skill TDD: corriendo `npm test` en `backend` y generando el informe en el chat y en un fichero nuevo bajo `backend/src/tests/`.



Creando el informe obligatorio en disco con timestamp UTC único.



## Informe TDD (`npm test` en `backend`)

### Resumen

| Métrica | Valor |
|--------|-------|
| **Total de tests** | 13 |
| **SUCCESS** | 11 |
| **ERROR** | 2 |
| **Código de salida** | **1** |

Jest: 2 suites fallidas, ~13.7 s.

### Tabla obligatoria (cada `it`)

| Feature | Test | Estado | Nota (ERROR) |
|---------|------|--------|----------------|
| `validateCandidateData` | acepta candidato mínimo válido sin teléfono ni colecciones | SUCCESS | |
| `validateCandidateData` | omite validación obligatoria cuando viene id (edición) | SUCCESS | |
| `validateCandidateData` | rechaza email sin formato válido | SUCCESS | |
| `validateCandidateData` | acepta email con espacios extremos tras normalizar | ERROR | Lanza `Invalid email` (no acepta el email con espacios como el test espera). |
| `validateCandidateData` | rechaza nombre con dígitos | SUCCESS | |
| `validateCandidateData` | normaliza teléfono móvil con prefijo +34 | SUCCESS | |
| `validateCandidateData` | rechaza teléfono que no es móvil español válido | SUCCESS | |
| `validateCandidateData` | filtra filas de educación vacías y valida el resto | SUCCESS | |
| `addCandidate con Prisma mockeado` | guarda candidato mínimo y solo invoca candidate.create | SUCCESS | |
| `addCandidate con Prisma mockeado` | mapea P2002 a mensaje de email duplicado | SUCCESS | |
| `addCandidate con Prisma mockeado` | propaga error genérico de candidate.create | SUCCESS | |
| `addCandidate con Prisma mockeado` | tras crear candidato, persiste educación con candidateId devuelto | SUCCESS | |
| `addCandidate con Prisma mockeado` | no trata P2002 de education.create como email duplicado | ERROR | El mensaje recibido sigue siendo *The email already exists in the database*. |

### Informe en disco

Fichero nuevo (misma información): `backend/src/tests/tests-unitarios-20260424T211011Z.md`.

![Captura ejecución manual](backend_tests_execution_cli_screenshot.jpeg "Captura ejecución manual")

---

**Nota de alcance (skill):** solo se puede editar bajo `backend/src/tests/`; no se ha tocado `validator.ts` ni `candidateService.ts`. Los dos ERROR reflejan diferencias entre lo que los tests exigen y el comportamiento actual de aplicación (email con espacios; tratamiento de `P2002` en `education.create`). Si quieres suite en verde cambiando producto, habría que hacerlo **fuera** de esta skill (con tu autorización explícita en otro mensaje). Si prefieres alinear **solo** expectativas en tests dentro del perímetro permitido, dímelo y lo planteamos con cuidado para no vaciar el valor del TDD.