'use strict';
const $=id=>document.getElementById(id), db=JSON.parse($('db').textContent), ext=db.ext;
const S={c:3,m:'',a:0,item:'',act:'',tab:'Acompanhamento',mode:'Rosca',unit:'',ind:'',mes:'2026-11',dia:'',hist:false};
const actions=['Todas as ações','Inventários municipais de emissões','Principais fontes de emissão industrial','Tecnologias de controle de emissões','Fiscalização de fontes fixas','Inventários de emissões veiculares','Cenários de mobilidade','Fiscalização de emissões veiculares','Educação ambiental e queimadas','Monitoramento da qualidade do ar','Impacto cumulativo e capacitação em EDA'];
const colors={'Não iniciado':'#91a3aa','Em andamento':'#2888ae','Concluído':'#288165','Em definição':'#d9a63f','Atrasado':'#bb543c','Cancelado':'#79688a','Sem situação informada':'#c7cfca'};
const names=Object.keys(db.municipios).sort((a,b)=>db.municipios[a].localeCompare(db.municipios[b],'pt-BR'));
const fmt=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:1});
const E=v=>String(v??'').replace(/\u2014/g,'-').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const date=v=>/^\d{4}-\d{2}-\d{2}/.test(v||'')?v.slice(0,10).split('-').reverse().join('/'):String(v||'Sem registro');
const label=v=>({iniciado:'Em andamento','em andamento':'Em andamento',concluido:'Concluído',atrasado:'Atrasado','em atraso':'Atrasado','nao iniciado':'Não iniciado','em definicao':'Em definição',cancelado:'Cancelado'}[plain(v)]||v||'Sem situação informada');
const opt=(v,t,sel)=>'<option value="'+E(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+E(t)+'</option>';
const cityName=r=>db.municipios[r.municipio_id]||r.entidade_apuradora||r.municipio||'Estadual';
const allowed=r=>(!S.m||r.municipio_id===S.m)&&(!S.a||+r.acao_id===S.a);
const kpi=(n,t)=>'<div class="kpi"><b>'+E(n)+'</b><span>'+E(t)+'</span></div>';
const note=t=>'<p class="note">'+E(t)+'</p>';
const empty=t=>'<p class="empty">'+E(t)+'</p>';
const tag=v=>'<span class="tag" data-situacao="'+E(plain(label(v)))+'">'+E(label(v))+'</span>';
const details=p=>'<div class="details">'+p.filter(x=>x[1]!=null&&x[1]!=='').map(([k,v])=>'<div><span>'+E(k)+'</span><b>'+E(v)+'</b></div>').join('')+'</div>';
const menu=(host,entries,selected,change,cls)=>{host.replaceChildren();for(const entry of entries){const [value,title,markup]=entry,b=document.createElement('button');b.className=cls+(value===selected?' sel':'');b.title=title;b.setAttribute('aria-label',title);b.setAttribute('aria-pressed',value===selected);b.innerHTML=markup??E(title);b.onclick=()=>change(value);host.append(b)}};
const uniq=(rows,key)=>{const m=new Map();for(const r of rows)if(r[key]&&!m.has(r[key]))m.set(r[key],r);return [...m.values()]};
const rowsFor=(cycle=S.c)=>cycle<=2?db.hist.filter(r=>r.ciclo===cycle):cycle===3?(db.m80?db.expl.filter(r=>!S.hist||r.origem.startsWith('Atualização')):(S.hist?db.hist.filter(r=>r.ciclo===3):db.expl.filter(r=>r.origem.startsWith('Planilha')))):ext.registros.filter(r=>r.ciclo===cycle&&r.kind!=='indicador');
const group=arr=>{const m=new Map();for(const x of arr)m.set(x,(m.get(x)||0)+1);return [...m.entries()]};
let documents=[];
function doc(r,title='Registro documental'){
 const id=documents.push({r,title})-1;
 return '<button type="button" class="docbtn" data-doc="'+id+'" title="Abrir registro documental" aria-label="Abrir registro documental de '+E(title)+'"><svg viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 1h9l5 5v14H3zM12 1v6h5M6 11h8M6 15h6"/></svg></button>'
}
function openDoc(i){const {r,title}=documents[i];const pairs=[['Fonte',r.arquivo||r.fonte],['Identificador do registro',r.atividade_id||r.item_id||r.codigo||r.id],['Aba, página ou linha',r.ref||r.local||r.linha],['Período',r.periodo],['Qualificação',r.qualificacao],['Informação registrada',r.resultado??r.informacao??r.decisao??r.divergencia],['Observação',r.observacao||r.observacao_c3||r.detalhe],['Nota técnica',r.nota_tecnica],['Responsável',r.responsavel],['Registro',r.data_registro]];const h=pairs.filter(x=>x[1]!=null&&x[1]!=='').map(([a,b])=>'<p><strong>'+E(a)+'</strong><br>'+E(b)+'</p>').join('');$('docContent').innerHTML='<h2>'+E(title)+'</h2>'+ (h||empty('A fonte não trouxe referência adicional.'));$('documento').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-doc]');if(b)openDoc(+b.dataset.doc)});
$('closeDoc').onclick=()=>$('documento').close();
function reset(){S.item='';S.act='';S.unit='';S.ind=''}
function setCycle(c){S.c=+c;S.hist=false;reset();S.dia='';const ev=events();S.mes=(ev.find(x=>x.tipo==='Capacitação/workshop'||x.tipo==='Evento')||ev[0])?.data?.slice(0,7)||new Date().toISOString().slice(0,7);render()}
function setCity(m){S.m=m;reset();render()}
function setAction(a){S.a=a;reset();render()}
function changeTab(t){S.tab=t;S.dia='';render()}
function chart(values,what){const total=values.reduce((a,x)=>a+x[1],0);if(!total)return empty('Sem registros para este gráfico no recorte selecionado.');const palette=['#33836d','#3584a1','#c9903c','#847193','#7e939c','#b45f49'];let at=0;const part=values.map(([name,n],i)=>{let start=at;at+=100*n/total;return {name,n,p:n*100/total,c:colors[name]||palette[i%palette.length],start,end:at}});const num=p=>fmt(p.n)+' · '+fmt(p.p)+'%';if(S.mode==='Barras')return '<div class="bars" aria-label="'+E(what)+'">'+part.map(p=>'<div class="bar"><span>'+E(p.name)+'</span><div class="track"><i style="background:'+p.c+';width:'+p.p+'%"></i></div><b>'+num(p)+'</b></div>').join('')+'</div>';return '<div class="graphics"><div class="donut" aria-label="'+E(what)+'" style="background:conic-gradient('+part.map(p=>p.c+' '+p.start+'% '+p.end+'%').join(',')+')"><div>'+fmt(total)+'<small>'+E(what)+'</small></div></div><div class="legend">'+part.map(p=>'<div class="leg"><i class="dot" style="background:'+p.c+'"></i><span>'+E(p.name)+'</span><b>'+num(p)+'</b></div>').join('')+'</div></div>'}
function chartBox(name,values,what,explain,extra=''){return '<section class="box"><div class="boxhead"><h2>'+E(name)+'</h2><div class="switch">'+['Rosca','Barras'].map(m=>'<button data-mode="'+m+'" class="'+(S.mode===m?'sel':'')+'" aria-pressed="'+(S.mode===m)+'">'+m+'</button>').join('')+'</div></div>'+extra+(values.some(x=>x[1]>0)?graficoPainel(composicaoAtual(name,values,what,explain)):empty('Sem registros para o recorte selecionado.'))+'</section>'}
function itemName(r){return (S.m?'':cityName(r)+' · ')+r.item+(r.nome&&r.nome!==r.item?' · '+r.nome:'')}
function bind(id,fn){const n=$(id);if(n)n.onchange=e=>fn(e.target.value)}
const navIcons={
 'Acompanhamento':'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 'Comparativo':'M3 20h18 M6 16V9 M12 16V4 M18 16v-5',
 'Figuras do relatório':'M3 4h18v16H3z M6 16l4-5 3 3 4-6 2 3',
 'Indicadores':'M3 17a9 9 0 1 1 18 0 M12 15l4-6 M5 18h14',
 'Calendário':'M3 6h18v15H3z M3 10h18 M8 3v5 M16 3v5',
 'Documentos':'M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h6'
};
function conferencia(){
 const c=RT3.contagem;
 const linhas=c.municipios.slice().sort((a,b)=>db.municipios[a.id].localeCompare(db.municipios[b.id],'pt-BR')).map(r=>{
  const variacao=r.depois-r.antes;
  return '<tr><th scope="row">'+E(db.municipios[r.id])+'</th><td>'+r.antes+'</td><td>'+r.depois+'</td><td>'+variacao+'</td><td>'+E(r.ausentes.join(', ')||'-')+'</td><td>'+E(r.incluidos.join(', ')||'-')+'</td></tr>'
 }).join('');
 return '<details class="audit-count" id="contagem"><summary>Conferir a contagem do 3º ciclo</summary><p>O corte executivo preliminar da AEST de 27/10 soma '+c.executivo+' itens por situação. O detalhe disponível nesse corte tem '+c.detalhe+' identificadores. A correspondência individual dos '+c.executivo+' permanece em conciliação.</p><p>Os anexos municipais e os identificadores únicos de ações e subações confirmam os dois totais de dezembro. A variação abaixo compara códigos por município. Uma renumeração pode mudar o código da mesma entrega.</p><div class="table-wrap" tabindex="0" aria-label="Variação por município"><table><thead><tr><th>Município</th><th>02/12</th><th>03/12</th><th>Variação</th><th>Códigos ausentes em 03/12</th><th>Códigos novos em 03/12</th></tr></thead><tbody>'+linhas+'</tbody><tfoot><tr><th>Total</th><td>'+c.antes+'</td><td>'+c.depois+'</td><td>'+(c.depois-c.antes)+'</td><td>'+c.municipios.reduce((n,r)=>n+r.ausentes.length,0)+'</td><td>'+c.municipios.reduce((n,r)=>n+r.incluidos.length,0)+'</td></tr></tfoot></table></div></details>'
}
function listaDaAcao(items,all,view){
 const selecionado=items.find(r=>r.item_id===S.item);
 const contagens=new Map();
 for(const r of all)if(r.atividade_id)contagens.set(r.item_id,1+(contagens.get(r.item_id)||0));
 const titulo=selecionado?selecionado.item:'Blocos da ação';
 let h='<section class="box lista-plano"><div class="between"><h2>'+E(titulo)+'</h2>'+(S.c>=3?cadastroAtividade():'')+'</div>';
 if(selecionado){
  const atividades=view.filter(r=>r.atividade_id);
  h+='<div class="trilha"><button data-voltar="acao">Ação '+S.a+'</button><span>›</span>'+(S.act?'<button data-voltar="bloco">'+E(titulo)+'</button><span>›</span>Atividade selecionada':E(cityName(selecionado)))+'</div>';
  if(!S.act)h+=atividades.map(r=>'<div class="ficha"><button class="registro-link" data-act="'+E(r.atividade_id)+'">'+E(r.rotulo_atividade||r.atividade)+'</button>'+tag(r.situacao)+doc(r,r.atividade)+'</div>').join('')||empty('Sem atividades individualizadas na fonte.');
 }else{
  for(const m of new Set(items.map(r=>r.municipio_id))){
   const blocos=items.filter(r=>r.municipio_id===m);
   const cards=blocos.map(r=>{
    const n=contagens.get(r.item_id)||0;
    return '<div class="ficha"><button class="registro-link" data-item="'+E(r.item_id)+'"><small>'+E(r.item)+'</small>'+E(r.nome&&r.nome!==r.item?r.nome:r.tipo==='Ação'?actions[S.a]:r.item)+'</button>'+tag(r.situacao_item)+'<span class="numero-atv">'+n+' ativ.</span></div>'
   }).join('');
   h+=S.m?cards:'<details class="grupo-municipio"><summary>'+E(cityName(blocos[0]))+' <span>'+blocos.length+' '+(blocos.length===1?'bloco':'blocos')+'</span></summary>'+cards+'</details>'
  }
  if(!items.length)h+=empty('Sem ação ou subação documentada neste recorte.')
 }
 return h+'</section>'
}
function levelUnit(all,acts){if(S.unit)return S.unit;if(S.act||S.item&&acts.length||!db.m80&&S.c===3&&!S.hist&&(S.a||S.m)&&acts.length)return 'Atividades';if(S.c>3&&acts.length&&!all.some(r=>r.kind==='item'))return 'Atividades';return 'Ações e subações'}
function plan(){
 const all=rowsFor().filter(allowed), items=uniq(all,'item_id'), subset=all.filter(r=>!S.item||r.item_id===S.item), acts=subset.filter(r=>r.atividade_id), view=subset.filter(r=>!S.act||r.atividade_id===S.act);
 const it=S.c>3?view.filter(r=>r.kind==='item'):(db.m80&&S.c===3&&!S.act?view.filter(r=>!r.atividade_id):uniq(view,'item_id'));
 const unit=levelUnit(it,acts), executive=!S.hist&&!S.a&&!S.m&&!S.item&&S.c<=3&&unit!=='Atividades';
 const metric=db.metricas.find(r=>r.ciclo_id===S.c);
 const statuses=executive?[['Não iniciado',metric.nao_iniciado],['Em andamento',metric.em_andamento],['Concluído',metric.concluido],['Em definição',metric.em_definicao],['Atrasado',metric.atrasado]].filter(x=>x[1]>0):group(unit==='Atividades'?view.filter(r=>r.atividade_id).map(r=>label(r.situacao)):it.map(r=>label(r.situacao_item)));
 const itemTotal=executive?metric.total_itens:it.length;
 let html='';
 if(S.a){html+='<section class="box"><h2>'+E(actions[S.a])+'</h2><div class="filters"><label>Bloco da ação<select id="itemsel">'+opt('','Ver todos os blocos',S.item)+items.map(r=>opt(r.item_id,itemName(r),S.item)).join('')+'</select></label>'+(S.item?'<label>Atividade<select id="actsel">'+opt('',acts.length?'Todas as atividades do bloco':'Sem atividade registrada',S.act)+acts.map(r=>opt(r.atividade_id,r.rotulo_atividade||r.atividade,S.act)).join('')+'</select></label>':'')+'</div></section>'}
 const detalheFim=html.length;
 html+='<div class="kpis">'+kpi(itemTotal,executive?'Ações e subações do plano':S.c>3?'Itens com situação registrada':'Ações e subações no recorte')+kpi(acts.length||((S.c===1||S.c===2)?'Sem registro':0),'Atividades documentadas no bloco ou recorte')+(executive?kpi(fmt(100*metric.com_avanco/metric.total_itens)+'%','Itens com avanço'):'')+'</div>';
 if(executive && S.c===3)html+=conferencia();
 if(executive)html+='<div class="kpis">'+[['Concluídas',metric.concluido],['Em andamento',metric.em_andamento],['Não iniciadas',metric.nao_iniciado],['Em definição',metric.em_definicao],['Atraso registrado',metric.atrasado]].map(([t,n])=>kpi(n,t)).join('')+'</div>';
 const unitSelect=(S.c>=3?'<div class="filters"><label>Contar no gráfico<select id="unit">'+['Ações e subações','Atividades'].map(t=>opt(t,t,unit)).join('')+'</select></label></div>':'');
 html+=chartBox('Situação '+(executive?'do plano':S.act?'da atividade':S.item?'do bloco':S.a?'da ação':'no recorte'),statuses,unit==='Atividades'?'atividades':'itens',executive?(S.c===3?'Consolidado de 03/12/2026 · 80 ações e 115 subações nos oito municípios.':'Ciclo fechado · base detalhada.'):(S.hist?'Oito planilhas municipais atualizadas.':unit==='Atividades'?'Ocorrências municipais. A situação e o atraso seguem o registro da fonte.':'Cada ação ou subação conta uma vez. A situação do bloco é apresentada quando informada.'),unitSelect);
 if(!db.m80&&S.c===3&&unit==='Ações e subações'&&!executive&&!S.hist&&it.length)html+=note('As planilhas registram o andamento por atividade. Escolha “Atividades” para consultar essa distribuição.');
 const fimGraficos=html.length;
 if(S.item&&view.length){const r=view.find(v=>v.kind==='item')||view[0];html+='<section class="box"><div class="between"><h2>'+E(S.act?(r.atividade||r.rotulo_atividade):r.nome||r.item)+'</h2>'+doc(r,r.item)+'</div>'+details([['Município',cityName(r)],['Origem',r.origem],['Responsável',r.responsavel],['Situação',label(S.act?r.situacao:r.situacao_item)],['Término previsto',S.act||!r.atividade_id?date(r.previsto):null],['Término registrado',S.act||!r.atividade_id?r.real:null],['Fonte emissora',r.fonte_emissora]])+(r.descricao?'<p>'+E(r.descricao)+'</p>':'')+(r.observacao_c3?note(r.observacao_c3):'')+'</section>'}
 if(!S.a){
  const lista=rowsFor().filter(allowed).filter(r=>!r.atividade_id);const counts=actions.slice(1).map((n,i)=>['Ação '+(i+1),lista.filter(r=>r.acao_id===i+1).length]);
  if(lista.length)html+='<section class="box"><h2>Distribuição por ação principal</h2>'+graficoPainel({...composicaoAtual('Ações e subações por ação principal',counts,'itens','Cada ação ou subação municipal é contada uma vez.'),id:'distribuicao_c'+S.c},S.mode)+'</section>';
  $('body').innerHTML=html;bind('basis',v=>{S.hist=v==='anterior';reset();render()});bind('unit',v=>{S.unit=v;render()});return
 }
 const graficosDaAcao=html.slice(detalheFim,fimGraficos),detalhe=html.slice(fimGraficos);html=html.slice(0,detalheFim);
 html+=listaDaAcao(items,all,view);
 $('body').innerHTML=html+detalhe+graficosDaAcao; bind('basis',v=>{S.hist=v==='anterior';reset();render()});bind('unit',v=>{S.unit=v;render()});bind('itemsel',pickItem);bind('actsel',pickAct)
}
function pickItem(id){S.item=id;S.act='';S.unit='';render();$(id?'actsel':'itemsel')?.focus?.({preventScroll:true})}
function pickAct(id){S.act=id;S.unit='';render();$('actsel')?.focus?.({preventScroll:true})}
function indicatorRows(){return (S.c===2?db.semestre:S.c===3?db.indic:S.c>3?ext.registros.filter(r=>r.ciclo===S.c&&r.kind==='indicador'):[]).filter(allowed)}
function indicators(){const raw=indicatorRows(),codes=db.catalogo.filter(r=>!S.a||+r.acao.split(' ').pop()===S.a);const rows=raw.filter(r=>!S.ind||r.codigo===S.ind);
 const values=group(rows.map(r=>r.qualificacao||'Sem qualificação'));let h='<div class="filters"><label>Indicador<select id="indsel">'+opt('','Todos os indicadores do recorte',S.ind)+codes.map(r=>opt(r.codigo_indicador,r.codigo_indicador+' · '+r.indicador,S.ind)).join('')+'</select></label></div>';
 if(S.c!==3)h+=note(S.c===2?'Primeiro agrupamento, janeiro a junho de 2026. A cobertura institucional validada é de 50/79 combinações aplicáveis (63,3%). A Ação 9 conserva a referência anual.':S.c===3?'Segunda apuração, julho a setembro de 2026. As fichas recebidas são preliminares.':'Os resultados são apresentados para o ciclo selecionado.');
 if(S.c===3||S.c===2)h+=dashboardIndicadores(rows);
 h+=chartBox('Situação da apuração',values,'registros','Cada ficha mantém a qualificação original. A distribuição mostra registros por situação de apuração.');
 if(S.a===5&&[2,3].includes(S.c))h+=note('Corte semestral validado · 2 de 8 municípios no acumulado e 1 de 3 inventários previstos para 2026.');
 if(S.ind&&!(S.c===3&&['A1_INV','A4_FISC','A6_CEN','A7_OP','A7_ETAPAS','A8_EDAMB','A10_EDA'].includes(S.ind))){for(const un of new Set(rows.map(r=>r.unidade))){const rr=rows.filter(r=>r.unidade===un);const f={id:'indicador_'+S.ind+'_'+String(un||'').replace(/[^a-z0-9]/gi,'')+'_c'+S.c,tipo:'barras',titulo:rr[0].indicador,sub:recorteAtual(),unidade:un||'unidades',panels:[{nome:'',rows:rr.map(r=>({nome:cityName(r),v:r.valor,estado:r.qualificacao}))}],nota:'A situação documental acompanha cada resultado.',fonte:'Fonte: fichas de indicadores do PCEA-MG.'};h+='<section class="box"><h2>Valores informados</h2>'+graficoPainel(f)+'</section>'}}
 h+='<details class="box ind-detalhes" '+(S.ind?'open':'')+'><summary>Fichas de apuração ('+rows.length+')</summary><div class="list">'+(rows.map(r=>'<div class="record"><div class="between"><b>'+E(cityName(r))+' · '+E(r.codigo)+'</b>'+doc(r,r.indicador)+'</div><p>'+E(r.indicador)+'</p>'+details([['Resultado',r.valor==null||r.valor===''?'Sem resultado numérico':fmt(r.valor)+' '+(r.unidade||'')],['Situação da apuração',r.qualificacao],['Período',r.periodo]])+'</div>').join('')||empty('Sem resultado registrado para o período e o recorte selecionados.'))+'</div></details>';$('body').innerHTML=h;bind('indsel',v=>{S.ind=v;render()})
}
function evidence(){const evidence=S.c===3?[...db.evid,...db.dec,...db.audit]:[];const rec=indicatorRows().filter(r=>r.arquivo);const rows=[...evidence.filter(allowed),...rec,...uniq(rowsFor().filter(allowed),'arquivo')];$('body').innerHTML='<section class="box"><h2>Registros documentais</h2><div class="list">'+(rows.map(r=>'<div class="row"><div><b>'+E(r.informacao||r.decisao||r.divergencia||r.indicador||r.arquivo||r.item)+'</b><small>'+E(cityName(r))+'</small></div>'+doc(r)+'</div>').join('')||empty('Sem documento neste recorte.'))+'</div></section>'}
function events(){return [...db.agenda,...ext.agenda].filter(x=>x.ciclo===S.c).sort((a,b)=>a.data.localeCompare(b.data))}
function calendar(){const all=events();const rows=all.filter(r=>r.data.slice(0,7)===S.mes);const [y,m]=S.mes.split('-').map(Number);const start=new Date(y,m-1,1).getDay(),days=new Date(y,m,0).getDate();const hits=new Set(rows.map(r=>r.data.slice(0,10)));let grid=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d=>'<b class="weekday">'+d+'</b>').join('')+'<i></i>'.repeat(start);
 for(let i=1;i<=days;i++){const dt=S.mes+'-'+String(i).padStart(2,'0');grid+='<button data-date="'+dt+'" aria-label="'+date(dt)+(hits.has(dt)?' com registro':'')+'" class="'+(hits.has(dt)?'event ':'')+(S.dia===dt?'picked':'')+'">'+i+'</button>'}
 let list=rows.filter(r=>!S.dia||r.data.slice(0,10)===S.dia);$('body').innerHTML='<section class="box"><div class="between"><h2>Calendário do PCEA</h2><input id="month" type="month" aria-label="Mês do calendário" value="'+S.mes+'"></div><p class="muted">Agenda geral do ciclo · prazos previstos, eventos e términos registrados.</p><div class="cal">'+grid+'</div></section><section class="box"><div class="between"><h2>'+E(S.dia?date(S.dia):'Registros do mês')+'</h2>'+(S.dia?'<button data-clear-day>Ver mês inteiro</button>':'')+'</div>'+(list.map(r=>'<div class="row"><div><small>'+date(r.data)+' · '+E(r.tipo)+'</small><b>'+E(r.titulo)+'</b>'+E(r.situacao)+'</div>'+doc(r,r.titulo)+'</div>').join('')||empty('Sem marco documentado neste período.'))+'</section>';bind('month',v=>{if(v){S.mes=v;S.dia='';render()}})}
function render(){documents=[];exportaveis.clear();db.periodos['3']='3º ciclo · '+versaoPainel();$('cycle').innerHTML=[...Object.entries(db.periodos).map(([id,n])=>opt(id,n,S.c)),...ext.ciclos.map(x=>opt(x.id,x.id+'º ciclo · '+x.nome,S.c))].join('');
 menu($('cities'),['',...names].map(k=>[k,db.municipios[k]||'Consolidado geral','<img class="seal '+(k?'':'plan')+'" src="'+(k?db.brasoes[k].imagem:db.logo)+'" alt=""><span>'+E(db.municipios[k]||'Consolidado geral')+'</span>']),S.m,setCity,'city');
 menu($('actions'),actions.map((n,i)=>[i,(i?'Ação '+i+' · ':'')+n,i?String(i):'∑']),S.a,setAction,'circle');menu($('tabs'),Object.entries(navIcons).map(([t,p])=>[t,t,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg><span>'+E(t)+'</span>']),S.tab,changeTab,'tab');$('context').textContent=(S.c+'º ciclo')+(S.tab==='Calendário'?' · Agenda geral':' · '+S.tab);$('title').textContent=S.tab==='Calendário'?'Agenda do plano':db.municipios[S.m]||'Consolidado geral';$('actionbox').hidden=S.tab==='Calendário';$('cities').hidden=S.tab==='Calendário';
 const cmp=S.tab==='Comparativo',rel=S.tab==='Figuras do relatório';if(rel||cmp){$('actionbox').hidden=true;$('cities').hidden=true;$('title').textContent=cmp?'Comparativo dos três ciclos':'Gráficos para apresentação e relatório';$('context').textContent=cmp?'1º, 2º e 3º ciclos':'3º ciclo'} $('cycle').disabled=rel||cmp;document.querySelector('.shell').classList.toggle('full-report',rel||cmp); if(cmp)comparativo();else if(rel)galeria();else if(S.tab==='Acompanhamento')plan();else if(S.tab==='Indicadores')indicators();else if(S.tab==='Calendário')calendar();else evidence()}
$('body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.voltar==='acao')pickItem('');else if(b.dataset.voltar==='bloco')pickAct('');else if(b.dataset.mode){S.mode=b.dataset.mode;render()}else if(b.dataset.a)setAction(+b.dataset.a);else if(b.dataset.item)pickItem(b.dataset.item);else if(b.dataset.act)pickAct(b.dataset.act);else if(b.dataset.date){S.dia=b.dataset.date;render()}else if(b.hasAttribute('data-clear-day')){S.dia='';render()}});
$('brand').src=db.logo;$('cycle').onchange=e=>setCycle(e.target.value);$('credits').innerHTML='Base consolidada do PCEA-MG e remessa municipal. Símbolo institucional do PCEA-MG. Brasões: '+names.map(m=>'<a rel="noopener" target="_blank" href="'+E(db.brasoes[m].fonte)+'">'+E(db.municipios[m])+'</a>').join(' · ');
if(/^https:\/\/(app|app\.powerbi)\.powerbi\.com\//.test(ext.powerbi||'')||/^https:\/\/app\.powerbi\.com\//.test(ext.powerbi||''))$('links').innerHTML='<a rel="noopener" target="_blank" href="'+E(ext.powerbi)+'">Abrir no Power BI ↗</a>';
if(location.hostname==='127.0.0.1'||location.hostname==='localhost')fetch('/api/info').then(r=>r.json()).then(v=>{if(v.pceaAdmin)$('links').insertAdjacentHTML('beforeend',' <a href="/admin">Administração</a>')}).catch(()=>{});
if(ext.ciclos.length)setCycle(Math.max(...ext.ciclos.map(c=>c.id)));else render();
if(location.hash==='#contagem'){setCycle(3);const audit=$('contagem');if(audit){audit.open=true;audit.scrollIntoView()}}
