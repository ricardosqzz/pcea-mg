'use strict';
const $=k=>document.getElementById(k),repo='https://api.github.com/repos/ricardosqzz/pcea-mg',file=repo+'/contents/edicoes.json',E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let original,importados,base,ed,sha,token='',city='',action=1,record='',busy=false;
const states=['NÃO INICIADO','EM ANDAMENTO','CONCLUÍDO','EM DEFINIÇÃO','ATRASADO'];const opts=(rows,val)=>rows.map(([k,t])=>'<option value="'+E(k)+'" '+(String(k)===String(val)?'selected':'')+'>'+E(t)+'</option>').join('');
const field=(name,title,v,kind='text',required=false)=>'<label>'+E(title)+(kind==='area'?'<textarea name="'+name+'" '+(required?'required':'')+'>'+E(v)+'</textarea>':'<input name="'+name+'" type="'+kind+'" '+(kind==='number'?' step="any" ':'')+(required?'required ':'')+'value="'+E(v)+'">')+'</label>';
const choice=(name,title,rows,value)=>'<label>'+E(title)+'<select name="'+name+'">'+opts(rows,value)+'</select></label>';
const status=(v,list=states)=>choice('situacao','Situação',Array.from(new Set([v,...list].filter(Boolean))).map(x=>[x,x]),v);
const C=()=>+$('cy').value,T=()=>$('type').value,msg=s=>$('msg').textContent=s;
function headers(){return {'Accept':'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})}}
async function readEd(){
 let r=await fetch(file+'?ref=main&t='+Date.now(),{headers:headers(),cache:'no-store'});if(!r.ok)throw Error('Não foi possível ler as revisões no GitHub ('+r.status+').');let j=await r.json();sha=j.sha;ed=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g,'')),s=>s.charCodeAt(0))));base=aplicarRevisoes(structuredClone(original),combinarEdicoes(ed,importados),true)
}
function setCycles(id){$('cy').innerHTML=opts([[3,'3º ciclo · v'+String(Math.max(8,Number(ed.versao_c3)||0)).padStart(2,'0')],...base.ext.ciclos.map(c=>[c.id,c.id+'º ciclo · '+c.nome]),[0,'Cadastrar novo ciclo']],id);setTypes()}
function setTypes(){const old=T();$('type').innerHTML=opts(C()?Object.entries({item:'Ação ou subação',atividade:'Atividade',indicador:'Indicador',agenda:'Calendário',powerbi:'Vínculo com Power BI',...(C()>3?{periodo:'Período do ciclo'}:{})}):[['periodo','Período do ciclo']],old);record='';filters()}
function rows(){
 const c=C(),t=T();
 if(c===3){
  if(t==='agenda')return base.agenda.map((r,i)=>[String(i),r]);
  if(t==='indicador')return base.indic.filter(r=>(r.municipio_id||r.entidade_apuradora)===city&&r.acao_id===action).map(r=>[(r.municipio_id||r.entidade_apuradora)+'|'+r.codigo,r]);
  return base.expl.filter(r=>r.municipio_id===city&&r.acao_id===action&&(t==='atividade'?!!r.atividade_id:!r.atividade_id)).map(r=>[r.atividade_id||r.item_id,r])
 }
 return (t==='agenda'?ed.agenda:base.ext.registros).filter(r=>r.ciclo===c&&(t==='agenda'||r.kind===t&&r.municipio_id===city&&r.acao_id===action)).map(r=>[r.id,r])
}
function desc(r){return r.titulo?(r.data+' · '+r.titulo):r.atividade||r.indicador||[r.item,r.nome].filter(Boolean).join(' · ')}
function filters(){const t=T(),c=C();let h='';if(c&&t!=='periodo'&&t!=='powerbi'){if(t!=='agenda'){const ms=Object.entries(base.municipios);if(t==='indicador')ms.push(['SEMAD-MG','Estadual · SEMAD-MG'],['FEAM','Estadual · FEAM']);if(!ms.some(x=>x[0]===city))city=ms[0][0];h=choice('mun','Abrangência',ms,city)+choice('acao','Ação',Array.from({length:10},(_,i)=>[i+1,'Ação '+(i+1)]),action)}
 const arr=rows();if(!arr.some(([id])=>id===record))record=c===3&&t!=='atividade'?(arr[0]?.[0]||''):'';h+=choice('reg','Registro', [...(c>3||t==='atividade'?[['','Novo registro']]:[]),...arr.map(([id,r])=>[id,desc(r)])],record)}
 $('selectors').innerHTML=h;for(const name of ['mun','acao','reg']){const s=$('selectors').querySelector('[name="'+name+'"]');if(s)s.onchange=()=>{if(name==='mun'){city=s.value;record=''}if(name==='acao'){action=+s.value;record=''}if(name==='reg')record=s.value;filters()}}form()}
function form(){const c=C(),t=T(),r=rows().find(x=>x[0]===record)?.[1]||{},cy=base.ext.ciclos.find(x=>x.id===c)||{};let h='';
 if(t==='powerbi'){h=field('powerbi','Endereço do relatório no serviço Power BI',ed.powerbi||'','url')}
 else if(t==='periodo'){h=field('numero','Número do ciclo',c||Math.max(3,...base.ext.ciclos.map(x=>x.id))+1,'number',true)+field('nome','Nome do acompanhamento',cy.nome,'text',true)+field('inicio','Início',cy.inicio,'date',true)+field('fim','Fim',cy.fim,'date',true)}
 else if(c===3&&!record&&t!=='atividade'){$('form').innerHTML='<p class="empty">Sem registro para esta seleção.</p>';return}
 else if(t==='agenda'){h=field('titulo','Evento ou marco',r.titulo,'text',true)+field('data','Data',r.data,'date',true)+field('tipo','Tipo do marco',r.tipo||'Evento','text',true)+field('situacao','Situação',r.situacao||'Programado','text',true)}
 else if(t==='indicador'){const allowed=base.catalogo.filter(k=>+k.acao.split(' ').pop()===action);if(!allowed.length){$('form').innerHTML='<p>Sem indicador cadastrado para a ação.</p>';return}
 h=(record?'<b>'+E(r.codigo.split('_')[0])+' · '+E(r.indicador)+'</b>':choice('codigo','Indicador',allowed.map(i=>[i.codigo_indicador,i.codigo_indicador.split('_')[0]+' · '+i.indicador]),r.codigo))+field('valor','Resultado numérico (vazio se ausente)',r.valor,'number')+field('unidade','Unidade',r.unidade||allowed[0].unidade,'text',true)+field('qualificacao','Situação da apuração',r.qualificacao,'text',true)+field('periodo','Período de referência',r.periodo,'text',true)}
 else {if(t==='atividade'&&!record){const parents=c===3?base.expl.filter(x=>!x.atividade_id&&x.municipio_id===city&&x.acao_id===action):base.ext.registros.filter(x=>x.kind==='item'&&x.ciclo===c&&x.municipio_id===city&&x.acao_id===action);if(!parents.length){$('form').innerHTML='<p class="note">Cadastre primeiro a ação ou subação deste município e ciclo.</p>';return}h+=choice('parent','Ação ou subação',parents.map(p=>[p.item_id,p.item+' · '+p.nome]),'')}
 if(t==='item'){if(c>3&&!record)h+=field('item','Código do bloco (ex.: Subação 1.1)','','text',true);h+=field('nome','Nome da ação ou subação',r.nome||r.item,'area',true)}
 else h+=field('atividade','Descrição da atividade',r.atividade,'area',true);
 h+=status(t==='item'?r.situacao_item:r.situacao)+field('responsavel','Responsável institucional',r.responsavel)+field('previsto','Término previsto ou ano',r.previsto)+field('real','Término registrado',r.real)}
 if(t!=='periodo'&&t!=='powerbi')h+=field('arquivo','Referência para consulta pública',r.arquivo||'','text',true);
 h+='<small>As informações salvas passam a fazer parte do painel público.</small><button class="active" type="submit" '+(token&&!busy?'':'disabled')+'>Publicar alteração</button>';$('form').innerHTML=h;
 if(c&&t==='periodo')$('form').elements.numero.readOnly=true;
}
function validateAndApply(next,d){
 const c=C(),t=T(),r=rows().find(x=>x[0]===record)?.[1];if(t==='powerbi'){const url=d.powerbi.trim();if(url && new URL(url).origin!=='https://app.powerbi.com')throw Error('Informe o endereço institucional em https://app.powerbi.com/.');next.powerbi=url;return}
 if(t==='periodo'){const id=Number(d.numero);if(!Number.isInteger(id)||id<4||id>999||d.fim<d.inicio)throw Error('Confira o número e as datas do ciclo.');if(!c&&base.ext.ciclos.some(x=>x.id===id))throw Error('Este ciclo já existe.');const obj={id,nome:d.nome,inicio:d.inicio,fim:d.fim};next.ciclos=next.ciclos.filter(x=>x.id!==id).concat(obj).sort((a,b)=>a.id-b.id);return}
 if(t==='indicador'){d.valor=d.valor===''?null:Number(d.valor);if(d.valor!==null&&!Number.isFinite(d.valor))throw Error('Confira o valor numérico.')}
 if(t==='item'){d.situacao_item=d.situacao;delete d.situacao}
 if(t==='atividade'&&c===3&&d.atividade!==r?.atividade)d.rotulo_atividade=d.atividade;
 const veioDaPlanilha=record&&t!=='agenda'&&importados.registros.some(x=>x.id===record);
 if(veioDaPlanilha||c===3&&(t!=='atividade'||record)){
  const changes=Object.fromEntries(Object.entries(d).filter(([key,value])=>String(value??'')!==String(r[key]??'')));
  if(!Object.keys(changes).length)throw Error('O registro já contém esses valores.');
  next.ajustes??={};const k=(veioDaPlanilha?'registro':t)+'|'+record;next.ajustes[k]={...next.ajustes[k],...changes};return
 }
 const bucket=t==='agenda'?'agenda':'registros';const id=record||crypto.randomUUID();let obj={...r,...d,id,ciclo:c};
 if(t!=='agenda'){Object.assign(obj,{kind:t,municipio_id:city,municipio:base.municipios[city]||city,acao_id:action});
 if(t==='item'){obj.item_id=r?.item_id||id;if(base.ext.registros.some(x=>x.kind==='item'&&x.ciclo===c&&x.municipio_id===city&&x.acao_id===action&&x.item===obj.item&&x.id!==id))throw Error('Este bloco já existe. Selecione o registro para editá-lo.')}
 if(t==='atividade'&&!r){const p=c===3?base.expl.find(x=>x.item_id===d.parent&&!x.atividade_id&&x.municipio_id===city&&x.acao_id===action):base.ext.registros.find(x=>x.item_id===d.parent&&x.kind==='item'&&x.ciclo===c&&x.municipio_id===city&&x.acao_id===action);if(!p)throw Error('Selecione a ação ou subação.');Object.assign(obj,{item_id:p.item_id,item:p.item,nome:p.nome,atividade_id:id});delete obj.parent}
 if(t==='indicador'){obj.codigo=r?.codigo||d.codigo;const cat=base.catalogo.find(x=>x.codigo_indicador===obj.codigo);if(cat.nivel_apuracao==='Estadual'&&base.municipios[city])throw Error('Selecione a abrangência estadual.');obj.indicador=cat.indicador;if(base.ext.registros.some(x=>x.kind==='indicador'&&x.ciclo===c&&x.municipio_id===city&&x.codigo===obj.codigo&&x.periodo===obj.periodo&&x.id!==id))throw Error('Esse indicador já possui registro para o período.')}}next[bucket]=next[bucket].filter(x=>x.id!==id).concat(obj)
}
$('connect').onclick=async()=>{try{token=$('token').value.trim();if(!token)throw Error('Informe a credencial do GitHub.');const r=await fetch(repo,{headers:headers()});const perms=r.ok?(await r.json()).permissions:{};if(!perms?.push)throw Error('O GitHub não confirmou acesso de escrita ao repositório.');await readEd();$('token').value='';$('auth').textContent=perms.admin?'Administrador conectado':'Editor conectado';$('logout').hidden=false;msg('Acesso confirmado. Selecione o registro a editar.');const parent=$('form').elements.parent?.value;filters();if(parent&&$('form').elements.parent)$('form').elements.parent.value=parent}catch(e){token='';msg(e.message);form()}};
$('logout').onclick=()=>{token='';$('token').value='';$('auth').textContent='Consulta';$('logout').hidden=true;form()};
$('form').onsubmit=async e=>{e.preventDefault();if(!token||busy)return;try{const next=structuredClone(ed),d=Object.fromEntries(new FormData($('form')));validateAndApply(next,d);busy=true;$('form').querySelector('button').disabled=true;next.revisao=(ed.revisao||0)+1;if(C()===3&&T()!=='powerbi')next.versao_c3=(Math.max(8,Number(ed.versao_c3)||0))+1;const bytes=new TextEncoder().encode(JSON.stringify(next,null,2));let binary='';for(const v of bytes)binary+=String.fromCharCode(v);
 const result=await fetch(file,{method:'PUT',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify({message:'PCEA-MG · '+(C()||d.numero)+'º ciclo · '+T(),content:btoa(binary),sha,branch:'main'})});if(result.status===409||result.status===422)throw Error('A versão mudou. Recarregue a página antes de editar.');if(!result.ok)throw Error('O GitHub recusou a gravação ('+result.status+'). Confira o escopo do token e as permissões de escrita na branch main.');const res=await result.json();sha=res.content.sha;ed=next;base=aplicarRevisoes(structuredClone(original),combinarEdicoes(ed,importados),true);busy=false;setCycles(C()||d.numero);msg('Alteração publicada · revisão '+ed.revisao+' · commit '+res.commit.sha.slice(0,8))}catch(e){busy=false;msg(e.message);const b=$('form').querySelector('button');if(b)b.disabled=!token}};
$('cy').onchange=setTypes;$('type').onchange=()=>{record='';filters()};(async()=>{const r=await fetch('./dados.json.gz',{cache:'no-cache'});if(!r.ok)throw Error('Falha na leitura da base pública.');[original,importados]=await Promise.all([lerBasePublica(r),lerCiclosImportados()]);
 const atual=EntregasPCEA.montar(original);
 original.expl=atual.expl;
 original.indic=original.indic.map(r=>r.codigo==='A3_MANUAL'?atual.indicador:r.codigo==='A5_INV_VEIC'?atual.veicular:r);
 await readEd();const p=new URLSearchParams(location.search),c=Number(p.get('ciclo'))||3;setCycles(c===3||base.ext.ciclos.some(v=>v.id===c)?c:3);if(p.get('tipo')==='atividade'){city=base.municipios[p.get('municipio')]?p.get('municipio'):city;action=Math.max(1,Math.min(10,Number(p.get('acao'))||1));$('type').value='atividade';record='';filters();const el=$('form').elements.parent;if(el&&[...el.options].some(o=>o.value===p.get('bloco')))el.value=p.get('bloco')}})().catch(e=>msg(e.message));
