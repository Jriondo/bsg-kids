# Instalar BSG KIDS

Hazlo desde un computador, con la cuenta de Google que será dueña de los datos.

1. Crea una hoja de cálculo nueva en https://sheets.new y ponle nombre, por ejemplo "BSG KIDS". Usa una hoja nueva, no la de otra app.
2. En la hoja, abre **Extensiones > Apps Script**.
3. En el archivo `Código.gs`, borra lo que haya y pega todo el contenido de `Codigo.gs`.
4. Pulsa **+ > HTML**, escribe el nombre `Index` (con I mayúscula, sin ".html"), borra lo que haya y pega todo el contenido de `Index.html`.
5. Guarda. En **Configuración del proyecto** (el engranaje), revisa que la zona horaria sea la de tu país.
6. Vuelve a la hoja y recárgala. Aparece el menú **BSG KIDS**: elige **Instalar o recuperar administrador**.
7. Google pedirá permiso. Como la app es tuya y Google no la ha revisado, verás una advertencia: elige **Configuración avanzada > Ir al proyecto** y acepta. Si después no ves la clave, repite el paso 6.
8. Anota el usuario `admin` y la clave temporal. Las copias de seguridad quedan activadas.
9. En Apps Script, pulsa **Implementar > Nueva implementación > Aplicación web**. En "Ejecutar como" elige **Yo**; en "Quién tiene acceso", **Cualquier persona**.
10. Pulsa **Implementar** y copia la dirección que termina en `/exec`. Ese es el enlace de la app para todo el equipo.

"Cualquier persona" permite abrir la pantalla de entrada; para ver datos hace falta usuario y clave.

## Primeros pasos en la app

1. Entra como `admin` y crea tu propia clave.
2. En **Ajustes**, revisa el indicativo del país, el saludo por WhatsApp, las funciones del equipo y el día de siempre de la clase, que viene en domingo. Cada mes la app pregunta en **Esta semana** qué días se reúnen y crea las fechas. Ahí mismo puedes cambiar o cancelar una clase; la app pide el motivo y una clase cancelada no cuenta como falta. En **Apariencia** eliges los colores, el fondo y los emojis.
3. En **Cursos y equipo** ya están Moisés, Samuel, Josué y Timoteo. Toca **Editar** en cada uno y pon qué edades recibe; mientras no las tenga, la app no puede ubicar a los niños sola. Después crea los usuarios:
   - **Coordinador:** ve todos los cursos, los niños y los informes. Organiza las clases y el equipo del día, pasa lista, inscribe y anota si todos cumplieron o si hubo un cambio. No maneja usuarios, cursos, ajustes, copias ni historial, ni elimina fichas.
   - **Maestros:** ven a los niños de sus cursos y hablan con las familias.
   - **Asistente:** solo pasa la lista de sus cursos y anota quién trae y quién recoge. No inscribe niños ni ve teléfonos, direcciones o seguimientos.
   - **Administrador general:** ve y cambia todo.

   Un maestro o asistente puede tener varios cursos. Cada curso tiene su color, que no se repite, y su dibujo; en **Editar** puedes cambiar el color o poner una foto. Cada vez que alguien entra o sale de un curso queda en **Cambios de maestro**.

   También pueden registrarse por su cuenta con **Crear mi cuenta**; no entran hasta que el administrador los acepte. Al registrarse ponen su foto.
4. En **Niños**, inscribe a cada uno, o usa **Subir listado** para subir muchos desde un Excel (Nombre completo y Celular del acudiente; también lee Sexo, Fecha de nacimiento o Edad, Acudiente, Dirección, Alergias, Curso y Quién recoge). Al poner la fecha de nacimiento, la app elige el grupo de su edad (si hay varios, el que tenga menos niños) y quien inscribe puede cambiarlo. Cuando un niño cumple años y le toca otro curso, la app lo avisa y no lo mueve sola. Los hermanos pueden tener el mismo celular: no salen como repetidos.
5. En **Pasar lista**, toca **Asistió** y elige quién trajo al niño. Sale un **código de 6 cifras** para esa persona. Al salir toca **Entregar**, pide el código y confirma quién recoge: debe ser la misma persona. Sin el código solo se entrega a la mamá o al papá **registrados en la ficha**; queda en el historial. Si es otra persona, quien recibió al niño o el administrador puede consultar el código en **Asistió > Ver el código otra vez**. Si viene otra, la app avisa y pide escribir quién lo autorizó; queda en el historial y en los informes. Todo se guarda con la hora y quién del equipo lo recibió y lo entregó. Una entrega solo la corrige el administrador.

   **Días y horarios:** en **Ajustes > Días de clase y horarios** marca cada día (por ejemplo, domingos de 7 a 9 y de 9 a 11, y jueves de 7 a 9 de la noche). Si un día tiene un solo horario, la app no pregunta nada. Si una fecha suelta es distinta, cámbiala en **Pasar lista > Editar**. Cuando hay dos horarios: No hace falta saber antes a cuál viene cada niño: la lista es una sola y, al marcar **Asistió**, la app propone el horario según la hora: el segundo, desde que empieza. La falta es por día, no por horario. El equipo se asigna por horario.

    Cuando pasa el día, solo el administrador o un coordinador puede corregirla, y quien no se marcó queda en **Faltaron**. Si no se marcó a nadie, la app entiende que no se pasó lista.
   **Clase (cronograma):** en **Clase** se ve cada mes con sus fechas. El administrador o un coordinador crea las fechas con **Programar fechas**. En cada fecha se elige el coordinador general, y en cada curso se elige quién da la clase (uno por horario si hay varios), el tema, el versículo y las actividades. Dentro de cada fecha está también el **Equipo del día**. Lo de cada uno le sale en **Esta semana**. Los maestros escriben los de sus cursos y los asistentes solo los ven. Cuando la clase pasa, su tema y sus actividades ya no se pueden cambiar, solo ver. **Descargar cronograma** hace un PDF del mes.

   **Actividades y material:** en **Clase**, toca **Actividades** en el curso (o **Material** en **Pasar lista**) para subir archivos PDF o Word (hasta 10 MB cada uno) y enlaces de video. Cada maestro sube y ve el de sus cursos; el asistente solo lo ve. Con **Mostrarlo en todas las clases del curso** sirve para siempre. Los archivos quedan en la carpeta privada **Material de apoyo de BSG KIDS** de tu Google Drive y ocupan espacio de esa cuenta; las copias de seguridad de la noche no los incluyen. No cambies ni borres nada desde esa carpeta: hazlo en la app.
6. En **Clase**, dentro de cada fecha, abre **Equipo del día** y elige quién hace cada función: bienvenida, alabanza, manualidades, juegos, refrigerio y entrega de niños. Quién enseña la historia bíblica se elige en cada curso, en **Preparar clase**. Se edita hasta el día anterior; el día de la clase se usa **Generar cambio** y **¿Se cumplieron?**. Ahí se anota si cumplieron el coordinador general, los maestros, los asistentes de los cursos y el equipo del día; solo se puede ese mismo día.
7. En **Niños > Buscar repetidos** (solo el administrador) se unen fichas repetidas. Unir no se puede deshacer.
8. En **Informes** (administrador y coordinadores) hay informe general, por mes y por día de clase, de todos los cursos o de uno, en PDF y Excel.

## Usarla en el celular

El enlace para todo el equipo es **https://bsg-kids.github.io**.

- **Android:** ábrelo en **Chrome**, toca **Descargar la app (APK)**, ábrela desde las descargas y toca **Instalar**.
- **iPhone:** ábrelo en **Safari**, toca **Compartir** y elige **Agregar a inicio**.

Si el enlace llega por WhatsApp, ábrelo en Chrome o Safari antes de instalar. Hace falta internet.

## Cuidado de los datos

- Son datos de menores de edad, y las alergias son datos de salud. Pide al acudiente su autorización antes de inscribir y guarda la constancia. La app no la registra.
- De los niños no se guardan fotos: cada uno sale con un dibujo de un animal. Solo el equipo tiene foto.
- Todo el equipo, también los asistentes, ve las alergias y quién puede recoger a los niños de su lista, para cuidarlo ese día.
- No compartas la hoja de cálculo ni la carpeta de copias: quien las abra ve los datos de todos. Comparte solo el enlace de la app.
- No cambies los títulos ni el orden de las columnas en la hoja.
- La app hace una copia cada noche en la carpeta **Copias de seguridad de BSG KIDS** del Google Drive de quien la instaló, y conserva las últimas 30. Si se detienen, la app avisa.
- Para recuperar información: primero prueba **Archivo > Historial de versiones** en la hoja. Si no basta, abre la copia que necesitas, copia el contenido de la pestaña dañada y pégalo desde la celda A1 en la pestaña del mismo nombre de la hoja original.
- **Eliminar ficha** (solo el administrador) borra al niño, su asistencia y sus seguimientos. En **Ajustes > Historial de cambios** queda su nombre y quién lo eliminó. Las copias de seguridad lo conservan hasta que se reemplazan; si una familia pide borrar sus datos, borra también esas copias.
- Si olvidas la clave de `admin`, repite el paso 6.
