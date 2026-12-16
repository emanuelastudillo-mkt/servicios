'use strict';
function renderSales(sales){
  const years=Object.keys(sales.series).sort().reverse();
  const monthNames='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
  const months=monthNames.map((name,i)=>({name,i}));
  const number=v=>v==null?'—':String(v);
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const incomplete=(y,i)=>y+'-'+String(i+1).padStart(2,'0')===sales.partial;
  const displayed=(y,i)=>number(sales.series[y][i])+(incomplete(y,i)?' *':'');
  const diff=(a,b)=>a==null||b==null?'—':(a>b?'+':'')+(a-b);
  const root=document.createElement('section');
  root.id='ventas';
  root.innerHTML=`<article>
    <div class="line"><div><div class="kicker"><i></i> COMERCIAL</div><h2>Ventas mensuales</h2></div>
    <div class="line"><select aria-label="Años de ventas" id="saleYear"></select><button id="saleFile">Descargar ventas</button></div></div>
    <p class="sub">Unidades por mes calendario. El filtro semanal de Meta Ads no modifica este gráfico.</p>
    <div class="saleStats"></div>
    <div class="saleFigure"><div class="saleLegend"></div>
    <div class="salePlot"></div></div>
    <div class="saleRead" aria-live="polite"></div>
    <details class="saleDetails"><summary>Ver ventas mes a mes</summary><div class="scroll"><table></table></div></details>
    <p class="salesNote"></p></article>`;
  document.getElementById('tendencia').after(root);
  const nav=document.querySelector('nav'),jump=document.createElement('a');
  jump.href='#ventas';jump.dataset.to='ventas';jump.textContent='Ventas';
  nav.insertBefore(jump,nav.lastElementChild);
  const q=selector=>root.querySelector(selector);
  const picker=q('#saleYear');
  if(years.length>1)picker.add(new Option(years[0]+' vs. '+years[1],'both'));
  years.forEach(y=>picker.add(new Option(y,y)));
  const active=()=>picker.value==='both'?years.slice(0,2):[picker.value];
  function show(){
    const ys=active(),[year,prev]=ys;
    const cells=ys.map(y=>sales.series[y]);
    const common=months.filter(({i})=>ys.every(y=>sales.series[y][i]!=null&&!incomplete(y,i)));
    const amounts=cells.map(c=>sum(common.map(({i})=>c[i])));
    const total=(y,c)=>{
      const withData=c.filter(v=>v!=null);
      return '<div><span>'+y+' · Ventas registradas</span><strong>'+(withData.length?sum(withData):'—')+'</strong><small>'+withData.length+' meses con datos'+(sales.partial?.startsWith(y)?' · incluye mes en curso':'')+'</small></div>';
    };
    let stats=ys.map((y,j)=>total(y,cells[j])).join('');
    if(prev&&common.length){
      const delta=amounts[1]?((amounts[0]/amounts[1]-1)*100):null;
      const range=common.length===common.at(-1).i-common[0].i+1?monthNames[common[0].i]+' a '+common.at(-1).name.toLowerCase():common.length+' meses';
      stats+='<div><span>'+range+' · Meses completos en común</span><strong>'+amounts[0]+' vs. '+amounts[1]+'</strong><small>'+year+' frente a '+prev+(delta==null?'':' · '+(delta>0?'+':'')+delta.toFixed(1).replace('.',',')+' %')+'</small></div>';
    }else if(!prev&&common.length){
      const high=Math.max(...common.map(({i})=>cells[0][i]));
      stats+='<div><span>Promedio por mes completo</span><strong>'+(amounts[0]/common.length).toFixed(1).replace('.',',')+'</strong><small>'+common.length+' meses con datos</small></div><div><span>Máximo mensual</span><strong>'+high+'</strong><small>'+common.filter(({i})=>cells[0][i]===high).map(m=>m.name).join(' · ')+'</small></div>';
    }
    q('.saleStats').innerHTML=stats;
    q('.saleLegend').innerHTML=ys.map(y=>'<span class="saleY'+years.indexOf(y)+'">'+y+'</span>').join('')+'<small>— Sin dato</small>'+(ys.some(y=>sales.partial?.startsWith(y))?'<small>* Mes en curso</small>':'');
    const max=Math.max(...cells.flat(),1);
    const title=i=>monthNames[i]+' · '+ys.map(y=>y+' · '+(sales.series[y][i]==null?'Sin dato':displayed(y,i))).join('    /    ')+(prev&&common.some(m=>m.i===i)?'    ·    Diferencia '+diff(cells[0][i],cells[1][i]):'');
    q('.salePlot').innerHTML=months.map(({name,i})=>'<button type="button" aria-label="'+title(i)+'"><span class="saleBars">'+ys.map(y=>{
      const val=sales.series[y][i];
      return '<span class="saleY'+years.indexOf(y)+(incomplete(y,i)?' partial':'')+'" style="height:'+((val||0)*89/max)+'%"><b>'+displayed(y,i)+'</b></span>';
    }).join('')+'</span><span>'+name.slice(0,3)+'</span></button>').join('');
    const buttons=[...q('.salePlot').querySelectorAll('button')];
    function select(i){
      q('.saleRead').textContent=title(i);
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    }
    buttons.forEach((b,i)=>b.onfocus=b.onclick=b.onmouseenter=()=>select(i));
    select(Math.max(0,cells[0].findLastIndex(v=>v!=null)));
    q('table').innerHTML='<thead><tr><th>Mes</th>'+ys.map(y=>'<th>'+y+'</th>').join('')+(prev?'<th>Diferencia</th>':'')+'</tr></thead><tbody>'+months.map(({name,i})=>'<tr><td>'+name+'</td>'+ys.map(y=>'<td>'+displayed(y,i)+'</td>').join('')+(prev?'<td>'+(common.some(m=>m.i===i)?diff(cells[0][i],cells[1][i]):'—')+'</td>':'')+'</tr>').join('')+'</tbody>';
    q('.salesNote').textContent=sales.note+' Consulta del '+sales.asof.split('-').reverse().join('/')+'. La planilla no atribuye estas ventas a anuncios específicos.';
  }
  picker.onchange=show;
  q('#saleFile').onclick=()=>{
    const lines=['Año;Mes;Ventas;Estado'];
    for(const y of active())for(const {name,i} of months){
      const v=sales.series[y][i];
      lines.push([y,name,v??'',v==null?'Sin dato':incomplete(y,i)?'En curso':'Completo'].join(';'));
    }
    const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.download='Ventas_'+active().join('_')+'.csv';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  show();
}
