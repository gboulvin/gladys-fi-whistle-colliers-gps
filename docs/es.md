# Fi / Whistle (colliers GPS)

Sigue los collares GPS de tus perros (Fi / Whistle) en Gladys: ubicación, presencia en casa y batería.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Fi / Whistle (colliers GPS)** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración** e introduce el correo y la contraseña de tu cuenta de la app Whistle / Fi (los datos vienen de la nube de Whistle, hace falta conexión a internet). Opcionalmente indica la latitud y longitud de tu hogar y un radio en metros: un perro más cerca se considera en casa. Ajusta el umbral de batería baja y el intervalo de actualización (mínimo un minuto), guarda y pulsa **Probar la conexión**.

## Uso

Lanza un **escaneo** en Gladys: se encuentra un dispositivo por perro. Cada uno tiene tres funciones: batería del collar (%), en casa (presencia, requiere la posición del hogar) y posición GPS (texto `latitud, longitud`). Los valores se actualizan en el intervalo elegido.

## Escenas y paneles

**Disparadores**: _Perro salió de casa_, _Perro llegó a casa_ y _Batería del collar baja_ (una vez por cambio, nunca en la primera lectura tras un arranque; variables `dog_name` y, en el último, `battery`).

**Acciones**: _Actualizar los perros ahora_ (salida `dogs`) y _Comprobar un perro_ (salidas `at_home`, `battery`, `distance` en metros).

**Widget** _Perros_: dónde está cada perro y su batería, con un botón de actualizar.

## Conviene saber

La integración usa la API web privada de la app Whistle, no documentada y que puede cambiar sin aviso. La contraseña la guarda Gladys y nunca se escribe en los logs. Solo se usa la nube: no hay modo local.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/issues).
