(async()=>{
 const r=await fetch('./dados.json.gz?v=20261221.2',{cache:'no-cache'});if(!r.ok)throw Error('Base pública indisponível.');
 const base=await lerBasePublica(r);
 let edits;
 try{const j=await fetch('https://api.github.com/repos/ricardosqzz/pcea-mg/contents/edicoes.json?ref=main',{headers:{Accept:'application/vnd.github.raw+json'},cache:'no-store'});if(!j.ok)throw Error();edits=await j.json();if(!Array.isArray(edits.ciclos))throw Error()}
 catch{const j=await fetch('./edicoes.json',{cache:'no-store'});if(!j.ok)throw Error('Revisões indisponíveis.');edits=await j.json();document.getElementById('context').insertAdjacentHTML('beforebegin','<p class="note">Exibindo a revisão incluída na publicação. A leitura das alterações mais recentes está indisponível.</p>')}
 document.getElementById('db').textContent=JSON.stringify(aplicarRevisoes(base,combinarEdicoes(edits,await lerCiclosImportados())));
 const script=document.createElement('script');script.src='painel.js?v=20261221.2';script.onload=()=>{document.getElementById('links').insertAdjacentHTML('beforeend',' <a href="modelo-ciclo.xlsx?v=4.1" download="ciclo-04.xlsx">Modelo do 4º ciclo</a> <a href="admin.html">Administração</a>')};document.body.append(script)
})().catch(e=>{document.getElementById('body').textContent=e.message});

