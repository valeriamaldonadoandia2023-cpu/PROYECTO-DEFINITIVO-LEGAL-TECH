/* NAVEGACIÓN ENTRE SECCIONES */
function irSeccion(id) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.target === id);
  });
  document.querySelectorAll(".panel").forEach((p) => {
    p.classList.toggle("active", p.id === id);
  });
}

/* 1. CALCULADORA DE BENEFICIOS E INDEMNIZACIÓN */
function toggleFinPacto() {
  const esFijo = document.getElementById("c-tipo").value === "plazo_fijo";
  document.getElementById("c-fin-pacto-box").classList.toggle("hidden", !esFijo);
}

function toggleAsig() {
  const activa = document.getElementById("c-asig-check").checked;
  document.getElementById("c-asig-fields").classList.toggle("hidden", !activa);
  calcularLiquidacion();
}

function calcularLiquidacion() {
  const sueldo = parseFloat(document.getElementById("c-sueldo").value) || 0;
  const asigActiva = document.getElementById("c-asig-check").checked;
  const asigMonto = asigActiva ? (parseFloat(document.getElementById("c-asig-monto").value) || 0) : 0;
  const asigCond = document.getElementById("c-asig-cond").value;

  const remComputable = sueldo + asigMonto;
  const ingreso = new Date(document.getElementById("c-ingreso").value + "T00:00:00");
  const cese = new Date(document.getElementById("c-cese").value + "T00:00:00");
  const finPacto = new Date(document.getElementById("c-fin-pacto").value + "T00:00:00");
  const tipo = document.getElementById("c-tipo").value;
  const motivo = document.getElementById("c-motivo").value;

  const mCts = Math.min(6, Math.max(0, parseInt(document.getElementById("c-mcts").value) || 0));
  const mGrati = Math.min(6, Math.max(0, parseInt(document.getElementById("c-mgrati").value) || 0));
  const mVac = Math.min(11, Math.max(0, parseInt(document.getElementById("c-mvac").value) || 0));

  const gratiTrunca = (remComputable / 6) * mGrati;
  const bonif9 = gratiTrunca * 0.09;
  const ctsTrunca = ((remComputable + remComputable / 6) / 12) * mCts;
  const vacTruncas = (remComputable / 12) * mVac;

  let indemnizacion = 0;
  let detalleIndem = "No aplica por motivo de cese";

  if (motivo === "despido_arbitrario" && remComputable > 0) {
    const tope = remComputable * 12;
    if (tipo === "indeterminado") {
      const anios = Math.max(0, Math.floor((cese - ingreso) / (1000 * 60 * 60 * 24 * 365)));
      indemnizacion = Math.min(tope, 1.5 * remComputable * anios);
      detalleIndem = `${anios} año(s) x 1.5 rem. (tope 12 rem.)`;
    } else {
      const mesesRest = Math.max(0, Math.ceil((finPacto - cese) / (1000 * 60 * 60 * 24 * 30)));
      indemnizacion = Math.min(tope, 1.5 * remComputable * mesesRest);
      detalleIndem = `${mesesRest} mes(es) restante(s) x 1.5 rem. (tope 12 rem.)`;
    }
  }

  const total = ctsTrunca + gratiTrunca + bonif9 + vacTruncas + indemnizacion;

  document.getElementById("c-resultado").innerHTML = `
    <div class="res-line"><span>Sueldo básico</span><strong>S/ ${sueldo.toFixed(2)}</strong></div>
    <div class="res-line sky-line">
      <span>Asignación familiar (${asigActiva ? asigCond : "No aplica"})</span>
      <strong>S/ ${asigMonto.toFixed(2)}</strong>
    </div>
    <div class="res-line"><span>Remuneración computable</span><strong>S/ ${remComputable.toFixed(2)}</strong></div>
    <div class="res-line"><span>CTS trunca (${mCts} mes(es))</span><strong>S/ ${ctsTrunca.toFixed(2)}</strong></div>
    <div class="res-line"><span>Gratificación trunca (${mGrati} mes(es))</span><strong>S/ ${gratiTrunca.toFixed(2)}</strong></div>
    <div class="res-line"><span>Bonificación extraordinaria (9%)</span><strong>S/ ${bonif9.toFixed(2)}</strong></div>
    <div class="res-line"><span>Vacaciones truncas (${mVac} mes(es))</span><strong>S/ ${vacTruncas.toFixed(2)}</strong></div>
    <div class="res-line ${indemnizacion > 0 ? "danger-line" : ""}">
      <span>Indemnización (${detalleIndem})</span>
      <strong>S/ ${indemnizacion.toFixed(2)}</strong>
    </div>
    <div class="res-total">
      <span>TOTAL ESTIMADO</span>
      <span>S/ ${total.toFixed(2)}</span>
    </div>
  `;
}

/* 2. CONTROL DE CONTRATOS (FECHA DE INICIO + FECHA DE VENCIMIENTO) */
let contratos = [
  {
    id: 1,
    trabajador: "Valeria Mendoza",
    modalidad: "Plazo fijo",
    puesto: "Suplencia legal",
    inicio: "2023-12-15",
    venc: "2026-12-20",
    tope: 36,
    indicio: false
  },
  {
    id: 2,
    trabajador: "Servicios Norte S.A.C.",
    modalidad: "Intermediación",
    puesto: "Mantenimiento",
    inicio: "2024-04-01",
    venc: "2027-03-10",
    tope: 36,
    indicio: true
  }
];

function registrarContrato() {
  const trabajador = document.getElementById("ct-trabajador").value.trim();
  const modalidad = document.getElementById("ct-modalidad").value;
  const puesto = document.getElementById("ct-puesto").value.trim() || "Puesto asignado";
  const inicio = document.getElementById("ct-inicio").value;
  const venc = document.getElementById("ct-venc").value;
  const tope = parseFloat(document.getElementById("ct-tope").value) || 12;
  const indicio = document.getElementById("ct-indicio").checked;

  if (!trabajador || !inicio || !venc) return;

  contratos.push({ id: Date.now(), trabajador, modalidad, puesto, inicio, venc, tope, indicio });
  renderContratos();
  actualizarSelectContratos();
  document.getElementById("ct-trabajador").value = "";
  document.getElementById("ct-puesto").value = "";
  document.getElementById("ct-indicio").checked = false;
}

function eliminarContrato(id) {
  contratos = contratos.filter((c) => c.id !== id);
  renderContratos();
  actualizarSelectContratos();
}

function renderContratos() {
  const tbody = document.getElementById("ct-tabla");
  const hoy = new Date();
  tbody.innerHTML = "";

  contratos.forEach((c) => {
    const fIni = new Date(c.inicio + "T00:00:00");
    const fVen = new Date(c.venc + "T00:00:00");
    const mesesTrans = Math.max(0, ((hoy - fIni) / (1000 * 60 * 60 * 24 * 30.44))).toFixed(1);
    const diasRest = Math.ceil((fVen - hoy) / (1000 * 60 * 60 * 24));

    let badge = "b-ok";
    let estado = "Vigente";

    if (c.indicio || parseFloat(mesesTrans) >= c.tope || diasRest < 0) {
      badge = "b-risk";
      estado = "Riesgo desnaturalización";
    } else if (diasRest <= 20 || parseFloat(mesesTrans) >= c.tope * 0.85) {
      badge = "b-warn";
      estado = "Próximo a vencer";
    }

    tbody.innerHTML += `
      <tr>
        <td><strong>${c.trabajador}</strong><br><span class="muted">${c.puesto}</span></td>
        <td>${c.modalidad}</td>
        <td>${c.inicio}</td>
        <td>${c.venc} (${diasRest} d)</td>
        <td>${mesesTrans} / ${c.tope} m</td>
        <td><span class="badge ${badge}">${estado}</span></td>
        <td><button class="btn-x" onclick="eliminarContrato(${c.id})">Quitar</button></td>
      </tr>
    `;
  });
}

/* 3. GESTOR DE PLAZOS Y CASOS INTERNOS + IA INTERACTIVA */
let casos = [
  {
    id: 1,
    nombre: "Caso Hostigamiento Área Comercial",
    tipo: "Reporte interno: Acoso sexual / hostigamiento",
    plazo: "2026-12-12",
    archivo: "Reporte_014_Acoso.txt",
    notas: "Denuncia recibida el 02/12/2026. Medidas de protección dictadas el 03/12/2026. Plazo límite de investigación el 12/12/2026."
  },
  {
    id: 2,
    nombre: "Demanda Reposición - Luis Salas",
    tipo: "Demanda laboral contra la empresa",
    plazo: "2026-12-22",
    archivo: "Demanda_Salas.txt",
    notas: "Notificación el 01/12/2026. Contestación de demanda vence el 22/12/2026. Reunir boletas y contratos modales."
  }
];

document.getElementById("cs-archivo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const esTextoPlano =
    file.type.startsWith("text/") || file.name.toLowerCase().endsWith(".txt");

  if (!esTextoPlano) {
    return;
  }

  try {
    const texto = await file.text();
    if (texto && !/[\x00-\x08\x0E-\x1F\uFFFD]/.test(texto.slice(0, 300))) {
      const area = document.getElementById("cs-notas");
      area.value = (area.value.trim() ? area.value.trim() + "\n" : "") + texto;
    }
  } catch (_) {}
});
function guardarCaso() {
  const nombre = document.getElementById("cs-nombre").value.trim();
  const tipo = document.getElementById("cs-tipo").value;
  const plazo = document.getElementById("cs-plazo").value;
  const fileInput = document.getElementById("cs-archivo");
  const notas = document.getElementById("cs-notas").value.trim() || "Sin notas adicionales.";

  if (!nombre || !plazo) return;
if (!nombre || !plazo) return;

  const archivoObj = fileInput.files.length ? fileInput.files[0] : null;
  const archivo = archivoObj ? archivoObj.name : "Sin archivo adjunto";
  const archivoUrl = archivoObj ? URL.createObjectURL(archivoObj) : null;

  casos.push({
    id: Date.now(),
    nombre,
    tipo,
    plazo,
    archivo,
    archivoUrl,
    notas
  });
  const archivo = fileInput.files.length ? fileInput.files[0].name : "Sin archivo adjunto";

  casos.push({
    id: Date.now(),
    nombre,
    tipo,
    plazo,
    archivo,
    notas
  });

  renderCasos();
  actualizarSelectCasosIA();
  document.getElementById("cs-nombre").value = "";
  document.getElementById("cs-notas").value = "";
  fileInput.value = "";
}

function eliminarCaso(id) {
  casos = casos.filter((c) => c.id !== id);
  renderCasos();
  actualizarSelectCasosIA();
}

function renderCasos() {
  const tbody = document.getElementById("cs-tabla");
  const hoy = new Date();
  tbody.innerHTML = "";

  casos.forEach((c) => {
    const dias = Math.ceil((new Date(c.plazo + "T00:00:00") - hoy) / (1000 * 60 * 60 * 24));
    const badge = dias <= 5 || dias < 0 ? "b-risk" : dias <= 12 ? "b-warn" : "b-ok";

    tbody.innerHTML += `
      <tr>
        <td><strong>${c.nombre}</strong></td>
        <td>${c.tipo}</td>
        <td>${c.plazo}</td>
        <td><strong>${dias}</strong> días</td>
<td><span class="muted"><i class="fa-solid fa-paperclip"></i> ${c.archivo}${c.archivoUrl ? ` <a class="btn-abrir" href="${c.archivoUrl}" target="_blank" rel="noopener">Abrir</a>` : ""}</span></td>        <td><button class="btn-x" onclick="eliminarCaso(${c.id})">Quitar</button></td>
      </tr>
    `;
  });
}

function actualizarSelectCasosIA() {
  const sel = document.getElementById("ia-caso-select");
  sel.innerHTML = casos.length
    ? casos.map((c) => `<option value="${c.id}">${c.nombre} (${c.tipo})</option>`).join("")
    : `<option value="">No hay casos registrados</option>`;
}

function cargarContextoCasoIA() {
  const id = parseInt(document.getElementById("ia-caso-select").value, 10);
  const caso = casos.find((c) => c.id === id);
  const log = document.getElementById("ia-chat-log");
  if (!caso) return;

  log.innerHTML += `<div class="chat-msg bot">Caso seleccionado: <strong>${caso.nombre}</strong> (${caso.tipo}) · Plazo: <strong>${caso.plazo}</strong> · Archivo: <em>${caso.archivo}</em>.</div>`;
  log.scrollTop = log.scrollHeight;
}

function preguntarIA() {
  const input = document.getElementById("ia-pregunta");
  const pregunta = input.value.trim();
  if (!pregunta) return;

  const log = document.getElementById("ia-chat-log");
  log.innerHTML += `<div class="chat-msg usr">${pregunta}</div>`;

  const id = parseInt(document.getElementById("ia-caso-select").value, 10);
  const caso = casos.find((c) => c.id === id);

  let respuesta = "No encontré ese dato en el caso seleccionado.";
  if (!caso) {
    respuesta = "Primero registra o selecciona un caso para que pueda consultarlo.";
  } else if (/plazo|vence|fecha|cuándo|cuando/i.test(pregunta)) {
    const fechasExtra = caso.notas.match(/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g) || [];
    respuesta = `El plazo límite del caso <strong>${caso.nombre}</strong> es <strong>${caso.plazo}</strong>.${fechasExtra.length ? ` Fechas en notas: ${fechasExtra.join(", ")}.` : ""}`;
  } else if (/tipo|demanda|acoso|reporte/i.test(pregunta)) {
    respuesta = `Este caso está registrado como: <strong>${caso.tipo}</strong>.`;
  } else if (/archivo|documento|subid/i.test(pregunta)) {
    respuesta = `Archivo vinculado a <strong>${caso.nombre}</strong>: <strong>${caso.archivo}</strong>.`;
  } else {
    respuesta = `Sobre <strong>${caso.nombre}</strong> (${caso.tipo}, vence el ${caso.plazo}): ${caso.notas}`;
  }

  log.innerHTML += `<div class="chat-msg bot">${respuesta}</div>`;
  input.value = "";
  log.scrollTop = log.scrollHeight;
}

/* 4. CARPETA DE TRABAJADORES (VINCULADA A CONTRATOS + SUBIDA REAL DE ARCHIVOS) */
/* 4. SEGUIMIENTO DE TRABAJADORES */
let trabajadores = [
  {
    id: 1,
    nombre: "Camila Rojas Soto",
    puesto: "Analista de RR.HH.",
    fechaPuesto: "2025-02-01",
    tipoContrato: "Plazo indeterminado",
    contratoId: 1,
    archivos: []
  }
];

function actualizarSelectContratos() {
  const sel = document.getElementById("tr-contrato-ref");
  if (!sel) return;
  sel.innerHTML = `<option value="">Sin vincular a contrato</option>` + contratos.map(
    (c) => `<option value="${c.id}">${c.trabajador} — ${c.modalidad} (${c.inicio} al ${c.venc})</option>`
  ).join("");
}

function crearCarpetaTrabajador() {
  const nombre = document.getElementById("tr-nombre").value.trim();
  const puesto = document.getElementById("tr-puesto").value.trim() || "Puesto por asignar";
  const fechaPuesto = document.getElementById("tr-fecha-puesto").value || "";
  const tipoEl = document.getElementById("tr-tipo-contrato");
  const tipoContrato = tipoEl ? tipoEl.value : "No especificado";
  const contratoId = document.getElementById("tr-contrato-ref").value
    ? parseInt(document.getElementById("tr-contrato-ref").value, 10)
    : null;

  if (!nombre) return;

  trabajadores.push({
    id: Date.now(),
    nombre,
    puesto,
    fechaPuesto,
    tipoContrato,
    contratoId,
    archivos: []
  });

  renderCarpetas();
  document.getElementById("tr-nombre").value = "";
  document.getElementById("tr-puesto").value = "";
}

function eliminarCarpeta(id) {
  const worker = trabajadores.find((t) => t.id === id);
  if (worker) {
    worker.archivos.forEach((a) => {
      if (a.url) URL.revokeObjectURL(a.url);
    });
  }
  trabajadores = trabajadores.filter((t) => t.id !== id);
  renderCarpetas();
}

function subirArchivoCarpeta(workerId) {
  const input = document.getElementById(`subir-w-${workerId}`);
  if (!input || !input.files.length) return;

  const worker = trabajadores.find((t) => t.id === workerId);
  if (!worker) return;

  Array.from(input.files).forEach((file) => {
    worker.archivos.push({
      nombre: file.name,
      tamano: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      url: URL.createObjectURL(file)
    });
  });

  input.value = "";
  renderCarpetas();
}

function quitarArchivoCarpeta(workerId, index) {
  const worker = trabajadores.find((t) => t.id === workerId);
  if (!worker) return;
  const arch = worker.archivos[index];
  if (arch && arch.url) URL.revokeObjectURL(arch.url);
  worker.archivos.splice(index, 1);
  renderCarpetas();
}

function renderCarpetas() {
  const grid = document.getElementById("tr-carpetas-grid");
  if (!grid) return;
  grid.innerHTML = "";

  trabajadores.forEach((w) => {
    const contratoVinculado = contratos.find((c) => c.id === w.contratoId);
    const infoContrato = contratoVinculado
      ? `<strong>${contratoVinculado.modalidad}</strong><br>Inicio: ${contratoVinculado.inicio} · Vence: ${contratoVinculado.venc}`
      : `<span class="muted">Sin contrato en el monitor</span>`;

    grid.innerHTML += `
      <div class="carpeta-card">
        <div class="carpeta-top">
          <h4><i class="fa-solid fa-folder" style="color:#0b1830;"></i> ${w.nombre}</h4>
          <button class="btn-x" onclick="eliminarCarpeta(${w.id})">Eliminar</button>
        </div>

        <div class="carpeta-datos">
          <strong>Puesto de trabajo:</strong> ${w.puesto}<br />
          <strong>Inicio en el puesto:</strong> ${w.fechaPuesto || "No indicada"}<br />
          <strong>Tipo de contrato:</strong> ${w.tipoContrato || "No especificado"}
        </div>

        <div class="carpeta-contrato-box">
          <span class="muted">Contrato relacionado:</span><br />
          ${infoContrato}
        </div>

        <ul class="archivos-lista">
          ${w.archivos.length
            ? w.archivos.map((a, idx) => `
                <li>
                  <span><i class="fa-solid fa-file"></i> ${a.nombre} <small class="muted">(${a.tamano})</small></span>
                  <div class="archivo-acciones">
                    ${a.url ? `<a class="btn-abrir" href="${a.url}" target="_blank" rel="noopener">Abrir</a>` : ""}
                    <button class="btn-x" onclick="quitarArchivoCarpeta(${w.id}, ${idx})">x</button>
                  </div>
                </li>
              `).join("")
            : `<li class="muted" style="background:var(--card-soft);">Aún no hay archivos en esta carpeta.</li>`}
        </ul>

        <div class="mini-subir">
          <input type="file" id="subir-w-${w.id}" multiple />
          <button class="btn-navy full" onclick="subirArchivoCarpeta(${w.id})">
            <i class="fa-solid fa-upload"></i> Subir archivo a la carpeta
          </button>
        </div>
      </div>
    `;
  });
}

/* INICIALIZACIÓN */
document.addEventListener("DOMContentLoaded", () => {
  calcularLiquidacion();
  renderContratos();
  renderCasos();
  actualizarSelectContratos();
  actualizarSelectCasosIA();
  renderCarpetas();
});
