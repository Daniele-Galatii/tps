var valute = ["EUR"];
var cambi = [1];

function caricaCambi() {
    var url = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
    scarica("cambi.xml", false);
}

function scarica(url, diretto) {
    var richiesta = new XMLHttpRequest();
    richiesta.open("GET", url, true);
    richiesta.timeout = 10000;
    richiesta.onload = function() {
        if (richiesta.status == 200) {
            var xml = new DOMParser().parseFromString(richiesta.responseText, "text/xml");
            if (xml.getElementsByTagName("Cube").length > 0) {
                leggiCambi(xml);
                return;
            }
        }
        errore(diretto);
    };
    richiesta.onerror = function() { errore(diretto); };
    richiesta.ontimeout = function() { errore(diretto); };
    richiesta.send();
}

function errore(diretto) {
    if (diretto) {
        scarica("https://api.allorigins.win/raw?url=" + encodeURIComponent("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml"), false);
    } else {
        document.getElementById("stato").textContent = "Impossibile caricare i cambi BCE. Ricarica la pagina per riprovare.";
    }
}

function leggiCambi(xml) {
    var nodi = xml.getElementsByTagName("Cube");
    var data = "";
    valute = ["EUR"];
    cambi = [1];

    for (var i = 0; i < nodi.length; i++) {
        if (nodi[i].getAttribute("time") != null) {
            data = nodi[i].getAttribute("time");
        }

        if (nodi[i].getAttribute("currency") != null) {
            var cambio = Number(nodi[i].getAttribute("rate"));
            if (isFinite(cambio) && cambio > 0) {
                valute.push(nodi[i].getAttribute("currency"));
                cambi.push(cambio);
            }
        }
    }

    if (valute.length == 1 || data == "") {
        document.getElementById("stato").textContent = "Il file XML non contiene cambi validi.";
        return;
    }

    var partenza = document.getElementById("partenza");
    var arrivo = document.getElementById("arrivo");
    partenza.innerHTML = "";
    arrivo.innerHTML = "";

    for (var i = 0; i < valute.length; i++) {
        var opzionePartenza = document.createElement("option");
        opzionePartenza.value = i;
        opzionePartenza.textContent = valute[i];
        partenza.appendChild(opzionePartenza);

        var opzioneArrivo = document.createElement("option");
        opzioneArrivo.value = i;
        opzioneArrivo.textContent = valute[i];
        arrivo.appendChild(opzioneArrivo);
    }

    partenza.value = 0;
    arrivo.value = 1;
    partenza.disabled = false;
    arrivo.disabled = false;
    document.getElementById("pulsante").disabled = false;
    document.getElementById("stato").textContent = "Data dei cambi BCE: " + data;
}

function converti() {
    var testoQuantita = document.getElementById("quantita").value;
    var quantita = Number(testoQuantita);
    var partenza = Number(document.getElementById("partenza").value);
    var arrivo = Number(document.getElementById("arrivo").value);

    if (testoQuantita == "" || !isFinite(quantita) || quantita < 0) {
        document.getElementById("risultato").textContent = "Inserisci un importo valido, maggiore o uguale a zero.";
        return;
    }

    var euro = quantita / cambi[partenza];
    var risultato = euro * cambi[arrivo];

    if (!isFinite(risultato)) {
        document.getElementById("risultato").textContent = "Importo troppo grande o cambi non disponibili.";
        return;
    }

    risultato = Math.round(risultato * 100) / 100;
    document.getElementById("risultato").textContent =
        quantita + " " + valute[partenza] + " = " + risultato + " " + valute[arrivo];
}
