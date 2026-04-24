# Definición Gherkin — validacion-candidato.test.ts



```gherkin

Feature: Recepción y validación de datos de candidato (validateCandidateData / normalizeCandidatePhone)



	Scenario: Acepta un candidato mínimo válido sin teléfono ni colecciones

		Given un objeto payload con firstName "María", lastName "García-López" y email "maria.garcia@example.com"

		When se invoca validateCandidateData con ese objeto

		Then no se lanza error



	Scenario: Omite validaciones obligatorias cuando el payload incluye id (edición)

		Given un objeto payload con id 1, firstName vacío y email "no-es-email"

		When se invoca validateCandidateData con ese objeto

		Then no se lanza error



	Scenario: Rechaza email sin formato válido

		Given un objeto payload con nombres válidos y email "sinarroba.com"

		When se invoca validateCandidateData con ese objeto

		Then se lanza error con mensaje "Invalid email"



	Scenario: Rechaza nombre con caracteres no permitidos (dígitos)

		Given un objeto payload con firstName "Juan2", lastName "Pérez" y email "juan@example.com"

		When se invoca validateCandidateData con ese objeto

		Then se lanza error con mensaje "Invalid name"



	Scenario: Normaliza teléfono móvil español con prefijo +34 y espacios

		Given un objeto payload válido con phone "+34 612 345 678"

		When se invoca validateCandidateData con ese objeto

		Then no se lanza error y el campo phone del objeto queda en "612345678"



	Scenario: Rechaza teléfono que no cumple patrón de móvil español

		Given un objeto payload válido con phone "512345678"

		When se invoca validateCandidateData con ese objeto

		Then se lanza error con mensaje "Invalid phone"



	Scenario: Filtra filas de educación vacías y valida la fila con datos

		Given un objeto payload válido con educations conteniendo una fila totalmente vacía y otra con institution "Universidad", title "Grado", startDate "2020-01-01" y endDate "2024-06-30"

		When se invoca validateCandidateData con ese objeto

		Then no se lanza error y educations queda con un solo elemento



	Scenario: Acepta email con espacios extremos tras normalizar

		Given un objeto payload con firstName "María", lastName "García-López" y email "  maria.garcia@example.com  " (espacios al inicio y al final)

		When se invoca validateCandidateData con ese objeto

		Then no se lanza error y el campo email del objeto queda en "maria.garcia@example.com"

```



