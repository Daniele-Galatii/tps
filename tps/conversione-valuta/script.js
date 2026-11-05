var valute = ["EUR"];
var cambi = [1];

function caricaCambi() {
    var richiesta = new XMLHttpRequest();

    richiesta.onreadystatechange = function() {
        if (richiesta.readyState == 4) {
            if (richiesta.status == 200 && richiesta.responseXML != null) {
                leggiCambi(richiesta.responseXML);
            } else {
                document.getElementById("stato").textContent =
                    "Impossibile caricare i cambi. Apri la pagina da un server PHP e riprova.";
            }
        }
    };

    // Il PHP recupera il file BCE evitando il blocco tra domini diversi.
    richiesta.open("GET", "cambi.php", true);
    richiesta.send();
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

    // Ogni tasso indica quante unita della valuta valgono un euro.
    // Prima si converte in euro, poi nella valuta di arrivo.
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
