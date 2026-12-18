/* Anexos I a VIII. Totais importados não atribuem fiscalizações a empresas. */
const AnexosMunicipais=(()=>{
 // Devolutiva de Contagem, Ofício PMC/SEMAM/DFMA 142/2026 e ficha de São José da Lapa.
 // Para vistorias repetidas, exibir os autos ou a última data comprovada até 30/09.
 const prefeitura={
  CONTAGEM:{'Magnesita Refratários':'Até 30/06/2026'},
  CONGONHAS:{
   'Amaral Lima Reciclagem':'05/08/2026',
   'CSN Mineração S/A – Casa de Pedra':'AF 878, 881 e 882',
   'Ferro + Mineração S.A.':'29/09/2026',
   'LS Metais, Comercio, Ind.':'24/06/2026',
   'Vale S/A - Mina de Viga':'07/08/2026'
  },
  SJL:{'Verde Brita':'29/04/2026'}
 };
 const apelidos={
  'LS Metais, Comercio, Ind.':'LS Metais, Comércio, Ind.',
  'Avante Terminais Logísticos':'Avante Terminais Logísticos / CDA Logística',
  'MPC Industria e Comércio':'MPC Indústria e Comércio',
  'Sapporo Industria e Comércio':'Sapporo Indústria e Comércio'
 };
 function preparar(f,ciclo){
  if(f.tipo!=='prazos'||!f.id.startsWith('anexo_'))return f;
  const locais=dadosFiscalizacao(ciclo,'local');
  const base=locais[1].rows.find(r=>r.nome===f.sub);
  if(!base||!RT3.institucional.empreendimentosFiscalizacao[base.municipio])return f;
  const m=base.municipio;
  const atual=ciclo>3?['local','estadual'].map(grupo=>{
   const painel=(grupo==='local'?locais:dadosFiscalizacao(ciclo,grupo)).at(-1);
   return {...painel.rows.find(r=>r.municipio===m),periodo:painel.nome};
  }):[];
  return {...f,titulo:'Execução do plano e fiscalização',unidade:'itens e empreendimentos',
   anexoMunicipal:{m,base,atual},abas:f.abas+' · Ação 4 · listas municipais e autos da FEAM',
   nota:'Relação nominal até 30/09/2026. Cada empreendimento conta uma vez na lista municipal.'};
 }
 function empreendimentos(m){
  const inst=RT3.institucional;
  const autos=new Set(inst.autos.map(a=>a.numero.split('/')[0]));
  return inst.empreendimentosFiscalizacao[m].alvos.map(([nome,,,registro])=>{
   const local=prefeitura[m]?.[nome]||'--';
   const af=(registro.match(/\b\d{6}\b/g)||[]).filter(n=>autos.has(n));
   return {nome:apelidos[nome]||nome,local,feam:af.length?'AF '+af.join(' e '):'--'};
  });
 }
 const azul='#173952',verde='#126B62',tinta='#19394B',cinza='#476173';
 const suave='#EEF4F7',linha='#C5D5DC',claro='#E4F2EF',alternado='#F3F7F9';
 const cores=['#458843','#317FAE','#BDC5CA','#DEB557','#BE5552'];
 function prazos(f,fim,{rect,txt,add,sum}){
  txt(6,24,'Ações e subações por ano previsto de conclusão',23,700);
  const extras=f.cats.length>5;
  const legenda=extras?f.cats.map((_,i)=>i*1200/f.cats.length):[616,724,866.25,989,1116.25];
  const alto=extras?28:0;
  for(const [i,nome] of f.cats.entries()){
   const xLegenda=legenda[i];
   rect(xLegenda,11+alto,13,13,cores[i]||cinza);
   txt(xLegenda+19,23+alto,nome,15,400,'start',tinta);
  }
  const eixo=Math.max(4,Math.ceil(Math.max(...f.values.flat().map(sum))/4)*4);
  const largura=(1200+18)/f.panels.length-18,barra=largura-116;
  f.values.forEach((painel,k)=>{
   const x=k*(largura+18),inicio=x+82;
   rect(x,41+alto,largura,35,suave);
   rect(x,41+alto,4,35,k===f.panels.length-1?verde:'#7C9DB1');
   txt(x+14,65+alto,f.panels[k],18,700);
   txt(x+largura-14,64+alto,sum(painel.map(sum))+' itens',16,700,'end');
   const primeiro=98+alto,ultimo=fim-47,passo=(ultimo-primeiro)/Math.max(1,painel.length-1);
   const altura=Math.min(23,passo*.74);
   for(let j=0;j<=4;j++){
    const gx=inicio+j*barra/4;
    rect(gx,83+alto,1,ultimo-69-alto,j?'#DFE8ED':linha);
    txt(gx,ultimo+33,j*eixo/4,13,400,'middle',cinza);
   }
   painel.forEach((vs,i)=>{
    const y=primeiro+passo*i,ano=f.years[i],total=sum(vs);
    txt(x+5,y+5.2,ano,15.5,400,'start',tinta);
    let pos=inicio;
    const varias=vs.filter(n=>n>0).length>1;
    vs.forEach((n,j)=>{
     add(f.panels[k],ano,f.cats[j],n,'itens','','','','');
     if(!n)return;
     const w=n*barra/eixo;
     rect(pos,y-altura/2,w,altura,cores[j]||cinza,ano+' · '+f.cats[j]+': '+n);
     if(varias&&w>=String(n).length*8)txt(pos+w/2,y+4.8,n,14,700,'middle',[2,3].includes(j)?tinta:'white');
     pos+=w;
    });
    txt(pos+6,y+5,total,15,700,'start',total?tinta:'#718696');
   });
  });
 }
 function listaNominal(itens,topo,dupla,passo,{rect,txt}){
  // Os nomes mais extensos ocupam duas linhas, sem encurtar a razão social.
  const quebras={
   "Silvania Cristina de Faria D' Paula Transportadora":["Silvania Cristina de Faria D' Paula","Transportadora"],
   'SCOF - Serviços Complem. de Operações Ferroviárias':['SCOF - Serviços Complem. de','Operações Ferroviárias'],
   'Loteamento Plan Park Nova Conceição – Fase II':['Loteamento Plan Park Nova Conceição','– Fase II'],
   'Santin Equipamentos Transportes Importação e Exportação Ltda.':['Santin Equipamentos Transportes','Importação e Exportação Ltda.']
  };
  const colunas=dupla?2:1,linhas=Math.ceil(itens.length/colunas);
  const largura=dupla?591:1200,centros=dupla?[401,531]:[748,1048];
  for(let col=0;col<colunas;col++){
   const x=col*(largura+18);
   rect(x,topo,largura,32,suave);
   txt(x+12,topo+22,'Empreendimento',17,700);
   txt(x+centros[0],topo+22,'Prefeitura',16,700,'middle');
   txt(x+centros[1],topo+22,'FEAM',16,700,'middle');
   const grupo=itens.slice(col*linhas,(col+1)*linhas);
   grupo.forEach(({nome,local,feam},i)=>{
    const y=topo+32+passo*i,base=y+passo/2+5.5;
    if(i%2)rect(x,y,largura,passo,alternado);
    const partes=dupla&&quebras[nome]||[nome];
    partes.forEach((s,j)=>txt(x+12,base+(j-(partes.length-1)/2)*16,s,dupla?15.5:17,400,'start',tinta));
    [local,feam].forEach((s,k)=>{
     const tam=dupla?(s.length>12?14:15):17;
     txt(x+centros[k],base,s,tam,s==='--'?400:700,'middle',s==='--'?cinza:k?verde:'#195E8A');
    });
   });
   rect(x,topo+32+grupo.length*passo,largura,1,linha);
  }
 }
 function desenhar(f,caneta){
  const {rect,txt,add}=caneta;
  const {m,base,atual}=f.anexoMunicipal,lista=empreendimentos(m);
  const dupla=lista.length>11;
  const linhas=Math.max(1,Math.ceil(lista.length/(dupla?2:1)));
  const passo=dupla?36:linhas>6?27:49;
  const fim=Math.max(145+19*(f.years.length-1),Math.min(416,620-linhas*passo))+(f.cats.length>5?28:0);
  const topo=fim+(atual.length?52:0);
  prazos(f,fim,caneta);
  if(atual.length){
   rect(0,fim,1200,45,claro);
   txt(12,fim+29,'Ação 4 · '+atual[0].periodo,17,700);
   atual.forEach((r,i)=>{
    const nome=i?'Lista da FEAM':'Lista municipal';
    const v=r.d?r.n+'/'+r.d+(r.mantido?' · Sem nova apuração':''):'--';
    txt(i?786:380,fim+29,nome+' · '+v,16,700,'start',verde);
    add(r.periodo,nome,'Ação 4',r.n,'empreendimentos',r.n,r.d,r.estado,'');
   });
  }
  rect(0,topo,1200,42,azul);
  const titulo=atual.length?'Ação 4   |   Relação nominal do 3º ciclo':'Ação 4   |   Fiscalização de empreendimentos';
  txt(14,topo+28,titulo,20,700,'start','white');
  txt(1185,topo+28,f.sub+'    •    Até 30/09/2026',17,700,'end','white');
  listaNominal(lista.length?lista:[{nome:'--',local:'--',feam:'--'}],topo+42,dupla,passo,caneta);
  const periodo='Ação 4 · até 30/09/2026';
  add(periodo,f.sub,'Acumulado municipal sem duplicidade',base.n,'empreendimentos',base.n,base.d,'','');
  for(const {nome,local,feam} of lista){
   const confirmado=local!=='--'||feam!=='--';
   add(periodo,nome,'Lista nominal',confirmado?1:'','empreendimento','','','','',local,feam);
  }
  return {w:1200,h:topo+75+linhas*passo};
 }
 return {preparar,desenhar,empreendimentos};
})();
