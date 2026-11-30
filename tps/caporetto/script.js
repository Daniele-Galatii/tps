function leggiJSON(nome) {
  return new Promise(function(resolve, reject) {
    var richiesta = new XMLHttpRequest();
    richiesta.open("GET", "dati/" + nome, true);
    richiesta.onload = function() {
      if (richiesta.status == 200) {
        try { resolve(JSON.parse(richiesta.responseText)); }
        catch (errore) { reject(errore); }
      } else { reject(new Error(nome + ": HTTP " + richiesta.status)); }
    };
    richiesta.onerror = function() { reject(new Error("Errore di rete")); };
    richiesta.send();
  });
}
function el(id) { return document.getElementById(id); }
function numero(n) { return n.toLocaleString("it-IT"); }
function titolo(s) { var nomi={soldati_mobilitati:"Soldati mobilitati",soldati_morti:"Soldati morti",soldati_feriti:"Soldati feriti",prigionieri_e_dispersi:"Prigionieri e dispersi",prigionieri_dispersi:"Prigionieri e dispersi",morti_civili_stimati:"Morti civili (stima)",totale_morti_stimato:"Morti complessivi (stima)",pezzi_artiglieria:"Pezzi di artiglieria"};return nomi[s]||s.charAt(0).toUpperCase()+s.slice(1).replace(/_/g," "); }
function scheda(t, v) {
  return '<article><span class="metric">' + numero(v) + '</span>' + t + '</article>';
}
function griglia(obj) {
  var html = '<div class="grid">';
  for (var k in obj) {
    if (typeof obj[k] == "number") html += scheda(titolo(k), obj[k]);
  }
  return html + '</div>';
}
Promise.all([leggiJSON("dati1GM.json"), leggiJSON("morti1GM.json"), leggiJSON("cronologia_caporetto.json")]).then(function(dati) {
  var guerra = dati[0];
  var stats = dati[1].prima_guerra_mondiale;
  var cap = dati[2].battaglia_caporetto;
  el("riepilogo").innerHTML = '<div class="grid">' + scheda("Inizio della battaglia", cap.periodo.inizio) + scheda("Durata della ritirata (giorni)", cap.periodo.durata_giorni) + scheda("Prigionieri italiani", cap.perdite_italiane.prigionieri) + '</div>';
  el("contesto").innerHTML = '<article><h3>' + guerra.evento.nome + '</h3><p>' + guerra.evento.inizio + ' — ' + guerra.evento.fine + '</p><p>Causa immediata: ' + guerra.evento.causa_immediata + '</p><p>Durata: ' + guerra.evento.durata + '</p></article><div class="grid"><article><h3>Intesa e alleati</h3>' + guerra.alleanze.triplice_intesa.join(", ") + '</article><article><h3>Potenze centrali</h3>' + guerra.alleanze.potenze_centrali.join(", ") + '</article></div><article><h3>Caratteristiche del conflitto</h3>' + guerra.caratteristiche.join(" · ") + '</article>';
  var flags={"Polonia":"Flag of Poland.svg","Cecoslovacchia":"Flag of Bohemia.svg","Austria":"Flag of Austria.svg","Ungheria":"Flag of Hungary.svg","Jugoslavia":"Flag of Yugoslavia (1918–1941).svg","Francia":"Flag of France.svg","Regno Unito":"Flag of the United Kingdom.svg","Russia":"Flag of Russia.svg","Italia":"Flag of Italy (1861–1946).svg","Stati Uniti":"Flag of the United States (1912–1959).svg","Germania":"Flag of the German Empire.svg","Austria-Ungheria":"Civil ensign of Austria-Hungary (1869-1918).svg","Impero ottomano":"Flag of the Ottoman Empire.svg","Bulgaria":"Flag of Bulgaria.svg"};
  function flag(n){var key=n.split(" (")[0].toLowerCase();var match=Object.keys(flags).find(function(k){return k.toLowerCase()===key;});return match?'<img class="nation-flag" alt="" src="https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(flags[match].replace(/ /g,"_"))+'?width=120" onerror="this.style.display=\'none\'">':"";}
  var allianceCards=el("contesto").querySelectorAll(".grid article");[guerra.alleanze.triplice_intesa,guerra.alleanze.potenze_centrali].forEach(function(group,i){allianceCards[i].innerHTML="<h3>"+(i===0?"Intesa e alleati":"Potenze centrali")+"</h3><div class='alliance-list'>"+group.map(function(n){return "<span>"+flag(n)+n+"</span>";}).join("")+"</div>";});
  var intro=el("contesto").firstElementChild;
  intro.className="war-intro";
  intro.insertAdjacentHTML("beforeend",'<p>La guerra nacque da tensioni accumulate tra le grandi potenze: rivalità imperiali, nazionalismo, corsa agli armamenti e alleanze contrapposte. L’assassinio di Sarajevo innescò una crisi diplomatica che trasformò un conflitto regionale in una guerra internazionale.</p><p>L’Italia rimase inizialmente neutrale ed entrò in guerra nel maggio 1915 al fianco dell’Intesa. Nel 1917 l’intervento degli Stati Uniti e la crisi della Russia modificarono gli equilibri del conflitto.</p>');
  var caratteristiche=el("contesto").lastElementChild;
  caratteristiche.innerHTML='<h3>Una guerra industriale</h3><div class="war-tech">'+guerra.caratteristiche.map(function(t,i){var desc=["La vita al fronte era segnata da fango, malattie e lunghi periodi nelle trincee.","La potenza del fuoco difensivo rese difficili le offensive.","I mezzi corazzati rappresentarono una nuova tecnologia militare.","L’aviazione acquisì importanza nella ricognizione e nei combattimenti.","Le armi chimiche causarono sofferenze e lesioni gravissime.","Il controllo dei mari e dei rifornimenti divenne decisivo."];return "<div><strong>"+t+"</strong><p>"+desc[i]+"</p></div>";}).join("")+"</div>";
  var approfondimento = document.createElement("article");
  var biografie=["Guidò l’Impero tedesco durante il conflitto e abdicò nel novembre 1918.","Governò la monarchia asburgica fino alla morte, nel novembre 1916.","Fu il sovrano italiano durante l’ingresso in guerra e la crisi di Caporetto.","Assunse la guida del governo italiano dopo Caporetto e partecipò alla conferenza di pace.","Guidò gli Stati Uniti durante l’intervento del 1917 e propose i Quattordici punti."];
  var voci=["Wilhelm II","Franz Joseph I of Austria","Victor Emmanuel III","Vittorio Emanuele Orlando","Woodrow Wilson"];
  var stateInfo={"Impero tedesco":["Germania","1918","Abdicazione del Kaiser e nascita della repubblica."],"Impero austro-ungarico":["Austria-Ungheria","1918","Dissoluzione della monarchia multinazionale."],"Impero russo":["Russia","1917","Caduta dello zarismo durante la rivoluzione."],"Impero ottomano":["Impero ottomano","1922","Abolizione del sultanato dopo la guerra."],"Polonia":["Polonia","1918","Riconquista dell’indipendenza."],"Cecoslovacchia":["Cecoslovacchia","1918","Nascita di uno Stato indipendente."],"Austria":["Austria","1918","Nascita della repubblica."],"Ungheria":["Ungheria","1918","Separazione dalla monarchia asburgica."],"Jugoslavia":["Jugoslavia","1918","Nasce il Regno dei Serbi, Croati e Sloveni, poi Jugoslavia."]};
  function stateRow(n,old){var d=stateInfo[n]||["","",""];return '<div class="state-row"><span class="state-date">'+d[1]+'</span><div><strong>'+flag(d[0])+n+'</strong><p>'+d[2]+'</p></div></div>';}
  approfondimento.className="war-people";
  approfondimento.innerHTML='<h3>I protagonisti della Grande Guerra</h3><div class="portrait-grid">'+guerra.personaggi_storici.map(function(p,i){return '<div class="portrait-card"><div class="portrait-image" data-person="'+i+'"><span>'+p.nome+'</span></div><div class="portrait-copy"><h4>'+p.nome+'</h4><small>'+p.ruolo+'</small><p>'+biografie[i]+'</p><a href="https://en.wikipedia.org/wiki/'+encodeURIComponent(voci[i].replace(/ /g,"_"))+'">Biografia e crediti ↗</a></div></div>';}).join("")+'</div><h3 class="postwar-title">L’Europa dopo il conflitto</h3><div class="postwar-grid"><div><h4>Quattro imperi crollati</h4>'+guerra.conseguenze.imperi_crollati.map(function(n){return stateRow(n,true);}).join("")+'</div><div><h4>Nuovi Stati e indipendenze</h4>'+guerra.conseguenze.nuovi_stati.map(function(n){return stateRow(n,false);}).join("")+'</div></div><div class="peace-note"><strong>1919</strong><div><h4>Il trattato di Versailles</h4><p>La pace ridisegnò i rapporti internazionali. Le nuove frontiere e le tensioni del dopoguerra contribuirono a creare le condizioni per un nuovo conflitto mondiale.</p></div></div>';
  el("contesto").appendChild(approfondimento);
  var files=["German emperor Wilhelm II.png","Franz Joseph I of Austria.1910.jpg","Ritratto di Vittorio Emanuele III di Savoia.jpg","Vittorio Emanuele Orlando.jpeg","Woodrow Wilson in 1919.jpg"];
  approfondimento.querySelectorAll("[data-person]").forEach(function(box){var i=Number(box.dataset.person),img=document.createElement("img");img.alt=guerra.personaggi_storici[i].nome;img.onload=function(){box.replaceChildren(img);};img.src="https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(files[i].replace(/ /g,"_"))+"?width=500";box.closest(".portrait-card").querySelector("a").href="https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(files[i].replace(/ /g,"_"));});
  var years=document.createElement("div");years.className="war-years";years.innerHTML='<h3>Il conflitto in cinque anni</h3><div>'+["1914|Scoppio della guerra","1915|Ingresso dell’Italia","1916|Verdun e Somme","1917|Caporetto e intervento USA","1918|Armistizi e fine della guerra"].map(function(x){var p=x.split("|");return '<div><strong>'+p[0]+'</strong><span>'+p[1]+'</span></div>';}).join("")+'</div>';approfondimento.before(years);
  var approfondimentiBattaglie = [["Marna","Nel settembre 1914 la Germania cercava di ottenere una vittoria rapida sul fronte occidentale. L'avanzata aveva portato le forze tedesche vicino a Parigi.","Francesi e britannici riuscirono a fermare l'offensiva tedesca. La battaglia segnò il fallimento della prospettiva di una guerra breve.","Il fronte occidentale si stabilizzò progressivamente e la guerra di movimento lasciò spazio alla guerra di trincea.","First Battle of the Marne"],["Verdun","Nel 1916 Verdun era una posizione fortificata di grande valore simbolico per la Francia. La Germania vi concentrò una grande offensiva.","Per mesi gli eserciti combatterono in condizioni durissime, sotto intensi bombardamenti. La difesa francese riuscì a mantenere la posizione.","Verdun divenne il simbolo della guerra di logoramento e del sacrificio dei soldati francesi.","Battle of Verdun"],["Somme","L'offensiva anglo-francese del 1916 mirava anche ad alleggerire la pressione tedesca su Verdun.","La battaglia si protrasse per mesi con progressi territoriali limitati. Comparvero per la prima volta in combattimento i carri armati britannici.","Le perdite enormi mostrarono quanto fosse difficile superare le difese della guerra di trincea.","Battle of the Somme"],["Caporetto","Nell'autunno 1917 l'esercito italiano era logorato dalle precedenti battaglie dell'Isonzo.","L'offensiva austro-tedesca provocò il cedimento del fronte italiano e una vasta ritirata. La crisi impose una riorganizzazione dell'esercito.","La difesa si consolidò sul Piave e Armando Diaz sostituì Luigi Cadorna. Caporetto rimase un simbolo di sconfitta nazionale.","Battle of Caporetto"],["Vittorio Veneto","Nell'autunno 1918 l'Austria-Ungheria attraversava una grave crisi militare, economica e politica.","L'offensiva italiana contribuì al collasso delle forze austro-ungariche, ormai indebolite anche dalla disgregazione dell'impero.","L'armistizio di Villa Giusti entrò in vigore il 4 novembre 1918, ponendo fine ai combattimenti sul fronte italiano.","Battle of Vittorio Veneto"]];
  var battaglie = el("battaglie");
  battaglie.add(new Option("Scegli una battaglia…",""));
  for(var i=0;i<guerra.battaglie_principali.length;i++) battaglie.add(new Option(guerra.battaglie_principali[i].nome,i));
  battaglie.value="";
  function mostraBattaglia(){
    var box=el("battaglia");
    if(battaglie.value===""){box.innerHTML="";box.hidden=true;return;}
    var i=Number(battaglie.value), b=guerra.battaglie_principali[i], a=approfondimentiBattaglie[i];
    var date=stats.battaglie_e_date.find(function(x){return x.nome==b.nome;});
    box.hidden=false;
    box.innerHTML='<article class="battle-feature"><div class="battle-heading"><span class="battle-year">'+b.anno+'</span><h3>'+b.nome+'</h3><p>'+(date?date.inizio+' — '+date.fine:b.anno)+'</p><p>'+b.risultato+'</p></div><figure class="battle-photo"><img alt="Fotografia storica: '+a[0]+'"><figcaption></figcaption></figure><div class="battle-copy"><h4>Il contesto</h4><p>'+a[1]+'</p><h4>La battaglia</h4><p>'+a[2]+'</p><h4>Le conseguenze</h4><p>'+a[3]+'</p><p class="battle-source">Approfondimento storico integrativo · <a href="https://en.wikipedia.org/wiki/'+encodeURIComponent(a[4].replace(/ /g,"_"))+'">Consulta la voce storica</a></p></div></article>';
    var figure=box.querySelector("figure"), img=figure.querySelector("img");
    figure.hidden=true;
    var req=new XMLHttpRequest();
    req.open("GET","https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=1000&titles="+encodeURIComponent(a[4])+"&format=json&origin=*",true);
    req.onload=function(){try{var pages=JSON.parse(req.responseText).query.pages;var page=pages[Object.keys(pages)[0]];if(page.thumbnail){img.onload=function(){figure.hidden=false;};img.src=page.thumbnail.source;figure.querySelector("figcaption").innerHTML='<a href="https://en.wikipedia.org/wiki/'+encodeURIComponent(a[4].replace(/ /g,"_"))+'">Immagine dalla voce Wikipedia · crediti e licenza nella pagina originale</a>';}}catch(e){}};
    req.send();
  }
  var picker=document.createElement("div");picker.className="battle-picker";
  guerra.battaglie_principali.forEach(function(b,i){var btn=document.createElement("button");btn.type="button";btn.innerHTML="<span>"+b.anno+"</span><strong>"+b.nome+"</strong><span>Esplora →</span>";btn.setAttribute("aria-pressed","false");btn.onclick=function(){battaglie.value=i;mostraBattaglia();syncPicker();};picker.appendChild(btn);});
  battaglie.after(picker); battaglie.classList.add("accessible-select");
  function syncPicker(){Array.from(picker.children).forEach(function(b,i){b.setAttribute("aria-pressed",String(battaglie.value!==""&&Number(battaglie.value)===i));});}
  battaglie.onchange=function(){mostraBattaglia();syncPicker();};
  mostraBattaglia();
  var overview=document.createElement("div");overview.className="cap-overview";overview.innerHTML='<article><p class="eyebrow">IL CONTESTO</p><h3>Il fronte italiano nel 1917</h3><p>Le precedenti battaglie dell’Isonzo avevano logorato l’esercito italiano. La disfatta mise in evidenza problemi di coordinamento, comunicazione e organizzazione, con conseguenze profonde per soldati e popolazione civile.</p></article><article><p class="eyebrow">I COMANDANTI</p><h3>Gli schieramenti</h3><p>Italia: '+cap.eserciti.italia.comandante_supremo+' · '+cap.eserciti.italia.comandante_seconda_armata+'</p><p>Forze austro-tedesche: '+cap.eserciti.austro_tedeschi.comandante_14_armata+' · '+cap.eserciti.austro_tedeschi.comandante_austro_ungarico+'</p></article>';el("eventi").before(overview);
  var eventi = '<label for="evento">Seleziona un periodo</label><select id="evento"></select><div id="eventoDettaglio"></div>';
  el("eventi").innerHTML = eventi;
  for (var i = 0; i < cap.cronologia_movimenti.length; i++) el("evento").add(new Option(cap.cronologia_movimenti[i].data, i));
  function mostraEvento() {
    var e = cap.cronologia_movimenti[el("evento").value];
    el("eventoDettaglio").innerHTML = '<article><p class="eyebrow">CAPITOLO '+(Number(el("evento").value)+1)+' / '+cap.cronologia_movimenti.length+'</p><h3>'+e.data+'</h3><p class="event-place">'+e.luogo+'</p><div class="event-grid"><div><h4>Movimento</h4><p>'+e.movimento+'</p></div><div><h4>Evento</h4><p>'+e.azione+'</p></div><div><h4>Conseguenze</h4><p>'+e.risultato+'</p></div></div></article>';
  }
  el("evento").onchange = mostraEvento;
  mostraEvento();
  var timeline=document.createElement("div");
  timeline.className="timeline-strip";
  for(var i=0;i<cap.cronologia_movimenti.length;i++){
    var pulsante=document.createElement("button");
    pulsante.textContent=cap.cronologia_movimenti[i].data;
    pulsante.dataset.indice=i;
    pulsante.onclick=function(){el("evento").value=this.dataset.indice;mostraEvento();aggiornaTimeline();};
    timeline.appendChild(pulsante);
  }
  el("eventi").prepend(timeline); el("evento").classList.add("accessible-select"); el("eventi").querySelector("label").classList.add("accessible-select");
  function aggiornaTimeline(){for(var i=0;i<timeline.children.length;i++){timeline.children[i].setAttribute("aria-pressed",String(i==Number(el("evento").value)));}}
  el("evento").onchange=function(){mostraEvento();aggiornaTimeline();};
  aggiornaTimeline();

  var geo=cap.geografia;
  el("mappe").innerHTML='<div class="geo-explorer"><h3>Atlante dei luoghi</h3><p>Esplora la geografia del fronte italiano.</p><div class="geo-tabs" role="group" aria-label="Categoria geografica"></div><div id="atlante" class="geo-grid"></div></div>';
  var categorie={fiumi:"Fiumi",valli:"Valli",montagne:"Montagne",localita:"Località"};
  function mostraGeografia(k){
    el("atlante").replaceChildren();
    el("mappe").querySelectorAll(".geo-tabs button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.category===k));});
    geo[k].forEach(function(nome){var link=document.createElement("a");link.className="geo-card";link.href="https://www.openstreetmap.org/search?query="+encodeURIComponent(nome);link.target="_blank";link.rel="noopener noreferrer";var title=document.createElement("strong");title.textContent=nome;var label=document.createElement("span");label.textContent="Esplora la mappa ↗";link.append(title,label);el("atlante").appendChild(link);});
  }
  Object.keys(categorie).forEach(function(k){var b=document.createElement("button");b.type="button";b.dataset.category=k;b.textContent=categorie[k];b.onclick=function(){mostraGeografia(k);};el("mappe").querySelector(".geo-tabs").appendChild(b);});
  mostraGeografia("fiumi");
  var lettore = document.createElement("article");
  lettore.innerHTML = '<h3>Le fasi della battaglia</h3><p>Sequenza cronologica tratta dai documenti del docente.</p><div id="faseStorica" aria-live="polite"></div><button id="fasePrima">Indietro</button> <button id="faseDopo">Avanti</button> <button id="fasePlay">Riproduci</button>';
  el("mappe").prepend(lettore); var faseMap=document.createElement("iframe");faseMap.className="map-frame phase-map";faseMap.title="Geografia indicativa della fase storica";faseMap.loading="lazy";el("faseStorica").after(faseMap);
  var fase = 0, timer = null;
  function mostraFase() {
    var e = cap.cronologia_movimenti[fase]; var luoghi={"caporetto":[46.247,13.579],"plezzo":[46.338,13.553],"tolmino":[46.185,13.733],"udine":[46.061,13.235],"tagliamento":[46.01,12.95],"piave":[45.83,12.25],"cividale":[46.094,13.429],"isonzo":[46.18,13.73]};var nome=e.luogo.toLowerCase(), punto=Object.keys(luoghi).find(function(k){return nome.includes(k);});var p=punto?luoghi[punto]:[46.05,13.1];faseMap.src="https://www.openstreetmap.org/export/embed.html?bbox="+[p[1]-.45,p[0]-.25,p[1]+.45,p[0]+.25].join("%2C")+"&layer=mapnik";
    el("faseStorica").innerHTML = '<p class="eyebrow">FASE '+(fase+1)+' / '+cap.cronologia_movimenti.length+'</p><h3>'+e.data+'</h3><p>'+e.luogo+'</p><p>'+e.risultato+'</p><div class="bar"><span style="width:'+((fase+1)/cap.cronologia_movimenti.length*100)+'%"></span></div><p><a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/search?query='+encodeURIComponent(e.luogo)+'">Esplora la località</a></p>';
  }
  function avanti() { fase=(fase+1)%cap.cronologia_movimenti.length; mostraFase(); }
  el("fasePrima").onclick=function(){fase=(fase+cap.cronologia_movimenti.length-1)%cap.cronologia_movimenti.length;mostraFase();};
  el("faseDopo").onclick=avanti;
  el("fasePlay").onclick=function(){if(timer){clearInterval(timer);timer=null;this.textContent="Riproduci";}else{timer=setInterval(avanti,4000);this.textContent="Pausa";}};
  mostraFase();
  el("conseguenze").innerHTML = '<article><h3>Conseguenze di Caporetto</h3><ul><li>' + cap.conseguenze.join("</li><li>") + '</li></ul></article>';
  el("totali").innerHTML = '<h3>Statistiche generali della Grande Guerra</h3>' + griglia(stats.statistiche_generali);
  for (var i = 0; i < stats.paesi.length; i++) el("paese").add(new Option(stats.paesi[i].nome, i));
  function mostraPaese() {
    var p = stats.paesi[el("paese").value];
    var html = '<article><h3>' + flag(p.nome) + p.nome + '</h3><p>' + p.alleanza + '</p><span class="metric">' + numero(p.soldati_mobilitati) + '</span>Soldati mobilitati';
    var chiavi = ["morti", "feriti", "prigionieri_dispersi"];
    for (var i = 0; i < chiavi.length; i++) {
      var k = chiavi[i];
      var percentuale = p[k] / p.soldati_mobilitati * 100;
      html += '<p>' + titolo(k) + ': ' + numero(p[k]) + ' (' + percentuale.toFixed(1) + '%)</p><div class="bar"><span style="width:' + percentuale + '%"></span></div>';
    }
    el("numeri").innerHTML = html + '</article>';
  }
  el("paese").value = 3;
  el("paese").onchange = mostraPaese;
  mostraPaese();
  var confronto = document.createElement("article");
  confronto.innerHTML = '<h3>Confronta due nazioni</h3><label for="paeseB">Seconda nazione</label><select id="paeseB"></select><div id="tabellaConfronto"></div>';
  el("numeri").after(confronto);
  for (var i = 0; i < stats.paesi.length; i++) el("paeseB").add(new Option(stats.paesi[i].nome,i));
  function confronta() {
    var a = stats.paesi[el("paese").value];
    var b = stats.paesi[el("paeseB").value];
    var html = '<div style="overflow-x:auto"><table><thead><tr><th>Indicatore</th><th>'+flag(a.nome)+a.nome+'</th><th>'+flag(b.nome)+b.nome+'</th></tr></thead><tbody>';
    var campi = ["soldati_mobilitati","morti","feriti","prigionieri_dispersi"];
    for (var i=0;i<campi.length;i++) {
      var k=campi[i];
      html += '<tr><th>'+titolo(k)+'</th><td>'+numero(a[k])+(k==='soldati_mobilitati'?'':' · '+(a[k]/a.soldati_mobilitati*100).toFixed(1)+'%')+'</td><td>'+numero(b[k])+(k==='soldati_mobilitati'?'':' · '+(b[k]/b.soldati_mobilitati*100).toFixed(1)+'%')+'</td></tr>';
    }
    el("tabellaConfronto").innerHTML=html+'</tbody></table></div>'+campi.map(function(k){var max=Math.max(a[k],b[k],1);return '<div class="compare-pair"><h4>'+titolo(k)+'</h4><p>'+a.nome+' · '+numero(a[k])+'</p><div class="bar"><span style="width:'+(a[k]/max*100)+'%"></span></div><p>'+b.nome+' · '+numero(b[k])+'</p><div class="bar second-bar"><span style="width:'+(b[k]/max*100)+'%"></span></div></div>';}).join('');
  }
  el("paeseB").onchange=confronta;
  el("paese").onchange=function(){mostraPaese();confronta();};
  confronta();

  el("perdite").innerHTML = '<h3>Perdite italiane a Caporetto</h3>' + griglia(cap.perdite_italiane) + '<p>' + cap.perdite_italiane.nota + '</p><h3>Perdite materiali</h3>' + griglia(cap.perdite_materiali) + '<p>' + cap.perdite_materiali.nota + '</p>';
}).catch(function(errore) {
  el("riepilogo").textContent = "Impossibile caricare i dati: " + errore.message;
});

var domande = [
["In quale anno iniziò la Grande Guerra?",["1914","1915","1917"],0],
["Quando entrò in guerra l'Italia?",["1914","1915","1918"],1],
["Quale evento fu la causa immediata del conflitto?",["Trattato di Versailles","Assassinio di Francesco Ferdinando","Caduta dell'impero ottomano"],1],
["Quale conseguenza politica e militare seguì Caporetto?",["L’Italia uscì dalla guerra","Il comando italiano fu riorganizzato","L’Italia cambiò alleanza"],1],
["Chi sostituì Cadorna?",["Armando Diaz","Luigi Capello","Woodrow Wilson"],0],
["Quale fiume è associato alla nuova difesa italiana?",["Po","Tevere","Piave"],2],
["Quale trattato fu firmato nel 1919?",["Versailles","Roma","Londra"],0],
["Quale impero scomparve dopo la guerra?",["Austro-ungarico","Britannico","Giapponese"],0],
["Perché la guerra di trincea favorì il logoramento?",["La difesa rendeva difficili le avanzate","Le offensive erano sempre rapide","I rifornimenti erano inutili"],0],
["Quale articolo della Costituzione ripudia la guerra?",["Articolo 1","Articolo 11","Articolo 21"],1]
];
function preparaQuiz() {
  var area = el("quizDomande");
  area.innerHTML = "";
  for (var i = 0; i < domande.length; i++) {
    var gruppo = document.createElement("fieldset");
    var legenda = document.createElement("h3");
    legenda.className = "quiz-question";
    legenda.id = "quiz-question-" + i;
    gruppo.setAttribute("aria-labelledby", legenda.id);
    legenda.textContent = (i + 1) + ". " + domande[i][0];
    gruppo.appendChild(legenda);
    for (var j = 0; j < domande[i][1].length; j++) {
      var label = document.createElement("label");
      var radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "domanda" + i;
      radio.value = j;
      label.appendChild(radio);
      label.appendChild(document.createTextNode(" " + domande[i][1][j]));
      gruppo.appendChild(label);
    }
    area.appendChild(gruppo);
  }
  el("quizEsito").textContent = ""; el("quizEsito").classList.remove("quiz-result");
}
if (el("quizDomande")) {
  preparaQuiz();
  el("quizVerifica").onclick = function() {
    var punti = 0;
    var risposte = 0;
    for (var i = 0; i < domande.length; i++) {
      var scelta = document.querySelector('input[name="domanda' + i + '"]:checked');
      if (scelta) {
        risposte++;
        if (Number(scelta.value) == domande[i][2]) punti++;
      }
    }
    if (risposte < domande.length) {
      el("quizEsito").textContent = "Rispondi a tutte le domande prima di verificare.";
      return;
    }
    var percent=Math.round(punti/domande.length*100);
    el("quizEsito").classList.add("quiz-result");
    el("quizEsito").innerHTML='<span class="eyebrow">QUIZ COMPLETATO</span><span class="score-ring" style="--score:'+percent+'%"><strong>'+percent+'%</strong></span><strong class="score-title">'+(punti>=8?"Ottima preparazione":punti>=6?"Buona preparazione":"Ripassa i capitoli")+'</strong><span class="score-count"><span>'+punti+' corrette</span><span>'+(domande.length-punti)+' errate</span></span>';
    var gruppi = el("quizDomande").querySelectorAll("fieldset");
    for (var i = 0; i < domande.length; i++) {
      var precedente = gruppi[i].querySelector(".correzione");
      if (precedente) precedente.remove();
      var nota = document.createElement("p");
      nota.className = "correzione";
      nota.textContent = "Risposta corretta: " + domande[i][1][domande[i][2]];
      gruppi[i].appendChild(nota);
    }
  };
  el("quizReset").onclick = preparaQuiz;
}

(function(){
 var sections=document.querySelectorAll("main section[id]");
 var rail=document.createElement("nav");rail.className="chapter-rail";rail.setAttribute("aria-label","Capitoli");
 sections.forEach(function(section,i){var a=document.createElement("a");a.href="#"+section.id;a.textContent=String(i+1).padStart(2,"0");a.title=section.querySelector("h2").textContent;a.setAttribute("aria-label",a.title);rail.appendChild(a);});
 document.body.appendChild(rail);
 if("IntersectionObserver" in window){
 var observer=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("arrived");rail.querySelectorAll("a").forEach(function(a){a.classList.toggle("active",a.hash==="#"+e.target.id);});}});},{rootMargin:"-15% 0px -45% 0px"});
 sections.forEach(function(s){observer.observe(s);});
 }
 var area=el("quizDomande"), current=0;
 var controls=document.createElement("div");controls.className="quiz-navigation";controls.innerHTML='<button id="quizPrev" type="button">← Indietro</button><span id="quizProgress" aria-live="polite"></span><button id="quizNext" type="button">Avanti →</button>';
 area.after(controls);
 function show(){var cards=area.querySelectorAll("fieldset");cards.forEach(function(c,i){c.hidden=i!==current;});el("quizProgress").innerHTML="Domanda "+(current+1)+" / "+cards.length+'<div class="bar"><span style="width:'+((current+1)/cards.length*100)+'%"></span></div>';el("quizPrev").disabled=current===0;el("quizNext").disabled=current===cards.length-1;var completo=area.querySelectorAll("input:checked").length===cards.length;el("quizVerifica").hidden=!completo;el("quizVerifica").textContent="Visualizza risultato →";el("quizNext").hidden=completo;}
 area.addEventListener("change",function(){show();});
 el("quizPrev").onclick=function(){current--;show();};el("quizNext").onclick=function(){current++;show();};
 el("quizReset").addEventListener("click",function(){current=0;show();});
 el("quizVerifica").addEventListener("click",function(){if(area.querySelectorAll("input:checked").length===domande.length){area.querySelectorAll("fieldset").forEach(function(c){c.hidden=true;});controls.hidden=true;el("quizVerifica").hidden=true;el("quizEsito").after(el("quizReset"));}});
 el("quizReset").addEventListener("click",function(){controls.hidden=false;});
 show();
})();

el("quizDomande").addEventListener("change",function(e){
 var radio=e.target;
 if(radio.type!=="radio")return;
 var i=Number(radio.name.replace("domanda",""));
 var card=radio.closest("fieldset"), correct=Number(radio.value)===domande[i][2];
 var feedback=card.querySelector(".instant-feedback");
 if(!feedback){feedback=document.createElement("p");feedback.setAttribute("role","status");card.appendChild(feedback);}
 feedback.className="instant-feedback "+(correct?"is-correct":"is-wrong");
 var spiegazioni=["Il conflitto europeo iniziò nel luglio 1914.","L’Italia entrò in guerra nel maggio 1915.","L’assassinio di Sarajevo innescò la crisi diplomatica.","La disfatta portò alla riorganizzazione del comando italiano.","Diaz assunse il comando dopo la disfatta.","Il Piave divenne il simbolo della nuova difesa.","Versailles fu firmato nel 1919.","La monarchia asburgica si dissolse nel 1918.","La forza delle difese limitava le avanzate e prolungava il conflitto.","L’articolo 11 sancisce il ripudio della guerra."];feedback.textContent=(correct?"✓ Risposta corretta!":"✗ Risposta sbagliata. La risposta corretta è: "+domande[i][1][domande[i][2]]+".")+" "+spiegazioni[i];
 card.querySelectorAll("label").forEach(function(label){var input=label.querySelector("input");label.classList.toggle("answer-correct",Number(input.value)===domande[i][2]);label.classList.toggle("answer-wrong",input.checked&&!correct);input.disabled=true;});
});

(function(){var b=document.createElement("a");b.className="back-top";b.href="#inizio";b.textContent="↑";b.setAttribute("aria-label","Torna all’inizio");document.body.appendChild(b);window.addEventListener("scroll",function(){b.classList.toggle("visible",window.scrollY>900);var active="";document.querySelectorAll("main section[id]").forEach(function(s){if(s.getBoundingClientRect().top<180)active=s.id;});document.querySelectorAll("header nav a").forEach(function(a){a.classList.toggle("current",a.hash==="#"+active);});},{passive:true});})();
