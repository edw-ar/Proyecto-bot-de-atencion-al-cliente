// Pruebas automatizadas del plugin SALUD-BOT.
// Ejecutar desde la raíz del proyecto: node --test pruebas/
// Usan un socket de Baileys simulado y una copia temporal de plugins/, así que
// no envían mensajes a números reales ni modifican plugins/db/salud-data.json.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const RAIZ = fs.mkdtempSync(path.join(os.tmpdir(), 'salud-bot-'));
fs.cpSync(path.join(__dirname, '..', 'plugins'), path.join(RAIZ, 'plugins'), { recursive: true });
const DATA = path.join(RAIZ, 'plugins', 'db', 'salud-data.json');
const plugin = require(path.join(RAIZ, 'plugins', 'Listeners', 'salud.js'));

// Silencia los avisos esperados (imágenes y Excel no disponibles en la copia temporal).
console.log = console.warn = console.error = () => {};

const CHAT_A = '51900000001@s.whatsapp.net';
const CHAT_B = '51900000002@s.whatsapp.net';

async function nuevoBot() {
  fs.writeFileSync(DATA, JSON.stringify({ sessions: {}, requests: {} }));
  const manejadores = [];
  const enviados = [];
  const sock = {
    ev: { on: (_evento, fn) => manejadores.push(fn) },
    sendMessage: async (jid, contenido) => enviados.push({ jid, texto: contenido.text || contenido.caption || '' })
  };
  await plugin.onLoad(sock);
  const decir = async (jid, texto, extra = {}) => {
    enviados.length = 0;
    for (const fn of manejadores) {
      await fn({ type: 'notify', messages: [{ key: { remoteJid: jid, fromMe: false, ...extra.key }, message: { conversation: texto } }] });
    }
    return enviados.map(e => e.texto).join('\n');
  };
  const datos = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
  return { decir, datos, enviados };
}

async function registrarSolicitud(bot, jid = CHAT_A, dni = '12345678') {
  let r = '';
  for (const t of ['hola', '1', 'Ana Prueba', dni, '987654321', '1', 'Consulta general']) r = await bot.decir(jid, t);
  return r;
}

test('PT-01 registra una solicitud de atención con datos válidos', async () => {
  const bot = await nuevoBot();
  const r = await registrarSolicitud(bot);
  const solicitudes = Object.values(bot.datos().requests);
  assert.equal(solicitudes.length, 1);
  assert.match(solicitudes[0].code, /^SAL-\d{6}$/);
  assert.equal(solicitudes[0].status, 'PENDIENTE DE REVISIÓN');
  assert.equal(solicitudes[0].service, 'Medicina general');
  assert.match(r, /SOLICITUD DE ATENCIÓN REGISTRADA/);
  assert.ok(r.includes(solicitudes[0].code));
});

test('PT-02 rechaza un DNI de 7 dígitos y no avanza de paso', async () => {
  const bot = await nuevoBot();
  for (const t of ['hola', '1', 'Ana Prueba']) await bot.decir(CHAT_A, t);
  const r = await bot.decir(CHAT_A, '1234567');
  assert.match(r, /exactamente 8 dígitos/);
  assert.equal(bot.datos().sessions[CHAT_A].step, 'request_dni');
  assert.equal(Object.keys(bot.datos().requests).length, 0);
});

test('PT-03 no permite una segunda solicitud activa con el mismo DNI desde el mismo chat', async () => {
  const bot = await nuevoBot();
  await registrarSolicitud(bot, CHAT_A);
  for (const t of ['1', 'Ana Prueba']) await bot.decir(CHAT_A, t);
  const r = await bot.decir(CHAT_A, '12345678');
  assert.match(r, /Ya tienes una solicitud/);
  assert.equal(Object.keys(bot.datos().requests).length, 1);
});

test('PT-04 consulta el estado con código y DNI correctos desde el chat propietario', async () => {
  const bot = await nuevoBot();
  await registrarSolicitud(bot, CHAT_A);
  const codigo = Object.keys(bot.datos().requests)[0];
  await bot.decir(CHAT_A, '2');
  await bot.decir(CHAT_A, codigo);
  const r = await bot.decir(CHAT_A, '12345678');
  assert.match(r, /SOLICITUD ENCONTRADA/);
  assert.match(r, /PENDIENTE DE REVISIÓN/);
});

test('PT-05 no revela la solicitud con DNI incorrecto ni desde otro chat', async () => {
  const bot = await nuevoBot();
  await registrarSolicitud(bot, CHAT_A);
  const codigo = Object.keys(bot.datos().requests)[0];
  await bot.decir(CHAT_A, '2'); await bot.decir(CHAT_A, codigo);
  assert.match(await bot.decir(CHAT_A, '87654321'), /No encontré una solicitud/);
  await bot.decir(CHAT_B, 'hola'); await bot.decir(CHAT_B, '2'); await bot.decir(CHAT_B, codigo);
  assert.match(await bot.decir(CHAT_B, '12345678'), /No encontré una solicitud/);
});

test('PT-06 la solicitud de cita queda pendiente de confirmación y no se presenta como cita confirmada', async () => {
  const bot = await nuevoBot();
  let r = '';
  for (const t of ['hola', '3', 'Ana Prueba', '12345678', '987654321', '2', '25/11/2026', 'Control']) r = await bot.decir(CHAT_A, t);
  const cita = Object.values(bot.datos().requests)[0];
  assert.equal(cita.type, 'cita');
  assert.equal(cita.status, 'PENDIENTE DE CONFIRMACIÓN');
  assert.equal(cita.requestedDate, '25/11/2026');
  assert.match(r, /todavía no es una cita confirmada/);
});

test('PT-07 responde con aviso ante una opción inválida del menú', async () => {
  const bot = await nuevoBot();
  await bot.decir(CHAT_A, 'hola');
  assert.match(await bot.decir(CHAT_A, '9'), /No reconocí esa opción/);
  assert.equal(bot.datos().sessions[CHAT_A].step, 'menu');
});

test('PT-08 el comando "emergencia" muestra el aviso sin cambiar el paso de la conversación', async () => {
  const bot = await nuevoBot();
  for (const t of ['hola', '1', 'Ana Prueba']) await bot.decir(CHAT_A, t);
  assert.match(await bot.decir(CHAT_A, 'emergencia'), /emergencia médica/);
  assert.equal(bot.datos().sessions[CHAT_A].step, 'request_dni');
});

test('PT-09 la opción 6 cierra la conversación, borra la sesión y conserva las solicitudes', async () => {
  const bot = await nuevoBot();
  await registrarSolicitud(bot, CHAT_A);
  const r = await bot.decir(CHAT_A, '6');
  assert.match(r, /finalizado esta conversación/);
  assert.equal(bot.datos().sessions[CHAT_A], undefined);
  assert.equal(Object.keys(bot.datos().requests).length, 1);
});

test('PT-10 ignora mensajes de grupos y mensajes propios', async () => {
  const bot = await nuevoBot();
  assert.equal(await bot.decir('120363000000000000@g.us', 'hola'), '');
  assert.equal(await bot.decir(CHAT_A, 'hola', { key: { fromMe: true } }), '');
  assert.deepEqual(bot.datos().sessions, {});
});

test('PT-11 la respuesta de consulta de estado no incluye el DNI ni el teléfono completos', async () => {
  const bot = await nuevoBot();
  await registrarSolicitud(bot, CHAT_A);
  const codigo = Object.keys(bot.datos().requests)[0];
  await bot.decir(CHAT_A, '2'); await bot.decir(CHAT_A, codigo);
  const r = await bot.decir(CHAT_A, '12345678');
  assert.ok(!r.includes('12345678'));
  assert.ok(!r.includes('987654321'));
});

test('PT-12 debería rechazar el mismo DNI registrado desde otro chat (limitación conocida)', { todo: 'solo se compara DNI dentro del mismo chat' }, async () => {
  const bot = await nuevoBot();
  await registrarSolicitud(bot, CHAT_A);
  for (const t of ['hola', '1', 'Otra Persona']) await bot.decir(CHAT_B, t);
  const r = await bot.decir(CHAT_B, '12345678');
  assert.match(r, /Ya tienes una solicitud|ya tiene/i);
});
