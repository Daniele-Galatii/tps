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
function titolo(s) { return s.replace(/_/g, " "); }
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
  var battaglie = el("battaglie");
  for (var i = 0; i < guerra.battaglie_principali.length; i++) {
    battaglie.add(new Option(guerra.battaglie_principali[i].nome, i));
  }
  function mostraBattaglia() {
    var b = guerra.battaglie_principali[battaglie.value];
    var date = stats.battaglie_e_date.find(function(x) { return x.nome == b.nome; });
    el("battaglia").innerHTML = '<article><h3>' + b.nome + '</h3><p>' + (date ? date.inizio + ' — ' + date.fine : b.anno) + '</p><p>' + b.luogo + ' · ' + b.risultato + '</p></article>';
  }
  battaglie.onchange = mostraBattaglia;
  mostraBattaglia();
  var eventi = '<label for="evento">Seleziona un periodo</label><select id="evento"></select><div id="eventoDettaglio"></div>';
  el("eventi").innerHTML = eventi;
  for (var i = 0; i < cap.cronologia_movimenti.length; i++) el("evento").add(new Option(cap.cronologia_movimenti[i].data, i));
  function mostraEvento() {
    var e = cap.cronologia_movimenti[el("evento").value];
    el("eventoDettaglio").innerHTML = '<article><h3>' + e.data + '</h3><p>' + e.luogo + '</p><p>' + e.risultato + '</p></article>';
  }
  el("evento").onchange = mostraEvento;
  mostraEvento();
  var geo = cap.geografia;
  el("mappe").innerHTML = '<p>Atlante geografico dei luoghi citati nei documenti. Seleziona una categoria per esplorarli.</p><label for="categoriaGeo">Categoria</label><select id="categoriaGeo"><option value="fiumi">Fiumi</option><option value="valli">Valli</option><option value="montagne">Montagne</option><option value="localita">Località</option></select><div id="atlante" class="grid"></div>';
  function mostraGeografia() {
    var luoghi = geo[el("categoriaGeo").value];
    el("atlante").innerHTML = "";
    for (var j = 0; j < luoghi.length; j++) {
      var card = document.createElement("article");
      var link = document.createElement("a");
      link.textContent = luoghi[j] + " — consulta la mappa";
      link.href = "https://www.openstreetmap.org/search?query=" + encodeURIComponent(luoghi[j]);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.appendChild(link);
      el("atlante").appendChild(card);
    }
  }
  el("categoriaGeo").onchange = mostraGeografia;
  mostraGeografia();
  el("conseguenze").innerHTML = '<article><h3>Conseguenze di Caporetto</h3><ul><li>' + cap.conseguenze.join("</li><li>") + '</li></ul></article>';
  el("totali").innerHTML = '<h3>Statistiche generali della Grande Guerra</h3>' + griglia(stats.statistiche_generali);
  for (var i = 0; i < stats.paesi.length; i++) el("paese").add(new Option(stats.paesi[i].nome, i));
  function mostraPaese() {
    var p = stats.paesi[el("paese").value];
    var html = '<article><h3>' + p.nome + '</h3><p>' + p.alleanza + '</p><span class="metric">' + numero(p.soldati_mobilitati) + '</span>Soldati mobilitati';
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
  el("perdite").innerHTML = '<h3>Perdite italiane a Caporetto</h3>' + griglia(cap.perdite_italiane) + '<p>' + cap.perdite_italiane.nota + '</p><h3>Perdite materiali</h3>' + griglia(cap.perdite_materiali) + '<p>' + cap.perdite_materiali.nota + '</p>';
}).catch(function(errore) {
  el("riepilogo").textContent = "Impossibile caricare i dati: " + errore.message;
});
