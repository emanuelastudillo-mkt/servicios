'use strict';
const el=id=>document.getElementById(id);
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
async function start(){
  if(!location.hash)return;
  const err=()=>{el('notice').textContent='No pudimos abrir este informe. Comprobá que el enlace esté completo y corresponda a este panel.'};
  const key=new URLSearchParams(location.hash.slice(1)).get('k');
  if(!key||!/^[A-Za-z0-9_-]{43}$/.test(key))return err();
  const pack=el('pack'),name=pack.dataset.id;
  if(window.top!==window.self||!crypto.subtle||!location.pathname.split('/').includes(name))return err();
  let data;
  try{
    const secret=await crypto.subtle.importKey('raw',decode(key),'AES-GCM',false,['decrypt']);
    const buf=decode(pack.content.textContent.trim());
    const text=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12),additionalData:new TextEncoder().encode(name)},secret,buf.slice(12));
    data=JSON.parse(new TextDecoder().decode(text));
    if(data.path!==name)throw Error();
  }catch{return err()}
  dashboard(data);
}
window.addEventListener('hashchange',()=>location.reload());
function dashboard(d){
  const weeks=d.rows.filter(r=>r.days===7),end=weeks.length-1;
  let wantCompare=true;
  let a=end-11,b=end,metric=1,pg=0,recent=true,rows=[],before=[],compare=false;
  const money=i=>[0,4,6,7].includes(i);
  const cash=new Intl.NumberFormat('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const int=new Intl.NumberFormat('es-AR',{maximumFractionDigits:0});
  const fmt=(v,i)=>v==null?'—':money(i)?'$'+cash.format(v):int.format(v);
  const dt=(s,y=false)=>s.slice(8)+'/'+s.slice(5,7)+(y?'/'+s.slice(0,4):'');
  const span=(r,t=r)=>dt(r.s,r.s.slice(0,4)!==t.e.slice(0,4))+' al '+dt(t.e,true);
  const label=rs=>span(rs[0],rs.at(-1));
  const ratio=(val,den)=>val!=null&&den?val/den:null;
  const titles=['Gasto','Consultas','Alcance único','Clics salientes','Costo por consulta','Visitas web','Costo por clic saliente','Gasto diario medio'];
  const icons=['<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>','<path d="M5 4h14q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 2-2ZM8 10h8m-8 4h4"/>','<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2m0-17a4 4 0 0 1 0 8m2 3q4 1 4 6"/>','<path d="m9 9 12 5-5 2-2 5ZM9 3v2M3 9h2m-1-5 2 2m9-2-2 2m-9 9 2-2"/>'];
  function sum(rs,i){
    const vals=rs.map(r=>r.m[i]).filter(v=>v!=null);
    if(!vals.length)return null;
    return vals.reduce((x,y)=>x+Math.round(y*100),0)/100;
  }
  const value=(rs,i)=>{
    if(!rs.length)return null;if(rs.length===1)return rs[0].m[i];
    if(i===2)return ratio(sum(rs,2),rs.filter(r=>r.m[2]!=null).length);
    if(i===4||i===6)return ratio(sum(rs,0),sum(rs,i===4?1:3));
    if(i===7)return ratio(sum(rs,0),rs.length*7);
    return sum(rs,i);
  };
  function change(i){
    const v=value(rows,i),p=value(before,i);
    if(!compare)return '<span class="change">'+(rows.length===1?'1 semana':rows.length+' sem.')+'</span>';
    if(!p||v==null)return '<span class="change">Sin base</span>';
    const delta=100*(v-p)/p,dir=Math.abs(delta)<.05?0:Math.sign(delta);
    const cls=!dir||i===0||i===7?'':dir*([4,6].includes(i)?-1:1)>0?'good':'bad';
    return '<span class="change '+cls+'">'+(dir>0?'↑ ':dir<0?'↓ ':'')+Math.abs(delta).toFixed(1).replace('.',',')+'%</span>';
  }
  const line=(arr,x,y)=>arr.map((v,i)=>v==null?'':(i&&arr[i-1]!=null?'L':'M')+x(i)+' '+y(v)).join(' ');
  function spark(i){
    const vals=rows.map(r=>r.m[i]),ns=vals.filter(v=>v!=null);
    if(ns.length<2)return '';
    const lo=Math.min(...ns),hi=Math.max(...ns),x=j=>j*96/(vals.length-1),y=v=>hi===lo?12:22-(v-lo)*20/(hi-lo),color=i===metric?'#e85d2c':'#738775';
    return '<svg class="spark" viewBox="0 0 96 25" preserveAspectRatio="none" aria-hidden="true"><path stroke="'+color+'" d="'+line(vals,x,y)+'" vector-effect="non-scaling-stroke"/></svg>';
  }
  function choose(i){metric=i;el('metric').value=i;renderMetrics();graph()}
  function renderMetrics(){
    el('title').textContent='Evolución semanal';
    el('cards').innerHTML='';el('secondary').innerHTML='';
    titles.forEach((title,i)=>{
      let t=i===2&&rows.length>1?'Alcance semanal medio':title;
      const btn=document.createElement('button');
      btn.className=i<4?'card':'secondary';
      btn.setAttribute('aria-pressed',String(i===metric));
      btn.innerHTML=i<4?'<span class="label"><svg viewBox="0 0 24 24">'+icons[i]+'</svg>'+t+'</span><strong>'+fmt(value(rows,i),i)+'</strong><span class="line">'+change(i)+spark(i)+'</span>':'<span>'+t+'</span><strong>'+fmt(value(rows,i),i)+'</strong>'+change(i);
      btn.onclick=()=>{choose(i);el(i<4?'cards':'secondary').children[i%4].focus({preventScroll:true});if(innerWidth<890)el('tendencia').scrollIntoView({block:'start'})};
      el(i<4?'cards':'secondary').append(btn);
    });
  }
  function graph(){
    const i=metric,vs=rows.map(r=>r.m[i]),bs=before.map(r=>r.m[i]);
    const n=vs.length,w=el('plot').clientWidth,h=innerWidth<=650?222:260;
    if(w<50)return;
    const r=w-12,l=w<450?53:70,bot=h-33,top=23;
    const max=Math.max(1,...vs,...bs),exp=10**Math.floor(Math.log10(max/4)),hi=4*exp*Math.ceil(max/4/exp);
    const x=j=>l+(r-l)*(n===1?0.5:j/(n-1)),y=v=>bot-(bot-top)*v/hi;
    const compact=v=>(money(i)?'$':'')+(v>=1e6?(+(v/1e6).toFixed(2))+' M':v>=1000?(+(v/1000).toFixed(2))+' mil':+v.toFixed(2)).toString().replace('.',',');
    let svg='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" font-size="11" fill="#63665c"><defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ef733b" stop-opacity=".23"/><stop offset="1" stop-color="#ef733b" stop-opacity=".015"/></linearGradient></defs>';
    for(let j=0;j<=4;j++){
      const v=hi*j/4,z=y(v);
      svg+='<path d="M'+l+' '+z+'H'+r+'" stroke="#e3e4dc" stroke-width="1"/><text x="'+(l-9)+'" y="'+(z+4)+'" text-anchor="end">'+compact(v)+'</text>';
    }
    const ticks=Math.min(n,Math.max(2,Math.floor((r-l)/62)));
    for(let j=0;j<ticks;j++){
      const k=n===1?0:Math.round(j*(n-1)/(ticks-1));
      svg+='<text x="'+x(k)+'" y="'+(bot+21)+'" text-anchor="'+(k===n-1&&n>1?'end':'middle')+'">'+dt(rows[k].s)+'</text>';
    }
    const path=line(vs,x,y);
    if(n>1)for(let j=0;j<n;j++){
      if(vs[j]==null)continue;
      let k=j;
      while(k+1<n&&vs[k+1]!=null)k++;
      if(k>j)svg+='<path fill="url(#wash)" d="'+line(vs.slice(j,k+1),m=>x(m+j),y)+' L'+x(k)+' '+bot+' L'+x(j)+' '+bot+' Z"/>';
      j=k;
    }
    if(compare)svg+='<path stroke="#879384" stroke-width="2" stroke-dasharray="5 5" fill="none" d="'+line(bs,x,y)+'"/>';
    svg+='<path stroke="#e85d2c" stroke-width="2.7" fill="none" d="'+path+'"/>';
    [bs,vs].forEach((values,t)=>values.forEach((v,j)=>{
      if(v!=null&&(n<=18||j===n-1||values[j-1]==null&&values[j+1]==null))svg+='<circle cx="'+x(j)+'" cy="'+y(v)+'" r="'+(t?3.8:2.8)+'" fill="'+(t?'#e85d2c':'#879384')+'" stroke="#fffefa" stroke-width="1.5"/>';
    }));
    const valid=vs.filter(v=>v!=null),peak=vs.indexOf(Math.max(...valid));
    if(!valid.length&&!bs.some(v=>v!=null))svg+='<text x="'+w/2+'" y="110" text-anchor="middle" font-size="13">Sin datos en este período</text>';
    svg+='<path id="cursor" visibility="hidden" d="M0 '+top+'V'+bot+'" stroke="#52584f" stroke-width="1"/><circle id="dot" visibility="hidden" r="5" stroke="white" fill="#e85d2c"/></svg>';
    el('graph').innerHTML=svg;
    el('legend').innerHTML='<span>'+label(rows)+'</span>'+(compare?'<span>'+label(before)+'</span>':'');
    const foot=(peak<0?'Meta no informó esta métrica.':'Máximo semanal &nbsp; <b>'+fmt(vs[peak],i)+'</b> &nbsp; · &nbsp; '+span(rows[peak]))+(valid.length<n?' &nbsp; · &nbsp; '+valid.length+' de '+n+' con dato':'');
    el('footplot').innerHTML=foot;
    const area=el('plot'),tip=el('tip'),cur=el('cursor'),dot=el('dot');
    let at=n-1;
    function inspect(j){
      at=j;cur.setAttribute('transform','translate('+x(j)+' 0)');cur.setAttribute('visibility','visible');
      dot.setAttribute('cx',x(j));dot.setAttribute('cy',y(vs[j]));dot.setAttribute('visibility',vs[j]==null?'hidden':'visible');
      tip.hidden=false;
      tip.innerHTML=span(rows[j])+'<strong>'+fmt(vs[j],i)+'</strong>'+(compare?'<small>'+span(before[j])+' · '+fmt(bs[j],i)+'</small>':'');
      tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(j)>w/2?x(j)-tip.offsetWidth-12:x(j)+12))+'px';
      el('footplot').textContent=titles[i]+' · '+span(rows[j])+' · '+fmt(vs[j],i)+(compare?'  /  Anterior '+fmt(bs[j],i):'');
    }
    function hide(){tip.hidden=true;cur.setAttribute('visibility','hidden');dot.setAttribute('visibility','hidden');el('footplot').innerHTML=foot}
    hide();
    area.onpointerdown=area.onpointermove=e=>inspect(Math.min(n-1,Math.max(0,Math.round((e.clientX-area.getBoundingClientRect().left-l)*(n-1)/(r-l)))));
    area.onpointerleave=area.onblur=hide;
    area.onkeydown=e=>{if(e.key==='Escape')hide();if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect(Math.min(n-1,Math.max(0,at+(e.key==='ArrowLeft'?-1:1))))}};
  }
  function tableRows(){const list=a===0&&b===end?d.rows:rows;return recent?[...list].reverse():list}
  function table(){
    const list=tableRows(),part=list.slice(pg*8,pg*8+8);
    el('rows').innerHTML=part.map(r=>'<tr><td>'+span(r)+(r.days<7?' · parcial':'')+'</td>'+[0,1,2,3,5,4].map(i=>'<td>'+fmt(r.m[i],i)+'</td>').join('')+'</tr>').join('');
    el('count').textContent=rows.length+(rows.length===1?' semana completa':' semanas completas')+(list.length>rows.length?' y un período parcial':'')+' · Importes en ARS';
    el('page').textContent=(pg*8+1)+'–'+(pg*8+part.length)+' de '+list.length;
    el('prev').disabled=pg===0;el('next').disabled=pg*8+part.length>=list.length;
  }
  function render(){
    rows=weeks.slice(a,b+1);pg=0;
    const ok=a>=rows.length,box=el('compare');
    box.disabled=!ok;box.checked=ok&&wantCompare;compare=box.checked;
    before=compare?weeks.slice(a-rows.length,a):[];
    el('date').textContent=label(rows)+'  ·  '+(rows.length===1?'1 semana':rows.length+' semanas')+'  ·  ARS';
    const gaps=[1,3,5].map(i=>rows.filter(r=>r.m[i]==null).length);
    el('baseline').textContent=(compare?'Variación frente al '+label(before):!ok?'Sin período anterior completo para comparar.':'Comparación desactivada.')+(gaps.some(Boolean)?' Hay semanas sin datos.':'');
    el('from').value=a;el('to').value=b;
    el('explain').innerHTML=[
      'Meta Ads informó un alcance único de '+int.format(d.unique)+' cuentas entre el '+label(weeks)+'. En selecciones de varias semanas la tarjeta muestra el promedio de los alcances semanales. Una cuenta puede aparecer en semanas distintas.',
      'Las consultas son conversaciones con mensajes iniciadas atribuidas a los anuncios. No equivalen a clientes únicos.',
      'Los clics salientes pueden dirigir a distintos destinos fuera de Meta. Las visitas web registran cargas de la página de destino. No identifican un dominio específico.',
      'Los costos se calculan dividiendo el gasto total de todas las campañas por las consultas o los clics informados. El promedio diario divide el gasto por los días seleccionados.',
      'Un guion indica que no hay dato o que no se puede calcular. Los totales suman los valores informados. Los huecos en las líneas conservan los datos ausentes.',
      'Semanas sin dato en la selección · '+gaps[0]+' de consultas, '+gaps[1]+' de clics y '+gaps[2]+' de visitas. Los costos pueden verse afectados por la falta de datos.',
      'La comparación usa las semanas completas inmediatamente anteriores, en igual cantidad. El tramo del '+span(d.rows[0])+' no tuvo datos y solo aparece al elegir todo el histórico.',
      'Las cifras son una captura de Meta Ads al '+dt(d.updated,true)+'. Las atribuciones pueden cambiar con el tiempo.'
    ].map(s=>'<p>'+s+'</p>').join('');
    renderMetrics();table();graph();
  }
  el('client').textContent=d.client;
  el('stamp').textContent='Datos consultados el '+dt(d.updated,true);
  el('metric').innerHTML=titles.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
  el('metric').value=metric;
  el('metric').onchange=e=>choose(+e.target.value);
  for(const id of ['from','to'])el(id).innerHTML=weeks.map((r,j)=>'<option value="'+j+'">'+span(r)+'</option>').join('');
  el('range').onchange=e=>{
    const v=e.target.value;
    el('custom').hidden=v!=='custom';
    if(v!=='custom'){b=end;a=v==='all'?0:Math.max(0,b+1-Number(v))}
    render();
  };
  el('from').onchange=e=>{a=+e.target.value;b=Math.max(a,b);render()};
  el('to').onchange=e=>{b=+e.target.value;a=Math.min(a,b);render()};
  el('compare').onchange=e=>{wantCompare=e.target.checked;render()};
  el('order').onclick=()=>{recent=!recent;pg=0;el('order').textContent=recent?'Más recientes ↓':'Más antiguas ↑';table()};
  el('prev').onclick=()=>{pg--;table()};el('next').onclick=()=>{pg++;table()};
  el('csv').onclick=()=>{
    const nums=v=>v==null?'':String(v).replace('.',',');
    const lines=['Desde;Hasta;Días;Gasto ARS;Consultas;Alcance único semanal;Clics salientes;Visitas web;Costo por consulta ARS;Costo por clic saliente ARS;Gasto diario medio ARS'];
    for(const r of tableRows())lines.push([r.s,r.e,r.days,...[0,1,2,3,5,4,6,7].map(i=>nums(r.m[i]))].join(';'));
    const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');
    link.download=d.path+'_'+tableRows().map(r=>r.s).sort()[0]+'_'+rows.at(-1).e+'.csv';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  el('gate').hidden=true;el('app').hidden=false;
  const nav=document.querySelector('nav');nav.hidden=false;
  nav.querySelectorAll('a').forEach(t=>t.onclick=e=>{e.preventDefault();el(t.dataset.to).scrollIntoView({behavior:'smooth'})});
  render();
  new ResizeObserver(graph).observe(el('graph'));
}
start();
