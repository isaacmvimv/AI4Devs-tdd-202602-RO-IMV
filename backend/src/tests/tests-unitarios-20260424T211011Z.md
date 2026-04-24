# Informe de ejecución — tests unitarios (candidatos)

**Comando:** `npm test` (directorio `backend`)  
**Fecha/hora (UTC):** 2026-04-24T21:10:11Z  
**Rama:** `tests-IMV` · **Commit:** `11dd590`

## Resumen

| Métrica | Valor |
|---------|--------|
| Test suites | 2 |
| Tests totales | 13 |
| SUCCESS | 11 |
| ERROR | 2 |
| Código de salida `npm test` | 1 |

## Tabla de resultados (por `it`)

| Feature (`describe`) | Test (`it`) | Estado | Nota (ERROR) |
|----------------------|-------------|--------|----------------|
| validateCandidateData | acepta candidato mínimo válido sin teléfono ni colecciones | SUCCESS | |
| validateCandidateData | omite validación obligatoria cuando viene id (edición) | SUCCESS | |
| validateCandidateData | rechaza email sin formato válido | SUCCESS | |
| validateCandidateData | acepta email con espacios extremos tras normalizar | **ERROR** | `Invalid email` — la implementación no normaliza el email con espacios según definición PO. |
| validateCandidateData | rechaza nombre con dígitos | SUCCESS | |
| validateCandidateData | normaliza teléfono móvil con prefijo +34 | SUCCESS | |
| validateCandidateData | rechaza teléfono que no es móvil español válido | SUCCESS | |
| validateCandidateData | filtra filas de educación vacías y valida el resto | SUCCESS | |
| addCandidate con Prisma mockeado | guarda candidato mínimo y solo invoca candidate.create | SUCCESS | |
| addCandidate con Prisma mockeado | mapea P2002 a mensaje de email duplicado | SUCCESS | |
| addCandidate con Prisma mockeado | propaga error genérico de candidate.create | SUCCESS | |
| addCandidate con Prisma mockeado | tras crear candidato, persiste educación con candidateId devuelto | SUCCESS | |
| addCandidate con Prisma mockeado | no trata P2002 de education.create como email duplicado | **ERROR** | Mensaje recibido *The email already exists in the database*; según PO no debería tratarse como duplicado de email en este caso. |
