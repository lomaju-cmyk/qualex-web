/* Qualex · scripts del sitio */
document.querySelectorAll('.copy').forEach(function(btn){
  btn.addEventListener('click', function(){
    var el = document.getElementById(btn.dataset.copy);
    var text = el.textContent.trim();
    var original = btn.textContent;
    function done(msg){ btn.textContent = msg; setTimeout(function(){ btn.textContent = original; }, 1800); }
    function fallback(){
      var r = document.createRange(); r.selectNodeContents(el);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      done('Texto seleccionado');
    }
    try {
      navigator.clipboard.writeText(text).then(function(){ done('Copiado'); }, fallback);
    } catch(e){ fallback(); }
  });
});

(function(){
  var el=document.getElementById('cl-data'); if(!el) return;
  var D=JSON.parse(el.textContent);
  var S={hot:'Hotelería y turismo',com:'Comercio y distribución',res:'Restaurantes y alimentos',serv:'Tecnología y servicios',cons:'Construcción, industria y energía',sal:'Salud y belleza',pub:'Entidades públicas y agremiaciones'};
  var root=document.getElementById('cl'), chips=document.getElementById('cl-chips'), count=document.getElementById('cl-count');
  var bP=document.getElementById('cl-pause'), bPrev=document.getElementById('cl-prev'), bNext=document.getElementById('cl-next'), bGrid=document.getElementById('cl-grid-btn'), grid=document.getElementById('cl-grid');
  var rails=[].slice.call(root.querySelectorAll('.rail'));
  var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  var cur='all', paused=false, hover=false, focusIn=false;
  function speed(){return RM.matches?14:36;}
  function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function tileHTML(o,hide){
    return '<li class="tile"'+(hide?' aria-hidden="true"':'')+' title="'+esc(o.n)+'"><img src="'+o.f+'" width="'+o.w+'" height="'+o.h+'" alt="'+(hide?'':esc(o.n))+'" draggable="false" decoding="async"><span class="nm">'+esc(o.n)+'</span></li>';
  }
  function tileW(o,H,maxW){return Math.min(maxW,o.w*H/o.h)+(H>60?36:28)+2+14;}
  // mezcla intercalada por sector para la vista "Todos"
  var MIX=(function(){var g={},ks=[],out=[],i;D.forEach(function(o){if(!g[o.s]){g[o.s]=[];ks.push(o.s);}g[o.s].push(o);});
    for(i=0;out.length<D.length;i++) ks.forEach(function(k){if(g[k][i]) out.push(g[k][i]);}); return out;})();
  // chips
  var counts={all:D.length}; D.forEach(function(o){counts[o.s]=(counts[o.s]||0)+1;});
  var order=Object.keys(S).sort(function(a,b){return counts[b]-counts[a];});
  chips.innerHTML='<button type="button" class="chip" data-s="all" aria-pressed="true">Todos <b>'+D.length+'</b></button>'+
    order.map(function(k){return '<button type="button" class="chip" data-s="'+k+'" aria-pressed="false">'+S[k]+' <b>'+counts[k]+'</b></button>';}).join('');
  chips.addEventListener('click',function(e){
    var b=e.target.closest('.chip'); if(!b) return;
    cur=b.getAttribute('data-s');
    [].forEach.call(chips.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false');});
    build();
  });
  function fill(rail,list){
    var tr=rail.querySelector('.track'); rail._tr=tr; rail._x=0; rail._push=0; rail._half=0;
    if(!list.length){rail.hidden=true; tr.innerHTML=''; return;}
    rail.hidden=false;
    var small=window.innerWidth<=700, H=small?58:72, maxW=small?160:200;
    var setW=list.reduce(function(s,o){return s+tileW(o,H,maxW);},0);
    var reps=Math.max(1,Math.ceil((rail.clientWidth||window.innerWidth)*1.2/setW));
    var html='', i, r;
    for(r=0;r<reps*2;r++) for(i=0;i<list.length;i++) html+=tileHTML(list[i], r>0);
    tr.innerHTML=html;
    rail._n=list.length*reps;
    measure(rail);
  }
  function measure(rail){
    var tr=rail._tr; if(!tr||!tr.children.length) return;
    var a=tr.children[0], b=tr.children[rail._n];
    rail._half=b?(b.offsetLeft-a.offsetLeft):0;
  }
  function build(){
    var items=cur==='all'?MIX:D.filter(function(o){return o.s===cur;});
    var two=items.length>=14;
    var g=two?[items.filter(function(_,i){return i%2===0;}),items.filter(function(_,i){return i%2===1;})]:[items,[]];
    fill(rails[0],g[0]); fill(rails[1],g[1]);
    grid.innerHTML=items.map(function(o){return tileHTML(o,false).replace('decoding="async"','decoding="async" loading="lazy"');}).join('');
    count.innerHTML='Mostrando <strong>'+items.length+'</strong> '+(items.length===1?'empresa':'empresas')+(cur==='all'?' de todos los sectores':' · '+S[cur]);
  }
  // animation loop
  var last=0;
  function tick(t){
    var dt=last?Math.min(0.05,(t-last)/1000):0; last=t;
    var still=paused||hover||focusIn||root.classList.contains('as-grid');
    rails.forEach(function(r,i){
      if(r.hidden||!r._half) return;
      if(!r._drag){
        if(!still) r._x+=(i?1:-1)*speed()*dt;
        if(r._push){var d=r._push*Math.min(1,dt*7); if(Math.abs(r._push)<0.5) d=r._push; r._x+=d; r._push-=d;}
      }
      var h=r._half; r._x=-((((-r._x)%h)+h)%h);
      r._tr.style.transform='translate3d('+r._x.toFixed(2)+'px,0,0)';
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function nudge(dir){rails.forEach(function(r){if(!r.hidden) r._push+=dir*Math.max(240,r.clientWidth*0.55);});}
  bPrev.addEventListener('click',function(){nudge(1);});
  bNext.addEventListener('click',function(){nudge(-1);});
  bP.addEventListener('click',function(){
    paused=!paused; bP.setAttribute('aria-pressed',paused?'true':'false'); bP.textContent=paused?'Reanudar':'Pausar';
  });
  bGrid.addEventListener('click',function(){
    var g=root.classList.toggle('as-grid');
    bGrid.setAttribute('aria-pressed',g?'true':'false');
    var lb=g?'Volver al banner en movimiento':'Ver todos en cuadrícula';
    bGrid.setAttribute('aria-label',lb); bGrid.title=lb;
    bPrev.disabled=bNext.disabled=bP.disabled=g;
    if(!g) rails.forEach(measure);
  });
  rails.forEach(function(r){
    r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse') hover=true;});
    r.addEventListener('pointerleave',function(){hover=false;});
    r.addEventListener('pointerdown',function(e){
      if(e.button!==0) return;
      r._drag={x0:e.clientX,xs:r._x,id:e.pointerId}; r._push=0;
      try{r.setPointerCapture(e.pointerId);}catch(_){}
      r.classList.add('dragging');
    });
    r.addEventListener('pointermove',function(e){
      if(!r._drag||e.pointerId!==r._drag.id) return;
      r._x=r._drag.xs+(e.clientX-r._drag.x0);
    });
    function end(e){ if(!r._drag) return; r._drag=null; r.classList.remove('dragging'); }
    r.addEventListener('pointerup',end); r.addEventListener('pointercancel',end);
  });
  var sec=document.getElementById('clientes');
  sec.addEventListener('keydown',function(e){
    if(e.target.closest('.chips')) return;
    if(e.key==='ArrowLeft'){nudge(1);} else if(e.key==='ArrowRight'){nudge(-1);}
  });
  var rt; window.addEventListener('resize',function(){clearTimeout(rt); rt=setTimeout(build,200);});
  build();
})();

(function(){
  var tabs=[].slice.call(document.querySelectorAll('#bpm .tab')); if(!tabs.length) return;
  function sel(t){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});}
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){sel(t);});
    t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!k)return;e.preventDefault();var n=tabs[(i+k+tabs.length)%tabs.length];sel(n);n.focus();});
  });
})();

(function(){
  var f=document.getElementById('wa-float'), m=document.getElementById('wa-menu'), w=document.getElementById('wa-wrap'); if(!f||!m) return;
  function set(o){m.hidden=!o; f.setAttribute('aria-expanded',o?'true':'false');}
  f.addEventListener('click',function(e){e.preventDefault(); set(m.hidden);});
  document.addEventListener('click',function(e){ if(!w.contains(e.target)) set(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ set(false); } });
  m.addEventListener('click',function(e){ if(e.target.closest('a')) setTimeout(function(){set(false);},100); });
})();

/* ===== Menú principal con submenús ===== */
(function(){
  var btns=[].slice.call(document.querySelectorAll('[data-dd]')), nav=document.getElementById('navx'), burger=document.getElementById('burger');
  function closeAll(ex){btns.forEach(function(b){if(b!==ex){b.setAttribute('aria-expanded','false');document.getElementById(b.dataset.dd).classList.remove('open');}});}
  btns.forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var dd=document.getElementById(b.dataset.dd),open=!dd.classList.contains('open');closeAll(b);dd.classList.toggle('open',open);b.setAttribute('aria-expanded',open?'true':'false');});});
  document.addEventListener('click',function(e){if(!e.target.closest('.dd'))closeAll(null);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeAll(null);}});
  [].slice.call(document.querySelectorAll('.dd a')).forEach(function(a){a.addEventListener('click',function(){closeAll(null);if(nav){nav.classList.remove('show');}if(burger){burger.setAttribute('aria-expanded','false');}});});
  if(burger&&nav){burger.addEventListener('click',function(e){e.stopPropagation();var s=nav.classList.toggle('show');burger.setAttribute('aria-expanded',s?'true':'false');});}
})();
function qxEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function qxRows(rows){return rows.map(function(r){return '<li><span class="k '+(r[0]==='LEY'?'ley':'iso')+'">'+r[0]+'</span><span>'+qxEsc(r[1])+'</span></li>';}).join('');}
function qxPanel(grid,panel,items,render){
  if(!grid||!panel) return null;
  function close(){panel.hidden=true;items.forEach(function(x){x.setAttribute('aria-expanded','false');});grid.appendChild(panel);}
  function open(i,scroll){var b=items[i];
    if(b.getAttribute('aria-expanded')==='true'&&!scroll){close();return;}
    items.forEach(function(x){x.setAttribute('aria-expanded','false');});b.setAttribute('aria-expanded','true');
    panel.innerHTML=render(i);panel.querySelector('.x').addEventListener('click',close);
    b.parentNode.insertBefore(panel,b.nextSibling);panel.hidden=false;
    if(scroll){b.scrollIntoView({behavior:'smooth',block:'start'});}}
  items.forEach(function(b,i){b.addEventListener('click',function(){open(i,false);});});
  return open;
}
/* ===== Franja 3: soluciones por sector ===== */
(function(){
  var grid=document.getElementById('sgrid'); if(!grid) return;
  var D={
   hot:['Hotelería y turismo',[['NTC','NTC 6503:2024 · sostenibilidad en establecimientos de alojamiento'],['LEY','Ley 2068 de 2020 · Ley de Turismo, Tarjeta de Registro de Alojamiento'],['LEY','Ley 1581 de 2012 · datos personales de huéspedes'],['LEY','Res. 2674 de 2013 · BPM, si presta servicio de alimentos'],['LEY','Res. 2184 de 2019 · código de colores para residuos']]],
   res:['Restaurantes y alimentos',[['LEY','Res. 2674 de 2013 · BPM, manipuladores y plan de saneamiento'],['LEY','Res. 2115 de 2007 · calidad del agua para consumo humano'],['LEY','Decreto 1686 de 2012 y Decreto 162 de 2021 · bebidas alcohólicas'],['LEY','Res. 5109 de 2005 · rotulado de alimentos envasados'],['LEY','Ley 9 de 1979 · Código Sanitario'],['ISO','ISO 22000:2018 · inocuidad de los alimentos']]],
   sal:['Salud y belleza',[['LEY','Res. 3100 de 2019 · habilitación de prestadores de servicios de salud'],['LEY','Ley 1581 de 2012 · datos de pacientes y clientes'],['LEY','Res. 773 de 2021 · productos químicos (SGA)'],['LEY','Ley 9 de 1979 · Código Sanitario'],['LEY','Res. 2184 de 2019 · código de colores para residuos']]],
   com:['Comercio y distribución',[['LEY','Ley 1581 de 2012 · datos personales de clientes'],['LEY','Ley 1503 de 2011 y Res. 40595 de 2022 · PESV, según el tamaño de su flota'],['LEY','Res. 2184 de 2019 · código de colores para residuos'],['ISO','ISO 9001:2026 · gestión de la calidad']]],
   cons:['Construcción, industria y energía',[['LEY','Res. 4272 de 2021 · trabajo en alturas'],['LEY','Res. 773 de 2021 · productos químicos (SGA)'],['LEY','Ley 1503 de 2011 y Res. 40595 de 2022 · PESV, según el tamaño de su flota'],['ISO','ISO 45001:2018 · seguridad y salud en el trabajo'],['ISO','ISO 14001:2026 · gestión ambiental']]],
   tec:['Tecnología, transporte y servicios',[['LEY','Ley 1581 de 2012 y Decreto 1074 de 2015 · datos personales'],['LEY','Ley 1503 de 2011 y Res. 40595 de 2022 · PESV, según el tamaño de su flota'],['ISO','ISO/IEC 27001:2022 · seguridad de la información'],['ISO','ISO 9001:2026 · gestión de la calidad'],['ISO','ISO 31000:2018 · gestión del riesgo']]]};
  var tiles=[].slice.call(grid.querySelectorAll('.stile')), keys=tiles.map(function(t){return t.dataset.sec;});
  var open=qxPanel(grid,document.getElementById('spanel'),tiles,function(i){var d=D[keys[i]];
    return '<div class="ph"><h3>Normatividad que le aplica · '+qxEsc(d[0])+'</h3><button class="x" type="button">Cerrar ✕</button></div><ul>'+qxRows(d[1])+'</ul>'+
      '<p class="cm"><span class="k ley">LEY</span><b>Además, como todo empleador:</b> SG-SST · Decreto 1072 de 2015 y estándares mínimos de la Res. 0312 de 2019.</p>'+
      '<div class="lk"><a href="#contacto">Ver lo que le aplica a su empresa →</a><a href="normatividad.html">Normatividad completa →</a><a href="servicios.html">Servicios →</a></div>';});
  function fromHash(){var m=/^#sector-(\w+)/.exec(location.hash);if(!m)return;var i=keys.indexOf(m[1]);if(i<0)return;
    if(tiles[i].getAttribute('aria-expanded')!=='true') open(i,true); else tiles[i].scrollIntoView({behavior:'smooth',block:'start'});}
  window.addEventListener('hashchange',fromHash); fromHash();
  [].slice.call(document.querySelectorAll('#dd-sol a')).forEach(function(a){a.addEventListener('click',function(e){var i=keys.indexOf(a.dataset.sec);if(i<0)return;e.preventDefault();history.replaceState(null,'','#sector-'+a.dataset.sec);open(i,true);});});
})();
/* ===== Formación: programas ===== */
(function(){
  var cg=document.getElementById('cgrid'); if(!cg) return;
  var CD=[
   ['Manipulación de alimentos y bebidas','Curso propio de 11 horas sobre BPM, bebidas y saneamiento básico. El temario completo queda en la página BPM.',[['LEY','Res. 2674 de 2013 · BPM y capacitación de manipuladores de alimentos'],['LEY','Decreto 1686 de 2012 · bebidas alcohólicas']]],
   ['Inducción y reinducción en SST','Programa anual de capacitación, identificación de peligros y control de riesgos de cada puesto de trabajo.',[['LEY','Decreto 1072 de 2015, art. 2.2.4.6.11 · capacitación en SST'],['LEY','Res. 0312 de 2019 · estándares mínimos del SG-SST']]],
   ['Comités COPASST y de Convivencia Laboral','Convocatoria, elección, inducción y formación de sus integrantes en funciones, investigación de incidentes y prevención del acoso laboral.',[['LEY','Res. 2013 de 1986 · COPASST'],['LEY','Ley 1010 de 2006 · acoso laboral']]],
   ['Brigadas y plan de emergencias','Primeros auxilios, evacuación, control de conatos de incendio y simulacros.',[['LEY','Decreto 1072 de 2015, art. 2.2.4.6.25 · prevención, preparación y respuesta ante emergencias']]],
   ['Riesgo químico y SGA','Lectura de etiquetas, pictogramas y fichas de datos de seguridad; almacenamiento y manejo seguro.',[['LEY','Decreto 1496 de 2018 · Sistema Globalmente Armonizado (SGA)'],['LEY','Res. 773 de 2021 · aplicación del SGA en los lugares de trabajo']]],
   ['Ergonomía y pausas activas','Higiene postural, manipulación de cargas y rutinas de pausas activas para prevenir lesiones osteomusculares.',[['LEY','Decreto 1072 de 2015 · SG-SST'],['LEY','Res. 0312 de 2019 · estándares mínimos']]],
   ['Prevención de caídas','Sensibilización sobre el riesgo de caída y verificación de que el personal que trabaja en alturas tenga su certificación vigente.',[['LEY','Res. 4272 de 2021 · trabajo seguro en alturas']]],
   ['Seguridad vial','Formación de conductores y actores viales dentro del Plan Estratégico de Seguridad Vial.',[['LEY','Ley 1503 de 2011 · seguridad vial'],['LEY','Res. 40595 de 2022 · metodología del PESV']]],
   ['Sistemas de gestión ISO','Competencia y toma de conciencia del personal; formación de auditores internos de calidad, ambiental y SST.',[['ISO','ISO 9001:2026, ISO 14001:2026 e ISO 45001:2018, numerales 7.2 y 7.3'],['ISO','ISO 19011 · auditoría de sistemas de gestión']]],
   ['Tratamiento de datos personales','Socialización de la política, autorizaciones y atención de consultas y reclamos de los titulares.',[['LEY','Ley 1581 de 2012 · protección de datos personales'],['LEY','Decreto 1074 de 2015 · reglamentación']]]];
  var REG={1:'El curso virtual de 50 horas del SG-SST lo expiden solo entidades autorizadas (Res. 4927 de 2016). Lo orientamos y lo incorporamos al sistema.',6:'La certificación para trabajo en alturas la expiden solo entidades autorizadas (Res. 4272 de 2021). Verificamos que esté vigente.'};
  var cs=[].slice.call(cg.querySelectorAll('.ctile'));
  qxPanel(cg,document.getElementById('cpanel'),cs,function(i){var d=CD[i];
    return '<div class="ph"><h3>'+qxEsc(d[0])+'</h3><button class="x" type="button">Cerrar ✕</button></div>'+
      '<div class="rb"><div><h4>Contenido</h4><p>'+qxEsc(d[1])+'</p></div><div><h4>Norma de referencia</h4><ul>'+qxRows(d[2])+'</ul></div></div>'+
      (REG[i]?'<p class="reg">'+REG[i]+'</p>':'')+
      '<div class="meth"><b>Cómo lo hacemos:</b><span>Necesidades</span>→<span>Plan anual</span>→<span>Sesiones</span>→<span>Evaluación</span>→<span>Evidencia</span>→<span>Eficacia</span></div>'+
      '<div class="lk"><a href="formacion.html">Ver programa completo →</a><a href="#contacto">Solicitar capacitación →</a></div>';});
})();
/* ===== Franja 4: etapas de trabajo ===== */
(function(){
  var rg=document.getElementById('rgrid'); if(!rg) return;
  var RD=[
   ['Análisis','Conocemos la organización: contexto, procesos, sector y partes interesadas, y recorremos las instalaciones para identificar peligros.',
    [['ISO','Normas ISO de sistemas de gestión (9001, 14001, 45001, 27001), cláusula 4: contexto de la organización y partes interesadas.'],['ISO','ISO 45001:2018, numerales 6.1.2 y 6.1.3: identificación de peligros y de requisitos legales.'],['LEY','Decreto 1072 de 2015, art. 2.2.4.6.15: identificación de peligros, evaluación y valoración de los riesgos.']],
    'Matriz de peligros, matriz de requisitos legales y mapa de partes interesadas.'],
   ['Diagnóstico','Medimos la brecha entre lo que la empresa hace y lo que exigen los requisitos legales, normativos y sectoriales.',
    [['LEY','Decreto 1072 de 2015, art. 2.2.4.6.16: evaluación inicial del SG-SST.'],['LEY','Res. 0312 de 2019: autoevaluación de los estándares mínimos del SG-SST.'],['LEY','Res. 2674 de 2013: requisitos sanitarios y de BPM que verifica la autoridad (sector alimentos).']],
    'Informe de diagnóstico con el porcentaje de cumplimiento y las brechas priorizadas.'],
   ['Diseño · Planear','Definimos políticas, objetivos, mapa de procesos y matriz legal, con un plan de trabajo.',
    [['ISO','Cláusula 5 (liderazgo y política) y cláusula 6 (planificación y objetivos) de las normas ISO de sistemas de gestión.'],['LEY','Decreto 1072 de 2015, arts. 2.2.4.6.5 (política de SST), 2.2.4.6.17 (planificación) y 2.2.4.6.18 (objetivos).']],
    'Política aprobada por la dirección, objetivos con indicadores y plan de trabajo anual.'],
   ['Documentación','Elaboramos procedimientos, formatos, manuales y registros codificados, adaptados a la operación real.',
    [['ISO','Numeral 7.5 de las normas ISO de sistemas de gestión: información documentada.'],['LEY','Decreto 1072 de 2015, arts. 2.2.4.6.12 (documentación) y 2.2.4.6.13 (conservación de los documentos: registros como los conceptos de los exámenes médicos ocupacionales se conservan mínimo 20 años desde que termina la relación laboral).'],['LEY','Ley 1581 de 2012: tratamiento de los datos personales que contienen los registros.']],
    'Procedimientos, formatos y registros controlados, listos para consulta y auditoría.'],
   ['Implementación · Hacer','Formamos al personal y ponemos en marcha el sistema en cada proceso, en sus instalaciones.',
    [['ISO','Cláusula 7 (competencia y toma de conciencia) y cláusula 8 (operación) de las normas ISO.'],['LEY','Decreto 1072 de 2015, arts. 2.2.4.6.11 (capacitación), 2.2.4.6.24 (medidas de prevención y control) y 2.2.4.6.25 (prevención, preparación y respuesta ante emergencias).'],['LEY','Res. 2674 de 2013: capacitación de los manipuladores de alimentos.']],
    'Registros de capacitación, inspecciones, controles operacionales y simulacros.'],
   ['Auditoría · Verificar','Verificamos en el lugar de trabajo que el sistema se cumple y funciona, con auditorías internas.',
    [['ISO','Cláusula 9 de las normas ISO: 9.1 seguimiento y medición, 9.2 auditoría interna y 9.3 revisión por la dirección.'],['ISO','ISO 19011: directrices para la auditoría de sistemas de gestión.'],['LEY','Decreto 1072 de 2015, arts. 2.2.4.6.29 (auditoría anual de cumplimiento, planificada con el COPASST o vigía), 2.2.4.6.30 (alcance de la auditoría) y 2.2.4.6.31 (revisión por la alta dirección, mínimo una vez al año).']],
    'Programa y plan de auditoría, informe de hallazgos y acta de revisión por la dirección.'],
   ['Mantenimiento y mejora · Actuar','Cerramos hallazgos con acciones correctivas, seguimos indicadores y ponemos a prueba los planes, como en los simulacros.',
    [['ISO','Cláusula 10 de las normas ISO: no conformidad, acción correctiva y mejora continua.'],['LEY','Decreto 1072 de 2015, arts. 2.2.4.6.33 (acciones preventivas y correctivas) y 2.2.4.6.34 (mejora continua).'],['LEY','Res. 0312 de 2019: plan de mejoramiento según el resultado de la autoevaluación.']],
    'Plan de acción con responsables y fechas, indicadores actualizados e informe de simulacro.'],
   ['Certificación y habilitación','Acompañamos a la empresa ante el organismo certificador o la autoridad competente. Qualex no certifica: prepara y acompaña.',
    [['ISO','La certificación ISO la otorga un organismo de certificación acreditado; en Colombia la acreditación está a cargo de ONAC (Decreto 1074 de 2015, Subsistema Nacional de la Calidad).'],['LEY','Res. 3100 de 2019: habilitación de prestadores de servicios de salud.'],['LEY','Res. 2674 de 2013: inspección y concepto sanitario de la autoridad sanitaria.'],['NTC','NTC 6503:2024: sostenibilidad en establecimientos de alojamiento.']],
    'Expediente listo para la auditoría externa o la visita de la autoridad, y cierre de sus hallazgos.']];
  var rs=[].slice.call(rg.querySelectorAll('.rstep'));
  qxPanel(rg,document.getElementById('rpanel'),rs,function(i){var d=RD[i];
    return '<div class="ph"><h3>Etapa '+(i+1)+' · '+qxEsc(d[0])+'</h3><button class="x" type="button">Cerrar ✕</button></div>'+
      '<div class="rb"><div><h4>Qué hacemos</h4><p>'+qxEsc(d[1])+'</p><h4 style="margin-top:12px">Evidencia que queda</h4><p>'+qxEsc(d[3])+'</p></div>'+
      '<div><h4>Qué exige la norma · referencia</h4><ul>'+qxRows(d[2])+'</ul></div></div>'+
      '<p class="nt">Los numerales ISO siguen la estructura común de las normas de sistemas de gestión. El alcance exacto depende de la actividad de cada empresa.</p>';});
})();
/* ===== Contacto: mensaje rápido por WhatsApp ===== */
(function(){
  var s=document.getElementById('q-sec'),n=document.getElementById('q-need'),a=document.getElementById('q-go'); if(!s||!n||!a) return;
  function upd(){a.href='https://wa.me/573207277898?text='+encodeURIComponent('Hola Qualex, somos una empresa de '+s.value.toLowerCase()+' y necesitamos: '+n.value.toLowerCase()+'.');}
  s.addEventListener('change',upd); n.addEventListener('change',upd); upd();
})();

/* En celulares, abrir la app de WhatsApp directamente (esquema whatsapp://) y dejar wa.me como respaldo */
(function(){
  var ua=navigator.userAgent||'';
  var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  if(!mobile) return;
  var toast=document.getElementById('wa-toast'), tlink=document.getElementById('wa-toast-link'), timer=null;
  function hide(){ toast.hidden=true; }
  document.getElementById('wa-toast-x').addEventListener('click',hide);
  tlink.addEventListener('click',function(){ setTimeout(hide,300); });
  function cancel(){ if(timer){ clearTimeout(timer); timer=null; } }
  document.addEventListener('visibilitychange',function(){ if(document.hidden) cancel(); });
  window.addEventListener('pagehide',cancel); window.addEventListener('blur',cancel);
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="https://wa.me/"]');
    if(!a||a.id==='wa-toast-link') return;
    var u; try{ u=new URL(a.href); }catch(_){ return; }
    var phone=u.pathname.replace(/\D/g,''); if(!phone) return;
    var text=u.searchParams.get('text')||'';
    e.preventDefault();
    var menu=document.getElementById('wa-menu'); if(menu&&!menu.hidden&&menu.contains(a)){ menu.hidden=true; var fl=document.getElementById('wa-float'); if(fl) fl.setAttribute('aria-expanded','false'); }
    tlink.href=a.href; hide(); cancel();
    try{ window.location.href='whatsapp://send?phone='+phone+(text?'&text='+encodeURIComponent(text):''); }catch(_){}
    timer=setTimeout(function(){ timer=null; if(!document.hidden) toast.hidden=false; },1800);
  },true);
})();
