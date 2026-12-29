# BSG KIDS

App para una escuela de niños, en Google Apps Script: inscripción con acudiente, alergias y quién recoge; cursos por edad; asistencia, equipo del día, contacto con las familias e informes. `Codigo.gs` es el servidor e `Index.html`, la pantalla. La instalación está en `GUIA.md`.

Cada cambio en `main` corre las pruebas (`bash pruebas/todas.sh`) y, si pasan, se publica en el mismo enlace. Necesita tres secretos del repositorio: `CLASPRC_JSON`, `SCRIPT_ID` y `DEPLOYMENT_ID`. Nunca se guardan en el código.

Los datos de los niños no están aquí: viven en la hoja de cálculo.
