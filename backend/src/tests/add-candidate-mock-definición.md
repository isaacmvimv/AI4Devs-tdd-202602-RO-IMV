# Definición Gherkin — add-candidate-mock.test.ts

```gherkin
Feature: Orquestación de inserción de candidato con persistencia Prisma mockeada (addCandidate)

	Scenario: Guarda candidato mínimo y solo invoca creación de candidato
		Given Prisma mockeado con candidate.create que resuelve a un registro con id 42
		When se llama addCandidate con firstName "Ana", lastName "Ruiz" y email "ana@example.com"
		Then candidate.create se ejecuta una vez y no se llama education.create

	Scenario: Mapea error P2002 al mensaje de email duplicado
		Given Prisma mockeado con candidate.create que rechaza con código "P2002"
		When se llama addCandidate con datos válidos mínimos
		Then la promesa rechaza con mensaje "The email already exists in the database"

	Scenario: Propaga error genérico de candidate.create
		Given Prisma mockeado con candidate.create que rechaza con Error "connection reset"
		When se llama addCandidate con datos válidos mínimos
		Then la promesa rechaza con mensaje "connection reset"

	Scenario: Tras crear candidato, persiste cada educación enlazada al id devuelto
		Given Prisma mockeado con candidate.create que resuelve id 42 y education.create que resuelve
		When se llama addCandidate con datos válidos y una educación institution "UB", title "Informática", startDate "2018-09-01", endDate "2022-06-30"
		Then education.create se ejecuta una vez con candidateId 42

	Scenario: P2002 en education.create no se expresa como email duplicado
		Given Prisma mockeado con candidate.create que resuelve id 42 y education.create que rechaza con código "P2002"
		When se llama addCandidate con datos válidos mínimos y una educación institution "UB", title "Informática", startDate "2018-09-01", endDate "2022-06-30"
		Then la promesa rechaza y el mensaje de error no coincide con el de email duplicado en base de datos
```
