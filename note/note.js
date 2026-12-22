"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[ch]);

const paths = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  checkCircle:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 2.7 2.7L16.4 9"/>',
  play:'<path d="M5 4.2a1.4 1.4 0 0 1 2.1-1.1l13 7.8a1.3 1.3 0 0 1 0 2.2l-13 7.8A1.4 1.4 0 0 1 5 19.8Z"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  more:'<g stroke="none" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></g>',
  calculator:'<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M8 6h8M8 11h.1m3.9 0h.1m3.9 0h.1M8 14.5h.1m3.9 0h.1m3.9 0V18M8 18h.1m3.9 0h.1"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.2"/>',
  bubble:'<path d="M21 11.4a9 8.4 0 0 1-9 8.4 9.5 9.5 0 0 1-4.4-1.1L3 20.5l1.4-4.8A8 8 0 0 1 3 11.4a9 8.4 0 1 1 18 0Z"/>',
  pencil:'<path d="m15 5 4 4M4 16 16.8 3.2a2.83 2.83 0 0 1 4 4L8 20l-5 1Z"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  bin:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16a2 2 0 0 1-1-2V5q0-2 2-2h9a2 2 0 0 1 2 1"/>',
  board:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  snow:'<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 3l3 3 3-3M9 21l3-3 3 3M2.7 10l4.1-1 1-4.1M16.2 19.1l1-4.1 4.1-1M2.7 14l4.1 1 1 4.1M16.2 4.9l1 4.1 4.1 1"/>',
  sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>',
  flame:'<path d="M12 22c-4.2 0-7.5-3-7.5-7.5 0-3.8 2.6-6.5 3.5-7.1-.3 2 .5 3.4 1.6 3.7 2.4-2.4 3.1-5.9 2-9.2 4.6 3.1 8 7.3 8 12.4A7.5 7.5 0 0 1 12 22Z"/><path d="M9.6 21.5c-1.6-2.3-.1-4.1 2.8-7.1 2.2 2.9 3.7 4.7 2 7.1"/>',
  bolt:'<path d="M13.5 2 4 13h7l-.5 9L20 10.8h-7Z" fill="currentColor"/>',
  dot:'<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  target:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>',
  heart:'<path d="M20 5.5a5.7 5.7 0 0 0-8 .1 5.7 5.7 0 0 0-8-.1C.7 9 2.3 13 5 15.5l7 6 7-6c2.7-2.5 4.3-6.5 1-10Z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  star:'<path d="m12 2 3.1 6.5 7.1 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7.1-1Z"/>'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24">${paths[name] || paths.dot}</svg>`;
const colors = {blue:"Azul", yellow:"Amarillo", orange:"Naranja", red:"Rojo", green:"Verde", purple:"Violeta", pink:"Rosa", white:"Blanco"};
const symbols = {dot:"Punto", snow:"Copo de nieve", sun:"Sol", flame:"Fuego", bolt:"Rayo", eye:"Ojo", heart:"Corazón", target:"Objetivo", star:"Estrella", bubble:"Conversación", checkCircle:"Listo"};

// Solo para reconocer las muestras de la versión anterior al importar los datos locales.
function previousSamples() {
  const note = (title,text,example="") => ({title,text,example,color:"auto"});
  const column = (name,color,symbol,...notes) => ({name,color,symbol,notes});
  return { active:0, boards:[
    {
      name:"Calidad de leads",
      description:"Cómo reconocer la intención de compra y qué hacer en cada etapa.",
      showCost:true, costs:{investment:"240000",leads:"120",sales:"12"},
      columns:[
        column("Fríos","blue","snow",
          note("Curiosidad inicial","Pide información general. Todavía no cuenta qué necesita ni cuándo piensa comprar.","¿Me pasás más info?"),
          note("Abrir la conversación","Respondé la consulta y preguntale qué está buscando.")),
        column("Tibios","yellow","sun",
          note("Compara opciones","Ya sabe qué busca. Consulta por alternativas y compara precios o beneficios.","¿En qué se diferencian?"),
          note("Orientar la elección","Compará dos opciones y explicale cuál le conviene y por qué.")),
        column("Calientes","orange","flame",
          note("Intención de compra","Eligió una opción y quiere resolver detalles de pago, entrega o disponibilidad.","¿Puedo pagar en cuotas?"),
          note("Resolver la última duda","Detallá el precio final, las cuotas y las condiciones de entrega.")),
        column("Muy calientes","red","bolt",
          note("Decisión tomada","Está listo para avanzar. Pide los pasos para reservar, pagar o coordinar la entrega.","¿Cómo lo reservo hoy?"),
          note("Facilitar el cierre","Indicá cómo reservar y confirmá la operación al recibir el pago."))
      ]
    },
    {
      name:"Contenido y público objetivo",
      description:"Qué publicar según lo que la persona ya conoce de tu negocio.",
      showCost:false, costs:blankCosts(),
      columns:[
        column("Descubrimiento","purple","eye",
          note("Público nuevo","Personas que todavía no conocen tu marca, pero tienen un problema que podés resolver."),
          note("Reel educativo","Mostrá un error frecuente y enseñá a evitarlo con un ejemplo.","Tres señales de que tu anuncio no es claro.")),
        column("Consideración","blue","bubble",
          note("Personas interesadas","Visitaron tu perfil o guardaron una publicación. Están evaluando distintas soluciones."),
          note("Carrusel comparativo","Explicá dos alternativas, qué incluye cada una y en qué caso conviene elegirla.","¿Cuándo conviene una campaña de mensajes?")),
        column("Conversión","orange","target",
          note("Potenciales clientes","Ya consultaron por tu servicio o pidieron un presupuesto. Necesitan una respuesta concreta."),
          note("Historia con una oferta","Detallá qué incluye el servicio, cuánto cuesta y cómo dar el siguiente paso.","Reservá una sesión de diagnóstico.")),
        column("Fidelización","green","heart",
          note("Clientes actuales","Ya compraron. Pueden aprovechar mejor el servicio y recomendarlo a otras personas."),
          note("Guía de uso","Compartí consejos prácticos para que saquen más provecho de lo que contrataron.","Cómo leer tu informe mensual en cinco minutos."))
      ]
    }
  ]};
}

const KEY = "emanuel.note.boards.v2";
const blankCosts = () => ({investment:"",leads:"",sales:""});
const blankColumn = color => ({name:"",color,symbol:"dot",notes:[]});
const blankBoard = (name,showCost=false,palette=["blue","yellow","orange","red"]) => ({
  name,description:"",showCost,costs:blankCosts(),columns:palette.map(blankColumn)
});
const initialState = () => ({active:0,boards:[
  blankBoard("Calidad de leads",true),
  blankBoard("Contenido y público objetivo",false,["purple","blue","orange","green"])
]});
const columnLabel = (col,index) => col.name || `Columna ${index+1}`;
const board = () => state.boards[state.active];
const modal = $("#modal"), content = $("#content"), popup = $("#popup"), canvas = $("#canvas");
let state, lastSave, blocked = false, presenting = false, menuAnchor, toastTimer, dragging;
let modalSave, modalRemove, modalSnapshot;

function validData(data) {
  const strings = (...items) => items.every(i => typeof i === "string");
  return Array.isArray(data.boards) && Number.isInteger(data.active) && data.boards[data.active] &&
    data.boards.every(b => strings(b.name,b.description,b.costs.investment,b.costs.leads,b.costs.sales) &&
      typeof b.showCost === "boolean" && Array.isArray(b.columns) && b.columns.every(c =>
        strings(c.name) && Object.hasOwn(colors,c.color) && Object.hasOwn(symbols,c.symbol) &&
        Array.isArray(c.notes) && c.notes.every(n => strings(n.title,n.text,n.example) &&
          (n.color === "auto" || Object.hasOwn(colors,n.color)))));
}
function warning(text) {
  $("#warning").textContent = text;
  $("#warning").hidden = !text;
  $("#saved").hidden = !!text;
}
function importPrevious(raw) {
  const data = JSON.parse(raw);
  if (!validData(data)) throw new Error("Datos incompatibles");
  for (const sample of previousSamples().boards) {
    const b = data.boards.find(x => x.description === sample.description)
      || data.boards.find(x => x.name === sample.name);
    if (!b) continue;
    if (b.description === sample.description) b.description = "";
    if (Object.keys(sample.costs).every(k => b.costs[k] === sample.costs[k])) b.costs = blankCosts();
    const defaults = sample.columns.flatMap(c => c.notes);
    for (const c of b.columns) {
      const original = sample.columns.find(x => x.name === c.name);
      if (original) {
        c.name = "";
        if (c.symbol === original.symbol) c.symbol = "dot";
      }
      c.notes = c.notes.filter(n => !defaults.some(d =>
        n.title === d.title && n.text === d.text && n.example === d.example && n.color === d.color));
    }
  }
  return data;
}
function load() {
  state = initialState();
  try {
    lastSave = localStorage.getItem(KEY);
    if (lastSave !== null) {
      const loaded = JSON.parse(lastSave);
      if (!validData(loaded)) throw new Error("Datos incompatibles");
      state = loaded;
    } else {
      // No se toca la copia anterior y la importación se hace solo una vez.
      const previous = localStorage.getItem("emanuel.note.boards.v1");
      if (previous !== null) state = importPrevious(previous);
      save();
    }
  } catch {
    blocked = true;
    warning("No se pudieron abrir los datos de este navegador. Las pizarras están en modo temporal. Los cambios no se guardarán.");
  }
}
function save() {
  if (blocked) return;
  try {
    if (localStorage.getItem(KEY) !== lastSave) {
      blocked = true;
      warning("Otra pestaña modificó las pizarras. Tus últimos cambios no se guardaron. Copialos y recargá la página para ver la versión guardada.");
      return;
    }
    const raw = JSON.stringify(state);
    localStorage.setItem(KEY,raw);
    lastSave = raw;
    warning("");
  } catch {
    warning("No hay espacio o permiso para guardar en este navegador. Los cambios están solo en esta pestaña.");
  }
}
function toast(message) {
  const el = $("#toast");
  clearTimeout(toastTimer);
  el.textContent = message;
  el.hidden = false;
  toastTimer = setTimeout(() => {el.hidden = true;},2500);
}
function noteBody(n) {
  return (n.title ? `<span class="note-title">${escapeText(n.title)}</span>` : "") +
    (n.text ? `<span class="note-text">${escapeText(n.text)}</span>` : "") +
    (n.example ? `<span class="example">${icon("bubble")}<span>${escapeText(n.example)}</span></span>` : "");
}
function colorOf(n,c) {return n.color === "auto" ? c.color : n.color;}
function render() {
  closeMenu();
  const b = board();
  document.title = b.name + " · Note";
  document.body.classList.toggle("presenting",presenting);
  $("#title").textContent = b.name;
  $("#subtitle").textContent = b.description;
  $("#subtitle").hidden = !b.description;
  $("#present").innerHTML = presenting ? icon("close")+"Salir" : icon("play")+"Presentar";
  canvas.dataset.lanes = b.columns.length;
  canvas.classList.toggle("paired", b.columns.every(c => c.notes.length === 2 &&
    c.notes.every(n => n.title.length+n.text.length+n.example.length < 250)));
  canvas.innerHTML = b.columns.map((c,ci) => `
    <section class="lane ${c.color}" data-col="${ci}" aria-label="${escapeText(columnLabel(c,ci))}">
      <div class="lane-head">
        <div class="lane-label">${icon(c.symbol)}${presenting
          ? `<h2>${escapeText(c.name)}</h2>`
          : `<input class="column-name" aria-label="Título de la columna ${ci+1}" placeholder="Título de columna" maxlength="55" autocomplete="off" value="${escapeText(c.name)}">`}
          ${c.notes.length ? `<span class="count">${c.notes.length}</span>` : ""}</div>
        <button class="icon-btn edit" data-action="columnMenu" aria-expanded="false" aria-controls="popup" aria-label="Opciones de ${escapeText(columnLabel(c,ci))}">${icon("more")}</button>
      </div>
      <div class="stack">${c.notes.map((n,ni) => `
        <button class="note ${colorOf(n,c)}" data-action="note" data-note="${ni}" draggable="${!presenting}">
          <span class="tape" aria-hidden="true"></span>${noteBody(n)}<span class="note-edit edit" aria-hidden="true">${icon("pencil")}</span>
        </button>`).join("")}
      </div>
      <button class="add-note edit${c.notes.length ? "" : " first-note"}" data-action="addNote" aria-label="Agregar nota en ${escapeText(columnLabel(c,ci))}">${icon("plus")}Agregar nota</button>
    </section>`).join("");
  if (!b.columns.length) canvas.innerHTML = `<div class="empty">${icon("board")}<h2>Tu pizarra está en blanco</h2>
      <button class="btn primary edit" data-action="addColumn">${icon("plus")}Crear primera columna</button></div>`;
  $("#cost").hidden = !b.showCost;
  for (const field of ["investment","leads","sales"]) {
    const value = b.costs[field];
    document.getElementById(field).value = field === "investment" ? formattedAmount(value) : value;
  }
  calculate();
}
function commit(message,focus) {
  save();
  render();
  if (focus) $(focus)?.focus();
  if (message) toast(message);
}

// Al escribir, guardar sin reconstruir la pizarra ni mover el cursor.
canvas.addEventListener("input",event => {
  if (!event.target.matches(".column-name")) return;
  const lane = event.target.closest(".lane");
  const index = Number(lane.dataset.col);
  const col = board().columns[index];
  col.name = event.target.value.trim();
  const label = columnLabel(col,index);
  lane.setAttribute("aria-label",label);
  $(".lane-head button",lane).setAttribute("aria-label","Opciones de "+label);
  $(".add-note",lane).setAttribute("aria-label","Agregar nota en "+label);
  save();
});
canvas.addEventListener("keydown",event => {
  if (event.target.matches(".column-name") && event.key === "Enter" && !event.isComposing) event.target.blur();
});
canvas.addEventListener("focusout",event => {
  if (event.target.matches(".column-name")) event.target.value = event.target.value.trim();
});

// Los importes admiten coma decimal y el punto de miles habitual en Argentina.
const amountFormatter = new Intl.NumberFormat("es-AR",{maximumFractionDigits:2});
const centsFormatter = new Intl.NumberFormat("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
const pesos = value => (Number.isInteger(value) ? amountFormatter : centsFormatter).format(value);
function parseAmount(value) {
  let clean = value.trim().replace(/^\$\s*/, "");
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean)) clean = clean.replaceAll(".","");
  return /^\d{1,12}([,.]\d{1,2})?$/.test(clean) ? Number(clean.replace(",",".")) : NaN;
}
function formattedAmount(value) {
  const number = parseAmount(value);
  return Number.isFinite(number) ? pesos(number) : value;
}
function calculate() {
  const {investment,leads,sales} = board().costs;
  const money = parseAmount(investment);
  const count = value => /^\d{1,10}$/.test(value) ? Number(value) : NaN;
  const contacts = count(leads), customers = count(sales);
  const inconsistent = customers > contacts;
  const badMoney = !!investment && isNaN(money);
  const badLeads = !!leads && isNaN(contacts);
  const badSales = !!sales && isNaN(customers);
  $("#investment").setAttribute("aria-invalid",String(badMoney));
  $("#leads").setAttribute("aria-invalid",String(badLeads));
  $("#sales").setAttribute("aria-invalid",String(badSales || inconsistent));
  const average = n => {
    if (isNaN(money) || !n) return "—";
    const value = money / n;
    return value > 0 && value < 0.01 ? "< $ 0,01" : "$ " + pesos(value);
  };
  $("#cpl").textContent = average(contacts);
  $("#cac").textContent = inconsistent ? "—" : average(customers);
  const error = badMoney ? "Ingresá un monto positivo o cero, con hasta dos decimales." :
    badLeads || badSales ? "Ingresá cantidades enteras iguales o mayores que cero." :
    inconsistent ? "Las ventas a clientes nuevos no pueden superar los leads." :
    contacts === 0 || customers === 0 ? "El promedio se muestra cuando hay al menos un lead o una venta, según corresponda." : "";
  $("#calcError").textContent = error;
  $("#calcError").hidden = !error;
}
$(".figures").addEventListener("input", event => {
  const {id,value} = event.target;
  board().costs[id] = value.trim();
  calculate();
  save();
});
$("#investment").addEventListener("focus",event => {
  const amount = parseAmount(event.target.value);
  if (Number.isFinite(amount)) event.target.value = String(amount).replace(".",",");
  event.target.select();
});
$("#investment").addEventListener("blur",event => {
  event.target.value = formattedAmount(event.target.value);
});

function item(action,symbol,text,index="",extra="") {
  return `<button class="menu-item ${extra}" data-action="${action}" data-index="${index}">${icon(symbol)}<span>${escapeText(text)}</span>${extra === "selected" ? icon("check") : ""}</button>`;
}
function closeMenu(restore = false) {
  if (!menuAnchor) return;
  menuAnchor.setAttribute("aria-expanded","false");
  popup.hidden = true;
  if (restore) menuAnchor.focus({preventScroll:true});
  menuAnchor = null;
}
function menu(anchor,kind,col) {
  const same = menuAnchor === anchor;
  closeMenu();
  if (same) return;
  menuAnchor = anchor;
  anchor.setAttribute("aria-expanded","true");
  const b = board();
  popup.className = kind;
  if (kind === "boards") {
    popup.innerHTML = '<div class="menu-title">Mis pizarras</div>' +
      state.boards.map((x,i) => item("switch","board",x.name,i,i === state.active ? "selected":"")).join("") +
      (presenting ? "" : '<hr>'+item("newBoard","plus","Nueva pizarra"));
  } else if (kind === "boardMenu") {
    popup.innerHTML = item("editBoard","pencil","Editar pizarra") + item("duplicate","copy","Duplicar pizarra") +
      item("toggleCosts","calculator",b.showCost ? "Ocultar calculadora" : "Mostrar calculadora") +
      '<hr>'+item("deleteBoard","bin","Eliminar pizarra","","danger");
  } else {
    popup.innerHTML = item("editColumn","pencil","Editar columna",col) +
      (col>0 ? item("back","left","Mover antes",col) : "") +
      (col<b.columns.length-1 ? item("forward","right","Mover después",col) : "") +
      '<hr>'+item("deleteColumn","bin","Eliminar columna",col,"danger");
  }
  popup.hidden = false;
  const box = anchor.getBoundingClientRect();
  const {offsetWidth:w,offsetHeight:h} = popup;
  popup.style.left = Math.max(12,Math.min(innerWidth-w-12,box.left))+"px";
  popup.style.top = (box.bottom+h+18 <= innerHeight ? box.bottom+6 : Math.max(12,box.top-h-6))+"px";
  ($(".selected",popup) || $("button",popup)).focus({preventScroll:true});
  popup.scrollTop = Math.max(0,document.activeElement.offsetTop-popup.clientHeight/2);
}
document.addEventListener("pointerdown",e => {
  if (!popup.contains(e.target) && !menuAnchor?.contains(e.target)) closeMenu();
});
document.addEventListener("focusin",e => {
  if (!popup.contains(e.target) && !menuAnchor?.contains(e.target)) closeMenu();
});
popup.addEventListener("keydown",e => {
  if (!["ArrowDown","ArrowUp","Home","End"].includes(e.key)) return;
  e.preventDefault();
  const buttons = $$("button",popup);
  const offset = e.key === "ArrowDown" ? 1 : -1;
  const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length-1 :
    (buttons.indexOf(document.activeElement)+offset+buttons.length)%buttons.length;
  buttons[next].focus();
});
window.addEventListener("resize",() => closeMenu());
window.addEventListener("scroll",() => closeMenu(),{passive:true});

function field(name,label,value,limit,options={}) {
  const {optional=false,rows=0,placeholder=""} = options;
  const attributes = `id="f-${name}" name="${name}" maxlength="${limit}" placeholder="${escapeText(placeholder)}" ${optional ? "" : "required"}`;
  return `<div><label for="f-${name}">${label}${optional ? " <span>(opcional)</span>" : ""}</label>` +
    (rows ? `<textarea ${attributes} rows="${rows}">${escapeText(value)}</textarea>` :
      `<input ${attributes} value="${escapeText(value)}" autocomplete="off">`) + "</div>";
}
function select(name,label,items,selected) {
  return `<div><label for="f-${name}">${label}</label><select name="${name}" id="f-${name}">` +
    Object.entries(items).map(([id,text]) => `<option value="${id}" ${id === String(selected) ? "selected" : ""}>${escapeText(text)}</option>`).join("")+"</select></div>";
}
function swatches(color,auto=false) {
  const choices = auto ? {auto:"Usar el color de la columna",...colors} : colors;
  return `<fieldset><legend>Color</legend><div class="palette">`+
    Object.entries(choices).map(([key,value]) => `<label class="color-pick ${key}" title="${value}">
      <input type="radio" name="color" value="${key}" aria-label="${value}" ${color === key ? "checked" : ""}>
      <span>${key === "auto" ? icon("board") : icon("check")}</span></label>`).join("")+"</div></fieldset>";
}
function dialogHeading(title) {
  return `<div class="dialog-head"><h2 id="dialogTitle">${escapeText(title)}</h2>
    <button class="icon-btn" type="button" data-action="close" aria-label="Cerrar">${icon("close")}</button></div>`;
}
function showDialog(html,reading=false) {
  modal.classList.toggle("reading",reading);
  content.innerHTML = html;
  modalSnapshot = lastSave;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  const first = $("input:not([type=radio]),textarea",content);
  (first || $(".cancel",content) || $("button",content))?.focus({preventScroll:true});
}
function form(title,fields,submit,onSave,onRemove=null,removing=false) {
  modalSave = onSave;
  modalRemove = onRemove;
  showDialog(`${dialogHeading(title)}
    <form><div class="fields">${fields}</div>
      <div class="dialog-actions">
        ${onRemove ? `<button class="icon-btn danger" type="button" data-action="deleteNote" title="Eliminar nota" aria-label="Eliminar nota">${icon("bin")}</button>` : ""}
        <button class="btn ghost cancel" type="button" data-action="close">Cancelar</button>
        <button class="btn primary ${removing ? "remove" : ""}" type="submit">${submit}</button>
      </div>
    </form>`);
}
modal.addEventListener("submit",event => {
  event.preventDefault();
  if (modalSnapshot !== lastSave) return;
  for (const input of $$("[required]",event.target)) {
    if (!input.value.trim()) {
      input.setCustomValidity("Completá este campo.");
      input.reportValidity();
      return;
    }
  }
  const data = Object.fromEntries(Array.from(new FormData(event.target),([k,v])=>[k,v.trim()]));
  modalSave(data);
});
modal.addEventListener("input",event => {
  event.target.setCustomValidity("");
  if ($("#f-title")) $("#f-title").setCustomValidity("");
});
function confirmDelete(kind,question,remove) {
  form("Eliminar "+kind,`<p class="explain">${escapeText(question)} Esta acción no se puede deshacer.</p>`,"Eliminar",()=>{
    modal.close();
    remove();
    commit("Se eliminó la "+kind+".");
  },null,true);
}

function editBoard(mode) {
  const create = mode !== "editBoard", copy = mode === "duplicate";
  const source = copy ? structuredClone(board()) : create ? blankBoard("") : board();
  const title = copy ? "Duplicar pizarra" : create ? "Nueva pizarra" : "Editar pizarra";
  form(title,
    field("name","Nombre",copy ? ("Copia de "+source.name).slice(0,90) : source.name,90,{placeholder:"Nombre de la pizarra"})+
    field("description","Descripción",source.description,250,{optional:true,rows:2}),
    create ? "Crear pizarra" : "Guardar",data => {
      source.name = data.name;
      source.description = data.description;
      if (create) state.active = state.boards.push(source)-1;
      modal.close();
      commit(create ? "Pizarra creada." : "",create && !copy ? ".column-name" : null);
      window.scrollTo(0,0);
    });
}
function editColumn(index) {
  const columns = board().columns;
  const create = index === undefined;
  const col = create ? blankColumn(Object.keys(colors)[columns.length%8]) : columns[index];
  form(create ? "Nueva columna" : "Editar columna",
    field("name","Nombre",col.name,55,{optional:true,placeholder:"Nombre de la columna"})+
    swatches(col.color)+select("symbol","Ícono",symbols,col.symbol),
    create ? "Crear columna" : "Guardar",data => {
      Object.assign(col,data);
      if (create) index = columns.push(col)-1;
      modal.close();
      commit("",`[data-col="${index}"] .add-note`);
    });
}
function editNote(ci,ni) {
  const cols = board().columns;
  const col = cols[ci], create = ni === undefined;
  const n = create ? {title:"",text:"",example:"",color:"auto"} : col.notes[ni];
  if (presenting) {
    showDialog(`<div class="preview ${colorOf(n,col)}">${dialogHeading(columnLabel(col,ci))}${noteBody(n)}</div>`,true);
    return;
  }
  function locations(target) {
    const max = cols[target].notes.length + (target === ci && !create ? 0 : 1);
    return select("position","Posición",Array.from({length:max},(_,i)=>String(i+1)),!create && target===ci ? ni : max-1);
  }
  form(create ? "Nueva nota" : "Editar nota",
    field("title","Título",n.title,120,{optional:true,placeholder:"Idea principal"})+
    field("text","Texto",n.text,3000,{optional:true,rows:4,placeholder:"Escribí tu nota…"})+
    field("example","Ejemplo",n.example,240,{optional:true,placeholder:"Una frase o consulta típica"})+
    swatches(n.color,true)+
    `<div class="row">${select("col","Columna",cols.map(columnLabel),ci)}${locations(ci)}</div>`,
    create ? "Agregar nota" : "Guardar",data => {
      const {title,text,example,color} = data;
      if (!title && !text && !example) {
        $("#f-title").setCustomValidity("Escribí un título, un texto o un ejemplo.");
        $("#f-title").reportValidity();
        return;
      }
      if (!create) col.notes.splice(ni,1);
      cols[data.col].notes.splice(Number(data.position),0,{title,text,example,color});
      modal.close();
      commit("",`[data-col="${data.col}"] [data-note="${data.position}"]`);
    },
    create ? null : () => confirmDelete("nota","¿Querés eliminar esta nota?",()=>col.notes.splice(ni,1))
  );
  $("#f-col").addEventListener("change",e=>{
    $("#f-position").parentElement.outerHTML = locations(Number(e.target.value));
  });
}

function present(enabled) {
  presenting = enabled;
  render();
  window.scrollTo(0,0);
  if (enabled && document.fullscreenEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(()=>{ /* La vista limpia funciona también en una pestaña. */ });
  } else if (!enabled && document.fullscreenElement) {
    document.exitFullscreen().catch(()=>{});
  }
}
document.addEventListener("fullscreenchange",()=>{
  if (!document.fullscreenElement && presenting) {
    if (modal.open) modal.close();
    present(false);
  }
});
document.addEventListener("keydown",event => {
  if (event.key !== "Escape" || modal.open) return;
  if (menuAnchor) closeMenu(true);
  else if (presenting) present(false);
});

document.addEventListener("click",event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  const ci = Number(button.closest(".lane")?.dataset.col);
  const index = Number(button.dataset.index);
  const b = board();
  if (["boards","boardMenu","columnMenu"].includes(action)) {
    menu(button,action,ci);
    return;
  }
  closeMenu();
  switch (action) {
    case "switch":
      state.active = index;
      commit();
      window.scrollTo(0,0);
      $("#switcher").focus({preventScroll:true});
      break;
    case "newBoard": case "editBoard": case "duplicate": editBoard(action); break;
    case "deleteBoard":
      confirmDelete("pizarra",`¿Querés eliminar “${b.name}” con todas sus columnas y notas?`,()=>{
        state.boards.splice(state.active,1);
        if (!state.boards.length) state.boards.push(blankBoard("Mi pizarra"));
        state.active = Math.min(state.active,state.boards.length-1);
      });
      break;
    case "toggleCosts":
      b.showCost = !b.showCost;
      commit();
      if (b.showCost) $("#cost").scrollIntoView({block:"nearest"});
      break;
    case "addColumn": editColumn(); break;
    case "editColumn": editColumn(index); break;
    case "deleteColumn":
      confirmDelete("columna",`¿Querés eliminar “${columnLabel(b.columns[index],index)}” y todas sus notas?`,()=>b.columns.splice(index,1));
      break;
    case "back": case "forward": {
      const target = index+(action==="back" ? -1 : 1);
      b.columns.splice(target,0,b.columns.splice(index,1)[0]);
      commit("",`[data-col="${target}"] .lane-head button`);
      break;
    }
    case "addNote": editNote(ci); break;
    case "note": editNote(ci,Number(button.dataset.note)); break;
    case "deleteNote": modalRemove(); break;
    case "close": modal.close(); break;
    case "present": present(!presenting); break;
    case "info":
      showDialog(dialogHeading("Cómo leer los costos")+`<div class="explain">
        <p>Usá la inversión y los resultados de la misma campaña y del mismo período. Contá solo una venta por cada cliente nuevo.</p>
        <p><strong>Costo por lead</strong>Dividí la inversión por la cantidad de contactos que generó la campaña.</p>
        <p><strong>Costo por cliente</strong>Dividí la inversión por las ventas a clientes nuevos. Si solo incluís la pauta, obtenés el costo publicitario por cliente.</p>
        <p>Los importes están expresados en pesos argentinos. Si el divisor es cero, el promedio queda sin calcular.</p>
      </div>`);
      break;
  }
});

// Solo se admiten movimientos de notas de esta misma pizarra.
function clearDrop() {
  $$(".drop-before,.drop-after,.drop-end",canvas).forEach(el=>el.classList.remove("drop-before","drop-after","drop-end"));
}
function targetAt(event) {
  const lane = event.target.closest(".lane");
  if (!lane || !dragging) return;
  const ci = Number(lane.dataset.col);
  const note = event.target.closest(".note");
  if (!note) {
    const next = $$(".note",lane).find(el=>el.getBoundingClientRect().top > event.clientY);
    if (next) return {ci,position:Number(next.dataset.note),el:next,style:"drop-before"};
    return {ci,position:board().columns[ci].notes.length,el:lane,style:"drop-end"};
  }
  const rect = note.getBoundingClientRect();
  const after = event.clientY > rect.top+rect.height/2;
  return {ci,position:Number(note.dataset.note)+Number(after),el:note,style:after ? "drop-after" : "drop-before"};
}
canvas.addEventListener("dragstart",event=>{
  const note = event.target.closest(".note");
  if (!note || presenting) return event.preventDefault();
  dragging = {ci:Number(note.closest(".lane").dataset.col),ni:Number(note.dataset.note)};
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain","Note");
  requestAnimationFrame(()=>{if (dragging) note.classList.add("dragging");});
});
canvas.addEventListener("dragover",event=>{
  const target = targetAt(event);
  clearDrop();
  if (!target) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  target.el.classList.add(target.style);
});
canvas.addEventListener("dragleave",event=>{if (!canvas.contains(event.relatedTarget)) clearDrop();});
canvas.addEventListener("dragend",()=>{
  dragging = null;
  $(".dragging",canvas)?.classList.remove("dragging");
  clearDrop();
});
canvas.addEventListener("drop",event=>{
  const target = targetAt(event);
  if (!target) return;
  event.preventDefault();
  const {ci,ni} = dragging;
  dragging = null;
  const cols = board().columns;
  const [moved] = cols[ci].notes.splice(ni,1);
  if (target.ci === ci && ni < target.position) target.position--;
  cols[target.ci].notes.splice(target.position,0,moved);
  commit();
});
window.addEventListener("storage",event=>{
  if (event.key !== KEY && event.key !== null) return;
  if (modal.open || dragging || document.activeElement.matches(".figures input,.column-name")) {
    blocked = true;
    warning("Las pizarras cambiaron en otra pestaña. Copiá los cambios que quieras conservar y recargá la página para continuar.");
    return;
  }
  if (!blocked) {
    load();
    render();
  }
});
$$("[data-icon]").forEach(el=>{el.innerHTML = icon(el.dataset.icon);});
load();
render();
