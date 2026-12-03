/* CarCode: show only verified downloadable assets from published GitHub releases. */
const repos={"windows":"CarCode-Updates","scanner":"CarCode-Scanner-Updates","pack":"CarCode-Pack-Updates","attivatore":"CarCode-Attivatore-Nuovo"};
const formats={windows:/\.(exe|msi|zip)$/i,scanner:/\.apk$/i,pack:/\.(apk|exe|msi|zip)$/i,attivatore:/\.apk$/i};
async function releaseFor(app){
 const response=await fetch('https://api.github.com/repos/carlorelli97/'+repos[app]+'/releases/latest',{headers:{Accept:'application/vnd.github+json'}});
 if(!response.ok)throw Error('Release non disponibile');
 const data=await response.json();
 if(app==='pack' && !/^v?1\.(?:[5-9]|[1-9][0-9])(?:\.|$)|^v?[2-9][0-9]*(?:\.|$)/i.test(data.tag_name||'')) throw Error('Pack 1.0 non è l’aggiornamento richiesto');
 const assets=(data.assets||[]).filter(a=>formats[app].test(a.name)&&a.browser_download_url&&a.size>0);
 if(!assets.length)throw Error('Nessun installer pubblicato');
 return {tag:data.tag_name,asset:assets[0],date:data.published_at};
}
document.querySelectorAll('[data-carcode-download]').forEach(async el=>{
 const app=el.dataset.carcodeDownload;
 try{
 const r=await releaseFor(app);
 const a=document.createElement('a');a.className='btn';a.href=r.asset.browser_download_url;a.textContent='Scarica ultima versione';a.rel='noopener noreferrer';a.setAttribute('download','');
 el.replaceChildren(a);
 const p=document.createElement('p');p.className='fine';p.textContent='Versione '+r.tag+' · '+r.asset.name;el.append(p);
 }catch(err){
 const p=document.createElement('p');p.className='fine';p.textContent='Download non ancora disponibile: nessun file installabile verificato.';el.replaceChildren(p);
 }
});