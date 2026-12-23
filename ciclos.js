/* As apurações publicadas do 2º e 3º ciclos não são modificadas.
   Cada novo ciclo combina sua própria ficha com a última referência aplicável. */
const fichaCiclo=id=>ext.ciclos.find(c=>c.id===id);
const ateCiclo=id=>ext.ciclos.filter(c=>c.id<=id);
const dataBR=iso=>iso?.split('-').reverse().join('/')||'';
const chaveApuracao=r=>r.codigo+'|'+(r.municipio_id||r.entidade_apuradora);
const inaplicavel=r=>plain(r?.qualificacao).startsWith('nao aplicavel');
function historicoIndicadores(id){
 const mapa=new Map();
 function incluir(r,ciclo){
  const chave=chaveApuracao(r),antes=mapa.get(chave);
  const mantido=r.ciclo_origem===2||/referencia anterior|nao reapurado/.test(plain(r.qualificacao));
  if(!inaplicavel(r)&&!Number.isFinite(r.valor)&&antes&&!inaplicavel(antes)&&Number.isFinite(antes.valor)){
   mapa.set(chave,{...antes,qualificacao_periodo:r.qualificacao});
  }else{
   mapa.set(chave,{...r,ciclo_origem:mantido?2:ciclo});
  }
 }
 for(const c of [2,3])for(const r of registrosIndicadores(c))incluir(r,c);
 // A atualização de novembro só é referência para períodos posteriores ao trimestre.
 if(fichaCiclo(id)?.fim>='2026-11-30')incluir(atualizacao.veicular,3);
 for(const c of ateCiclo(id)){
  for(const r of ext.registros)if(r.kind==='indicador'&&r.ciclo===c.id)incluir(r,c.id);
 }
 return [...mapa.values()].map(r=>{
  const anterior=r.ciclo_origem!==id,ator=r.municipio_id||r.entidade_apuradora;
  const base={...r,municipio_id:ator,municipio:db.municipios[ator]||ator,ciclo:id};
  if(!anterior||inaplicavel(r))return base;
  return {...base,valor_periodo:null,qualificacao:Number.isFinite(r.valor)?'Sem nova apuração':'Sem resultado informado'};
 });
}
function apuracaoDoCiclo(id,municipio='',acao=0,codigo=''){
 const registros=historicoIndicadores(id).filter(r=>(!municipio||r.municipio_id===municipio)&&
  (!acao||+r.acao_id===acao)&&(!codigo||r.codigo===codigo)&&!inaplicavel(r));
 return registros.map(r=>{
  const situacao=!Number.isFinite(r.valor)?2:r.ciclo_origem===id?0:1;
  return {...r,situacao,ator:r.municipio,estado:['Apurado', 'Sem nova apuração','Pendente de resultado'][situacao]};
 });
}
const categoriasApuracao=id=>['Com apuração no '+id+'º ciclo','Sem nova apuração','Pendente de resultado'];
function coberturaNova(id,base){
 const registros=apuracaoDoCiclo(id),cats=categoriasApuracao(id);
 function linha(codigo,nome,feam=false){
  const resultados=registros.filter(r=>r.codigo===codigo&&(r.municipio_id==='FEAM')===feam);
  const vs=cats.map((_,i)=>resultados.filter(r=>r.situacao===i).length);
  const unico=resultados[0],fracao=unico?.denominador?' · '+unico.numerador+'/'+unico.denominador:'';
  const resumo=feam&&vs[1]?'Sem nova apuração':resultados.length===1&&Number.isFinite(unico.valor)
   ?fmt(unico.valor)+(unico.unidade==='%'?'%':' '+unico.unidade)+fracao
   :(vs[0]+vs[1])+'/'+resultados.length+' com valor';
  return {nome,codigo,vs,resultados,resumo};
 }
 const rows=db.catalogo.flatMap(c=>{
  const codigo=c.codigo_indicador,r=linha(codigo,rotulosCobertura[codigo]);
  return codigo==='A4_FISC'?[r,linha(codigo,'A4 FEAM · meta anual',true)]:[r];
 });
 return {...base,abas:'Fichas dos responsáveis e séries por ciclo',sub:id+'º ciclo · posição em '+dataBR(fichaCiclo(id).fim),cats,rows,
  nota:''};
}
function dadosDoPlano(id){
 const anteriores=ateCiclo(id).reverse().map(c=>rowsFor(c.id).filter(r=>r.kind==='item'));
 const itens=anteriores.find(rs=>rs.length)||db.expl.filter(r=>!r.atividade_id);
 return itens.map(r=>({...r,ano:String(r.previsto||'').match(/^20\d\d/)?.[0]||'A definir',estado:label(r.situacao_item)}));
}
// O nome original continua na ficha de origem. Na apuração, a Fundação integra a PBH.
function responsavelDoPlano(r){
 const original=String(r.responsavel||'').trim();
 if(r.municipio_id!=='BH'&&plain(r.municipio)!=='belo horizonte')return original;
 const parques=/funda[çc][ãa]o\s+(?:de\s+)?parques(?:\s+municipais)?(?:\s+e\s+zoobot[âa]n\w*)?(?:\s+(?:de\s+)?(?:belo horizonte|\(bh\)|bh))?(?:\s*\(fpmzb\))?|\bfpmzb\b/gi;
 const prefeitura='Prefeitura de Belo Horizonte';
 const nome=original.replace(parques,prefeitura);
 if(nome===original)return original;
 return nome.replace(/Prefeitura de Belo Horizonte\s*(?:e|[\/,;+])\s*Prefeitura de Belo Horizonte/gi,prefeitura);
}
function responsaveis(r){
 const nome=plain(responsavelDoPlano(r));
 const mapeamento=[[/prefeitura|municipio/,'Município'],[/semad/,'SEMAD-MG'],[/feam/,'FEAM'],[/\bief\b/,'IEF'],
  [/cbmmg|bombeiros/,'CBMMG']];
 const achados=mapeamento.filter(([re])=>re.test(nome)).map(([,v])=>v);
 return achados.length?achados:[r.responsavel||'Não informado'];
}
// O atraso é uma classificação de prazo. A situação de execução continua em andamento.
function atrasoDe2025(r){
 return !r.atividade_id&&label(r.situacao_item)==='Em andamento'&&/^2025-/.test(r.previsto);
}
function comparacaoPlano(f,id){
 const ciclos=ateCiclo(id);
 const dados=ciclos.map(c=>dadosDoPlano(c.id).filter(r=>!f.id.startsWith('anexo')||r.municipio===f.sub));
 const panels=[...f.panels,...ciclos.map(c=>c.id+'º ciclo')];
 const trim=xs=>xs.slice(-4);
 const estender=(entrada,chaves)=>[...new Set([...entrada,...chaves])];
 const anos=entrada=>estender(entrada,dados.flat().map(r=>r.ano)).sort();
 const anosBase=anos(f.years||[]);
 const campos={figura_01:responsaveis,figura_02:r=>[rotulosAcoesPrincipais[r.acao_id-1]],
  figura_03:r=>[r.fonte_emissora||'Não informado'],figura_04:r=>[r.eixo||'Não informado'],
  figura_05:r=>[r.estado],figura_06:r=>[r.ano]};
 const extrair=f.tipo==='prazos'?r=>[atrasoDe2025(r)?'Atrasado':r.estado]:campos[f.id]||campos.figura_05;
 const cats=f.id==='figura_06'?anos(f.cats):estender(f.cats,dados.flat().flatMap(extrair));
 const prazos=f.tipo==='prazos';
 const alinhar=v=>cats.map(cat=>v?.[f.cats.indexOf(cat)]??0);
 const antigos=f.values.map(v=>prazos?anosBase.map(a=>alinhar(v[f.years.indexOf(a)])):alinhar(v));
 const contar=rs=>{
  const chaves=rs.flatMap(extrair);
  return cats.map(cat=>chaves.filter(k=>k===cat).length);
 };
 const novos=dados.map(rs=>prazos?anosBase.map(a=>contar(rs.filter(r=>r.ano===a))):contar(rs));
 return {...f,cats,panels:trim(panels),values:trim([...antigos,...novos]),years:prazos?anosBase:f.years,
  sub:f.id.startsWith('anexo')?f.sub:'Consolidado até o '+id+'º ciclo',abas:'Planilhas de execução por ciclo',
  nota:f.id==='figura_01'?'Um vínculo por item e responsável.':f.id==='figura_04'?f.nota:''};
}
function paineisNovos(codigo,id,municipio=''){
 const novos=ateCiclo(id).map(c=>{
  const dados=historicoIndicadores(c.id).filter(r=>r.codigo===codigo);
  return {nome:c.id+'º ciclo · '+dataBR(c.inicio)+' a '+dataBR(c.fim),rows:(municipio?[municipio]:names).map(m=>{
   const r=dados.find(r=>r.municipio_id===m);
   return {nome:db.municipios[m],v:r?.valor??null,n:r?.numerador,d:r?.denominador,estado:r?.qualificacao,
    unidade:r?.unidade,mantido:r?.qualificacao==='Sem nova apuração',
    rotulo:codigo==='A4_FISC'&&r?.valor===0&&!r?.denominador?'0 fiscalizados':''};
  })};
 });
 return [...paineisMunicipais(codigo,municipio),...novos];
}
function institucionais(id,f){
 const rs=historicoIndicadores(id);
 const panels=f.panels.map((p,i)=>{
  const codigo=['A2_INV_ANALISE','A3_MANUAL','A5_INV_VEIC'][i],r=rs.find(x=>x.codigo===codigo);
  const row={nome:i===2?'Municípios com inventário concluído':i===1?'Capítulos elaborados':p.rows[0].nome,v:r?.valor??null,n:r?.numerador,d:r?.denominador,
   estado:r?.qualificacao,mantido:r?.ciclo_origem!==id};
  return {...p,nome:i===2?'Ação 5 · inventários veiculares':p.nome,codigo,rows:[row]};
 });
 const ano=fichaCiclo(id).fim.slice(0,4);
 const anterior=ateCiclo(id).filter(c=>c.metaA5&&c.fim.startsWith(ano)).at(-1);
 const meta=anterior?.metaA5||(ano==='2026'?(fichaCiclo(id).fim>='2026-11-30'?atualizacao.veicular.metaAnual:db.indic.find(r=>r.codigo==='A5_INV_VEIC').metaAnual):null);
 panels[2].rows.push({nome:'Inventários da meta de '+ano,n:meta?.n,d:meta?.d,v:meta?100*meta.n/meta.d:null,
  mantido:anterior?.id!==id,estado:'Sem apuração anual'});
 return {...f,panels,sub:'Ações 2, 3 e 5 · posição em '+dataBR(fichaCiclo(id).fim),
  nota:'A cobertura acumulada e o cumprimento da meta anual de inventários utilizam bases distintas.'};
}
function dadosFiscalizacao(id,grupo){
 const local=grupo==='local';
 const base=local?RT3.figuras.find(f=>f.id==='figura_11'):RT3.institucional.coberturaFeam;
 const panels=[...base.panels];
 for(const c of ateCiclo(id)){
  const rows=panels.at(-1).rows.map(r=>{
   const atual=c.fiscalizacao?.[r.municipio]?.[grupo];
   return atual?{...r,...atual,estado:'Apurado',mantido:false}:{...r,mantido:true,estado:r.d?'Sem nova apuração':'Sem universo disponível'};
  });
  panels.push({nome:c.id+'º ciclo · até '+dataBR(c.fim),data:c.fim,rows});
 }
 return panels;
}
function totalEstadual(id){
 const rows=dadosFiscalizacao(id,'estadual').at(-1).rows;
 return rows.reduce((t,r)=>({n:t.n+(r.n||0),d:t.d+(r.d||0)}),{n:0,d:0});
}
function fiscaisNovos(id,origem,m=''){
 const locais=dadosFiscalizacao(id,'local'),estado=dadosFiscalizacao(id,'estadual').at(-1);
 const recorte=r=>!m||r.municipio===m;
 const atual=locais.at(-1).rows;
 const f=origem.find(f=>f.id==='figura_11');
 const principal={...f,panels:[...paineisNovos('A4_FISC',id,m),{
  nome:'FEAM · última cobertura documental disponível',rows:estado.rows.filter(recorte).map(r=>({...r,v:r.d?100*r.n/r.d:null}))}],
  nota:'Os resultados municipais por período e o acumulado estadual têm denominadores próprios.'};
 const acum={...origem.find(f=>f.id==='figura_11a'),panels:locais.slice(-3).map(p=>{
  const rows=p.rows.filter(recorte);
  if(m)return {...p,rows};
  const soma=campo=>rows.reduce((n,r)=>n+(campo(r)||0),0);
  const total={total:true,nome:'Total dos municípios com lista',n:soma(r=>r.n),d:soma(r=>r.d),
   vs:[0,1,2].map(i=>soma(r=>r.vs?.[i])),estado:'Alvos únicos'};
  return {...p,rows:[total,...rows]};
 }),nota:'Último acumulado informado em cada município. Um alvo comum às duas instituições entra uma vez em Ambos.'};
 const modelo=origem.find(f=>f.id==='figura_11b');
 const metas={...modelo,rows:atual.filter(recorte).map(r=>({nome:r.nome,id:r.municipio,metas:modelo.years.map(ano=>{
  const c=ateCiclo(id).filter(c=>c.fiscalizacao?.[r.municipio]?.[ano]!=null).at(-1);
  const meta=c?.fiscalizacao[r.municipio][ano]??(r.municipio==='CONGONHAS'&&ano===2027?10:null);
  const executado=meta!=null&&r.vs&&fichaCiclo(id).fim.startsWith(String(ano))&&!r.mantido?r.vs[0]+r.vs[2]:null;
  const rotulo=meta==null?'Sem meta confirmada':(executado==null?'':executado+' fiscalizados · ')+'Meta '+meta;
  return {rotulo,meta,executado,unidade:'empreendimentos'};
 })})),nota:'Metas municipais confirmadas. O resultado municipal inclui os alvos comuns à FEAM e à prefeitura.'};
 return [principal,acum,metas];
}
function serieAnual(f,id){
 const codigos=['A9_MP10','A9_MP25','A9_O3'];
 const idx=['anexo_IX','anexo_X','anexo_XI'].indexOf(f.id);
 const novos=ext.registros.filter(r=>r.kind==='indicador'&&r.ciclo<=id&&Number.isFinite(r.valor)&&
   (idx<0?codigos.includes(r.codigo):r.codigo===codigos[idx]));
 const ano=r=>Number(String(r.periodo).match(/20\d\d/)?.[0]||fichaCiclo(r.ciclo).fim.slice(0,4));
 const years=idx<0?[]:[...new Set([...f.years,...novos.map(ano)])].sort();
 const ultimos=idx<0?historicoIndicadores(id):[];
 const antigas=f.rows.map(r=>r.nome);
 const adicionais=[...new Set(novos.map(r=>r.municipio))].filter(nome=>!antigas.includes(nome));
 const rows=[...f.rows,...adicionais.map(nome=>({nome,vs:[]}))].map(r=>{
  const municipio=novos.filter(n=>db.municipios[n.municipio_id]===r.nome);
  const vs=(idx<0?codigos:years).map((k,i)=>{
   const dado=municipio.filter(n=>idx<0?n.codigo===k:ano(n)===k).sort((a,b)=>a.ciclo-b.ciclo).at(-1);
   const ant=r.vs[idx<0?i:f.years.indexOf(k)];
   if(idx<0){
    const atual=ultimos.find(d=>d.municipio===r.nome&&d.codigo===k);
    if(!atual||inaplicavel(atual))return {v:null};
    return {v:atual.valor,estacao:atual.estacao||ant?.estacao,ano:ano(atual),mantido:atual.ciclo_origem!==id};
   }
   return dado?{v:dado.valor,estacao:dado.estacao||null,ano:ano(dado)}:ant||{v:null,estacao:null};
  });
  return {...r,vs};
 });
 return {...f,rows,years,sub:idx<0?'Ação 9 · última referência anual por município':'Ação 9 · série anual de '+years[0]+' a '+years.at(-1)};
}
function figurasNovas(origem,id){
 const fiscais=fiscaisNovos(id,origem);
 return origem.map(f=>{
  const fixo=fiscais.find(g=>g.id===f.id);
  if(fixo)return fixo;
  if(['composicao','prazos'].includes(f.tipo))return comparacaoPlano(f,id);
  if(f.id==='figura_08')return coberturaNova(id,f);
  if(f.id==='figura_10')return institucionais(id,f);
  if(f.tipo==='linhas'||f.tipo==='poluentes')return serieAnual({...f,concentracoes:undefined},id);
  const codigo=indicadoresDasFiguras[f.id];
  return codigo?{...f,panels:paineisNovos(codigo,id),abas:'Fichas dos responsáveis por ciclo',
   nota:'Os resultados mantidos são referências anteriores e não entram na soma do período.'}:f;
 });
}
function feamNova(){
 const id=S.c,figs=fiscaisNovos(id,figurasTerceiroCiclo(),S.m);
 const rs=dadosFiscalizacao(id,'estadual').at(-1).rows.filter(r=>!S.m||r.municipio===S.m);
 const n=rs.reduce((t,r)=>t+r.n,0),d=rs.reduce((t,r)=>t+r.d,0);
 const meta=historicoIndicadores(id).find(r=>r.municipio_id==='FEAM'&&r.codigo==='A4_FISC');
 const valor=meta?.ciclo_origem===id&&Number.isFinite(meta.valor)?fmt(meta.valor)+'%':'Sem nova apuração';
 $('body').innerHTML='<section class="box"><h2>Fiscalização da FEAM</h2><div class="ind-kpis">'+
  kpi(d?n+'/'+d:'Sem lista','Alvos com auto disponível')+kpi(d?fmt(100*n/d)+'%':'—','Última cobertura documental')+
  kpi(valor,'Meta anual da FEAM')+'</div>'+graficoPainel({...figs[0],panels:[figs[0].panels.at(-1)]})+'</section>'+graficoFiscalizacao(figs[1]);
}
