/* Motor vetorial compartilhado entre o painel, o Word e os arquivos de apresentação. */
const Graficos = (() => {
 const W=1080, tinta='#173952', azul='#3485B5', grade='#DAE3E7', cinza='#546977';
 const pal=['#30799E','#539264','#C2783E','#885C97','#C04F58','#4E9C99','#927B43','#5A6AB1','#A85978','#617C50','#927155','#4F8090','#9A7937','#785C7F','#4E7391'];
 const fixed={'Concluído':'#4E9B50','Em andamento':'#3485B5','Não iniciado':'#B9B9B9','Em definição':'#D4AD55','Atrasado':'#C75A55','Todas':'#3485B5','Veicular':'#4E9B50','Queimadas':'#C75A55','Industrial':'#D98A46','MP10':'#3485B5','MP2,5':'#4E9B50','O3':'#D98A46'};
 const esc=s=>String(s??'').replace(/\u2014/g,'-').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const fmt=(n,pc=false)=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:pc?1:0,maximumFractionDigits:1});
 const color=(s,i)=>fixed[s]||pal[i%pal.length],sum=a=>a.reduce((n,v)=>n+v,0);
 function tintaRotulo(c){
  const [r,g,b]=c.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b>.179?'#101820':'#fff'
 }
 function render(f,modo='Rosca'){
  const marks=[],csv=[['painel','categoria','série','valor','unidade','numerador','denominador','situação','estação']];
  const add=(...v)=>csv.push(v);
  const rect=(x,y,w,h,c,descricao)=>marks.push('<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+h+'" fill="'+c+'"'+(descricao?'><title>'+esc(descricao)+'</title></rect>':'/>'));
  const line=(x,y,X,Y,c=grade,width=1)=>marks.push('<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+width+'"/>');
  const dot=(x,y,r,c)=>marks.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>');
  const txt=(x,y,s,size=16,weight=400,anchor='start',fill=tinta)=>marks.push('<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(s)+'</text>');
  function wrap(s,max){let lines=[],last='';for(const w of String(s||'').split(/\s+/)){if(last&&last.length+w.length>max){lines.push(last);last=''}last+=(last?' ':'')+w}if(last)lines.push(last);return lines}
  const title=f.sub&&!(f.tipo==='composicao'&&f.panels.length===3)?f.titulo+' - '+f.sub:f.titulo;
  let y=42;for(const s of wrap(title,64)){txt(44,y,s,27,700);y+=34}y+=19;
  const legend=(cats)=>{let x=48;for(const [i,c] of cats.entries()){const w=c.length*9+44;if(x+w>1030){x=48;y+=25}rect(x,y-10,12,12,color(c,i));txt(x+20,y+1,c,15);x+=w}y+=30};
  const axis=(left,width,max,pc,xY=y)=>{line(left,xY,left+width,xY);for(let i=0;i<=4;i++){const v=max*i/4;if(!pc&&!Number.isInteger(v))continue;line(left+width*i/4,xY,left+width*i/4,xY+5);txt(left+width*i/4,xY+22,fmt(v)+(pc?'%':''),13,400,'middle',cinza)}};
  const statusText=r=>r.v==null?(/pendente/i.test(r.estado||'')?'Sem atualização':r.estado||'Sem informação'):fmt(r.v,f.unidade==='%')+(f.unidade==='%'?'%':'')+(r.d!=null?' · '+r.n+'/'+r.d:'')+(/preliminar/i.test(r.estado||'')?' · preliminar':'')+(r.estado==='1º semestre'?' · 1º sem.':'');
  if(f.tipo==='composicao'){
   const totals=f.values.map(sum),n=f.panels.length,compact=n===1&&modo==='Rosca',step=960/n;
   const inicio=y;
   for(let j=0;j<n;j++){
    const cx=compact?200:60+step*(j+.5),cy=y+117,vs=f.values[j];if(!compact)txt(cx,y+3,f.panels[j],18,700,'middle');
    if(modo==='Rosca'){
     let a=-Math.PI/2;const rad=72,rotulos=[];
     vs.forEach((v,i)=>{if(!v)return;const b=a+2*Math.PI*v/totals[j];if(v===totals[j])marks.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+rad+'" fill="none" stroke="'+color(f.cats[i],i)+'" stroke-width="32"/>');else marks.push('<path d="M '+(cx+rad*Math.cos(a))+' '+(cy+rad*Math.sin(a))+' A '+rad+' '+rad+' 0 '+(b-a>Math.PI?1:0)+' 1 '+(cx+rad*Math.cos(b))+' '+(cy+rad*Math.sin(b))+'" fill="none" stroke="'+color(f.cats[i],i)+'" stroke-width="32"/>');const ang=(a+b)/2;if(v/totals[j]>=.065)rotulos.push([cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)+5,fmt(v),color(f.cats[i],i)]);a=b});
     for(const [x,yy,v,cor] of rotulos)txt(x,yy,v,16,700,'middle',tintaRotulo(cor));
     txt(cx,cy+1,fmt(totals[j]),27,700,'middle');txt(cx,cy+24,f.unidade,15,400,'middle')
    } else {let x=cx-step*.41;for(const [i,v] of vs.entries()){const w=totals[j]?step*.82*v/totals[j]:0;const cor=color(f.cats[i],i);rect(x,y+29,w,35,cor,f.cats[i]+': '+fmt(v));if(w>=fmt(v).length*10+10)txt(x+w/2,y+52,fmt(v),16,700,'middle',tintaRotulo(cor));x+=w}txt(cx,y+90,fmt(totals[j])+' '+f.unidade,19,700,'middle')}
   }
   const inicioLegenda=compact?362:44;
   const coluna=j=>n===1?994:480+j*(495/(n-1));
   y+=compact?20:modo==='Rosca'?237:125;
   txt(inicioLegenda+10,y,'Categoria',16,700);f.panels.forEach((p,j)=>txt(coluna(j),y,p,16,700,'end'));y+=28;
   f.cats.forEach((c,i)=>{const linhas=wrap(c,compact?55:39),altura=Math.max(compact?33:26,linhas.length*19+6);if(i%2===0)rect(inicioLegenda,y-17,1036-inicioLegenda,altura,'#F0F5F6');rect(inicioLegenda+11,y-11,13,13,color(c,i));linhas.forEach((l,j)=>txt(inicioLegenda+36,y+j*19,l,15));f.panels.forEach((p,j)=>{const v=f.values[j][i];txt(coluna(j),y,fmt(v)+' · '+fmt(totals[j]?100*v/totals[j]:0,true)+'%',16,400,'end');add(p,c,'',v,f.unidade,v,totals[j],'','')});y+=altura});
   if(compact)y=Math.max(y,inicio+218);
  }else if(f.tipo==='prazos'){
   legend(f.cats);const max=Math.max(...f.values.flat().map(sum),1);const bound=max<8?Math.ceil(max/2)*2:Math.ceil(max/4)*4;const top=y;
   f.values.forEach((panel,j)=>{const left=55+j*338;txt(left,top,f.panels[j]+' · '+sum(panel.map(sum))+' itens',19,700);
    panel.forEach((vs,i)=>{const yy=top+43+i*43;txt(left,yy,f.years[i],14);let x=left+63;for(const [k,v] of vs.entries()){const w=v*208/bound;const cor=color(f.cats[k],k);rect(x,yy-16,w,19,cor,f.years[i]+' · '+f.cats[k]+': '+fmt(v));if(w>=fmt(v).length*8+8)txt(x+w/2,yy-2,fmt(v),13,700,'middle',tintaRotulo(cor));x+=w;add(f.panels[j],f.years[i],f.cats[k],v,'itens','','','','')}txt(x+5,yy,fmt(sum(vs)),14,700)});axis(left+63,208,bound,false,top+f.years.length*43+28)});y+=f.years.length*43+76;
  }else if(f.tipo==='cobertura'){
   legend(f.cats);for(const r of f.rows){txt(52,y+15,r.nome,16,700);let x=240;const n=sum(r.vs);for(const [i,v] of r.vs.entries()){const w=740*v/n;rect(x,y-6,w,30,color(f.cats[i],i));if(v)txt(x+w/2,y+14,v+'/'+n,16,700,'middle',tintaRotulo(color(f.cats[i],i)));x+=w;add('Municipal',r.nome,f.cats[i],v,'combinações',v,n,'','')}y+=48}axis(240,740,100,true);y+=59;txt(48,y,'Referência anterior · indicadores sem reapuração',18,700);y+=26;for(const s of wrap(f.anteriores.join('   ·   '),95)){txt(48,y,s,16);y+=24}for(const a of f.anteriores)add('Referência anterior',a,'','','','','','Sem reapuração','');
  }else if(f.tipo==='barras'||f.tipo==='poluentes'){
   const group=f.tipo==='poluentes';if(group)legend(f.cats);
   const panels=group?[{nome:'',rows:f.rows.flatMap(r=>r.vs.map((p,i)=>({nome:r.nome,serie:f.cats[i],v:p.v>0?p.v:null,bruto:p.v,estado:p.v==null?'Sem série':p.v<=0?'Sem meta positiva':'',estacao:p.estacao,cor:color(f.cats[i],i)})))}]:f.panels;
   for(const p of panels){if(p.nome){txt(48,y,p.nome,18,700);y+=31}const pc=f.unidade==='%';const max=pc?100:Math.max(1,...p.rows.map(r=>Math.abs(r.v||0)));const left=group?315:318,width=465;let prev='';
    for(const r of p.rows){const h=group?21:(panels.length>1?27:42);if(!group||r.nome!==prev)txt(48,y+2,r.nome,group?15:16);if(group)txt(294,y+2,r.serie,13,400,'end',cinza);
     line(left,y-12,left,y+5);if(r.v!=null&&r.v!==0)rect(left,y-12,Math.abs(r.v)*width/max,group?12:16,r.cor||azul);
     txt(left+(r.v==null?0:Math.abs(r.v)*width/max)+8,y+2,statusText(r),group?14:15,r.v==null?400:700,'start',r.v==null?cinza:tinta);add(p.nome,r.nome,r.serie||'',group?r.bruto:r.v,f.unidade,r.n,r.d,r.estado,r.estacao);prev=r.nome;y+=h}
    axis(left,width,max,pc);y+=57}
  }else if(f.tipo==='linhas'){
   const left=90,right=940,ends=[],top=y+12,height=305;for(let i=0;i<=4;i++){const yy=top+height-height*i/4;line(left,yy,right,yy);txt(left-13,yy+5,(i*25)+'%',14,400,'end')}
   f.years.forEach((a,i)=>txt(left+(right-left)*i/4,top+height+27,a,15,400,'middle'));
   f.rows.forEach((r,i)=>{let prior=null;r.vs.forEach((p,j)=>{add('Série anual',f.years[j],r.nome,p.v,'%',null,null,p.v==null?'Sem série':p.v<=0?'Sem meta positiva':'Meta positiva',p.estacao);
    if(p.v==null||p.v<=0){prior=null;return}const x=left+(right-left)*j/4,yy=top+height-height*p.v/100;if(prior)line(prior[0],prior[1],x,yy,pal[i],3);dot(x,yy,5,pal[i]);prior=[x,yy];if(j===f.years.length-1)ends.push({yy,v:p.v,cor:pal[i]})})});
   ends.sort((a,b)=>a.yy-b.yy);let last=top-20;
   for(const e of ends){e.label=Math.max(e.yy,last+20);last=e.label}
   let ceiling=top+height;
   for(const e of ends.slice().reverse()){e.label=Math.min(e.label,ceiling);ceiling=e.label-20}
   for(const e of ends){line(right+5,e.yy,right+20,e.label,e.cor);txt(right+25,e.label+5,fmt(e.v,true)+'%',14,700)}
   y=top+height+65;
   let x=50;f.rows.forEach((r,i)=>{if(r.vs.every(p=>p.v==null||p.v<=0))return;const w=r.nome.length*8+48;if(x+w>1010){x=50;y+=26}dot(x,y-5,6,pal[i]);txt(x+15,y,r.nome,15);x+=w});y+=34;
  }
  const H=y+10,svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><rect width="'+W+'" height="'+H+'" fill="white"/><g font-family="Arial, sans-serif">'+marks.join('')+'</g></svg>';
  return {svg,csv:csv.map(r=>r.map(v=>'"'+String(v??'').replace(/\u2014/g,'-').replace(/"/g,'""')+'"').join(';')).join('\r\n'),w:W,h:H}
 }
 return {render};
})();
