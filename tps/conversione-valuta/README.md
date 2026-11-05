# Conversione valuta - XML

Applicazione che legge il file XML della Banca Centrale Europea e converte un importo tra due valute. L'euro viene aggiunto con tasso 1, perche i tassi BCE sono espressi rispetto all'euro.

## Avvio

Caricare l'intera cartella su un server con PHP, oppure aprire un terminale nella cartella ed eseguire:

```sh
php -S localhost:8000
```

Aprire http://localhost:8000 nel browser. Servono una connessione a Internet e l'opzione PHP `allow_url_fopen` attiva con supporto HTTPS. GitHub conserva il codice; GitHub Pages non esegue PHP. Il doppio clic su index.html non basta.

## File e funzionamento

- `index.html`: form con importo e due valute, risultato in HTML.
- `script.js`: usa XMLHttpRequest e onreadystatechange per ricevere il documento tramite responseXML. Un ciclo for legge gli elementi Cube e gli attributi time, currency e rate con getAttribute. Le valute riempiono i due menu.
- `cambi.php`: scarica dall'indirizzo fisso BCE il documento XML e lo restituisce al browser. Il passaggio sul server evita il problema CORS della lettura diretta da un altro dominio. Se il recupero fallisce restituisce un errore HTTP 502.
- `style.css`: formattazione della pagina.

La formula e:

```text
euro = quantita / tassoPartenza
risultato = euro * tassoArrivo
```

Esempio didattico con tassi inventati: se USD vale 1,20 e CHF vale 0,90 rispetto a un euro, 120 USD diventano 100 EUR e quindi 90 CHF. Il programma usa invece i tassi letti dal documento BCE e ne mostra la data. Il risultato viene arrotondato ai centesimi con Math.round.

## Materiali

- https://ppetrozzi.github.io/lavori/xml/Introduzione_xml.pdf
- https://www.w3schools.com/xml/default.asp
- https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml
