'use strict';
(() => {
const $ = id => document.getElementById(id);
const panel = $('panel');
const TOTAL = 10, LIMIT = 2;
const types = {Posteo:'post', Carrusel:'carousel', Historia:'story'};
const badges = {Pendiente:['waiting','clock'], Lista:['ready','check'], 'En revisión':['review','change']};
const paths = {
  post:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m3 17 5-4 3 2 5-5 5 5"/>',
  carousel:'<rect x="3" y="7" width="14" height="14" rx="3"/><path d="M7 4q0-1 3-1h8q3 0 3 3v9q0 2-1 2"/>',
  story:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 18h4"/>',
  clip:'<path d="m20.7 11-9.2 9.2a5.8 5.8 0 0 1-8.2-8.2l9-9a4 4 0 0 1 5.7 5.7L9 17.8a2.1 2.1 0 0 1-3-3l8.1-8.1"/>',
  send:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9a2.5 2.5 0 1 1 4.1 2c-1.2.8-1.6 1-1.6 2.2M12 16.5v.1"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.3"/>',
  user:'<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  team:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 6 0 0 1 14 0m-1-15a3.5 3.5 0 0 1 0 6.5m2 3a6 6 0 0 1 5 5.5"/>',
  reset:'<path d="M3 5v5h5M3 10a9 9 0 1 1 1 7"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  check:'<circle cx="12" cy="12" r="9.5"/><path d="m7.8 12 2.7 2.8 5.8-6"/>',
  change:'<path d="M3 5v5h5M21 19v-5h-5M3 10a9 9 0 0 1 16-4m2 8a9 9 0 0 1-16 4"/>',
  arrow:'<path d="m9 6 6 6-6 6"/>', x:'<path d="M6 6l12 12M6 18 18 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const posters = {
  taza:'<path fill="#fac4ac" d="M0 0h80v80H0z"/><g transform="rotate(-10 40 40)"><path d="M49 31q24-6 17 9-5 9-18 8" stroke="#9e3820" stroke-width="5" fill="none"/><ellipse cx="38" cy="59" rx="28" ry="5" fill="#9e3820"/><path d="M16 25q-1 32 21 32t21-32" fill="#e55427"/><ellipse cx="37" cy="25" rx="21" ry="7" fill="#fff0cd"/><ellipse cx="37" cy="27" rx="18" ry="5" fill="#4b281f"/><path d="M36 27q-9-8-6-16m10 15q-1-4 5-13" stroke="#fff0cd" fill="none" stroke-width="3" stroke-linecap="round"/></g>',
  cafetera:'<path fill="#ccdbb7" d="M0 0h80v80H0z"/><g fill="#23543f" transform="rotate(9 40 40)"><path d="m15 21 11 7 5 14h19l6-21zm16 24-6 20h33l-8-20zM24 18h30l-13-7v-3h-6v3z"/><path d="M53 25h9q4 0 3 5l-3 12" fill="none" stroke="#23543f" stroke-width="5"/><path d="M31 23l4 17h5l-1-17zm4 24-5 16h8l2-16z" fill="#f5f0cc"/></g>',
  sol:'<path fill="#f7dd92" d="M0 0h80v80H0z"/><g stroke="#b85124" stroke-width="5" fill="#f2743b"><path d="M40 6v68M6 40h68M11 23l58 34M23 11l34 58M11 57l58-34M23 69l34-58"/><circle cx="40" cy="40" r="19"/></g><path d="M34 34v5m10-5v5m-13 6q8 10 16 0" fill="none" stroke="#502816" stroke-width="3" stroke-linecap="round"/>',
  grano:'<path fill="#d5c9f2" d="M0 0h80v80H0z"/><g transform="rotate(32 40 40)"><ellipse cx="40" cy="40" rx="21" ry="30" fill="#482b3e"/><path d="M41 9c-18 25 12 32-2 62" stroke="#d5c9f2" fill="none" stroke-width="4"/></g>'
};
function thumbnail(t){
  return '<span class="thumb '+(t.art?'':badges[status(t)][0])+'" aria-hidden="true">'+(t.art?'<svg viewBox="0 0 80 80">'+posters[t.art]+'</svg>':icon(types[t.format]))+'</span>';
}

// El historial es la única fuente del saldo y del estado de cada solicitud.
const last = t => t.log[t.log.length-1];
const reviews = t => t.log.filter(e=>e.kind==='revision').length;
const status = t => ({pedido:'Pendiente',revision:'En revisión',entrega:'Lista',aprobacion:'Lista'})[last(t).kind];
const closed = t => last(t).kind==='aprobacion' || (last(t).kind==='entrega' && reviews(t)===LIMIT);
const available = () => TOTAL - state.orders.length;
const event = (kind,text,files=[],at=Date.now()) => ({kind,text,files,at});
function initial(){
  const ago = hours => Date.now()-hours*3600000;
  return {version:1, orders:[
    {id:4,format:'Posteo',art:'taza',name:'2×1 en café de especialidad',log:[
      event('pedido','Queremos anunciar un 2×1 en café de especialidad los miércoles de 16 a 19. Destacá la promo y el horario.',[],ago(1))]},
    {id:3,format:'Carrusel',art:'cafetera',name:'Cómo preparar café en casa',log:[
      event('pedido','Un carrusel para explicar cómo preparar un buen café en casa con una cafetera italiana. Cerrá con una invitación a guardar el post.',[],ago(29)),
      event('entrega','Preparamos una portada y una guía paso a paso. Podés aprobar la propuesta o indicar qué cambiarías.',[],ago(5))]},
    {id:2,format:'Historia',art:'sol',name:'Nuevos horarios del local',log:[
      event('pedido','Anunciemos el nuevo horario de verano. Abrimos todos los días de 8 a 20.',[],ago(48)),
      event('entrega','Primera propuesta con los horarios de verano.',[],ago(31)),
      event('revision','Corregí el horario de los domingos a 9–18 y mantené el de lunes a sábado de 8 a 20.',[],ago(19))]},
    {id:1,format:'Posteo',art:'grano',name:'Lanzamiento del blend de la casa',log:[
      event('pedido','Presentá nuestro nuevo blend con notas de chocolate y un tostado medio.',[],ago(96)),
      event('entrega','Propuesta de lanzamiento para el feed.',[],ago(76)),
      event('aprobacion','Pieza aprobada.',[],ago(74))]}
  ]};
}
function transition(t,kind,text,files){
  if(!t || closed(t)) throw Error('La solicitud está cerrada.');
  if(kind==='entrega'){
    if(status(t)==='Lista') throw Error('Esta versión ya se entregó.');
  }else if(kind==='revision'){
    if(status(t)!=='Lista' || reviews(t)>=LIMIT) throw Error('No hay una revisión disponible.');
    if(!text.trim()) throw Error('Indicá qué cambiar y cómo debería quedar.');
  }else if(kind!=='aprobacion' || status(t)!=='Lista'){
    throw Error('La solicitud todavía no está lista.');
  }
  t.log.push(event(kind,text,files));
}
let state, db, team=false, filter='Todas', currentId, busy=false, focused, timer;
const uploads={new:[],edit:[]}, urls=[];
function openDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('emanuel-redes-demo-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('demo');
    req.onerror=req.onblocked=()=>reject(Error('No se pudo abrir la demo.'));
    req.onsuccess=()=>resolve(req.result);
  });
}
function transaction(fn,expected){
  if(!db){
    const draft=structuredClone(state);
    fn(draft);
    state=draft;
    return Promise.resolve();
  }
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('demo','readwrite'),store=tx.objectStore('demo');
    const read=store.get('current');
    let next,problem;
    read.onsuccess=()=>{
      try{
        next=read.result||initial();
        if(expected!==undefined && next.version!==expected){
          problem=Error('La demo cambió en otra pestaña. Revisá el pedido actualizado antes de continuar.');
          problem.fresh=next;
          tx.abort();return;
        }
        if(fn){fn(next);next.version++}
        if(fn||!read.result) store.put(next,'current');
      }catch(error){problem=error;tx.abort()}
    };
    tx.oncomplete=()=>{state=next;resolve()};
    tx.onabort=()=>reject(problem||Error('No se pudo guardar en este navegador. Probá con archivos más chicos.'));
  });
}
const changes='BroadcastChannel' in window?new BroadcastChannel('ea-redes-demo-1'):null;
if(changes) changes.onmessage=async()=>{
  if(db&&!busy&&!panel.open){await transaction();render()}
};
function notice(msg){
  clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
  timer=setTimeout(()=>$('toast').hidden=true,4200);
}
function warn(msg){
  const box=panel.open?$('panel-error'):$('new-error');
  box.textContent=msg;box.hidden=!msg;
  if(msg) box.scrollIntoView({block:'nearest'});
}
async function save(fn,done){
  if(busy)return;
  busy=true;
  try{
    await transaction(fn,state.version);
    changes?.postMessage(state.version);
    render();done();
  }catch(error){
    if(error.fresh){
      state=error.fresh;closePanel();render();notice(error.message);
    }else warn(error.message);
  }finally{busy=false}
}
function stamp(at){
  const d=new Date(at),now=new Date(), yesterday=new Date(now);
  yesterday.setDate(now.getDate()-1);
  const day=d.toDateString()===now.toDateString()?'Hoy':d.toDateString()===yesterday.toDateString()?'Ayer':d.toLocaleDateString('es-AR',{day:'numeric',month:'short'});
  return day+', '+d.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
}
function badge(t){
  const label=status(t), [color,symbol]=badges[label];
  return '<span class="status '+color+'">'+icon(symbol)+label+'</span>';
}
function counter(t){
  const n=reviews(t);
  return '<span class="counter"><span class="steps" aria-hidden="true"><i class="'+(n?'on':'')+'"></i><i class="'+(n===2?'on':'')+'"></i></span><span><span class="sr">Revisiones usadas </span>'+n+' de 2</span></span>';
}
function updateList(){
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
  const showing=state.orders.filter(t=>filter==='Todas'||status(t)===filter);
  $('count').textContent=showing.length;
  $('list').innerHTML=showing.length?
    '<div class="item head" aria-hidden="true"><span>Solicitud</span><span>Estado</span><span>Revisiones</span><span>Crédito</span></div>'+
    showing.map(t=>'<button class="item" data-action="detail" data-id="'+t.id+'"><span class="summary">'+thumbnail(t)+
    '<span class="description"><b>'+esc(t.name)+'</b><small>'+t.format+'<span></span>'+stamp(t.log[0].at)+'</small></span></span>'+
    badge(t)+counter(t)+'<span class="credit-label"><span class="sr">Crédito </span>'+(closed(t)?'Consumido':'Reservado')+'</span><span class="arrow">'+icon('arrow')+'</span></button>').join(''):
    '<div class="empty">No hay solicitudes con este estado.<button data-filter="Todas" class="secondary">Ver todas</button></div>';
}
const quantity=(n,word)=>n+' '+word+(n===1?'':'s');
function render(){
  const tasks=state.orders;
  const spent=tasks.filter(closed).length, held=tasks.length-spent;
  $('title').textContent=team?'Panel del equipo':'Contenido para redes';
  $('intro').textContent=team?'Simulá entregas en este navegador. Ningún archivo se envía a clientes reales.':'Demo interactiva. Tus pedidos se guardan solo en este navegador.';
  $('studio').hidden=!team;$('customer').hidden=team;
  $('list-title').textContent=team?'Solicitudes del cliente':'Mis solicitudes';
  document.querySelector('[data-action="team"]').setAttribute('aria-pressed',team);
  document.querySelector('[data-action="client"]').setAttribute('aria-pressed',!team);
  $('available').textContent=available();$('total').textContent='/ '+TOTAL;
  $('legend').innerHTML='<span>'+quantity(held,'reservado')+'</span><span>'+quantity(spent,'consumido')+'</span>';
  $('meter').innerHTML='<span></span>'.repeat(available())+'<span class="held"></span>'.repeat(held)+'<span class="spent"></span>'.repeat(spent);
  $('send').disabled=!available();
  if(!available()) warnNoCredit();
  else if($('new-error').dataset.empty){$('new-error').hidden=true;delete $('new-error').dataset.empty}
  $('queue').innerHTML=['Pendiente','En revisión'].map((v,i)=>'<button data-filter="'+v+'"><strong>'+tasks.filter(t=>status(t)===v).length+'</strong>'+(i?'Para corregir':'Para preparar')+'</button>').join('');
  updateList();
}
function warnNoCredit(){
  $('new-error').textContent='No quedan créditos disponibles. Reiniciá la demo para volver a probar.';
  $('new-error').hidden=false;$('new-error').dataset.empty='1';
}

function fileUrl(f){
  const url=URL.createObjectURL(f);urls.push(url);return url;
}
function release(){
  urls.splice(0).forEach(url=>URL.revokeObjectURL(url));
  uploads.edit=[];
}
function links(e){
  return '<div class="files">'+e.files.map(f=>'<a download="'+esc(f.name)+'" href="'+fileUrl(f)+'">'+icon('download')+esc(f.name)+'</a>').join('')+'</div>';
}
function showFiles(key){
  $(key+'-files').innerHTML=uploads[key].map((f,i)=>'<span class="file">'+esc(f.name)+'<button type="button" data-action="remove" data-key="'+key+'" data-index="'+i+'" aria-label="Quitar '+esc(f.name)+'">'+icon('x')+'</button></span>').join('');
}
document.addEventListener('change',e=>{
  if(e.target.type!=='file')return;
  const key=e.target.id.split('-')[0], group=uploads[key].concat(Array.from(e.target.files));
  e.target.value='';
  if(group.some(f=>!['image/png','image/jpeg','image/webp','application/pdf'].includes(f.type)||!f.size)){
    warn('Elegí archivos JPG, PNG, WebP o PDF con contenido.');return;
  }
  if(group.length>5 || group.reduce((sum,f)=>sum+f.size,0)>8*1024*1024){
    warn('Podés adjuntar hasta 5 archivos por mensaje, con un máximo de 8 MB en total.');return;
  }
  uploads[key]=group;showFiles(key);warn('');
});
const picker='<input type="file" id="edit-input" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden><button type="button" class="attachment text" data-action="attach" data-target="edit-input">'+icon('clip')+'Adjuntar archivos</button><div id="edit-files" class="files"></div>';
const button=(action,text,cls='secondary')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+text+'</button>';
function modal(context,title,body){
  $('toast').hidden=true;
  $('panel-context').textContent=context;
  $('content').innerHTML='<h2 id="panel-title" tabindex="-1">'+esc(title)+'</h2>'+body+'<p class="error" id="panel-error" role="alert" hidden></p>';
  if(!panel.open){focused=document.activeElement;panel.showModal()}
  $('panel-title').focus({preventScroll:true});
  panel.scrollTop=0;
}
function closePanel(){
  panel.close();release();currentId=null;
  if(focused?.isConnected)focused.focus({preventScroll:true});
}
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
function explain(){
  modal('Demo interactiva','Cómo funciona',
    '<ol><li><b>Hacé un pedido.</b> En la vista Cliente, elegí un formato, escribí tu mensaje y enviá la solicitud. Queda pendiente y se reserva un crédito.</li>'+
    '<li><b>Simulá una entrega.</b> En la vista Equipo, abrí un pedido pendiente o en revisión. Podés agregar un mensaje y archivos. Al entregarlo pasa a Lista.</li>'+
    '<li><b>Revisá la pieza.</b> Volvé a Cliente para aprobarla o explicar qué hay que corregir. Podés pedir hasta dos revisiones sin costo adicional.</li>'+
    '<li><b>Cerrá la solicitud.</b> El crédito se consume una sola vez, al aprobar o al entregar la segunda corrección. Para otro cambio hace falta una nueva solicitud.</li></ol>'+
    '<p>La demo empieza con 10 créditos y cuatro ejemplos. Podés adjuntar hasta 5 archivos JPG, PNG, WebP o PDF por mensaje, con un máximo de 8 MB en total.</p>'+
    '<p class="note">Ambas vistas son de prueba. Los datos quedan en este navegador, sin envíos reales, cobros ni generación de contenido. Usá solo información de ejemplo.</p>'+
    '<div class="actions">'+button('close','Entendido','primary')+'</div>');
}
function askReset(){
  modal('Demo interactiva','¿Reiniciar la demo?',
    '<p>Se reemplazarán los pedidos, cambios y adjuntos de esta prueba por los cuatro ejemplos iniciales. Esto solo afecta a la demo en este navegador.</p>'+
    '<div class="actions">'+button('close','Cancelar')+button('confirm-reset','Reiniciar demo','primary')+'</div>');
}
const get=(data,id)=>data.orders.find(t=>t.id===id);
function history(t){
  let v=0,r=0;
  const blocks=t.log.map(e=>{
    const text=({pedido:'Solicitud inicial',entrega:'Entrega',revision:'Revisión',aprobacion:'Aprobación'})[e.kind];
    const number=e.kind==='entrega'?' '+(++v):e.kind==='revision'?' '+(++r):'';
    return '<div class="entry"><b>'+text+number+'</b><small>'+stamp(e.at)+'</small><p class="message">'+esc(e.text)+'</p>'+links(e)+'</div>';
  });
  return '<details><summary>Historial de la solicitud ('+t.log.length+')</summary>'+blocks.reverse().join('')+'</details>';
}
function preview(t,e){
  const f=e.files.find(f=>f.type.startsWith('image/'));
  return '<div class="deliverable">'+(f?'<img alt="Vista previa del adjunto" src="'+fileUrl(f)+'">':thumbnail(t))+
    '<div><b>'+(e.files.length?'Archivos de la entrega':'Entrega de muestra')+'</b><p class="message">'+esc(e.text)+'</p></div></div>'+links(e);
}
function detail(id,mode='view'){
  const t=get(state,id);if(!t)return;
  release();
  currentId=id;
  const n=reviews(t),ready=status(t)==='Lista',done=closed(t),initial=t.log[0];
  const top='<div class="meta">'+badge(t)+counter(t)+'<em>Crédito '+(done?'consumido':'reservado')+'</em></div>';
  let body=top;
  if(mode==='revision' && !team && !done && ready){
    body+='<form id="revision-form"><label for="edit-text">¿Qué querés cambiar y cómo debería quedar?</label>'+
      '<textarea id="edit-text" required maxlength="1500" placeholder="Por ejemplo, en la segunda placa, cambiá el horario a las 18 y destacá la fecha en negrita."></textarea>'+
      picker+'<p class="note">Revisión '+(n+1)+' de 2. '+(n?'Al entregar esta corrección se cerrará la solicitud y se consumirá el crédito.':'El crédito sigue reservado. Después de esta entrega podrás pedir un cambio más.')+'</p>'+
      '<div class="actions">'+button('back','Volver')+'<button type="submit" class="primary">Enviar revisión</button></div></form>';
  }else if(mode==='confirm' && !team && !done && ready){
    body+='<p>Al aprobar la pieza se consumirá el crédito reservado y se cerrará la solicitud. No podrás pedir más revisiones para este pedido.</p>'+
      '<div class="actions">'+button('back','Volver')+button('approve','Confirmar aprobación','primary')+'</div>';
  }else{
    if(ready){
      const delivery=t.log.filter(e=>e.kind==='entrega').at(-1);
      body+=preview(t,delivery);
      if(done){
        body+='<p class="note final"><b>'+(last(t).kind==='aprobacion'?'Pieza aprobada.':'Segunda corrección entregada.')+'</b> Solicitud cerrada. Se consumió 1 crédito. Para pedir más cambios, creá una nueva solicitud.</p>';
      }else if(!team){
        body+='<p>Podés aprobar la pieza o pedir '+(n?'una última revisión.':'hasta dos revisiones.')+' Al aprobarla se consume el crédito reservado.</p>'+
          '<div class="actions">'+button('revise','Pedir revisión')+button('confirm','Aprobar pieza','primary')+'</div>';
      }else{
        body+='<p>La entrega está lista para que el cliente la revise.</p><div class="actions">'+button('switch','Ver como cliente','dark')+'</div>';
      }
    }else{
      body+='<h3>Mensaje del cliente</h3><p class="message">'+esc(initial.text)+'</p>'+links(initial);
      if(n)body+='<h3>Cambios solicitados · '+n+' de 2</h3><p class="message">'+esc(last(t).text)+'</p>'+links(last(t));
      if(team){
        body+='<form id="delivery-form"><label for="edit-text">Mensaje de entrega (opcional)</label><textarea id="edit-text" maxlength="1500" placeholder="Contá qué preparaste o qué cambiaste."></textarea>'+picker+
          '<p class="note">Si no adjuntás archivos, se mostrará una entrega de muestra. '+(n===LIMIT?'Esta segunda corrección cierra la solicitud y consume el crédito.':'El crédito seguirá reservado.')+'</p>'+
          '<div class="actions">'+button('switch','Ver como cliente','text')+'<button type="submit" class="primary">'+(n?'Entregar corrección':'Simular entrega')+icon('send')+'</button></div></form>';
      }else{
        body+='<p class="note">'+(n?'La revisión quedó registrada. Cuando el equipo entregue la corrección, la solicitud pasará a Lista.':'Tu solicitud está pendiente. Cuando el equipo entregue la pieza, aparecerá como Lista.')+
          (n===LIMIT?' Con esta última entrega se consume el crédito.':'')+'</p><p>Para probar la entrega, abrí este pedido como equipo.</p><div class="actions">'+button('close','Cerrar')+button('switch','Ver como equipo','dark')+'</div>';
      }
    }
    if(t.log.length>1)body+=history(t);
  }
  modal((team?'Equipo':'Cliente')+'  /  '+t.format+'  #'+String(id).padStart(3,'0'),t.name,body);
  if(mode==='revision')$('edit-text').focus();
}
function setTeam(value){
  team=value;filter='Todas';render();
}
function resetForm(){
  $('new-request').reset();$('length').textContent='0 / 1500';
  uploads.new=[];showFiles('new');$('new-error').hidden=true;
  if(!available())warnNoCredit();
}
function progress(kind,text,files=[]){
  const id=currentId;
  save(data=>transition(get(data,id),kind,text,files),()=>{
    filter='Todas';updateList();detail(id);
  });
}
$('brief').addEventListener('input',()=>{
  $('length').textContent=$('brief').value.length+' / 1500';
  if(available())$('new-error').hidden=true;
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(!state||busy)return;
  if(e.target.id==='new-request'){
    const text=$('brief').value.trim(), format=new FormData(e.target).get('format');
    if(!text){$('brief').focus();warn('Escribí un mensaje para el equipo.');return}
    if(!available()){warnNoCredit();return}
    const first=text.split('\n')[0], name=first.length>64?Array.from(first).slice(0,61).join('')+'…':first;
    const id=state.orders.length+1;
    save(data=>{
      if(data.orders.length>=TOTAL||!Object.hasOwn(types,format))throw Error('No se puede registrar la solicitud.');
      data.orders.unshift({id,format,name,log:[event('pedido',text,uploads.new)]});
    },()=>{resetForm();filter='Todas';updateList();detail(id)});
  }else if(e.target.id==='delivery-form' && team){
    const text=$('edit-text').value.trim();
    const n=reviews(get(state,currentId));
    progress('entrega',text || (n?'Corrección '+n+' de muestra.':'Primera propuesta de muestra.'),uploads.edit);
  }else if(e.target.id==='revision-form' && !team){
    const text=$('edit-text').value.trim();
    if(!text.replace(/[\s\u200b-\u200f\ufeff]/g,'')){
      $('edit-text').focus();warn('Indicá qué hay que cambiar y cómo debería quedar.');return;
    }
    progress('revision',text,uploads.edit);
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||busy||!state)return;
  const d=b.dataset;
  if(d.filter){
    filter=d.filter;updateList();
    if(b.closest('#queue'))$('list-title').scrollIntoView({block:'nearest'});
    return;
  }
  switch(d.action){
    case 'guide': explain();break;
    case 'client':setTeam(false);break;
    case 'team':setTeam(true);break;
    case 'reset':askReset();break;
    case 'confirm-reset':
      save(data=>{data.orders=initial().orders},()=>{
        closePanel();resetForm();setTeam(false);notice('Demo reiniciada. Volvés a tener 6 créditos disponibles.');
      });break;
    case 'attach':$(d.target).click();break;
    case 'remove':uploads[d.key].splice(Number(d.index),1);showFiles(d.key);warn('');break;
    case 'close':closePanel();break;
    case 'detail':detail(Number(d.id));break;
    case 'switch':setTeam(!team);detail(currentId);break;
    case 'back':detail(currentId);break;
    case 'revise':detail(currentId,'revision');break;
    case 'confirm':detail(currentId,'confirm');break;
    case 'approve':if(!team)progress('aprobacion','Pieza aprobada.');break;
  }
});
async function boot(){
  try{db=await openDB();await transaction()}
  catch{
    db=null;state=initial();
    $('storage-warning').hidden=false;
    $('storage-warning').textContent='No hay almacenamiento disponible. Los cambios se perderán al recargar esta pestaña.';
  }
  render();
}
boot();
})();
