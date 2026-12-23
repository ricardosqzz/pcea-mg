/* Motor vetorial compartilhado entre o painel, o Word e os arquivos de apresentação. */
const Graficos = (() => {
 const W=1080, tinta='#173952', azul='#3485B5', grade='#DAE3E7', cinza='#546977', corMantido='#526AA2';
 const pal=['#30799E','#539264','#C2783E','#885C97','#C04F58','#4E9C99','#927B43','#5A6AB1','#A85978','#617C50','#927155','#4F8090','#9A7937','#785C7F','#4E7391'];
 const fixed={'Concluído':'#4E9B50','Em andamento':'#3485B5','Não iniciado':'#B9B9B9','Em definição':'#D4AD55','Atrasado':'#C75A55','Todas':'#3485B5','Veicular':'#4E9B50','Queimadas':'#C75A55','Industrial':'#D98A46','MP10':'#3485B5','MP2,5':'#4E9B50','O3':'#D98A46'};
 const esc=s=>String(s??'').replace(/\u2014/g,'-').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const fmt=(n,pc=false)=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:pc?1:0,maximumFractionDigits:1});
 const color=(s,i)=>fixed[s]||pal[i%pal.length],sum=a=>a.reduce((n,v)=>n+v,0);
 function tintaRotulo(c){
  const [r,g,b]=c.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b>.179?'#101820':'#fff'
 }
 const gerarCsv=csv=>csv.map(r=>r.map(v=>'"'+String(v??'').replace(/\u2014/g,'-').replace(/"/g,'""')+'"').join(';')).join('\r\n');
 function render(f,modo=f.tipo==='fiscalizacao'?'Barras':'Rosca'){
  const marks=[],csv=[['painel','categoria','série','valor','unidade','numerador','denominador','situação','estação']];
  const add=(...v)=>csv.push(v);
  const rect=(x,y,w,h,c,descricao)=>marks.push('<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+h+'" fill="'+c+'"'+(descricao?'><title>'+esc(descricao)+'</title></rect>':'/>'));
  const line=(x,y,X,Y,c=grade,width=1)=>marks.push('<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+width+'"/>');
  const dot=(x,y,r,c)=>marks.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>');
  const txt=(x,y,s,size=16,weight=400,anchor='start',fill=tinta)=>marks.push('<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(s)+'</text>');
  function wrap(s,max){let lines=[],last='';for(const w of String(s||'').split(/\s+/)){if(last&&last.length+w.length>max){lines.push(last);last=''}last+=(last?' ':'')+w}if(last)lines.push(last);return lines}
  function finalizar(title,W,H,x=0,y=0){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="'+x+' '+y+' '+W+' '+H+'" role="img"'+(f.anexoMunicipal?' class="anexo-municipal"':'')+' aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" fill="white"/><g font-family="Arial, sans-serif">'+marks.join('')+'</g></svg>';
   if(f.concentracoes){
    for(const r of f.concentracoes){
     const a=r.ar;
     for(const [serie,n] of Object.entries({...a.anuais,C:a.concentracao,'PI-2':a.pi2,'C − PI-2':a.concentracao-a.pi2,PF:a.pf})){
      add('Referência 2025 · '+r.codigo,r.municipio,serie,Number(n.toFixed(4)),'µg/m³','','','',a.estacao);
     }
    }
   }
   return {svg,csv:gerarCsv(csv),w:W,h:H};
  }
  if(f.anexoMunicipal){
   const {w,h}=AnexosMunicipais.desenhar(f,{rect,txt,add,sum});
   return finalizar('Anexo '+f.id.slice(6)+' – '+f.sub+' – '+f.titulo,w,h);
  }
  const title=f.sub?f.titulo+' · '+f.sub:f.titulo;
  let y=40;
  for(const s of wrap(f.titulo,66)){txt(46,y,s,27,700);y+=33}
  if(f.sub){
   y-=6;
   for(const s of wrap(f.sub,92)){txt(46,y,s,17,400,'start',cinza);y+=23}
  }
  y+=14;
  function legendaCentral(entries,round=false){
   let row=[],width=0;
   function draw(){
    let x=(W-width)/2;
    for(const [nome,cor,w] of row){
     if(round)dot(x+6,y-4,6,cor);else rect(x,y-10,12,12,cor);
     txt(x+19,y+1,nome,15);x+=w+22
    }
    y+=26;row=[];width=0
   }
   for(const [nome,cor] of entries){
    const w=19+Array.from(nome).reduce((n,c)=>n+(/[ilI1 .,]/.test(c)?4:/[MW@]/.test(c)?12:8),0);
    if(row.length&&width+22+w>990)draw();
    width+=(row.length?22:0)+w;row.push([nome,cor,w])
   }
   if(row.length)draw();y+=4
  }
  const legend=cats=>legendaCentral(cats.map((c,i)=>[c,color(c,i)]));
  const axis=(left,width,max,pc,xY=y)=>{line(left,xY,left+width,xY);for(let i=0;i<=4;i++){const v=max*i/4;if(!pc&&!Number.isInteger(v))continue;line(left+width*i/4,xY,left+width*i/4,xY+5);txt(left+width*i/4,xY+22,fmt(v)+(pc?'%':''),13,400,'middle',cinza)}};
  const statusText=(r,codigo)=>r.rotulo?r.rotulo:r.estado==='100% apurado'&&r.v===100?'100% apurado'+(r.d!=null?' · '+r.n+'/'+r.d:''):r.v==null?(/pendente/i.test(r.estado||'')?'Sem atualização':r.estado||'Sem informação'):fmt(r.v,f.unidade==='%'&&!['A3_MANUAL','A5_INV_VEIC'].includes(codigo))+(f.unidade==='%'?'%':'')+(r.d!=null?' · '+r.n+'/'+r.d:'')+(r.estado==='1º semestre'?' · 1º sem.':'');
  const corSituacao=(nome,i)=>f.atividades&&nome==='Não iniciado'?'#C24949':color(nome,i);
  if(f.tipo==='composicao'){
   const totals=f.values.map(sum),n=f.panels.length,compact=n===1&&modo==='Rosca';
   const first=compact?760:335,colW=(1038-first)/n,centro=j=>first+colW*(j+.5);
   const tableHeight=40+f.cats.reduce((h,c)=>h+Math.max(34,wrap(c,44).length*19+10),0);
   const compactHeight=Math.max(244,tableHeight);
   const inicio=y;
   if(modo==='Rosca')for(let j=0;j<n;j++){
    const cx=compact?198:W*(j+.5)/n,cy=y+(compact?compactHeight/2:146),vs=f.values[j];if(!compact)txt(cx,y+3,f.panels[j],18,700,'middle');
    {
     let a=-Math.PI/2;const rad=compact?96:102,rotulos=[];
     if(f.atividades){
      const total=f.atividades.length, vistos=new Map();
      for(const [i,atividade] of f.atividades.entries()){
       const n=vistos.get(atividade.estado)||0;
       vistos.set(atividade.estado,n+1);
       const base=corSituacao(atividade.estado,f.cats.indexOf(atividade.estado));
       const rgb=base.slice(1).match(/../g).map(h=>parseInt(h,16));
       const tom='rgb('+rgb.map(v=>Math.round(v+(255-v)*(n%5)*.085)).join(',')+')';
       const circ=2*Math.PI*rad, passo=circ/total;
       const detalhe=atividade.nome+' · '+atividade.estado+' · '+fmt(100/total,true)+'%';
       marks.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+rad+'" fill="none" stroke="'+tom+'" stroke-width="40" stroke-dasharray="'+(total===1?circ:Math.max(.2,passo-Math.min(2,passo*.09)))+' '+circ+'" transform="rotate('+(-90+i*360/total)+' '+cx+' '+cy+')"><title>'+esc(detalhe)+'</title></circle>');
      }
     }else vs.forEach((v,i)=>{if(!v)return;const b=a+2*Math.PI*v/totals[j];if(v===totals[j])marks.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+rad+'" fill="none" stroke="'+color(f.cats[i],i)+'" stroke-width="40"/>');else marks.push('<path d="M '+(cx+rad*Math.cos(a))+' '+(cy+rad*Math.sin(a))+' A '+rad+' '+rad+' 0 '+(b-a>Math.PI?1:0)+' 1 '+(cx+rad*Math.cos(b))+' '+(cy+rad*Math.sin(b))+'" fill="none" stroke="'+color(f.cats[i],i)+'" stroke-width="40"/>');const ang=(a+b)/2;if(v/totals[j]>=.065)rotulos.push([cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)+5,fmt(v),color(f.cats[i],i)]);a=b});
     for(const [x,yy,v,cor] of rotulos)txt(x,yy,v,16,700,'middle',tintaRotulo(cor));
     txt(cx,cy+1,fmt(totals[j]),30,700,'middle');txt(cx,cy+24,f.unidade,15,400,'middle')
    }
   }
   const bars=modo!=='Rosca',left=compact?355:42;
   const maximo=Math.max(1,...f.values.flat());
   y+=compact?22+(compactHeight-tableHeight)/2:bars?4:306;
   txt(left+13,y,'Categoria',17,700);
   f.panels.forEach((p,j)=>txt(centro(j),y,p,17,700,'middle'));
   y+=18;
   f.cats.forEach((cat,i)=>{
    const linhas=wrap(cat,compact?44:32),altura=Math.max(bars?48:34,linhas.length*19+10);
    if(i%2===0)rect(left,y,1038-left,altura,'#F0F5F6');
    const mid=y+altura/2,cor=corSituacao(cat,i);
    rect(left+13,mid-6,12,12,cor);
    linhas.forEach((l,k)=>txt(left+37,mid+5+(k-(linhas.length-1)/2)*19,l,16));
    f.panels.forEach((p,j)=>{
     const v=f.values[j][i],porcento=fmt(totals[j]?100*v/totals[j]:0,true)+'%';
     if(bars){
      const xx=first+colW*j+16,largura=colW-32;
      txt(xx,mid-2,fmt(v),16,700);txt(xx+largura,mid-2,porcento,15,400,'end',cinza);
      rect(xx,mid+5,largura,9,'#DFE6E9');if(v)rect(xx,mid+5,largura*v/maximo,9,cor,cat+' · '+p+' · '+fmt(v))
     }else txt(centro(j),mid+5,fmt(v)+' · '+porcento,16,500,'middle');
     if(!f.atividades)add(p,cat,'',v,f.unidade,v,totals[j],'','')
    });y+=altura
   });
   if(compact)y=Math.max(y,inicio+compactHeight);
  }else if(f.tipo==='prazos'){
   legend(f.cats);
   const max=Math.max(...f.values.flat().map(sum),1);
   const bound=max<8?Math.ceil(max/2)*2:Math.ceil(max/4)*4;
   const top=y,largura=f.panels.length===4?142:208,altura=19,passo=43;
   for(const [j,panel] of f.values.entries()){
    const left=55+j*(f.panels.length===4?252:338),base=left+63;
    txt(left,top,f.panels[j]+' · '+sum(panel.map(sum))+' itens',f.panels.length===4?16:19,700);
    for(const [i,vs] of panel.entries()){
     const topo=top+passo*(i+1)-16,centro=topo+altura/2;
     txt(left,centro+5,f.years[i],14);
     const variasSituacoes=vs.filter(v=>v>0).length>1;
     let x=base;
     for(const [k,v] of vs.entries()){
      const w=v*largura/bound,cor=color(f.cats[k],k),valor=fmt(v);
      rect(x,topo,w,altura,cor,f.years[i]+' · '+f.cats[k]+': '+valor);
      if(variasSituacoes&&w>=valor.length*8+8)txt(x+w/2,centro+4.5,valor,13,700,'middle',tintaRotulo(cor));
      x+=w;
      add(f.panels[j],f.years[i],f.cats[k],v,'itens','','','','');
     }
     const atraso=vs[f.cats.indexOf('Atrasado')]||0;
     const detalhe=atraso&&f.panels.length===3?' · '+atraso+' em atraso':'';
     txt(x+8,centro+4.25,fmt(sum(vs))+detalhe,atraso?13:12,atraso?650:500,'start',atraso?'#983F38':cinza);
    }
    axis(base,largura,bound,false,top+f.years.length*passo+28);
   }
   y+=f.years.length*passo+76;
  }else if(f.tipo==='cobertura'){
   const cores=['#2F7D70',corMantido,'#DDE5EA'];
   legendaCentral(f.cats.map((c,i)=>[c,cores[i]]));
   const left=320,width=535;
   txt(48,y+13,'Indicador',16,700);
   txt(left,y+13,'Registros por situação',16,700);
   txt(1034,y+13,'Dados disponíveis',16,700,'end');
   y+=36;
   const totais=f.cats.map((_,i)=>sum(f.rows.map(r=>r.vs[i])));
   const aplicaveis=sum(totais);
   const [apurados,anteriores,pendentes]=totais;
   for(const [index,r] of f.rows.entries()){
    if(index%2===0)rect(44,y-15,994,31,'#F4F7F8');
    txt(51,y+6,r.nome,15,650);
    const n=sum(r.vs);
    let x=left;
    for(const [i,v] of r.vs.entries()){
     if(v){
      const w=width*v/n,cor=cores[i];
      rect(x,y-8,w,17,cor,r.nome+' · '+f.cats[i]+' · '+v+'/'+n);
      txt(x+w/2,y+5,v,13,700,'middle',tintaRotulo(cor));
      x+=w;
     }
     add('Cobertura',r.nome,f.cats[i],v,'combinações',v,n,'','');
    }
    if(r.linhas)r.linhas.forEach((s,i)=>txt(1034,y-3+i*15,s,14,650,'end'));
    else txt(1034,y+6,r.resumo,15,650,'end');
    if(r.complemento){
     const c=r.complemento;
     add('Complemento · '+c.periodo,r.nome,c.ator,c.valor,c.unidade,c.numerador,c.denominador,c.estado,'');
    }
    for(const item of r.resultados||[]){
     add('Último resultado · '+(item.periodo||'sem período'),r.nome,item.ator,item.valor,item.unidade,item.numerador,item.denominador,item.estado,'');
    }
    y+=34;
   }
   // A linha final resume as três situações sem criar um indicador adicional.
   const total='Total geral · '+aplicaveis+' registros';
   const comValor=apurados+anteriores;
   const grupos=[
    [320,apurados,f.cats[0].replace(/^Com apuração/,apurados===1?'apurado':'apurados'),'#226A5F'],
    [603,anteriores,'sem nova apuração',corMantido],
    [864,pendentes,pendentes===1?'pendente':'pendentes',tinta]
   ];
   rect(44,y-10,994,62,'#EAF1F5');
   rect(44,y-10,254,62,tinta);
   txt(57,y+15,total,17,700,'start','white');
   txt(57,y+37,comValor+' com resultado',16,400,'start','white');
   grupos.forEach(([x,n,rotulo,cor],i)=>{
    if(i)line(x-16,y+1,x-16,y+41,'#C2D2DC');
    txt(x,y+29,n,24,700,'start',cor);
    txt(x+13+String(n).length*13.5,y+27,rotulo,16,650,'start',cor);
    add('Total','Total de registros aplicáveis',f.cats[i],n,'combinações',n,aplicaveis,'','');
   });
   // A Figura 8 termina no total. Mantenha 8 px abaixo da faixa, inclusive na exportação.
   return finalizar(title,1010,y+52+8-9,36,9);
  }else if(f.tipo==='fiscalizacao'){
   const cores=['#226B91','#187956','#9F501B'];
   const periodos=f.panels.map(p=>p.nome.split(' · ')[0]);
   const rosca=modo==='Rosca';
   const porOrgao=f.cats.length>0;
   const series=porOrgao?f.cats:periodos.slice(0,f.panels.length);
   legendaCentral([...series.map((p,i)=>[p,cores[i]]),['Demais alvos','#DDE8EB']],rosca);
   const left=240,passo=Math.min(390,(1038-left)/f.panels.length),largura=passo-21;
   const altura=rosca?78:porOrgao?53:55;
   const cinzaClaro='#DDE8EB';
   if(porOrgao)txt(53,y+5,'Município',17,700);
   f.panels.forEach((painel,i)=>{
    const [rotulo,data]=painel.nome.split(' · ');
    txt(left+passo*i,y+5,rotulo,18,700);
    if(data)txt(left+passo*i,y+24,data,15,400,'start',cinza);
   });
   y+=rosca?67:51;
   for(const [i,referencia] of f.panels[0].rows.entries()){
    if(i%2===0||referencia.total)rect(43,y-(rosca?35:24),995,altura-2,referencia.total?'#E4EEF3':'#F1F5F6');
    const rotulo=wrap(referencia.nome,21);
    rotulo.forEach((s,k)=>txt(53,y+5+(k-(rotulo.length-1)/2)*17,s,16,referencia.total?700:650));
    const acumulados=f.panels.map(p=>p.rows[i].n);
    const novos=acumulados.map((n,j)=>n==null?null:n-(acumulados[j-1]??0));
    for(const [j,painel] of f.panels.entries()){
     const r=painel.rows[i],x=left+passo*j;
     if(!r.d){
      txt(x,y+8,r.estado,15,400,'start',cinza);
      add(painel.nome,r.nome,'Total único',null,'%',null,null,r.estado,'');
      continue;
     }
     const valor=100*r.n/r.d;
     const rotulo=r.n+'/'+r.d;
     const fundo='Alvos sem comprovação: '+(r.d-r.n);
     const fatias=porOrgao?r.vs:novos.slice(0,j+1);
     const detalhe=(n,k)=>series[k]+' · '+n;
     const temSegmentos=fatias.filter(n=>n>0).length>1;
     function rotulosOrgaos(lx,ly){
      fatias.forEach((n,k)=>{
       if(!n)return;
       dot(lx+4,ly-4,3.5,cores[k]);
       txt(lx+12,ly,n,14,700);
       lx+=String(n).length*8+26;
      });
     }
     if(rosca){
      const centro=porOrgao?x+31:x+largura/2,raio=24,perimetro=2*Math.PI*raio;
      const arco='cx="'+centro+'" cy="'+y+'" r="'+raio+'" fill="none" stroke-width="10"';
      marks.push('<circle '+arco+' stroke="'+cinzaClaro+'"><title>'+esc(fundo)+'</title></circle>');
      let distancia=0;
      fatias.forEach((n,k)=>{
       if(!n)return;
       const comprimento=perimetro*n/r.d;
       marks.push('<circle '+arco+' stroke="'+cores[k]+'" stroke-dasharray="'+comprimento+' '+perimetro+'" stroke-dashoffset="'+(-distancia)+'" transform="rotate(-90 '+centro+' '+y+')"><title>'+esc(detalhe(n,k))+'</title></circle>');
       distancia+=comprimento;
      });
      if(porOrgao){
       txt(x+70,y+(temSegmentos?-3:5),rotulo+' · '+fmt(valor)+'%',16,700);
       if(temSegmentos)rotulosOrgaos(x+70,y+18);
      }else{
       txt(centro,y+5,rotulo,14,700,'middle');
       txt(centro,y+39,fmt(valor)+'%',14,650,'middle');
      }
     }else{
      txt(x,y-7,rotulo+' · '+fmt(valor)+'%',16,700);
      rect(x,y-1,largura,porOrgao?13:17,cinzaClaro,fundo);
      let posicao=x;
      fatias.forEach((n,k)=>{
       if(!n)return;
       const w=largura*n/r.d;
       rect(posicao,y-1,w,porOrgao?13:17,cores[k],detalhe(n,k));
       if(!porOrgao&&temSegmentos&&w>=16)txt(posicao+w/2,y+12,n,12,700,'middle',tintaRotulo(cores[k]));
       posicao+=w;
      });
      if(porOrgao&&temSegmentos)rotulosOrgaos(x,y+25);
     }
     novos.slice(0,j+1).forEach((n,k)=>add(painel.nome,r.nome,periodos[k],n,'novos alvos',n,r.d,'Primeira fiscalização comprovada',''));
     r.vs?.forEach((n,k)=>add(painel.nome,r.nome,f.cats[k],n,'alvos acumulados',n,r.d,r.estado,''));
     add(painel.nome,r.nome,'Total único',valor,'%',r.n,r.d,r.estado,'');
    }
    y+=altura;
   }
  }else if(f.tipo==='metas_fiscalizacao'){
   const corExecucao='#226B91',corMeta='#A66321',corBase='#DDE8EB';
   legendaCentral([['Fiscalizados',corExecucao],['Meta anual',corMeta]]);
   const left=301,passo=365,largura=320;
   const max=Math.max(1,...f.rows.flatMap(r=>r.metas.flatMap(c=>[c.meta??0,c.executado??0])));
   txt(53,y+5,'Responsável',17,700);
   f.years.forEach((ano,j)=>txt(left+passo*j,y+5,ano,18,700));
   y+=24;
   f.rows.forEach((r,i)=>{
    const topo=y;
    if(i%2===0)rect(43,topo,995,39,'#F1F5F6');
    txt(53,topo+25,r.nome,16,650);
    r.metas.forEach((c,j)=>{
     const x=left+passo*j;
     txt(x,topo+(c.meta==null?25:16),c.rotulo,16,c.meta==null?400:650,'start',c.meta==null?cinza:tinta);
     if(c.meta!=null){
      rect(x,topo+23,largura,8,corBase);
      if(c.executado!=null)rect(x,topo+23,largura*c.executado/max,8,corExecucao,c.executado+' fiscalizados');
      const alvo=x+largura*c.meta/max;
      rect(alvo-2,topo+19,4,16,corMeta,'Meta '+f.years[j]+' · '+c.meta);
     }
     add(f.years[j],r.nome,'Meta anual',c.meta,c.unidade,null,null,c.rotulo,'');
     if(c.executado!=null)add(f.years[j],r.nome,'Fiscalizados',c.executado,c.unidade,c.executado,c.meta,c.rotulo,'');
    });
    y+=40;
   });
   y+=15;
  }else if(f.tipo==='barras'||f.tipo==='poluentes'){
   const group=f.tipo==='poluentes';if(group)legend(f.cats);
   const panels=group?[{nome:'',rows:f.rows.flatMap(r=>r.vs.map((p,i)=>({nome:r.nome,serie:f.cats[i],v:p.v>0?p.v:null,bruto:p.v,estado:p.v==null?'Sem série':p.v<=0?'Sem meta positiva':'',estacao:p.estacao,mantido:p.mantido,ano:p.ano,cor:color(f.cats[i],i)})))}]:f.panels;
   if(panels.some(p=>p.rows.some(r=>r.mantido&&Number.isFinite(r.v))))legendaCentral([['Sem nova apuração',corMantido]]);
   const pc=f.unidade==='%';
   const valorMaximo=rows=>Math.max(1,...rows.map(r=>Math.abs(r.v||0)));
   let maxComum;
   if(f.escalaComum&&!pc){
    const pico=valorMaximo(panels.flatMap(p=>p.rows));
    const passo=10**Math.floor(Math.log10(Math.max(1,pico/4)));
    maxComum=Math.ceil(pico/(4*passo))*4*passo;
   }
   for(const p of panels){if(p.nome){txt(48,y,p.nome,18,700);y+=31}const max=pc?100:maxComum??valorMaximo(p.rows);const left=group?315:318,width=465;let prev='';
    for(const r of p.rows){const h=group?21:(panels.length>1?27:42);if(!group||r.nome!==prev)txt(48,y+2,r.nome,group?15:16);if(group)txt(294,y+2,r.serie,13,400,'end',cinza);
     line(left,y-12,left,y+5);if(r.v!=null&&r.v!==0)rect(left,y-12,Math.abs(r.v)*width/max,group?12:16,r.mantido?corMantido:r.cor||azul,r.mantido?'Sem nova apuração':r.observacao);
     if(r.v===0&&r.mantido)dot(left,y-4,4,corMantido);
     txt(left+(r.v==null?0:Math.abs(r.v)*width/max)+8,y+2,statusText(r,p.codigo),group?14:15,r.v==null?400:700,'start',r.v==null?cinza:tinta);add(r.ano||p.nome,r.nome,r.serie||'',group?r.bruto:r.v,r.unidade||f.unidade,r.n,r.d,r.mantido?'Sem nova apuração':r.estado||'',r.estacao);prev=r.nome;y+=h}
    axis(left,width,max,pc);y+=57}
  }else if(f.tipo==='linhas'){
   const left=92,right=1020,top=y+6,height=300,base=top+height;
   const cores=['#0072A7','#AD4C18','#007E68','#86509B','#8A650D','#445568','#BD4779','#28552A'];
   const tracos=['','13 5','3 5','13 4 3 4','7 4','17 5 3 5','2 5 8 5','11 4 2 4 2 4'];
   const xAt=j=>left+(right-left)*j/Math.max(1,f.years.length-1);
   const linha=(x1,y1,x2,y2,cor,traco)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+cor+'" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="'+traco+'"/>';
   const pontos=[];
   for(let i=0;i<=4;i++){
    const yy=base-height*i/4;
    line(left,yy,right,yy,i===0?'#8BA2AF':grade);
    txt(left-15,yy+5,(i*25)+'%',15,400,'end',cinza);
   }
   f.years.forEach((ano,i)=>{
    const x=xAt(i);
    line(x,top,x,base,'#ECF1F3');
    txt(x,base+27,ano,16,600,'middle',cinza);
   });
   const series=f.rows.map((r,i)=>{
    const cor=cores[i%cores.length],traco=tracos[i%tracos.length];
    let path='',continuo=false;
    r.vs.forEach((p,j)=>{
     add('Série anual',f.years[j],r.nome,p.v,'%',null,null,p.v==null?'Sem série':p.v<=0?'Sem meta positiva':'Meta positiva',p.estacao);
     if(p.v==null||p.v<=0){continuo=false;return}
     const x=xAt(j),yy=base-height*p.v/100;
     path+=(continuo?' L ':' M ')+x+' '+yy;
     continuo=true;
     const detalhe=r.nome+' · '+f.years[j]+' · '+fmt(p.v,true)+'%';
     pontos.push('<circle cx="'+x+'" cy="'+yy+'" r="4.8" fill="'+cor+'" stroke="white" stroke-width="1.6"><title>'+esc(detalhe)+'</title></circle>');
    });
    if(path)marks.push('<path d="'+path+'" fill="none" stroke="'+cor+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+traco+'"/>');
    return {nome:r.nome,valor:r.vs.at(-1)?.v,cor,traco,visivel:!!path};
   });
   marks.push(...pontos);
   y=base+69;
   txt(48,y,'Municípios · valor em '+f.years.at(-1),18,700);
   y+=16;
   const visiveis=series.filter(s=>s.visivel);
   visiveis.forEach((s,i)=>{
    const x=48+(i%3)*331,yy=y+42*Math.floor(i/3);
    rect(x,yy,319,36,'#F0F5F6');
    marks.push(linha(x+10,yy+18,x+43,yy+18,s.cor,s.traco));
    dot(x+26,yy+18,3.3,s.cor);
    txt(x+52,yy+23,s.nome,15,600);
    txt(x+309,yy+23,s.valor>0?fmt(s.valor,true)+'%':'—',15,700,'end');
   });
   y+=42*Math.ceil(visiveis.length/3);
   if(visiveis.some(s=>!(s.valor>0))){txt(48,y+14,'— Sem meta positiva exibida no último ano',14,400,'start',cinza);y+=24}
  }
  if(f.atividades)for(const a of f.atividades)add(f.sub,a.nome,'Atividade',1,'atividade',1,f.atividades.length,a.estado,'');
  return finalizar(title,W,y+10);
 }
 return {render,gerarCsv};
})();
