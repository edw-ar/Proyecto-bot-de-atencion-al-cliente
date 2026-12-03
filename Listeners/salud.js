const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'db');
const CONFIG_PATH = path.join(DB_DIR, 'salud-config.json');
const DATA_PATH = path.join(DB_DIR, 'salud-data.json');
const BOT_ROOT = path.resolve(__dirname, '..', '..');
const EXCEL_PATH = path.join(BOT_ROOT, 'registro-solicitudes.xlsx');
const IMAGE_DIR = path.join(BOT_ROOT, 'imaguenes');

const DEFAULT_CONFIG = {
  enabled: true,
  privateChatsOnly: true,
  autoStartOnFirstMessage: true,
  facilityName: 'ESTABLECIMIENTO DE SALUD',
  messages: {
    welcome: {
      text: "🏥 *SISTEMA DE ATENCIÓN DE SALUD RURAL*\n\n¡Hola! Bienvenido/a al asistente virtual de {facilityName}.\n\nEstoy aquí para ayudarte con información y solicitudes de atención.\n\n*Selecciona una opción:*\n\n1️⃣ Registrar una solicitud de atención médica\n2️⃣ Consultar el estado de mi solicitud\n3️⃣ Solicitar una cita médica\n4️⃣ Consultar servicios y horarios\n5️⃣ Consultar información sobre medicamentos\n6️⃣ Finalizar atención\n\n✍️ Responde escribiendo un número del *1 al 6*."
    },
    menu: {
      text: "📋 *MENÚ DE ATENCIÓN — SALUD-BOT*\n\n1️⃣ Registrar una solicitud de atención médica\n2️⃣ Consultar el estado de mi solicitud\n3️⃣ Solicitar una cita médica\n4️⃣ Consultar servicios y horarios\n5️⃣ Consultar información sobre medicamentos\n6️⃣ Finalizar atención\n\nResponde con un número del *1 al 6*."
    },
    invalidOption: {
      text: "No reconocí esa opción. Por favor, escribe un número del *1 al 6* o escribe *menu* para volver al menú principal."
    },
    askName: { text: "📝 Para iniciar tu solicitud, escribe tus *nombres y apellidos*." },
    askDni: { text: "Escribe tu número de DNI (8 dígitos)." },
    invalidDni: { text: "El DNI debe contener exactamente 8 dígitos. Inténtalo nuevamente." },
    existingRequest: { text: "⚠️ Ya tienes una solicitud de {type} en marcha con este DNI. Estado: *{status}*. No necesitas registrar otra del mismo tipo. Para consultar el detalle, selecciona la opción 2 e ingresa tu código y DNI." },
    askPhone: { text: "Escribe un número de teléfono de contacto." },
    askService: {
      text: "¿Qué servicio necesitas?\n\n1️⃣ Medicina general\n2️⃣ Enfermería\n3️⃣ Obstetricia\n4️⃣ Odontología\n5️⃣ Otro servicio\n\nResponde del 1 al 5."
    },
    invalidService: { text: "Opción no válida. Selecciona un servicio del 1 al 5." },
    askReason: {
      text: "Describe brevemente el motivo de tu solicitud, sin incluir diagnósticos, resultados de análisis ni información clínica sensible."
    },
    requestSaved: {
      text: "✅ *Tu solicitud fue registrada en este asistente.*\n\n🎫 Código de consulta: *{code}*\nServicio solicitado: {service}\nEstado: *PENDIENTE DE REVISIÓN*\n\nGuarda tu código. Podrás consultar el estado desde la opción 2.\n\n⚠️ Este registro no confirma una cita ni sustituye la evaluación del personal de salud."
    },
    askLookupCode: { text: "🔎 Escribe tu código de consulta. Ejemplo: *SAL-123456*." },
    askLookupDni: { text: "Por seguridad, escribe el DNI de 8 dígitos que utilizaste al registrar la solicitud." },
    notFound: { text: "No encontré una solicitud que coincida con ese código y DNI. Verifica los datos o escribe *menu* para volver al menú." },
    lookupResult: {
      text: "🔎 *SOLICITUD ENCONTRADA*\n\nCódigo: *{code}*\nTipo: {type}\nServicio: {service}\nFecha de registro: {createdAt}\nEstado: *{status}*\n\n{note}"
    },
    askAppointmentName: { text: "🗓️ Para solicitar una cita, escribe tus nombres y apellidos." },
    askAppointmentDni: { text: "Escribe tu DNI (8 dígitos)." },
    askAppointmentPhone: { text: "Escribe tu teléfono de contacto." },
    askAppointmentService: {
      text: "¿Para qué servicio solicitas la cita?\n\n1️⃣ Medicina general\n2️⃣ Enfermería\n3️⃣ Obstetricia\n4️⃣ Odontología\n5️⃣ Otro servicio\n\nResponde del 1 al 5."
    },
    askAppointmentDate: { text: "Indica la fecha que prefieres (por ejemplo, 25/11/2026). La fecha queda sujeta a disponibilidad." },
    askAppointmentReason: { text: "Indica brevemente el motivo general de la cita. No envíes diagnósticos ni información clínica sensible." },
    appointmentSaved: {
      text: "🗓️ *SOLICITUD DE CITA REGISTRADA*\n\nCódigo: *{code}*\nPaciente: {name}\nServicio: {service}\nFecha solicitada: {date}\nEstado: *PENDIENTE DE CONFIRMACIÓN*\n\nEl personal del establecimiento debe confirmar la disponibilidad. Esta solicitud todavía no es una cita confirmada."
    },
    servicesInfo: {
      text: "🏥 *SERVICIOS Y HORARIOS*\n\n{servicesText}\n\nLos horarios y servicios deben ser confirmados directamente con el establecimiento. Escribe *menu* para volver."
    },
    medicinesInfo: {
      text: "💊 *INFORMACIÓN SOBRE MEDICAMENTOS*\n\n{medicinesText}\n\nLa disponibilidad puede cambiar. Confirma siempre con el personal de salud. Este bot no diagnostica ni recomienda medicamentos o dosis."
    },
    goodbye: {
      text: "Gracias por comunicarte con {facilityName}. 💚\n\nLa atención automática ha finalizado. Escribe *hola* cuando necesites iniciar una nueva consulta."
    },
    reset: { text: "Volvamos al menú principal. Elige una opción del 1 al 6." },
    emergency: {
      text: "⚠️ *Si se trata de una emergencia médica*, no esperes una respuesta de este bot. Acude inmediatamente al establecimiento de salud más cercano o contacta los servicios de emergencia de tu localidad. Este asistente no supervisa mensajes en tiempo real."
    },
    privacy: {
      text: "🔐 Comparte únicamente los datos necesarios para tu solicitud. No envíes fotografías de documentos, contraseñas, resultados médicos, diagnósticos ni información clínica sensible por este chat. La información debe ser gestionada únicamente por personal autorizado."
    }
  },
  servicesText: "• Medicina general: consultar horario en el establecimiento.\n• Enfermería: consultar horario en el establecimiento.\n• Obstetricia: consultar horario en el establecimiento.\n• Odontología: consultar disponibilidad en el establecimiento.",
  medicinesText: "Para conocer la disponibilidad actual de medicamentos, consulta directamente con el personal de farmacia del establecimiento."
};

function ensureFiles() {
  fs.mkdirSync(DB_DIR, { recursive: true });
  fs.mkdirSync(IMAGE_DIR, { recursive: true });
  if (!fs.existsSync(CONFIG_PATH)) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(DEFAULT_CONFIG, null, 2), 'utf8');
  }
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({ sessions: {}, requests: {} }, null, 2), 'utf8');
  }
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    console.error('[SALUD-BOT] No se pudo leer', path.basename(file), error.message);
    return fallback;
  }
}

function saveData(data) {
  const temp = DATA_PATH + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(temp, DATA_PATH);
}

// El JSON es la fuente principal. Excel se reconstruye tras cada alta y al iniciar.
// Una cola evita que dos escrituras simultáneas sobrescriban cambios.
let excelQueue = Promise.resolve();
async function writeExcel(data) {
  const ExcelJS = require('exceljs');
  const book = new ExcelJS.Workbook();
  book.creator = 'SALUD-BOT';
  const sheet = book.addWorksheet('Solicitudes', { views: [{ state: 'frozen', ySplit: 1 }] });
  sheet.columns = [
    { header: 'Código', key: 'code', width: 18 },
    { header: 'Tipo', key: 'type', width: 24 },
    { header: 'Nombre', key: 'name', width: 32 },
    { header: 'DNI', key: 'dni', width: 15 },
    { header: 'Teléfono', key: 'phone', width: 19 },
    { header: 'Servicio', key: 'service', width: 25 },
    { header: 'Fecha solicitada', key: 'requestedDate', width: 22 },
    { header: 'Motivo general', key: 'reason', width: 44 },
    { header: 'Estado', key: 'status', width: 29 },
    { header: 'Fecha de registro', key: 'createdAt', width: 29 },
    { header: 'Fecha de actualización', key: 'updatedAt', width: 29 }
  ];
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF146C6A' } };
  sheet.getRow(1).height = 26;
  const records = Object.values(data.requests || {}).sort((a,b) =>
    String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  for (const record of records) {
    const safe = v => { const t = String(v ?? ''); return /^[=+@\-\t\r]/.test(t) ? "'" + t : t; };
    sheet.addRow({
      code: safe(record.code), type: record.type === 'cita' ? 'Solicitud de cita' : 'Solicitud de atención',
      name: safe(record.name), dni: safe(record.dni), phone: safe(record.phone),
      service: safe(record.service), requestedDate: safe(record.requestedDate),
      reason: safe(record.reason), status: safe(record.status),
      createdAt: safe(record.createdAt), updatedAt: safe(record.updatedAt)
    });
  }
  sheet.autoFilter = { from: 'A1', to: 'K1' };
  sheet.getColumn('D').numFmt = '@';
  sheet.getColumn('E').numFmt = '@';
  const tempPath = EXCEL_PATH + '.tmp.xlsx';
  try {
    await book.xlsx.writeFile(tempPath);
    fs.renameSync(tempPath, EXCEL_PATH);
  } finally {
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
  }
}
function updateExcel() {
  const job = excelQueue.catch(() => {}).then(() => writeExcel(readJson(DATA_PATH, {requests: {}})));
  excelQueue = job;
  return job;
}

function findActiveRequest(data, dni, jid, type) {
  const inactive = new Set(['ATENDIDA', 'ATENDIDO', 'FINALIZADA', 'FINALIZADO', 'CANCELADA', 'CANCELADO', 'RECHAZADA', 'RECHAZADO', 'CERRADA', 'CERRADO']);
  return Object.values(data.requests || {}).find(r =>
    r.ownerJid === jid && digits(r.dni) === digits(dni) && r.type === type &&
    !inactive.has(normalize(r.status).toUpperCase()));
}

function mergeObjects(base, override) {
  const result = { ...base };
  for (const [key, value] of Object.entries(override || {})) {
    if (value && typeof value === 'object' && !Array.isArray(value) &&
        base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      result[key] = mergeObjects(base[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function getText(message) {
  const m = message.message || {};
  const wrapped = m.ephemeralMessage?.message ||
    m.viewOnceMessage?.message ||
    m.viewOnceMessageV2?.message || m;

  return String(
    wrapped.conversation ||
    wrapped.extendedTextMessage?.text ||
    wrapped.imageMessage?.caption ||
    wrapped.videoMessage?.caption ||
    wrapped.documentMessage?.caption ||
    wrapped.buttonsResponseMessage?.selectedButtonId ||
    wrapped.listResponseMessage?.singleSelectReply?.selectedRowId ||
    ''
  ).trim();
}

function makeCode(data) {
  let code;
  do {
    code = 'SAL-' + Math.floor(100000 + Math.random() * 900000);
  } while (data.requests[code]);
  return code;
}

function replaceVars(text, vars = {}) {
  return String(text || '').replace(/\{([a-zA-Z]+)\}/g, (_, key) => String(vars[key] ?? ''));
}

async function sendMessage(sock, jid, config, key, vars = {}) {
  const entry = config.messages?.[key] || DEFAULT_CONFIG.messages[key] || { text: key };
  const text = replaceVars(entry.text, {
    facilityName: config.facilityName || DEFAULT_CONFIG.facilityName,
    servicesText: config.servicesText || DEFAULT_CONFIG.servicesText,
    medicinesText: config.medicinesText || DEFAULT_CONFIG.medicinesText,
    ...vars
  });
  // Opcional: cada mensaje puede incluir un archivo relativo a /imaguenes.
  const image = typeof entry.image === 'string' ? entry.image.trim() : '';
  if (image) {
    const full = path.resolve(BOT_ROOT, image);
    const allowed = full.startsWith(IMAGE_DIR + path.sep) && /\.(png|jpe?g|webp)$/i.test(full);
    if (allowed && fs.existsSync(full) && fs.statSync(full).isFile()) {
      await sock.sendMessage(jid, { image: fs.readFileSync(full), caption: text });
      return;
    }
    console.warn('[SALUD-BOT] Imagen no disponible o ruta no permitida:', key);
  }
  await sock.sendMessage(jid, { text });
}

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

function normalize(value) {
  return String(value || '').trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function isDni(value) {
  return digits(value).length === 8;
}

function isPrivateJid(jid) {
  return !!jid && jid !== 'status@broadcast' &&
    !jid.endsWith('@g.us') && !jid.endsWith('@broadcast');
}

const SERVICES = {
  '1': 'Medicina general',
  '2': 'Enfermería',
  '3': 'Obstetricia',
  '4': 'Odontología',
  '5': 'Otro servicio'
};

module.exports = {
  name: 'SALUD-BOT - Atención al paciente',
  description: 'Asistente privado para solicitudes de atención, citas, consultas de estado e información general.',
  category: 'Atención al cliente',
  groupOnly: false,

  async onLoad(sock) {
    ensureFiles();
    updateExcel().catch(e => console.error('[SALUD-BOT] No se pudo generar Excel inicial:', e.message));

    if (!sock || !sock.ev) {
      console.error('[SALUD-BOT] No se recibió el socket de Baileys.');
      return;
    }

    const marker = Symbol.for('plugin.saludBot.listener');
    if (sock[marker]) {
      console.log('[SALUD-BOT] El listener ya está registrado.');
      return;
    }

    const listener = async ({ messages, type }) => {
      try {
        if (type && type !== 'notify') return;

        for (const message of messages || []) {
          if (!message || !message.message || message.key?.fromMe) continue;

          const jid = message.key?.remoteJid || '';
          if (!isPrivateJid(jid)) continue;

          const config = mergeObjects(
            DEFAULT_CONFIG,
            readJson(CONFIG_PATH, DEFAULT_CONFIG)
          );
          if (config.enabled === false) continue;
          if (config.privateChatsOnly !== false && !isPrivateJid(jid)) continue;

          const text = getText(message);
          if (!text) continue;

          const input = normalize(text);
          const data = readJson(DATA_PATH, { sessions: {}, requests: {} });
          data.sessions ||= {};
          data.requests ||= {};

          const existingSession = data.sessions[jid];

          if (['menu', 'inicio', 'hola', 'buenas', 'buenos dias',
            'buenas tardes', 'buenas noches', 'reiniciar'].includes(input)) {
            data.sessions[jid] = {
              step: 'menu',
              values: {},
              updatedAt: new Date().toISOString()
            };
            saveData(data);
            await sendMessage(sock, jid, config, existingSession ? 'reset' : 'welcome');
            continue;
          }

          if (['emergencia', 'urgencia', 'urgente', 'peligro'].includes(input)) {
            await sendMessage(sock, jid, config, 'emergency');
            continue;
          }

          if (input === 'privacidad') {
            await sendMessage(sock, jid, config, 'privacy');
            continue;
          }

          if (!existingSession) {
            if (config.autoStartOnFirstMessage === false) continue;
            data.sessions[jid] = {
              step: 'menu',
              values: {},
              updatedAt: new Date().toISOString()
            };
            saveData(data);
            await sendMessage(sock, jid, config, 'welcome');
            continue;
          }

          if (input === 'cancelar') {
            data.sessions[jid] = {
              step: 'menu',
              values: {},
              updatedAt: new Date().toISOString()
            };
            saveData(data);
            await sendMessage(sock, jid, config, 'reset');
            continue;
          }

          if (input === '6' || input === 'salir' || input === 'finalizar') {
            delete data.sessions[jid];
            saveData(data);
            await sendMessage(sock, jid, config, 'goodbye');
            continue;
          }

          const session = data.sessions[jid];
          session.values ||= {};
          session.updatedAt = new Date().toISOString();
          const values = session.values;

          const ask = async (messageKey, nextStep) => {
            session.step = nextStep;
            saveData(data);
            await sendMessage(sock, jid, config, messageKey);
          };

          if (session.step === 'menu') {
            if (input === '1') {
              values.requestType = 'Solicitud de atención';
              await ask('askName', 'request_name');
              continue;
            }
            if (input === '2') {
              await ask('askLookupCode', 'lookup_code');
              continue;
            }
            if (input === '3') {
              await ask('askAppointmentName', 'appointment_name');
              continue;
            }
            if (input === '4') {
              await sendMessage(sock, jid, config, 'servicesInfo');
              continue;
            }
            if (input === '5') {
              await sendMessage(sock, jid, config, 'medicinesInfo');
              continue;
            }
            await sendMessage(sock, jid, config, 'invalidOption');
            continue;
          }

          // Registro de solicitud de atención
          if (session.step === 'request_name') {
            if (text.length < 3) {
              await sendMessage(sock, jid, config, 'askName');
              continue;
            }
            values.name = text;
            await ask('askDni', 'request_dni');
            continue;
          }

          if (session.step === 'request_dni') {
            if (!isDni(text)) {
              await sendMessage(sock, jid, config, 'invalidDni');
              continue;
            }
            const active = findActiveRequest(data, text, jid, 'solicitud_atencion');
            if (active) {
              data.sessions[jid] = { step: 'menu', values: {}, updatedAt: new Date().toISOString() };
              saveData(data);
              await sendMessage(sock, jid, config, 'existingRequest', {type: active.type === 'cita' ? 'cita' : 'atención', status: active.status});
              continue;
            }
            values.dni = digits(text);
            await ask('askPhone', 'request_phone');
            continue;
          }

          if (session.step === 'request_phone') {
            if (digits(text).length < 7 || digits(text).length > 15) {
              await sendMessage(sock, jid, config, 'askPhone');
              continue;
            }
            values.phone = text;
            await ask('askService', 'request_service');
            continue;
          }

          if (session.step === 'request_service') {
            if (!SERVICES[input]) {
              await sendMessage(sock, jid, config, 'invalidService');
              continue;
            }
            values.service = SERVICES[input];
            await ask('askReason', 'request_reason');
            continue;
          }

          if (session.step === 'request_reason') {
            values.reason = text.slice(0, 300);
            const code = makeCode(data);
            data.requests[code] = {
              code,
              type: 'solicitud_atencion',
              ownerJid: jid,
              name: values.name,
              dni: values.dni,
              phone: values.phone,
              service: values.service,
              reason: values.reason,
              status: 'PENDIENTE DE REVISIÓN',
              createdAt: new Date().toISOString()
            };
            data.sessions[jid] = {
              step: 'menu',
              values: {},
              updatedAt: new Date().toISOString()
            };
            saveData(data);
            try { await updateExcel(); } catch (error) {
              console.error('[SALUD-BOT] Excel pendiente de sincronización:', error.message);
            }
            await sendMessage(sock, jid, config, 'requestSaved', {
              code,
              service: values.service
            });
            continue;
          }

          // Consulta de estado: código + DNI + JID propietario
          if (session.step === 'lookup_code') {
            const code = text.toUpperCase().replace(/\s/g, '');
            values.lookupCode = code.startsWith('SAL-') ? code : 'SAL-' + code;
            await ask('askLookupDni', 'lookup_dni');
            continue;
          }

          if (session.step === 'lookup_dni') {
            const code = values.lookupCode;
            const record = data.requests[code];
            const suppliedDni = digits(text);

            if (!isDni(text) || !record ||
                record.ownerJid !== jid ||
                digits(record.dni) !== suppliedDni) {
              data.sessions[jid] = {
                step: 'menu',
                values: {},
                updatedAt: new Date().toISOString()
              };
              saveData(data);
              await sendMessage(sock, jid, config, 'notFound');
              continue;
            }

            data.sessions[jid] = {
              step: 'menu',
              values: {},
              updatedAt: new Date().toISOString()
            };
            saveData(data);

            const createdAt = new Date(record.createdAt).toLocaleString('es-PE', {
              dateStyle: 'short',
              timeStyle: 'short'
            });
            const note = record.status === 'PENDIENTE DE CONFIRMACIÓN'
              ? 'Tu solicitud de cita aún debe ser confirmada por el establecimiento.'
              : 'Si necesitas más información, comunícate directamente con el establecimiento.';
            await sendMessage(sock, jid, config, 'lookupResult', {
              code,
              type: record.type === 'cita' ? 'Solicitud de cita' : 'Solicitud de atención',
              service: record.service || 'No especificado',
              createdAt,
              status: record.status,
              note
            });
            continue;
          }

          // Solicitud de cita
          if (session.step === 'appointment_name') {
            if (text.length < 3) {
              await sendMessage(sock, jid, config, 'askAppointmentName');
              continue;
            }
            values.name = text;
            await ask('askAppointmentDni', 'appointment_dni');
            continue;
          }

          if (session.step === 'appointment_dni') {
            if (!isDni(text)) {
              await sendMessage(sock, jid, config, 'invalidDni');
              continue;
            }
            const active = findActiveRequest(data, text, jid, 'cita');
            if (active) {
              data.sessions[jid] = { step: 'menu', values: {}, updatedAt: new Date().toISOString() };
              saveData(data);
              await sendMessage(sock, jid, config, 'existingRequest', {type: active.type === 'cita' ? 'cita' : 'atención', status: active.status});
              continue;
            }
            values.dni = digits(text);
            await ask('askAppointmentPhone', 'appointment_phone');
            continue;
          }

          if (session.step === 'appointment_phone') {
            if (digits(text).length < 7 || digits(text).length > 15) {
              await sendMessage(sock, jid, config, 'askAppointmentPhone');
              continue;
            }
            values.phone = text;
            await ask('askAppointmentService', 'appointment_service');
            continue;
          }

          if (session.step === 'appointment_service') {
            if (!SERVICES[input]) {
              await sendMessage(sock, jid, config, 'invalidService');
              continue;
            }
            values.service = SERVICES[input];
            await ask('askAppointmentDate', 'appointment_date');
            continue;
          }

          if (session.step === 'appointment_date') {
            if (text.length < 6 || text.length > 30) {
              await sendMessage(sock, jid, config, 'askAppointmentDate');
              continue;
            }
            values.date = text;
            await ask('askAppointmentReason', 'appointment_reason');
            continue;
          }

          if (session.step === 'appointment_reason') {
            values.reason = text.slice(0, 300);
            const code = makeCode(data);
            data.requests[code] = {
              code,
              type: 'cita',
              ownerJid: jid,
              name: values.name,
              dni: values.dni,
              phone: values.phone,
              service: values.service,
              requestedDate: values.date,
              reason: values.reason,
              status: 'PENDIENTE DE CONFIRMACIÓN',
              createdAt: new Date().toISOString()
            };
            data.sessions[jid] = {
              step: 'menu',
              values: {},
              updatedAt: new Date().toISOString()
            };
            saveData(data);
            try { await updateExcel(); } catch (error) {
              console.error('[SALUD-BOT] Excel pendiente de sincronización:', error.message);
            }
            await sendMessage(sock, jid, config, 'appointmentSaved', {
              code,
              name: values.name,
              service: values.service,
              date: values.date
            });
            continue;
          }

          // Recuperación segura ante pasos desconocidos
          data.sessions[jid] = {
            step: 'menu',
            values: {},
            updatedAt: new Date().toISOString()
          };
          saveData(data);
          await sendMessage(sock, jid, config, 'menu');
        }
      } catch (error) {
        console.error('[SALUD-BOT] Error procesando mensaje:', error);
      }
    };

    sock.ev.on('messages.upsert', listener);
    sock[marker] = listener;
    console.log('[SALUD-BOT] Plugin cargado. Atención automática en chats privados.');
  }
};
