/* A lista de fiscalização da Ação 4 é independente dos gráficos de prazos. */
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
 function empreendimentos(m){
  const inst=RT3.institucional;
  const autos=new Set(inst.autos.map(a=>a.numero.split('/')[0]));
  return inst.empreendimentosFiscalizacao[m].alvos.map(([nome,,,registro])=>{
   const local=prefeitura[m]?.[nome]||'--';
   const af=(registro.match(/\b\d{6}\b/g)||[]).filter(n=>autos.has(n));
   const pendencia=m==='TIMOTEO'&&nome==='Aperam'?'Vistoria informada em 23/06/2026 · cópia do auto pendente':'--';
   return {nome:apelidos[nome]||nome,local,feam:af.length?'AF '+af.join(' e '):pendencia};
  });
 }
 const verde='#126B62',tinta='#19394B',cinza='#476173';
 const suave='#EEF4F7',linha='#C5D5DC';
 const cores=['#458843','#317FAE','#BDC5CA','#DEB557','#BE5552'];
 function desenhar(f,{rect,txt,add,sum}){
  txt(6,29,f.sub,26,700);
  txt(6,55,f.titulo,18,400,'start',cinza);
  const extras=f.cats.length>5;
  const legenda=extras?f.cats.map((_,i)=>6+i*1190/f.cats.length):[611,719,861,984,1111];
  const alto=extras?62:32;
  const fim=145+alto+42*(f.years.length-1);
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
    const atraso=vs[f.cats.indexOf('Atrasado')]||0;
    const exibir=atraso&&pos+116<x+largura;
    txt(pos+6,y+5,exibir?total+' · '+atraso+' em atraso':total,exibir?13:15,700,'start',atraso?'#983F38':total?tinta:'#718696');
   });
  });
  return {w:1200,h:fim};
 }
 return {desenhar,empreendimentos};
})();
