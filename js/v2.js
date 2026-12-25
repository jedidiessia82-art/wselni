// V2: local demonstration only, no live data or GPS collection.
const statusV2 = document.getElementById('v2-status');
const favoriteV2 = document.getElementById('favorite');
let favoritesV2 = [];
try { favoritesV2 = JSON.parse(localStorage.getItem('wselni-favorites') || '[]'); if (!Array.isArray(favoritesV2)) favoritesV2 = []; } catch (_) {}
let updatedV2 = new Date();
function refreshV2() {
  statusV2.textContent = 'Fiabilite : non evaluee (simulation) | Derniere actualisation locale : ' + updatedV2.toLocaleTimeString('fr-FR');
  favoriteV2.textContent = favoritesV2.includes(currentTransport) ? '★ Favori' : '☆ Favori';
  favoriteV2.setAttribute('aria-pressed', String(favoritesV2.includes(currentTransport)));
}
favoriteV2.onclick = () => {
  favoritesV2 = favoritesV2.includes(currentTransport) ? favoritesV2.filter(x => x !== currentTransport) : [...favoritesV2,currentTransport];
  try { localStorage.setItem('wselni-favorites', JSON.stringify(favoritesV2)); } catch (_) {}
  refreshV2();
};
document.getElementById('alerts').onclick = () => showModal('<h2>Alertes de demonstration</h2><p>Aucune notification reelle ne sera envoyee.</p>'+actionButton('Simuler une alerte de passage','demoAlertV2()')+actionButton('Mes stations favorites','showFavoritesV2()'));
function demoAlertV2(){showModal('<h2>🔔 Alerte simulee</h2><p>Prochain passage : '+transports[currentTransport].station+' — '+waitingTime+' min (simulation).</p>');}
function showFavoritesV2(){showModal('<h2>Stations favorites</h2><p>'+ (favoritesV2.filter(x=>Object.hasOwn(transports,x)).map(x=>transports[x].station).join('<br>') || 'Aucun favori')+'</p>');}
document.getElementById('privacy').onclick = () => showModal('<h2>Confidentialite</h2><p>Aucune localisation reelle collectee. GPS facultatif. Favoris enregistres uniquement dans ce navigateur.</p>'+actionButton('Parametres GPS','showGPS()')+actionButton('Effacer les favoris locaux','clearFavoritesV2()'));
function clearFavoritesV2(){favoritesV2=[];try{localStorage.removeItem('wselni-favorites');}catch(_){} refreshV2();closeModal();}
const originalReportV2 = sendReport;
sendReport = function(type){showModal('<h2>Confirmer le signalement</h2><p>'+transports[currentTransport].station+' — '+({arrival:'Transport arrive',delay:'Retard',incident:'Incident'}[type]||'Evenement')+'. Cette information restera simulee et non verifiee.</p>'+actionButton('Confirmer','confirmReportV2(\''+type+'\')')+actionButton('Annuler','closeModal()'));};
function confirmReportV2(type){originalReportV2(type);updatedV2=new Date();refreshV2();}
const originalUpdateV2 = updateTransport;
updateTransport = function(type){originalUpdateV2(type);updatedV2=new Date();refreshV2();};
const originalGPSV2 = activateGPS;
activateGPS = function(){originalGPSV2();updatedV2=new Date();refreshV2();};
refreshV2();
