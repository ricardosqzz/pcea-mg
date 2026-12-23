'use strict';
const $=id=>document.getElementById(id), db=JSON.parse($('db').textContent), ext=db.ext;
const S={c:3,m:'',a:0,item:'',act:'',tab:'Acompanhamento',mode:'Rosca',unit:'',ind:'',mes:new Date().toLocaleDateString('sv-SE').slice(0,7),dia:'',hist:false,fechado:true};
const actions=['Todas as ações','Inventários municipais de emissões','Principais fontes de emissão industrial','Tecnologias de controle de emissões','Fiscalização de fontes fixas','Inventários de emissões veiculares','Cenários de mobilidade','Fiscalização de emissões veiculares','Educação ambiental e queimadas','Monitoramento da qualidade do ar','Impacto cumulativo e capacitação em EDA'];
const rotulosAcoesPrincipais=actions.slice(1).map((nome,i)=>'Ação '+(i+1)+' · '+nome);
const colors={'Não iniciado':'#91a3aa','Em andamento':'#2888ae','Concluído':'#288165','Em definição':'#d9a63f','Atrasado':'#bb543c','Cancelado':'#79688a','Sem situação informada':'#c7cfca'};
const names=Object.keys(db.municipios).sort((a,b)=>db.municipios[a].localeCompare(db.municipios[b],'pt-BR'));
const fmt=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:1});
const E=v=>String(v??'').replace(/\u2014/g,'-').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const date=v=>/^\d{4}-\d{2}-\d{2}/.test(v||'')?v.slice(0,10).split('-').reverse().join('/'):String(v||'Sem registro');
const label=v=>({iniciada:'Em andamento',concluida:'Concluído','nao iniciada':'Não iniciado','a iniciar':'Não iniciado',atrasada:'Atrasado',iniciado:'Em andamento','em andamento':'Em andamento',concluido:'Concluído',atrasado:'Atrasado','em atraso':'Atrasado','nao iniciado':'Não iniciado','em definicao':'Em definição',cancelado:'Cancelado'}[plain(v)]||v||'Sem situação informada');
const opt=(v,t,sel)=>'<option value="'+E(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+E(t)+'</option>';
const cityName=r=>db.municipios[r.municipio_id]||r.entidade_apuradora||r.municipio||'Estadual';
const allowed=r=>(!S.m||r.municipio_id===S.m)&&(!S.a||+r.acao_id===S.a);
const kpi=(n,t)=>'<div class="kpi"><b>'+E(n)+'</b><span>'+E(t)+'</span></div>';
const note=t=>'<p class="note">'+E(t)+'</p>';
const empty=t=>'<p class="empty">'+E(t)+'</p>';
const tag=v=>'<span class="tag" data-situacao="'+E(plain(label(v)))+'">'+E(label(v))+'</span>';
const details=p=>'<div class="details">'+p.filter(x=>x[1]!=null&&x[1]!=='').map(([k,v])=>'<div><span>'+E(k)+'</span><b>'+E(v)+'</b></div>').join('')+'</div>';
const menu=(host,entries,selected,change,cls)=>{
 const focused=host.contains(document.activeElement)?document.activeElement.getAttribute('aria-label'):null;
 host.replaceChildren();
 for(const [value,title,markup] of entries){
  const b=document.createElement('button');
  b.type='button';b.className=cls+(value===selected?' sel':'');
  b.title=title;b.setAttribute('aria-label',title);b.setAttribute('aria-pressed',value===selected);
  b.innerHTML=markup??E(title);b.onclick=()=>change(value);host.append(b);
  if(title===focused)b.focus({preventScroll:true});
 }
};
const uniq=(rows,key)=>{const m=new Map();for(const r of rows)if(r[key]&&!m.has(r[key]))m.set(r[key],r);return [...m.values()]};
const atualizacao=EntregasPCEA.montar(db);
const exibeEntregas=()=>S.c===3&&!S.fechado&&['Acompanhamento','Indicadores','Calendário'].includes(S.tab);
const basePlano=()=>exibeEntregas()?atualizacao.expl:db.expl;
const periodoPlano=()=>exibeEntregas()?'Plano atualizado':S.c+'º ciclo';
const marcosDoPlano=()=>exibeEntregas()?EntregasPCEA.cronograma(RT3.institucional.macro):RT3.institucional.macro;
function exibirPeriodo(){
 if(S.c!==3||!['Acompanhamento','Indicadores','Calendário'].includes(S.tab))return;
 const aoVivo=exibeEntregas();
 const texto=aoVivo?'Inclui as entregas até novembro de 2026.':'Posição do relatório em 30 de setembro de 2026.';
 const botoes=[['fechado','Fechamento do 3º ciclo'],['atual','Plano atualizado']].map(([id,nome])=>
  '<button type="button" data-posicao="'+id+'" aria-pressed="'+((id==='atual')===aoVivo)+'" class="'+(((id==='atual')===aoVivo)?'sel':'')+'">'+nome+'</button>').join('');
 $('body').insertAdjacentHTML('afterbegin','<div class="posicao-plano"><div class="switch" role="group" aria-label="Posição dos dados">'+botoes+'</div><small>'+texto+'</small></div>');
 if(aoVivo)$('context').textContent='Plano atualizado · '+(S.tab==='Acompanhamento'?'Execução':S.tab);
}
function textoManual(){
 return exibeEntregas()?atualizacao.descricao:'Até 30/09/2026, as minutas documentavam a elaboração dos capítulos 1 a 5 do manual (5 de 14). A apuração considera a elaboração do conteúdo.';
}
function apuracaoVeicular(){
 return exibeEntregas()?atualizacao.veicular:db.indic.find(r=>r.codigo==='A5_INV_VEIC');
}
function textoInventarios(){
 const r=apuracaoVeicular(),meta=r.metaAnual;
 const lista=Object.entries(EntregasPCEA.inventarios).filter(([,x])=>exibeEntregas()||x.mes<=9).map(([id])=>db.municipios[id]);
 return (exibeEntregas()?'Novembro':'Setembro')+' de 2026 · '+r.numerador+'/'+r.denominador+' municípios ('+fmt(r.valor)+'%). Meta de 2026 · '+meta.n+'/'+meta.d+' entregas ('+fmt(100*meta.n/meta.d)+'%). Inventários concluídos em '+lista.slice(0,-1).join(', ')+' e '+lista.at(-1)+'.';
}
function produtoVeicular(id){
 const entrega=EntregasPCEA.inventarios[id];
 const concluido=entrega&&(exibeEntregas()||entrega.mes<=9);
 const status=concluido?'Inventário veicular concluído':exibeEntregas()?'Sem registro de inventário concluído':'Sem registro de conclusão até setembro';
 return '<div class="produto-veicular"><strong>'+status+'</strong>'+(concluido?'<p>'+E(entrega.observacao)+'</p>':'')+'</div>';
}
// O atraso é uma dimensão de prazo. A situação de execução continua em andamento.
function emAtraso(r){
 return S.c===3&&!r.atividade_id&&label(r.situacao_item)==='Em andamento'&&/^2025-/.test(r.previsto);
}
function situacaoPlano(r){
 return emAtraso(r)?'Em andamento · atrasado':label(r.atividade_id?r.situacao:r.situacao_item);
}
function tagPlano(r){
 return tag(r.situacao_item)+(emAtraso(r)?tag('Atrasado'):'');
}
function prazosVencidos(itens){
 const vencidos=itens.filter(emAtraso);
 if(!vencidos.length)return '';
 return '<details class="audit-count"><summary>'+vencidos.length+(vencidos.length===1?' item em andamento com atraso':' itens em andamento com atraso')+' · 2025</summary>'+
  vencidos.map(r=>'<p><strong>'+E(cityName(r)+' · '+r.item)+'</strong> · '+E(date(r.previsto))+'<br>'+E(r.nome)+'</p>').join('')+'</details>';
}
function curvaManual(){
 const inicio=painelElaboracaoManual.rows;
 if(!exibeEntregas())return inicio;
 const d=atualizacao.indicador.denominador;
 return [...inicio,...EntregasPCEA.manual.map(r=>({nome:'Até '+date(r.data),n:r.fim,d,v:100*r.fim/d,estado:'Capítulos elaborados'}))];
}

const rowsFor=(cycle=S.c)=>cycle<=2?db.hist.filter(r=>r.ciclo===cycle):cycle===3?(db.m80?basePlano().filter(r=>!S.hist||r.origem.startsWith('Atualização')):(S.hist?db.hist.filter(r=>r.ciclo===3):db.expl.filter(r=>r.origem.startsWith('Planilha')))):ext.registros.filter(r=>r.ciclo===cycle&&r.kind!=='indicador');
const group=arr=>{const m=new Map();for(const x of arr)m.set(x,(m.get(x)||0)+1);return [...m.entries()]};
let documents=[];
function doc(r,title='Registro documental'){
 const id=documents.push({r,title})-1;
 return '<button type="button" class="docbtn" data-doc="'+id+'" title="Abrir registro documental" aria-label="Abrir registro documental de '+E(title)+'"><svg viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 1h9l5 5v14H3zM12 1v6h5M6 11h8M6 15h6"/></svg></button>'
}
const planilhasDoCiclo={
 "BH": "PCEA-MG - Planilha Ações BH_03.11.2026.xlsx",
 "IPATINGA": "1.PCEA-MG - Planilha Ações Ipatinga_09.10.2026.xlsx",
 "TIMOTEO": "2.PCEA-MG - Planilha Ações Timóteo_09.10.2026.xlsx",
 "CONTAGEM": "PCEA-MG - Planilha Ações Contagem com anotações na reunião 22-09-26_VERSÃO FINAL.xlsx",
 "SJL": "4.PCEA-MG - Planilha Ações São José da Lapa_07.10.2026 com anotaçõe sda reunão presencial ocorrida me 22-09-26 (1) (1).xlsx",
 "BETIM": "5.PCEA-MG - Planilha Ações Betim_enviada pela Fabiana em 22-10.xlsx",
 "CMD": "6.PCEA-MG - Planilha Ações CMD_07.10.2026 com anotações da reunião presencial de 29-09 (1).xlsx",
 "CONGONHAS": "PCEA-MG - Planilha Ações Congonhas_09.10.2026.xlsx"
};
const respostasDoCiclo={
 BH:'A Prefeitura de Belo Horizonte informou os quantitativos de fiscalização veicular e educação ambiental dos dois períodos de apuração.',
 BETIM:'Ficha de apuração de Betim e devolutivas de 22 e 23/10/2026',
 CMD:'Ficha de apuração de Conceição do Mato Dentro e listagem de empresas e fontes de 13/10/2026',
 CONTAGEM:'Devolutiva de Contagem de 23/11/2026',
 CONGONHAS:'Ofício PMC/SEMAM/DFMA nº 142/2026 e documentos complementares de 28/10/2026',
 SJL:'Ficha de apuração de São José da Lapa e resposta de 21/10/2026'
};
function contextoDocumental(r){
 if(S.c!==3||Number(r.ciclo||3)!==3)return '';
 let html='';
 if(r.item_id&&planilhasDoCiclo[r.municipio_id]){
  const linhas=basePlano().filter(x=>x.municipio_id===r.municipio_id&&+x.acao_id===+r.acao_id);
  const aba='Ação '+String(r.acao_id).padStart(2,'0');
  html+='<p><strong>Planilha municipal</strong><br>'+E(planilhasDoCiclo[r.municipio_id])+'</p><details><summary>Consultar aba '+E(aba)+' · extrato do painel</summary><div class="sheet-scroll"><table><thead><tr><th>Registro</th><th>Responsável</th><th>Situação</th><th>Previsão</th><th>Término</th></tr></thead><tbody>'+linhas.map(x=>{
   const [ator,nome]=x.atividade_id?partesAtividade(x):[atorCurto(x),x.nome];
   return '<tr><th scope="row">'+E(x.item)+' · '+E(nome)+'</th><td>'+E(ator)+'</td><td>'+E(situacaoPlano(x))+'</td><td>'+E(date(x.previsto))+'</td><td>'+E(date(x.real))+'</td></tr>'
  }).join('')+'</tbody></table></div></details>';
  const atividade=plain(r.atividade);
  if(r.item==='Subação 1.1'&&(!r.atividade_id||atividade.includes('publica')))html+='<p><a target="_blank" rel="noopener" href="https://meioambiente.mg.gov.br/documents/d/semad/tr_inventario-municipal-25-09-2025-pdf?download=true">Termo de referência para o inventário municipal · SEMAD (PDF)</a></p>';
  if(r.item==='Subação 1.2'&&(!r.atividade_id||/licita|certame/.test(atividade)))html+='<p><a target="_blank" rel="noopener" href="https://www1.compras.mg.gov.br/processocompra/processo/visualizacaoArquivosProcesso.html?id=646273">Pregão eletrônico nº 01/2026 · edital e anexos no Portal de Compras MG</a></p>';
 }
 if(+r.acao_id===3&&(r.item_id||r.codigo==='A3_MANUAL')&&r.observacao!==textoManual())html+='<p><strong>Manual de apoio técnico à fiscalização</strong><br>'+E(textoManual())+'</p>';
 if(+r.acao_id===5&&r.item_id)html+=produtoVeicular(r.municipio_id);
 if(r.item_id&&+r.acao_id===9)html+=quadroAr(r.municipio_id);
 if((r.item_id||r.codigo)&&r.municipio_id){
  const fichas=db.indic.filter(x=>x.municipio_id===r.municipio_id&&+x.acao_id===+r.acao_id&&(!r.codigo||r.codigo===x.codigo)&&!x.codigo.startsWith('A9_'));
  if(fichas.length)html+='<details><summary>Apuração municipal de indicadores</summary><p>'+E(respostasDoCiclo[r.municipio_id]||'Sem resposta ao questionário do terceiro ciclo.')+'</p>'+fichas.map(x=>'<p><strong>'+E(x.indicador)+'</strong><br>'+E(x.valor==null?x.qualificacao:fmt(x.valor)+' '+(x.unidade||'')+' · '+x.qualificacao)+' · '+E(x.periodo)+'</p>').join('')+'</details>';
 }
 return html;
}
function openDoc(i){const {r,title}=documents[i];const pairs=[['Fonte',r.arquivo||r.fonte],['Atividade na fonte',r.atividade],['Identificador do registro',r.atividade_id||r.item_id||r.codigo||r.id],['Aba, página ou linha',r.ref||r.local||r.linha],['Período',r.periodo],['Qualificação',r.qualificacao],['Informação registrada',r.resultado??r.informacao??r.decisao??r.divergencia],['Observação',r.observacao||r.observacao_c3||r.detalhe],['Nota técnica',r.nota_tecnica],['Responsável',r.atividade_id?partesAtividade(r)[0]:r.responsavel],['Registro',r.data_registro]];const h=pairs.filter(x=>x[1]!=null&&x[1]!=='').map(([a,b])=>'<p><strong>'+E(a)+'</strong><br>'+E(b)+'</p>').join('');$('docContent').innerHTML='<h2>'+E(title)+'</h2>'+ (h||empty('A fonte não trouxe referência adicional.'))+contextoDocumental(r);$('documento').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-doc]');if(b)openDoc(+b.dataset.doc)});
$('closeDoc').onclick=()=>$('documento').close();
function reset(){S.item='';S.act='';S.unit='';S.ind=''}
function setCycle(c){S.c=+c;S.fechado=true;if(S.c<3&&['Comparativo','Figuras do relatório'].includes(S.tab))S.tab='Acompanhamento';S.hist=false;reset();S.dia='';S.agendaTipo='';render()}
function setCity(m){S.m=m;S.dia='';reset();render()}
function setAction(a){S.a=a;S.dia='';reset();render()}
function changeTab(t){if(['Comparativo','Figuras do relatório'].includes(t)&&S.c<3)S.c=3;S.tab=t;S.dia='';render()}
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
 'FEAM':'M3 20h18 M5 18V8l7-5 7 5v10 M9 18v-6h6v6',
 'Documentos':'M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h6'
};
function conferencia(){
 const registros=rowsFor(3),itens=uniq(registros,'item_id');
 const linhas=names.map(id=>{
  const blocos=itens.filter(r=>r.municipio_id===id);
  const subacoes=blocos.filter(r=>plain(r.tipo)==='subacao'||/^suba/i.test(r.item)).length;
  const atividades=registros.filter(r=>r.municipio_id===id&&r.atividade_id).length;
  return {id,acoes:blocos.length-subacoes,subacoes,atividades};
 });
 const tr=({id,acoes,subacoes,atividades})=>'<tr><th scope="row">'+E(db.municipios[id]||'Total')+'</th><td>'+acoes+'</td><td>'+subacoes+'</td><td>'+(acoes+subacoes)+'</td><td>'+atividades+'</td></tr>';
 const total=linhas.reduce((t,r)=>({acoes:t.acoes+r.acoes,subacoes:t.subacoes+r.subacoes,atividades:t.atividades+r.atividades}),{acoes:0,subacoes:0,atividades:0});
 return '<details class="audit-count" id="contagem"><summary>Conferir a contagem '+(exibeEntregas()?'do plano atualizado':'do 3º ciclo')+'</summary><p>Consolidação das informações recebidas dos atores responsáveis por cada ação. A contagem considera os registros únicos de cada município e acompanha as atividades separadamente.</p><div class="table-wrap" tabindex="0"><table><thead><tr><th scope="col">Município</th><th scope="col">Ações</th><th scope="col">Subações</th><th scope="col">Total de ações e subações</th><th scope="col">Atividades</th></tr></thead><tbody>'+linhas.map(tr).join('')+'</tbody><tfoot>'+tr(total)+'</tfoot></table></div></details>'
}
function atorCurto(r){
 const original=responsavelDoPlano(r);
 return original.replace(/Secretaria de Estado de Meio Ambiente e Desenvolvimento Sustentável\s*-\s*SEMAD/gi,'SEMAD')
  .replace(/Fundação Estadual do Meio Ambiente\s*-\s*FEAM/gi,'FEAM')
  .replace(/Instituto Estadual de Florestas\s*-\s*IEF/gi,'IEF')
  .replace(/Corpo de Bombeiros Militar de Minas Gerais\s*\(CBMMG\)/gi,'CBMMG')
}
function atoresDaLinha(registros){
 const rotulos=new Map();
 for(const r of registros){
  const curto=atorCurto(r)||'Não informado na fonte';
  for(const nome of curto.split(/ e (?=Prefeitura de )/i))rotulos.set(nome,r.responsavel||nome)
 }
 const prefeituras=[...rotulos.keys()].filter(n=>/^Prefeitura de /i.test(n));
 if(prefeituras.length>1){
  for(const n of prefeituras)rotulos.delete(n);
  rotulos.set('Prefeituras ('+prefeituras.length+')',prefeituras.join(' · '))
 }
 if(!rotulos.size)rotulos.set('Não informado na fonte','Não informado na fonte');
 return '<div class="action-owners"><span>Responsabilidade</span>'+[...rotulos].map(([nome,original])=>'<strong title="'+E(original)+'">'+E(nome)+'</strong>').join('')+'</div>'
}
function partesAtividade(r){
 const nome=String(r.atividade||r.rotulo_atividade||'Atividade sem título').trim();
 const institucional=/^(SEMAD(?:\s*-?\s*MG)?|FEAM|IEF|CBMMG|SEINFRA|ARMBH)\s*[-–—]\s*(\S[\s\S]*)$/i.exec(nome);
 if(institucional)return [institucional[1].replace(/^SEMAD.*$/i,'SEMAD'),institucional[2]];
 const partes=/^Mun\.\s*([^-–—]{0,38})\s*[-–—]\s*(\S[\s\S]*)$/i.exec(nome);
 const siglas={SJL:['sjlp','sjdl']};
 const locais=['',plain(cityName(r)),plain(r.municipio_id),...(siglas[r.municipio_id]||[])];
 return partes&&locais.includes(plain(partes[1]))?['Prefeitura de '+cityName(r),partes[2]]:[atorCurto(r)||'Responsável não informado',nome]
}
function nomeAtividade(r){return partesAtividade(r)[1]}
function graficoDoBloco(bloco,rows){
 const titulo='Situação das atividades · '+bloco.item;
 if(!rows.length)return '<h3>'+E(titulo)+'</h3>'+empty('Sem atividades individualizadas neste bloco.');
 const partes=rows.map(r=>({nome:r.item+' · '+r.atividade,estado:label(r.situacao)}));
 const contagens=group(partes.map(a=>a.estado));
 const f={id:'atividades_'+bloco.item_id.replace(/[^a-zA-Z0-9_.-]/g,'_'),tipo:'composicao',
  titulo,sub:cityName(bloco),panels:[periodoPlano()],unidade:'atividades',
  cats:contagens.map(c=>c[0]),values:[contagens.map(c=>c[1])],atividades:partes};
 const modos=['Rosca','Barras'].map(m=>'<button data-mode="'+m+'" aria-pressed="'+(S.mode===m)+'" class="'+(S.mode===m?'sel':'')+'">'+m+'</button>').join('');
 return '<section class="block-chart"><div class="boxhead"><h3>'+E(titulo)+'</h3><div class="switch">'+modos+'</div></div>'+graficoPainel(f)+'</section>';
}
function listaDaAcao(items,all){
 const parent=items.find(r=>r.item_id===S.item);
 const filhos=new Map();
 for(const r of all.filter(r=>r.atividade_id)){
  if(!filhos.has(r.item_id))filhos.set(r.item_id,[]);
  filhos.get(r.item_id).push(r);
 }
 const sub=r=>plain(r.tipo)==='subacao'||/^suba/i.test(r.item||'');
 const atividades=r=>filhos.get(r.item_id)||[];
 function linhaAtividade(r){
  const [executor,nome]=partesAtividade(r);
  const id=r.atividade_id,aberta=S.act===id;
  const codigo=/^atividade\s*\d+[a-z]?/i.exec(r.rotulo_atividade||'')?.[0];
  return '<article class="task-entry"><button class="task-select" data-act="'+E(id)+'" aria-expanded="'+aberta+'"><span class="task-text"><small>'+E(codigo||'Atividade')+' · '+E(executor)+'</small><strong>'+E(nome)+'</strong></span>'+tag(r.situacao)+'<span aria-hidden="true">'+(aberta?'▴':'▾')+'</span></button>'+(aberta?'<div class="task-extra">'+details([['Término previsto',date(r.previsto)],['Término registrado',date(r.real)]])+doc(r,r.atividade)+'</div>':'')+'</article>'
 }
 function listaAtividades(r){
  const rows=atividades(r);return rows.map(linhaAtividade).join('')||empty('Sem atividades individualizadas neste registro.')
 }
 function fichaSub(r){
  const n=atividades(r).length;
  return '<button class="sub-link" data-item="'+E(r.item_id)+'" aria-pressed="'+(r.item_id===S.item)+'"><span class="task-text"><small>'+E(r.item)+'</small><strong>'+E(r.nome||r.item)+'</strong></span>'+tagPlano(r)+'<span class="sub-n">'+n+' '+(n===1?'atividade':'atividades')+' ›</span></button>'
 }
 const principaisDaAcao=items.filter(r=>!sub(r)&&!r.atividade_id);
 const cabecalho=atoresDaLinha(principaisDaAcao);
 let h='<section class="box route"><div class="between action-heading"><div><small>Ação '+S.a+'</small><h2>'+E(actions[S.a])+'</h2>'+cabecalho+'</div>'+(S.c>=3?cadastroAtividade():'')+'</div>';
 h+=fichaAcao(S.a);
 if(parent&&sub(parent)){
  const irmas=items.filter(r=>r.municipio_id===parent.municipio_id&&sub(r));
  if(!S.m)h+=atoresDaLinha(principaisDaAcao.filter(r=>r.municipio_id===parent.municipio_id));
  h+='<nav class="sub-grid" aria-label="Selecionar subação">'+irmas.map(fichaSub).join('')+'</nav>';
  h+='<button class="route-back" data-voltar="acao">‹ Voltar à ação '+S.a+'</button><div class="route-focus"><small>'+E(cityName(parent))+' · '+E(parent.item)+'</small><h3>'+E(parent.nome||parent.item)+'</h3>'+atoresDaLinha([parent])+tagPlano(parent)+doc(parent,parent.item)+'</div><h3>Atividades ('+atividades(parent).length+')</h3>'+listaAtividades(parent)
  if(S.c>=3)h+=graficoDoBloco(parent,atividades(parent));
 }else{
  for(const m of [...new Set(items.map(r=>r.municipio_id))].sort((a,b)=>String(db.municipios[a]).localeCompare(db.municipios[b],'pt-BR'))){
   if(parent&&!S.m&&m!==parent.municipio_id)continue;
   const regs=items.filter(r=>r.municipio_id===m),subs=regs.filter(sub),principais=regs.filter(r=>!sub(r));let conteudo='';
   if(!S.m)conteudo+=atoresDaLinha(principais.filter(r=>!r.atividade_id));
   if(principais.length)conteudo+='<div class="parent-meta">'+(S.a===5&&S.c===3?'<strong>Ação contínua</strong>':'')+tagPlano(principais[0])+doc(principais[0],principais[0].item)+'</div>';
   if(S.a===5&&S.c===3)conteudo+=produtoVeicular(m);
   if(S.c===3)conteudo+=contextoMunicipal(m,S.a);
   if(subs.length)conteudo+='<h3>Subações ('+subs.length+')</h3><nav class="sub-grid" aria-label="Subações">'+subs.map(fichaSub).join('')+'</nav>';
   for(const p of principais)if(!subs.length||atividades(p).length)conteudo+='<h3>'+(subs.length?'Atividades diretas da ação':'Atividades')+' ('+atividades(p).length+')</h3>'+listaAtividades(p);
   if(S.c>=3&&principais.length)conteudo+=graficoDoBloco(principais[0],regs.flatMap(atividades));
   h+=(S.m?conteudo:'<section class="route-city"><h3>'+E(db.municipios[m]||cityName(regs[0]))+'</h3>'+conteudo+'</section>')
  }
  if(!items.length)h+=empty('Nenhum registro neste recorte.');
 }
 return h+'</section>'
}
function levelUnit(all,acts){if(S.unit)return S.unit;if(S.act||S.item&&acts.length||!db.m80&&S.c===3&&!S.hist&&(S.a||S.m)&&acts.length)return 'Atividades';if(S.c>3&&acts.length&&!all.some(r=>r.kind==='item'))return 'Atividades';return 'Ações e subações'}
function plan(){
 const all=rowsFor().filter(allowed), items=uniq(all,'item_id'), subset=all.filter(r=>!S.item||r.item_id===S.item), acts=subset.filter(r=>r.atividade_id), view=subset;
 const it=S.c>3?view.filter(r=>r.kind==='item'):(db.m80&&S.c===3?view.filter(r=>!r.atividade_id):uniq(view,'item_id'));
 const unit=levelUnit(it,acts), executive=!S.hist&&!S.a&&!S.m&&!S.item&&S.c<=3&&unit!=='Atividades';
 const metric=exibeEntregas()?atualizacao.metricas:db.metricas.find(r=>r.ciclo_id===S.c);
 const statuses=executive?[['Não iniciado',metric.nao_iniciado],['Em andamento',metric.em_andamento],['Concluído',metric.concluido],['Em definição',metric.em_definicao],['Atrasado',metric.atrasado]].filter(x=>x[1]>0):group(unit==='Atividades'?view.filter(r=>r.atividade_id).map(r=>label(r.situacao)):it.map(r=>label(r.situacao_item)));
 const itemTotal=executive?metric.total_itens:it.length;
 const avancoNovo=S.c>3&&itemTotal&&unit!=='Atividades'?kpi(fmt(100*it.filter(r=>['Concluído','Em andamento'].includes(label(r.situacao_item))).length/itemTotal)+'%','Itens com avanço'):'';
 let html=exibeEntregas()?'':note('Atualizações consolidadas a partir das informações recebidas dos atores responsáveis por cada ação.');
 if(S.m&&S.c<=3)html+=notaProcesso(S.m);
 const detalheFim=html.length;
 html+='<div class="kpis">'+kpi(itemTotal,executive?'Ações e subações do plano':S.c>3?'Itens com situação registrada':'Ações e subações no recorte')+kpi(acts.length||((S.c===1||S.c===2)?'Sem registro':0),'Atividades documentadas no bloco ou recorte')+(executive?kpi(fmt(100*metric.com_avanco/metric.total_itens)+'%','Itens com avanço'):avancoNovo)+'</div>';
 if(executive && S.c===3)html+=conferencia()+resumoRevisao();
 if(S.c===3&&S.m&&!S.a&&unit!=='Atividades')html+=contextoMunicipal(S.m,0);
 if(S.c===3&&!S.a&&unit!=='Atividades')html+=prazosVencidos(it);
 if(executive&&S.c===3){
  const cap=curvaManual().at(-1);
  html+='<section class="box entregas-plano"><h2>Entregas do plano</h2><button type="button" data-a="3"><strong>Manual de apoio à fiscalização</strong><span>'+cap.n+'/'+cap.d+' capítulos elaborados · '+fmt(cap.v)+'%</span></button><button type="button" data-a="5"><strong>Inventários veiculares</strong><span>'+E(textoInventarios())+'</span></button></section>';
 }
 if(executive)html+='<div class="kpis">'+[['Concluídas',metric.concluido],['Em andamento',metric.em_andamento],['Não iniciadas',metric.nao_iniciado],['Em definição',metric.em_definicao],...(S.c===3?[]:[['Atraso registrado',metric.atrasado]])].map(([t,n])=>kpi(n,t)).join('')+'</div>';
 const unitSelect=(S.c>=3?'<div class="filters"><label>Contar no gráfico<select id="unit">'+['Ações e subações','Atividades'].map(t=>opt(t,t,unit)).join('')+'</select></label></div>':'');
 if(!S.a||S.c<3)html+=chartBox('Situação '+(executive?'do plano':S.act?'da atividade':S.item?'do bloco':S.a?'da ação':'no recorte'),statuses,unit==='Atividades'?'atividades':'itens',executive?(exibeEntregas()?'O manual é uma entrega estadual registrada nas oito ações municipais.':S.c===3?'Posição de 30/09/2026 · 80 ações e 115 subações nos oito municípios.':'Ciclo fechado · base detalhada.'):(S.hist?'Oito planilhas municipais atualizadas.':unit==='Atividades'?'Ocorrências municipais. A situação e o atraso seguem o registro da fonte.':'Cada ação ou subação conta uma vez. A situação do bloco é apresentada quando informada.'),unitSelect);
 if(!db.m80&&S.c===3&&unit==='Ações e subações'&&!executive&&!S.hist&&it.length)html+=note('As planilhas registram o andamento por atividade. Escolha “Atividades” para consultar essa distribuição.');
 const fimGraficos=html.length;
 if(!S.a){
  const lista=rowsFor().filter(allowed).filter(r=>!r.atividade_id);
  const counts=rotulosAcoesPrincipais.map((rotulo,i)=>[rotulo,lista.filter(r=>r.acao_id===i+1).length]);
  if(lista.length)html+='<section class="box"><h2>Distribuição por ação principal</h2>'+graficoPainel({...composicaoAtual('Ações e subações por ação principal',counts,'itens','Cada ação ou subação municipal é contada uma vez.'),id:'distribuicao_c'+S.c},S.mode)+'</section>';
  $('body').innerHTML=html;bind('basis',v=>{S.hist=v==='anterior';reset();render()});bind('unit',v=>{S.unit=v;render()});return
 }
 const graficosDaAcao=html.slice(detalheFim,fimGraficos),detalhe=html.slice(fimGraficos);html=html.slice(0,detalheFim);
 html+=listaDaAcao(items,all);
 $('body').innerHTML=html+detalhe+graficosDaAcao; bind('basis',v=>{S.hist=v==='anterior';reset();render()});bind('unit',v=>{S.unit=v;render()});
}
function focusRegistro(attr,id){if(!document.querySelectorAll)return;Array.from(document.querySelectorAll('['+attr+']')).find(b=>b.getAttribute(attr)===id)?.focus({preventScroll:true})}
function pickItem(id){const anterior=S.item;S.item=id;S.act='';S.unit='';render();focusRegistro('data-item',id||anterior)}
function pickAct(id){const r=rowsFor().find(x=>x.atividade_id===id);if(!r)return;const closing=S.act===id;S.item=closing&&!/^suba/i.test(r.item||'')?'':r.item_id;S.act=closing?'':id;S.unit='';render();focusRegistro('data-act',id)}
function resultadoVigente(r){
 const meta=RT3.conclusoes.find(m=>m.codigo===r.codigo&&m.ator===(r.municipio_id||null));
 if(!meta||r.unidade!=='%'||r.valor!==meta.valor||r.denominador!==meta.denominador||E(r.qualificacao)!==E(meta.estado))return r;
 const anterior=db.semestre.find(a=>a.codigo===r.codigo&&a.municipio_id===r.municipio_id);
 if(anterior?.valor!==100||anterior.denominador!==r.denominador)return r;
 return {...r,valor:100,qualificacao:'100% apurado',ciclo_origem:meta.ciclo_origem,
  periodo:meta.ciclo_origem===2?'2º ciclo · '+meta.periodo:r.periodo,
  arquivo:meta.ciclo_origem===2?anterior.arquivo:r.arquivo,valor_periodo:r.valor,qualificacao_periodo:r.qualificacao};
}
function registrosIndicadores(ciclo){
 if(ciclo===2)return db.semestre;
 if(ciclo===3)return db.indic.map(resultadoVigente);
 return historicoIndicadores(ciclo);
}
function indicatorRows(){
 const lista=registrosIndicadores(S.c);
 if(S.c!==3)return lista.filter(allowed);
 const atuais={A3_MANUAL:atualizacao.indicador,A5_INV_VEIC:atualizacao.veicular};
 return lista.map(r=>exibeEntregas()?(atuais[r.codigo]||r):r)
  .filter(r=>allowed(r)||(r.codigo in atuais&&(!S.a||S.a===r.acao_id)));
}
function indicators(){const raw=indicatorRows(),codes=db.catalogo.filter(r=>!S.a||+r.acao.split(' ').pop()===S.a);const rows=raw.filter(r=>!S.ind||r.codigo===S.ind);
 const cobertura=S.c>=3?coberturaDoRecorte():[];
 const values=S.c>=3?categoriasApuracao(S.c).map((nome,i)=>[nome,cobertura.filter(r=>r.situacao===i).length]):group(rows.map(r=>situacaoNoGrafico(r.qualificacao)||'Sem qualificação'));
 let h='<div class="picker-layout">'+navegacao('Indicadores','indicador',S.ind,[['','Visão geral'],...codes.map(r=>[r.codigo_indicador,nomeIndicador(r.codigo_indicador)])])+'<div class="picker-main">';
 if(S.c!==3)h+=note(S.c===2?'Primeira apuração, janeiro a junho de 2026. Os resultados consolidam as informações recebidas dos responsáveis. A Ação 9 conserva a referência anual.':'Os resultados são apresentados para o ciclo selecionado.');
 const situacao=()=>chartBox('Situação da apuração'+(S.c>=3?' · '+cobertura.length+' registros aplicáveis':''),values,'registros',S.c>=3?(exibeEntregas()?'Cobertura do 3º ciclo':'Posição em '+(S.c===3?'30/09/2026':dataBR(fichaCiclo(S.c).fim)))+'. Cada registro aplicável é contado uma única vez.':'Qualificação das fichas do recorte.');
 if(!S.ind){
  h+=dashboardIndicadores(rows)+(S.c===3&&(!S.a||S.a===4)?avaliacaoFeam()+'<button type="button" data-indicador="A4_FISC">Consultar os resultados da Ação 4 ›</button>':'')+situacao()+'</div></div>'+cartoesIndicadores(codes,raw);
  $('body').innerHTML=h;return
 }
 const c=codes.find(c=>c.codigo_indicador===S.ind),ficha=fichaIndicador[S.ind];
 const manualAtual=S.c===3&&S.ind==='A3_MANUAL'&&rows.length>0;
 h+='<section class="box ind-intro"><button class="route-back" data-indicador="">‹ Todos os indicadores</button><small>'+E(c?.acao)+' · '+E(S.ind==='A4_FISC'?'Municipal e estadual':c?.nivel_apuracao)+'</small><h2>'+E(nomeIndicador(S.ind))+'</h2><p>'+E(ficha?.[1]||c?.indicador)+'</p></section>';
 if(S.c>=3&&c?.formula)h+='<section class="box"><strong>Fórmula de cálculo</strong><p>'+E(c.formula).replace(/\n/g,'<br>')+'</p></section>';
 if(S.c===3&&S.ind.startsWith('A9_'))h+=quadroAr(S.m,S.ind,true);
 if(S.c>3&&S.ind.startsWith('A9_'))h+=note('C é a média das três últimas médias anuais de MP10 e MP2,5 ou das três últimas quartas maiores concentrações anuais em oito horas de O3. PF é o padrão final do poluente. Considera-se a maior meta positiva de redução entre as estações do município.');
 const graficosAnteriores=exportaveis.size;
 h+=dashboardIndicadores(rows);
 let temResultado=exportaveis.size>graficosAnteriores;
 if(manualAtual){
  const resultado=rows[0];
  const grafico={id:'indicador_A3_MANUAL_evolucao_c3',tipo:'barras',titulo:'Capítulos do manual elaborados',sub:'Resultados acumulados por data',unidade:'%',panels:[{nome:'',codigo:'A3_MANUAL',rows:curvaManual()}]};
  h+='<section class="box"><h2>'+(exibeEntregas()?'Elaboração do manual':'Apuração até setembro de 2026')+'</h2><div class="ind-kpis">'+kpi(fmt(resultado.valor)+'%',legendaManual(resultado))+'</div>'+graficoPainel(grafico)+'</section>';
  temResultado=true;
 }
 if(S.c===3&&S.ind==='A5_INV_VEIC'&&rows.length){
  const f=RT3.figuras.find(f=>f.id==='figura_10');
  h+='<section class="box">'+graficoPainel({...f,id:'indicador_A5_INV_VEIC_c3',titulo:'Inventários veiculares',sub:exibeEntregas()?'Atualização de novembro de 2026':'Fechamento em setembro de 2026',panels:[painelVeicular(f,exibeEntregas()?'novembro':'setembro')],nota:''})+'</section>';
  temResultado=true;
 }
 if(S.c===3&&S.ind.startsWith('A9_')){
  const f=RT3.figuras.find(f=>f.id===({A9_MP10:'anexo_IX',A9_MP25:'anexo_X',A9_O3:'anexo_XI'})[S.ind]);
  if(f){h+='<section class="box">'+graficoPainel({...f,rows:f.rows.filter(r=>!S.m||r.nome===db.municipios[S.m])})+'</section>';temResultado=true}
 }
 if(S.c===3&&S.ind==='A4_FISC')h+=avaliacaoFeam()+graficoFeam()+'<button type="button" data-abrir-feam>Consultar autos e prioridades da FEAM ›</button>';
 if(!temResultado)h+=situacao();
 h+='</div></div>';
 if(temResultado)h+=situacao();

 if(S.c<=3&&!manualAtual&&!(S.ind==='A5_INV_VEIC'&&S.c===3)&&!(S.ind==='A4_FISC'&&[2,3].includes(S.c))&&S.ind&&!(S.c===3&&['A1_INV','A6_CEN','A7_OP','A7_ETAPAS','A8_EDAMB','A10_EDA'].includes(S.ind))){for(const un of new Set(rows.map(r=>r.unidade))){const rr=rows.filter(r=>r.unidade===un);const f={id:'indicador_'+S.ind+'_'+String(un||'').replace(/[^a-z0-9]/gi,'')+'_c'+S.c,tipo:'barras',titulo:rr[0].indicador,sub:recorteAtual(),unidade:un||'unidades',panels:[{nome:'',rows:rr.map(r=>({nome:cityName(r),v:r.valor,n:r.numerador,d:r.denominador,estado:r.qualificacao,mantido:r.qualificacao==='Sem nova apuração'||!!r.ciclo_origem&&r.ciclo_origem<S.c}))}],nota:'A situação documental acompanha cada resultado.',fonte:'Fonte: fichas de indicadores do PCEA-MG.'};h+='<section class="box"><h2>Valores informados</h2>'+graficoPainel(f)+'</section>'}}
 h+='<details class="box ind-detalhes" '+(S.ind?'open':'')+'><summary>'+(manualAtual?(exibeEntregas()?'Entrega do manual':'Apuração no 3º ciclo'):'Fichas de apuração ('+rows.length+')')+'</summary><div class="list">'+(rows.map(r=>'<div class="record"><div class="between"><b>'+E(cityName(r))+' · '+E(nomeIndicador(r.codigo))+'</b>'+doc(r,r.indicador)+'</div><p>'+E(r.indicador)+'</p>'+details([['Resultado',r.qualificacao==='100% apurado'?'100% apurado':r.valor==null||r.valor===''?'Sem resultado numérico':fmt(r.valor)+' '+(r.unidade||'')],['Situação da apuração',r.qualificacao==='100% apurado'?null:r.qualificacao],['Período',r.periodo],['Observação',r.observacao]])+'</div>').join('')||empty('Sem resultado registrado para o período e o recorte selecionados.'))+'</div></details>';$('body').innerHTML=h
}
function evidence(){const evidence=S.c===3?[...db.evid,...db.dec,...db.audit]:[];const rec=indicatorRows().filter(r=>r.arquivo);const rows=[...evidence.filter(allowed),...rec,...uniq(rowsFor().filter(allowed),'arquivo')];$('body').innerHTML='<section class="box"><h2>Registros documentais</h2><div class="list">'+(rows.map(r=>'<div class="row"><div><b>'+E(r.informacao||r.decisao||r.divergencia||r.indicador||r.arquivo||r.item)+'</b><small>'+E(cityName(r))+'</small></div>'+doc(r)+'</div>').join('')||empty('Sem documento neste recorte.'))+'</div></section>'}
function dataCalendario(value){
 const raw=String(value??'').trim(),br=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
 const iso=br?br[3]+'-'+br[2]+'-'+br[1]:raw;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return '';
 const d=new Date(iso+'T12:00:00Z');return Number.isFinite(+d)&&d.toISOString().startsWith(iso)?iso:''
}
function events(){
 const itens=rowsFor(),out=[];
 for(const r of itens){
  for(const key of ['previsto','real']){
   const data=dataCalendario(r[key]);if(!data)continue;
   const situacao=situacaoPlano(r);
   const tipo=key==='previsto'?'Prazo previsto':situacao==='Concluído'?'Conclusão registrada':'Término a conferir';
   out.push({...r,data,tipo,situacao,titulo:r.atividade_id?nomeAtividade(r):r.nome||r.item,grupo:tipo})
  }
 }
 for(const [i,r] of [...db.agenda,...ext.agenda].entries()){
  if(+r.ciclo!==S.c)continue;
  // Os registros originais continuam disponíveis no fechamento.
  if(exibeEntregas()&&!r.municipio_id&&['Marco AEST (histórico)','Linha de base original'].includes(r.tipo)&&/Conclusão (?:do Manual|de mais 2 inventários|do inventário de emissões veiculares)/i.test(r.titulo))continue;
  if(i<db.agenda.length&&r.tipo==='Prazo de atividade'&&!r.revisao_manual&&!ext.ajustes?.['agenda|'+i])continue;
  const data=dataCalendario(r.data);if(data)out.push({...r,data,grupo:'Agenda oficial'})
 }
 if(S.c===3)for(const r of marcosDoPlano())out.push({...r,tipo:exibeEntregas()?'Marco do plano':'Marco do cronograma de 12/08/2026',grupo:'Agenda oficial',arquivo:r.arquivo||'Cronograma_PCEA.xlsx'});
 return out.filter(r=>(!S.m||r.municipio_id===S.m||r.grupo==='Agenda oficial'&&!r.municipio_id)&&(!S.a||+r.acao_id===S.a||r.grupo==='Agenda oficial'&&!r.acao_id)).sort((a,b)=>a.data.localeCompare(b.data)||a.titulo.localeCompare(b.titulo,'pt-BR'))
}
const categoriasAgenda=['Prazo previsto','Conclusão registrada','Término a conferir','Agenda oficial'];
function calendar(){
 const all=events(),mes=all.filter(r=>r.data.startsWith(S.mes)),rows=mes.filter(r=>!S.agendaTipo||r.grupo===S.agendaTipo),byDay=new Map();
 for(const r of rows){if(!byDay.has(r.data))byDay.set(r.data,[]);byDay.get(r.data).push(r)}
 const [ano,m]=S.mes.split('-').map(Number),inicio=new Date(ano,m-1,1).getDay(),fim=new Date(ano,m,0).getDate();
 let grid=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d=>'<b class="weekday">'+d+'</b>').join('')+'<i></i>'.repeat(inicio);
 for(let i=1;i<=fim;i++){const dt=S.mes+'-'+String(i).padStart(2,'0'),reg=byDay.get(dt)||[];grid+='<button data-date="'+dt+'" aria-label="'+date(dt)+', '+reg.length+' registros" aria-pressed="'+(S.dia===dt)+'" class="'+(reg.length?'event ':'')+(S.dia===dt?'picked':'')+'"><b>'+i+'</b><span>'+(reg.length||'')+'</span></button>'}
 const list=S.dia?byDay.get(S.dia)||[]:rows;
 const meses=[...new Set(all.map(r=>r.data.slice(0,7)))];
 const salto='<label>Mês com registros<select id="agenda-mes">'+opt('','Escolher mês',S.mes)+meses.map(v=>opt(v,v.slice(5)+'/'+v.slice(0,4),S.mes)).join('')+'</select></label>';
 const filtros=['',...categoriasAgenda].map(t=>'<button data-agenda-tipo="'+E(t)+'" aria-pressed="'+((S.agendaTipo||'')===t)+'">'+E(t||'Todos')+' <b>'+(t?mes.filter(r=>r.grupo===t).length:mes.length)+'</b></button>').join('');
 $('body').innerHTML=(S.c===3?macroAgenda():'')+'<section class="box"><div class="boxhead"><h2>Calendário do PCEA</h2><div class="month-nav"><button data-mes="-1" aria-label="Mês anterior">‹</button><input id="month" type="month" aria-label="Mês" value="'+S.mes+'"><button data-mes="1" aria-label="Próximo mês">›</button></div></div><div class="agenda-tipos">'+salto+filtros+'</div><div class="cal agenda-grid">'+grid+'</div></section><section class="box"><div class="between"><h2>'+E(S.dia?date(S.dia):'Registros do mês')+'</h2>'+(S.dia?'<button data-clear-day>Ver mês inteiro</button>':'')+'</div>'+ (list.map(r=>'<article class="agenda-row"><time>'+date(r.data)+'</time><div><small>'+E([r.grupo==='Agenda oficial'?r.tipo:r.grupo,db.municipios[r.municipio_id]||'Plano geral',r.item|| (r.acao_id?'Ação '+r.acao_id:'')].filter(Boolean).join(' · '))+'</small><strong>'+E(r.titulo)+'</strong>'+tag(r.situacao)+'</div>'+(r.item_id?'<button data-agenda-item="'+E(r.item_id)+'" data-agenda-act="'+E(r.atividade_id||'')+'">Abrir registro ›</button>':doc(r,r.titulo))+'</article>').join('')||empty('Nenhum registro datado para este período e filtro.'))+'</section>';
 bind('agenda-mes',v=>{if(v){S.mes=v;S.dia='';render()}});bind('month',v=>{if(v){S.mes=v;S.dia='';render()}})
}
function render(){const anterior=document.querySelector('.picker-rail>div');const rolagem=anterior?.scrollTop||0;documents=[];exportaveis.clear();db.periodos['3']='3º ciclo · '+versaoPainel();$('cycle').innerHTML=[...Object.entries(db.periodos).map(([id,n])=>opt(id,n,S.c)),...ext.ciclos.map(x=>opt(x.id,x.id+'º ciclo · '+x.nome,S.c))].join('');
 menu($('cities'),['',...names].map(k=>[k,db.municipios[k]||'Consolidado geral','<img class="seal '+(k?'':'plan')+'" src="'+(k?db.brasoes[k].imagem:db.logo)+'" alt=""><span>'+E(db.municipios[k]||'Consolidado geral')+'</span>']),S.m,setCity,'city');
 $('citySelect').innerHTML=['',...names].map(id=>opt(id,db.municipios[id]||'Consolidado geral',S.m)).join('');
 const acoes=actions.map((n,i)=>[i,(i?'Ação '+i+' · ':'')+n]);
 $('actionSelect').innerHTML=acoes.map(([id,nome])=>opt(id,nome,S.a)).join('');
 $('actionSelection').textContent=acoes[S.a][1];
 menu($('actions'),acoes.map(([id,nome])=>[id,nome,id?String(id):'∑']),S.a,setAction,'circle');
 const rotulos={'Acompanhamento':'Plano','Figuras do relatório':'Relatório'};
 menu($('tabs'),Object.entries(navIcons).map(([t,p])=>[t,t,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg><span>'+E(rotulos[t]||t)+'</span>']),S.tab,changeTab,'tab');$('context').textContent=(S.c+'º ciclo')+(S.tab==='Calendário'?' · Agenda geral':' · '+S.tab);$('title').textContent=S.tab==='Calendário'?'Agenda do plano':db.municipios[S.m]||'Consolidado geral';$('actionbox').hidden=false;$('cities').hidden=false;
 const feam=S.tab==='FEAM';if(feam){$('actionbox').hidden=true;$('title').textContent='Fiscalização da FEAM';$('context').textContent=db.municipios[S.m]||'Consolidado estadual'} const cmp=S.tab==='Comparativo',rel=S.tab==='Figuras do relatório';if(rel||cmp){$('actionbox').hidden=true;$('cities').hidden=true;$('title').textContent=cmp?'Comparativo de ciclos':'Figuras do relatório';$('context').textContent=cmp?'Até o '+S.c+'º ciclo':S.c+'º ciclo'} $('cycle').disabled=false;document.querySelector('.shell').classList.toggle('full-report',rel||cmp); if(feam){if(S.c>3)feamNova();else if(S.c===3)painelFeam();else $('body').innerHTML=notaProcesso('FEAM')+note('A revisão documental está disponível no 3º ciclo.')}else if(cmp)comparativo();else if(rel)galeria();else if(S.tab==='Acompanhamento')plan();else if(S.tab==='Indicadores')indicators();else if(S.tab==='Calendário')calendar();else evidence();
 exibirPeriodo();
 const lista=document.querySelector('.picker-rail>div');
 if(lista&&lista.querySelector){
  lista.scrollTop=rolagem;
  const atual=lista.querySelector('[aria-pressed="true"]');
  if(atual&&lista.clientHeight){
   const y=atual.offsetTop;
   if(y<lista.scrollTop)lista.scrollTop=y;
   else if(y+atual.offsetHeight>lista.scrollTop+lista.clientHeight)lista.scrollTop=y+atual.offsetHeight-lista.clientHeight
  }
 }
}
$('body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.posicao){S.fechado=b.dataset.posicao==='fechado';render();document.querySelector('[data-posicao][aria-pressed=true]')?.focus({preventScroll:true});return}if(b.hasAttribute('data-abrir-feam'))changeTab('FEAM');else if(b.dataset.marco){S.dia=b.dataset.marco;S.mes=S.dia.slice(0,7);S.agendaTipo='Agenda oficial';render()}else if(b.hasAttribute('data-agenda-tipo')){S.agendaTipo=b.dataset.agendaTipo;S.dia='';render()}else if(b.dataset.mes){const [y,m]=S.mes.split('-').map(Number);S.mes=new Date(Date.UTC(y,m-1+Number(b.dataset.mes),15)).toISOString().slice(0,7);S.dia='';render()}else if(b.dataset.agendaItem){const r=rowsFor().find(v=>v.item_id===b.dataset.agendaItem);if(r){S.m=r.municipio_id;S.a=+r.acao_id;reset();S.item=r.item_id;S.act=b.dataset.agendaAct;changeTab('Acompanhamento')}}else if(b.dataset.voltar==='acao')pickItem('');else if(b.dataset.voltar==='bloco')pickAct('');else if(b.dataset.mode){S.mode=b.dataset.mode;render()}else if(b.dataset.a)setAction(+b.dataset.a);else if(b.dataset.item)pickItem(b.dataset.item);else if(b.dataset.act)pickAct(b.dataset.act);else if(b.dataset.date){S.dia=b.dataset.date;render()}else if(b.hasAttribute('data-clear-day')){S.dia='';render()}});
$('brand').src=db.logo;bind('cycle',setCycle);bind('citySelect',setCity);bind('actionSelect',v=>setAction(+v));$('credits').innerHTML=baseDoPlano()+'Base consolidada do PCEA-MG e remessa municipal. Símbolo institucional do PCEA-MG. Brasões: '+names.map(m=>'<a rel="noopener" target="_blank" href="'+E(db.brasoes[m].fonte)+'">'+E(db.municipios[m])+'</a>').join(' · ');
if(/^https:\/\/(app|app\.powerbi)\.powerbi\.com\//.test(ext.powerbi||'')||/^https:\/\/app\.powerbi\.com\//.test(ext.powerbi||''))$('links').innerHTML='<a rel="noopener" target="_blank" href="'+E(ext.powerbi)+'">Abrir no Power BI ↗</a>';
if(location.hostname==='127.0.0.1'||location.hostname==='localhost')fetch('/api/info').then(r=>r.json()).then(v=>{if(v.pceaAdmin)$('links').insertAdjacentHTML('beforeend',' <a href="/admin">Administração</a>')}).catch(()=>{});
if(ext.ciclos.length)setCycle(Math.max(...ext.ciclos.map(c=>c.id)));else render();
if(location.hash==='#contagem'){setCycle(3);const audit=$('contagem');if(audit){audit.open=true;audit.scrollIntoView()}}
