/* Exportação local, sem transferir os filtros do visitante para as figuras do relatório. */
const Exportacao = (() => {
 const utf=new TextEncoder(),crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
 const crc=bytes=>{let n=0xffffffff;for(const b of bytes)n=crcTable[(n^b)&255]^(n>>>8);return (n^0xffffffff)>>>0};
 function baixar(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 function zip(files){
  const dados=[],indice=[];let offset=0,central=0;
  const head=(len,sig)=>{const b=new Uint8Array(len);new DataView(b.buffer).setUint32(0,sig,true);return b};
  for(const [name,bytes] of files){
   const n=utf.encode(name),hash=crc(bytes),l=head(30,0x04034b50),c=head(46,0x02014b50);
   for(const [buf,shift] of [[l,0],[c,2]]){const d=new DataView(buf.buffer);d.setUint16(4+shift,20,true);d.setUint16(6+shift,0x800,true);d.setUint16(12+shift,0x21,true);d.setUint32(14+shift,hash,true);d.setUint32(18+shift,bytes.length,true);d.setUint32(22+shift,bytes.length,true);d.setUint16(26+shift,n.length,true)}
   new DataView(c.buffer).setUint32(42,offset,true);dados.push(l,n,bytes);indice.push(c,n);offset+=l.length+n.length+bytes.length;central+=c.length+n.length;
  }
  const e=head(22,0x06054b50),d=new DataView(e.buffer);d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,central,true);d.setUint32(16,offset,true);
  return new Blob([...dados,...indice,e],{type:'application/zip'})
 }
 async function png(g){
  const url=URL.createObjectURL(new Blob([g.svg],{type:'image/svg+xml;charset=utf-8'}));
  try{const im=new Image();im.src=url;await im.decode();const cv=document.createElement('canvas');cv.width=2400;cv.height=Math.round(2400*g.h/g.w);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
   const blob=await new Promise((ok,fail)=>cv.toBlob(b=>b?ok(b):fail(Error('Falha ao gerar PNG.')),'image/png'));
   const raw=new Uint8Array(await blob.arrayBuffer()),view=new DataView(raw.buffer),parts=[raw.subarray(0,8)];
   const chunk=new Uint8Array(21),dv=new DataView(chunk.buffer);dv.setUint32(0,9);chunk.set(utf.encode('pHYs'),4);dv.setUint32(8,11811);dv.setUint32(12,11811);chunk[16]=1;dv.setUint32(17,crc(chunk.subarray(4,17)));
   for(let p=8;p<raw.length;){const end=p+12+view.getUint32(p),type=String.fromCharCode(...raw.subarray(p+4,p+8));if(type!=='pHYs')parts.push(raw.subarray(p,end));if(type==='IHDR')parts.push(chunk);p=end}
   return new Blob(parts,{type:'image/png'})
  }finally{URL.revokeObjectURL(url)}
 }
 async function individual(f,modo,format){
  const g=Graficos.render(f,modo),blob=format==='png'?await png(g):new Blob([format==='csv'?'\ufeff'+g.csv:g.svg],{type:format==='csv'?'text/csv;charset=utf-8':'image/svg+xml;charset=utf-8'});
  baixar(blob,f.id+'.'+format)
 }
 function manifesto(){return {versao:S.c===3?RT3.versao:'ciclo-'+S.c,fonte:S.c===3?RT3.arquivo:'Planilha do '+S.c+'º ciclo',ciclo:S.c,status:S.c===3?'Consolidado':'Acompanhamento',dataReferencia:S.c===3?'2026-09-30':fichaCiclo(S.c).fim,figuras:figurasDoRelatorio().map(f=>({id:f.id,titulo:f.titulo,fonte:f.abas,recorte:f.sub,criterio:f.nota,unidade:f.unidade,png:(f.id.startsWith('anexo')?'anexos/':'figuras/')+f.id+'.png',svg:'vetores/'+f.id+'.svg',csv:'dados/'+f.id+'.csv'}))}}
 async function lote(button){
  const files=[],figuras=figurasDoRelatorio(),info=manifesto();const original=button.textContent;button.disabled=true;
  try{for(const [i,f] of figuras.entries()){button.textContent='Preparando '+(i+1)+' de '+figuras.length;const g=Graficos.render(f),p=await png(g);files.push([(f.id.startsWith('anexo')?'anexos/':'figuras/')+f.id+'.png',new Uint8Array(await p.arrayBuffer())],['vetores/'+f.id+'.svg',utf.encode(g.svg)],['dados/'+f.id+'.csv',utf.encode('\ufeff'+g.csv)])}
   files.push(['manifest.json',utf.encode(JSON.stringify(info,null,2))]);baixar(zip(files),'PCEA_RT'+info.ciclo+'_graficos.zip')
  }finally{button.disabled=false;button.textContent=original}
 }
 function listaFiscalizacao(municipio){
  const locais=municipio?[municipio]:names;
  const linhas=locais.flatMap(id=>AnexosMunicipais.empreendimentos(id)
   .map(r=>[db.municipios[id],r.nome,r.local,r.feam]));
  const csv=Graficos.gerarCsv([['Município','Empreendimento','Prefeitura','FEAM'],...linhas]);
  const sufixo=municipio?'_'+municipio:'';
  baixar(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'PCEA_A4_2026-09-30'+sufixo+'.csv');
 }
 return {individual,lote,manifesto,zip,listaFiscalizacao};
})();
