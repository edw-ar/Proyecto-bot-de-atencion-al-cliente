## Requisitos

- Node.js 20 o superior (probado con Node.js 22). Se comprueba con `node -v`. Este puede instalarse en un entorno virtual dentro de la carpeta del proyecto o de forma global.
- npm (viene con Node.js).
- Una cuenta de WhatsApp para pruebas que se pueda vincular como dispositivo (se recomienda un número que no sea personal).
- Conexión a Internet.
- Una clave de licencia y la dirección del servidor de licencias para el núcleo del bot [indicar cómo se obtienen].

## Instalación

1. Descargar o clonar el repositorio y abrir una terminal en la carpeta del proyecto (donde está `package.json`).
2. Instalar las dependencias:

```
npm install
```

## Configuración

1. Copiar la plantilla de variables de entorno:

```
cp .env.example .env
```

En Windows (PowerShell): `copy .env.example .env`

2. Abrir `.env` y completar los valores:

`LICENSE_KEY` | Clave de licencia del núcleo del bot
`LICENSE_SERVER_URL` | Dirección del servidor que verifica la licencia
`OWNER_JID` | Identificador de WhatsApp del responsable del bot (formato `numero@s.whatsapp.net`, por ejemplo `51999999999@s.whatsapp.net`) |

El archivo `.env` no se sube al repositorio.


## Ejecución

1. Iniciar el bot:

```
npm start
```

2. La primera vez aparecerá un código QR en la terminal. En el celular: WhatsApp -> Dispositivos vinculados -> Vincular un dispositivo y escanear el QR.
3. Cuando la terminal indique que el bot está conectado, escribir desde otro número de WhatsApp al número vinculado (el bot atiende solo chats privados, no grupos).
4. Enviar `hola` o `menu` para ver el menú.

La sesión de WhatsApp queda guardada en la carpeta `.baileys_auth_info/`, así que no hace falta escanear el QR cada vez. Para cerrar la sesión, hay que desvincular el dispositivo desde WhatsApp y borrar esa carpeta.

### Ejemplo de prueba

1. Escribir `hola`.
2. Elegir `1` (solicitud de atención).
3. Responder con un nombre ficticio, un DNI de 8 dígitos (por ejemplo `12345678`), un teléfono (por ejemplo `987654321`), el servicio y un motivo general.
4. El bot responde con un código `SAL-xxxxxx`.
5. Elegir `2` y enviar el código y el DNI para consultar el estado.

## Pruebas automatizadas

Estas pruebas no necesitan WhatsApp, `.env` ni licencia: usan un socket simulado y una copia temporal de `plugins/`, por lo que no modifican los datos reales.

## Requisitos

- Node.js 20 o superior (probado con Node.js 22). Se comprueba con `node -v`. Este puede instalarse en un entorno virtual dentro de la carpeta del proyecto o de forma global.
- npm (viene con Node.js).

```
node --test
```

Resultado esperado: 11 pruebas aprobadas y 0 fallidas.

Para ver el detalle de cada prueba:

```
node --test --test-reporter=spec
```

También se puede revisar la sintaxis del código con:

```
npm run check
```