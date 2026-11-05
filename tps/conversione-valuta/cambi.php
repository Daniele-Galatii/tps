<?php
// L'indirizzo e fisso: il file recupera solo i cambi ufficiali della BCE.
$url = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
$opzioni = stream_context_create(array(
    "http" => array("timeout" => 15)
));
$xml = @file_get_contents($url, false, $opzioni);

if ($xml === false) {
    http_response_code(502);
    header("Content-Type: text/plain; charset=UTF-8");
    echo "Impossibile recuperare il file XML della BCE.";
    exit;
}

header("Content-Type: application/xml; charset=UTF-8");
echo $xml;
