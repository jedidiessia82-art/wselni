// Shared reports, real in-page alerts, optional browser notifications.
let watched=false, seen=new Set(), initialized=false;
const labels={arrival:'Passage signalé',delay:'Retard signalé',incident:'Incident signalé'};
const banner=document.createElement('p');banner.setAttribute('role','status');document.getElementById('v2-status').after(banner);
async function pollV3(){
 const selected=currentTransport;
 try{
 const response=await fetch('/api/status/'+selected);if(!response.ok)throw Error();const data=await response.json();if(selected!==currentTransport)return;
 const s=data.schedule;const mins=s?Math.ceil((Date.parse(s.departure)-Date.now())/60000):null;
 time.textContent=mins!==null&&mins>=0?mins+' min':'—';live.textContent=s&&mins>=0?'Horaire planifié — pas de GPS temps réel':'Aucun horaire vérifié disponible';
 statusV2.textContent=(s?'Source déclarée : '+s.source+' | ':'')+'Dernière consultation : '+new Date().toLocaleTimeString('fr-FR');
 banner.textContent=data.reports.length?labels[data.reports[0].kind]+' — non vérifié | '+new Date(data.reports[0].created).toLocaleString('fr-FR'):'Aucun signalement partagé';
 for(const r of data.reports){if(initialized&&watched&&!seen.has(r.id)){banner.textContent='🔔 '+labels[r.kind]+' — non vérifié';if('Notification' in window&&Notification.permission==='granted'){try{new Notification('WSELNI',{body:banner.textContent});}catch(e){}}}seen.add(r.id);}initialized=true;
 }catch(e){time.textContent='—';live.textContent='Serveur indisponible';statusV2.textContent='Impossible de récupérer les données';}
}
const updateV3=updateTransport;updateTransport=function(t){updateV3(t);initialized=false;pollV3();};
confirmReportV2=async function(kind){try{const r=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({transport:currentTransport,kind})});if(!r.ok)throw Error();showModal('<h2>Signalement partagé</h2><p>Enregistré sur le serveur. Information non vérifiée.</p>');pollV3();}catch(e){showModal('<h2>Échec de transmission</h2><p>Réessayez lorsque le serveur est disponible.</p>');}};
sendReport=function(kind){showModal('<h2>Confirmer le signalement</h2><p>Information publique, non vérifiée. Aucun GPS transmis.</p>'+actionButton('Confirmer',"confirmReportV2('"+kind+"')"));};
document.getElementById('alerts').onclick=()=>showModal('<h2>Alertes communautaires</h2><p>Alertes pendant que cette page reste ouverte. Les notifications système dépendent du navigateur.</p>'+actionButton(watched?'Désactiver':'Activer','toggleV3()'));
async function toggleV3(){watched=!watched;if(watched&&'Notification' in window){try{await Notification.requestPermission();}catch(e){}}closeModal();banner.textContent=watched?'Alertes activées':'Alertes désactivées';}
activateGPS=function(){showModal('<h2>GPS</h2><p>Le suivi GPS des véhicules n’est pas disponible. Aucune position personnelle collectée.</p>');};
pollV3();setInterval(pollV3,5000);
