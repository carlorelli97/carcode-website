/* Use the public release assets. Attivatore is private and is never offered on the website. */
const repos={windows:'CarCode-Updates',scanner:'CarCode-Scanner-Updates',pack:'CarCode-Pack-Updates'};
const formats={scanner:/\.apk$/i,pack:/\.(apk|exe|msi|zip)$/i};
const unavailable='Download non ancora disponibile: nessun file installabile verificato.';
const networkError='Impossibile verificare il download al momento. Riprova tra poco.';
function assetFor(data, app, name){
  const prefix='https://github.com/carlorelli97/'+repos[app]+'/releases/download/'+encodeURIComponent(data.tag_name)+'/';
  return (Array.isArray(data.assets)?data.assets:[]).find(a=>a&&typeof a.name==='string'&&name(a.name)&&Number.isSafeInteger(a.size)&&a.size>0&&a.browser_download_url===prefix+encodeURIComponent(a.name));
}
async function releaseFor(app){
  if(!Object.hasOwn(repos,app))return null;
  const response=await fetch('https://api.github.com/repos/carlorelli97/'+repos[app]+'/releases/latest',{headers:{Accept:'application/vnd.github+json'}});
  if(response.status===404)return null;
  if(!response.ok)throw Error('Release non verificabile');
  const data=await response.json();
  if(typeof data.tag_name!=='string'||!data.tag_name||data.draft||data.prerelease)return null;
  if(app==='pack'&&!/^v?1\.(?:[5-9]|[1-9][0-9])(?:\.|$)|^v?[2-9][0-9]*(?:\.|$)/i.test(data.tag_name))return null;
  let asset;
  if(app==='windows'){
    if(!assetFor(data,app,n=>n==='version.json'))return null;
    asset=assetFor(data,app,n=>/^CarCode_\d+\.\d+\.\d+\.zip$/.test(n))||assetFor(data,app,n=>n==='CarCode-update.zip');
  }else{
    asset=assetFor(data,app,n=>formats[app].test(n));
  }
  return asset?{tag:data.tag_name,asset}:null;
}
function para(text){const p=document.createElement('p');p.className='fine';p.textContent=text;return p;}
document.querySelectorAll('[data-carcode-download]').forEach(async el=>{
  const app=el.dataset.carcodeDownload;
  try{
    const result=await releaseFor(app);
    if(!result){el.replaceChildren(para(app==='windows'?'Aggiornamento Windows non disponibile.':unavailable));return;}
    const a=document.createElement('a');a.className='btn';a.href=result.asset.browser_download_url;
    a.textContent=app==='windows'?'Scarica CarCode Windows (ZIP completo)':'Scarica ultima versione';
    a.rel='noopener noreferrer';a.setAttribute('download','');
    const note=app==='windows'&&result.tag==='v8.5.65'?' · Aggiornamento cumulativo dalla 8.5.7 in poi, installazione pulita: non disinstallare; preserva licenze, configurazioni, ordini e dati Google. Correzione bug PDF product, riepilogo immediato conteggi PRIME/STANDARD con Apri/Stampa, storico e ultimo PDF persistenti, chiusura immediata con la X. Pacchetto update piccolo da 735671 byte.':'';
    el.replaceChildren(a,para('Versione '+result.tag.replace(/^v/i,'')+' · '+result.asset.name+note));
  }catch(e){el.replaceChildren(para(networkError));}
});
