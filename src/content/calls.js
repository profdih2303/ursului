// Gespräche ganz ohne Internet. Pro Schritt: ask = Varianten der Frage, on = [Muster, Antworten...],
// help = Beispielantworten [rumänisch, deutsch], any = jede Antwort zählt.
// Muster laufen über Text ohne Akzente und Satzzeichen. Passt nichts, lenkt die Figur zurück (back).
const s = (ask, on, help, any) => ({ ask, on, help, any });
export const YES = /\b(da|sigur|bine|ok|okay|desigur|normal|perfect|exact|vreau|as vrea|va rog|te rog|hai|merge|buna|bun)\b/;
export const NO = /\b(nu|fara|nimic|atat|gata|multumesc)\b/;
export const NUMB = /\b(un|una|unu|o|doi|doua|trei|patru|cinci|sase|sapte|opt|noua|zece|singur|singura|\w*sprezece|douazeci|\d+)\b/;
export const TIME = /\b(azi|astazi|maine|poimaine|luni|marti|miercuri|joi|vineri|sambata|duminica|acum|diseara|seara|dimineata|dupa|ora|saptamana|primul|\d+)\b/;
const PLACE = /\b(strada|str|bulevard\w*|hotel\w*|gara|aeroport\w*|piata|copou|palas|centru|numarul|tatarasi|nicolina|pacurari|podu|palat\w*|spital\w*|acasa|bloc\w*|scara)\b/;
export const PAY = [/\b(card\w*|telefon\w*)\b/, 'Apropiați cardul aici. A mers.', 'Puțin mai sus cu cardul. Gata.'];
export const CASH = [/\b(cash|cas|numerar|bani|suta|lei|restul|poftim|poftiti)\b/, 'Mulțumesc. Poftiți restul.', 'Aveți și mărunt? Nu-i nimic, mă descurc.'];

// Alles aus dem Fluchkurs, was in einem Streit als Konter durchgeht
export const INSULT = /\b(nesimtit\w*|prost\w*|proast\w*|hot(ule|ilor)|hoat\w*|escroc\w*|escroac\w*|mincinos\w*|mincinoas\w*|scorpi\w*|clovnule|uratule|orbule|fraier\w*|tampit\w*|idiot\w*|magar\w*|bou\w*|taran\w*|vaca|jigodi\w*|lepra|drac\w*|naib\w*|cara te|valea|dispari|sictir|pul[ai]\w*|fut\w*|pizd\w*|curv\w*|cur|cacat\w*|rahat|ma ta|ma tii|ma sii|gura|ciocu\w*|fleanca|baga mi|bag picioarele|rupe|lua te ar|trasni te ar|manca te ar|focul|labar\w*|labagi\w*|muie|sug[ei]?|pis|cac|cacacios\w*|imputit\w*|mortii|bubui|muist\w*|nenorocit\w*|cretin\w*|imbecil\w*)\b/;

export const CALLS = [
  { id: 'restaurant', title: 'Im Restaurant', de: 'Bestell dir etwas zu essen', who: 'Chelner', v: 'M1',
    open: ['Bună ziua, bine ați venit.', 'Bună seara, poftiți.', 'Bună ziua! Gata, sunt la dumneavoastră.'],
    back: ['Da, dar eu tot trebuie să iau comanda.', 'Nu vă supărați, am și alte mese.', 'Bine, bine. Să revenim la masă.', 'Cu asta nu vă pot ajuta aici.'],
    end: ['Mulțumim, o zi bună.', 'Vă mai așteptăm. La revedere.', 'Mulțumesc. Seară bună.'],
    steps: [
      s(['Câte persoane sunteți?', 'O masă pentru câți?', 'Aveți rezervare sau câți sunteți?'], [[/\b(singur|singura|o persoana|unu|una)\b/, 'Singur, am înțeles. Masa de la geam e liberă.', 'Bun, o masă mică. Pe aici.'], [/rezervare/, 'O văd în caiet. Luați loc.'], [NUMB, 'Perfect. Pe aici, vă rog.', 'Se rezolvă. Luați loc aici.']], [['Suntem doi.', 'Wir sind zu zweit.'], ['O masă pentru patru, vă rog.', 'Einen Tisch für vier, bitte.']]),
      s(['Ce vă aduc de băut?', 'Începem cu ceva de băut?', 'De băut ce doriți?'], [[/\b(bere|beri)\b/, 'Blondă, da? E rece.', 'Bere, am notat.'], [/\bvin\b/, 'Avem un Cotnari bun. Aduc un pahar.', 'Vin, sigur.'], [/\bapa\b/, 'O apă, am notat.', 'Apă, sigur.'], [/\b(cafea|ceai|suc|limonada|cola)\b/, 'Notat. Vine imediat.', 'Da, avem.'], [NO, 'Nimic? Bine, trecem la mâncare.']], [['O bere, vă rog.', 'Ein Bier, bitte.'], ['O apă plată și o limonadă.', 'Ein stilles Wasser und eine Limonade.']]),
      s(['Și de mâncare?', 'V-ați hotărât ce mâncați?', 'Ce vă aduc de mâncare?'], [[/\b(ciorba|supa)\b/, 'Ciorba de burtă s-a terminat. Mai am de perișoare, e bună și aia.', 'Ciorbă, da. Cu ardei și smântână.'], [/\bsarmal\w*/, 'Sarmale cu mămăliguță. Durează vreo zece minute.'], [/\brecomanda\w*/, 'Sarmalele sunt bune azi. Vă aduc o porție.', 'Eu aș lua friptura. O pun la grătar.'], [/\b(mici|mititei|gratar|friptura|snitel|carne|pui|porc|vita)\b/, 'De la grătar, bun. Durează un sfert de oră.', 'Se face imediat.'], [/\b(peste|pizza|paste|salata|cartofi|mamaliga|meniul)\b/, 'Am notat. E proaspăt de azi.', 'Asta merge repede la bucătărie.']], [['Aș vrea o ciorbă și niște sarmale.', 'Ich hätte gern eine Ciorbă und Sarmale.'], ['Ce îmi recomandați?', 'Was empfehlen Sie mir?']]),
      s(['Pâine doriți?', 'Vă aduc și pâine cu zacuscă?', 'Vreți și o salată lângă?'], [[NO, 'Fără, am înțeles.', 'Bine, atunci nu.'], [YES, 'Aduc acum.', 'Bun, vine.']], [['Da, vă rog.', 'Ja, bitte.'], ['Nu, e destul.', 'Nein, das reicht.']]),
      s(['E totul în regulă? Mai doriți ceva?', 'Mai doriți ceva? Un desert?', 'Vă mai aduc ceva? Avem papanași.'], [[/\b(papanasi|desert|prajitura|placinta|inghetata|clatite)\b/, 'O porție de papanași. Sunt mari, să știți.', 'Desertul vine în cinci minute.'], [/\b(nota|plat\w*)\b/, 'Sigur, aduc nota.'], [/\b(rece|sarat\w*|lipseste|prost|problema)\b/, 'Îmi cer scuze. O iau înapoi și aduc alta.'], [NO, 'Bun, atunci aduc nota.'], [YES, 'Bine, vine.']], [['Nota, vă rog.', 'Die Rechnung, bitte.'], ['Supa e cam rece.', 'Die Suppe ist etwas kalt.']]),
      s(['Plătiți cash sau cu cardul?', 'Card sau numerar?', 'Nota e optzeci și șapte de lei. Cum plătiți?'], [PAY, CASH], [['Cu cardul, vă rog.', 'Mit Karte, bitte.'], ['Cash. Păstrați restul.', 'Bar. Behalten Sie den Rest.']]),
    ] },
  { id: 'casa', title: 'An der Kasse', de: 'Supermarkt, hinter dir eine Schlange', who: 'Casieră', v: 'F5',
    open: ['Bună ziua.', 'Bună. Puneți tot pe bandă, vă rog.', 'Următorul, vă rog.'],
    back: ['E coadă în spate, vă rog.', 'Da, da. Deci, ce am întrebat?', 'Nu știu ce să zic. Eu am casa aici.', 'Vorbim altă dată, acum plătim.'],
    end: ['O zi bună. Următorul!', 'La revedere.', 'Mulțumesc, zi faină.'],
    steps: [
      s(['Aveți card de fidelitate?', 'Cardul magazinului îl aveți?'], [[NO, 'Nu-i problemă.', 'Bine, mergem fără.'], [/\b(da|imediat|am|uitati|poftiti)\b/, 'Scanați aici. Bun.', 'Perfect, l-a citit.']], [['Nu, nu am.', 'Nein, habe ich nicht.'], ['Da, imediat.', 'Ja, sofort.']]),
      s(['Vreți o pungă?', 'Doriți sacoșă? Mică sau mare?', 'Pungă vă trebuie?'], [[/\b(mare|mica|doua|una|unu)\b/, 'Bun, o pun la socoteală.', 'Poftiți.'], [NO, 'Bine.', 'Aveți a dumneavoastră, perfect.'], [YES, 'Un leu în plus.']], [['Una mare, vă rog.', 'Eine grosse, bitte.'], ['Nu, am eu una.', 'Nein, ich habe eine.']]),
      s(['Roșiile nu sunt cântărite. Mergeți să le cântăriți sau le lăsăm?', 'La pâine nu merge codul. Știți cât costa?', 'Iaurtul ăsta e la ofertă, două la preț de unul. Mai luați unul?'], [], [['Le lăsăm, nu-i nimic.', 'Wir lassen sie, macht nichts.'], ['Cred că era cinci lei.', 'Ich glaube, es waren fünf Lei.'], ['Da, mai iau unul.', 'Ja, ich nehme noch eins.']], ['Am înțeles.', 'Bine, așa facem.', 'În regulă.']),
      s(['Patruzeci și trei de lei. Card sau cash?', 'Șaizeci și opt de lei. Cum plătiți?', 'Nouăzeci și doi de lei, vă rog. Cu cardul?'], [PAY, CASH, [YES, 'Apropiați cardul.']], [['Cu cardul.', 'Mit Karte.'], ['Cash, am o sută.', 'Bar, ich habe einen Hunderter.']]),
      s(['Vreți bonul?', 'Bonul vi-l dau?'], [[NO, 'Bine.'], [YES, 'Poftiți.', 'E în pungă.']], [['Da, vă rog.', 'Ja, bitte.'], ['Nu e nevoie.', 'Nicht nötig.']]),
    ] },
  { id: 'taxi', title: 'Taxi bestellen', de: 'Du rufst die Zentrale an', who: 'Dispecerat', v: 'F5', phone: true,
    open: ['Alo, taxi, bună ziua.', 'Dispecerat, bună seara.', 'Alo, vă ascult.'],
    back: ['Eu trimit taxiuri. Atât.', 'Se întrerupe. Mai spuneți o dată.', 'Am trei linii în așteptare. Pe scurt, vă rog.', 'Asta nu știu. Comanda, vă rog.'],
    end: ['Vine o Dacie albă, numărul douăzeci și patru. La revedere.', 'Gata, vă sună șoferul când ajunge.', 'Mașina e pe drum. O zi bună.'],
    steps: [
      s(['De unde vă luăm?', 'Care e adresa?', 'Unde trimit mașina?'], [[PLACE, 'Știu unde e.', 'Am găsit pe hartă.']], [['De la gară, vă rog.', 'Vom Bahnhof, bitte.'], ['Strada Lăpușneanu, numărul zece.', 'Strada Lăpușneanu, Nummer zehn.']]),
      s(['Și unde mergeți?', 'Destinația?', 'Până unde mergeți?'], [[PLACE, 'Bun, vreo douăzeci și cinci de lei.', 'Am notat. La ora asta e aglomerat.']], [['La aeroport.', 'Zum Flughafen.'], ['În Copou, la grădină.', 'In den Copou, zum Park.']]),
      s(['Când vă trebuie mașina?', 'Pentru acum sau mai târziu?'], [[/\b(acum|imediat|repede|urgent)\b/, 'Cea mai apropiată e la opt minute.', 'În cinci minute e acolo.'], [TIME, 'Am programat-o.', 'Se face, la ora aia.']], [['Acum, dacă se poate.', 'Jetzt, wenn es geht.'], ['Mâine dimineață la șapte.', 'Morgen früh um sieben.']]),
      s(['Câte persoane? Aveți bagaje?', 'Câți sunteți și aveți valize?'], [[/\bfara\b/, 'Bun, atunci vine una mică.'], [/\b(bagaj\w*|valiz\w*|geant\w*)\b/, 'Trimit una cu portbagaj mare.'], [NUMB, 'Încăpeți, e în regulă.'], [NO, 'Bun, fără bagaje.']], [['Două persoane și o valiză.', 'Zwei Personen und ein Koffer.'], ['Sunt singur, fără bagaje.', 'Ich bin allein, ohne Gepäck.']]),
      s(['Pe ce nume?', 'Numele dumneavoastră?'], [], [['Pe numele Popescu.', 'Auf den Namen Popescu.']], ['Am notat.', 'Mulțumesc.']),
    ] },
  { id: 'farmacie', title: 'In der Apotheke', de: 'Du brauchst etwas gegen Beschwerden', who: 'Farmacistă', v: 'F2',
    open: ['Bună ziua.', 'Poftiți, vă rog.', 'Bună ziua, cine urmează?'],
    back: ['Înțeleg, dar eu trebuie să știu ce vă dau.', 'Să ne întoarcem la medicament.', 'Cu asta nu vă pot ajuta aici.'],
    end: ['Sănătate!', 'Poftiți. Însănătoșire grabnică.', 'Multă sănătate. La revedere.'],
    steps: [
      s(['Ce vă supără?', 'Ce simptome aveți?', 'Pentru ce vă trebuie?'], [[/\bcap\w*/, 'Durere de cap. Am ceva care își face efectul repede.'], [/\b(gat\w*|tus\w*|raceala|racit\w*|nas\w*|febra)\b/, 'Da, acum e plin de răceli.', 'Răceală, deci.'], [/\b(burta|stomac\w*|greata|diaree)\b/, 'Stomacul. Poate ați mâncat ceva greu.'], [/\b(doare|dor|durere|spate\w*|picior\w*|dinte\w*|masea\w*|alergi\w*|reteta|pastil\w*)\b/, 'Am înțeles.', 'Vedem ce avem.']], [['Mă doare gâtul.', 'Ich habe Halsweh.'], ['Am febră și tușesc.', 'Ich habe Fieber und huste.']]),
      s(['De când aveți?', 'De cât timp?'], [[/\b(ieri|alaltaieri|azi|astazi|aseara|zile|zi|saptamana|luni|marti|dimineata|doua|trei)\b/, 'Bun, nu e de mult.', 'Dacă nu trece în trei zile, mergeți la medic.']], [['De două zile.', 'Seit zwei Tagen.'], ['De aseară.', 'Seit gestern Abend.']]),
      s(['Sunteți alergic la ceva?', 'Luați alte medicamente?', 'Aveți alergii?'], [[NO, 'Perfect.', 'Bine, atunci e simplu.'], [/\b(da|penicilina|alergi\w*|iau|aspirina)\b/, 'Bine că mi-ați spus. Vă dau altceva.']], [['Nu, nimic.', 'Nein, nichts.'], ['Da, la penicilină.', 'Ja, auf Penicillin.']]),
      s(['Preferați pastile sau sirop?', 'Vreți pastile sau plicuri?'], [[/\b(pastil\w*|sirop\w*|plic\w*|oricare|orice|ieftin\w*)\b/, 'Luați după masă, cu multă apă.', 'Scrie pe cutie cum se iau, citiți prospectul.']], [['Pastile, vă rog.', 'Tabletten, bitte.'], ['Ce e mai ieftin?', 'Was ist billiger?']]),
      s(['Treizeci și doi de lei. Mai doriți ceva?', 'Asta e tot? Poate și niște vitamine?'], [[/\b(vitamin\w*|plasture|plasturi|servetele|crema)\b/, 'Le pun în pungă.'], [NO, 'Bine.'], [YES, 'Sigur.']], [['Nu, atât.', 'Nein, das ist alles.'], ['Și niște plasturi.', 'Und ein paar Pflaster.']]),
    ] },
  { id: 'hotel', title: 'An der Rezeption', de: 'Einchecken', who: 'Recepționer', v: 'M3',
    open: ['Bună ziua și bun venit.', 'Bună seara. Pentru cazare, da?', 'Bună ziua, vă rog.'],
    back: ['Sigur. Dar să terminăm cazarea.', 'Întrebați-mă după. Acum îmi trebuie datele.', 'Asta nu pot să vă spun. Revenim la cameră.'],
    end: ['Poftiți cheia. Ședere plăcută.', 'Noapte bună.', 'Aveți aici cartela. O seară bună.'],
    steps: [
      s(['Pe ce nume e rezervarea?', 'Aveți rezervare? Pe ce nume?'], [[/\bnu\b/, 'Nu-i problemă, mai am două camere.']], [['Pe numele Ionescu.', 'Auf den Namen Ionescu.'], ['Nu am rezervare.', 'Ich habe keine Reservation.']], ['Da, v-am găsit.', 'O secundă. Da, e aici.']),
      s(['Câte nopți stați?', 'Până când rămâneți?'], [[TIME, 'În regulă.'], [NUMB, 'Perfect.', 'Bine, am trecut.']], [['Trei nopți.', 'Drei Nächte.'], ['Până duminică.', 'Bis Sonntag.']]),
      s(['Doriți cameră la stradă sau spre curte?', 'Vreți un pat mare sau două paturi?'], [[/\b(strada|curte|linist\w*|mare|doua|pat|paturi|etaj\w*|oricare|orice)\b/, 'Camera trei sute doi, la etajul trei.', 'Se poate. Liftul e în dreapta.']], [['Spre curte, vreau liniște.', 'Zum Hof, ich will Ruhe.'], ['Un pat mare, vă rog.', 'Ein grosses Bett, bitte.']]),
      s(['Îmi dați un act de identitate, vă rog?', 'Buletinul sau pașaportul, vă rog.'], [[/\b(da|poftim|poftiti|pasaport\w*|buletin\w*|sigur|uitati|imediat|aici)\b/, 'Mulțumesc, vi-l dau imediat înapoi.', 'Elveția, aha. Mulțumesc.'], [NO, 'Fără act e greu. Arătați-mi o poză pe telefon.']], [['Poftiți pașaportul.', 'Hier ist der Pass.']]),
      s(['Micul dejun e de la șapte la zece. Îl doriți?', 'Vreți și micul dejun? E patruzeci de lei.'], [[NO, 'Cum doriți.'], [YES, 'Am bifat.', 'Bun, e la parter.']], [['Da, cu mic dejun.', 'Ja, mit Frühstück.'], ['Nu, mulțumesc.', 'Nein danke.']]),
      s(['Aveți vreo întrebare?', 'Vă mai pot ajuta cu ceva?'], [[/\b(wifi|wi|parola|internet\w*)\b/, 'Parola e pe cartela camerei.'], [/\b(parc\w*|masina)\b/, 'Parcarea e în spate, gratuită.'], [/\b(manc\w*|restaurant\w*|centru\w*)\b/, 'Centrul e la zece minute pe jos.'], [NO, 'Perfect.'], [YES, 'Dacă e ceva, sunați la recepție cu zero.']], [['Care e parola de internet?', 'Wie ist das Internet-Passwort?'], ['Nu, mulțumesc.', 'Nein danke.']]),
    ] },
  { id: 'gara', title: 'Am Billettschalter', de: 'Ein Billett im Bahnhof Iași', who: 'Casieriță', v: 'F2',
    open: ['Da, vă rog.', 'Bună ziua, spuneți.', 'Următorul la casă.'],
    back: ['Trenul pleacă, nu eu.', 'La informații întrebați asta. Eu vând bilete.', 'Mai sunt oameni la coadă.'],
    end: ['Linia doi. Drum bun.', 'Are zece minute întârziere. Călătorie plăcută.', 'Linia cinci. Repede, că pleacă.'],
    steps: [
      s(['Unde mergeți?', 'Până unde doriți bilet?'], [[/\b(bucuresti|cluj\w*|suceava|bacau|brasov|timisoara|constanta|vaslui|pascani|galati|sibiu|chisinau|piatra)\b/, 'Da, avem legătură.', 'Bun, se poate.']], [['Un bilet la București.', 'Ein Billett nach Bukarest.'], ['Vreau să merg la Suceava.', 'Ich will nach Suceava.']]),
      s(['Pentru când?', 'Azi sau mâine?', 'În ce zi?'], [[TIME, 'Bine.', 'Verific. Da, sunt locuri.']], [['Pentru mâine dimineață.', 'Für morgen früh.'], ['Acum, cu primul tren.', 'Jetzt, mit dem ersten Zug.']]),
      s(['Dus sau dus-întors?', 'Doar dus?'], [[/\b(dus|intors|intoarcere|da|nu|doar)\b/, 'Am înțeles.', 'Bine, așa fac.']], [['Dus-întors, vă rog.', 'Hin und zurück, bitte.'], ['Doar dus.', 'Nur hin.']]),
      s(['Clasa întâi sau a doua?', 'La ce clasă?'], [[/\b(intai|prima|unu|doua|doi|ieftin\w*|geam)\b/, 'Loc la geam, vagonul trei.', 'Am un loc la culoar, altceva nu mai e.']], [['Clasa a doua.', 'Zweite Klasse.'], ['Clasa întâi, la geam.', 'Erste Klasse, am Fenster.']]),
      s(['Aveți vreo reducere? Student, elev?', 'Sunteți student?'], [[/\bnu\b/, 'Atunci preț întreg.'], [/\b(da|student\w*|elev\w*|pensionar\w*)\b/, 'Îmi arătați legitimația? Mulțumesc.'], [/\bintreg\b/, 'Preț întreg, bun.']], [['Nu, preț întreg.', 'Nein, voller Preis.'], ['Da, am legitimație.', 'Ja, ich habe einen Ausweis.']]),
      s(['Nouăzeci și șase de lei. Cum plătiți?', 'O sută doisprezece lei. Card sau cash?'], [PAY, CASH], [['Cu cardul.', 'Mit Karte.'], ['Cash, poftiți.', 'Bar, bitte schön.']]),
    ] },
  { id: 'piata', title: 'Auf dem Markt', de: 'Gemüse kaufen und feilschen', who: 'Vânzător', v: 'M3',
    open: ['Poftiți la roșii, poftiți!', 'Bună ziua, ia uitați ce marfă!', 'Hai, că dau ieftin astăzi!'],
    back: ['Lasă asta. Luați ceva sau nu?', 'Povestim, povestim, și roșiile stau.', 'Eu la legume mă pricep.', 'Bine, bine, dar să vorbim de marfă.'],
    end: ['Să le mâncați sănătos!', 'Mai poftiți pe la mine!', 'Sănătate și o zi bună!'],
    steps: [
      s(['Ce să vă dau?', 'Ce vă pun?', 'Ce căutăm?'], [[/\b(rosii|castraveti|ardei|cartofi|ceapa|mere|pere|prune|struguri|capsuni|morcovi|varza|branza|miere|oua|salata|usturoi|vinete|pepene)\b/, 'Sunt de azi-dimineață, din grădină.', 'Bună alegere. Gustați.']], [['Niște roșii, vă rog.', 'Ein paar Tomaten, bitte.'], ['Aveți mere dulci?', 'Haben Sie süsse Äpfel?']]),
      s(['Cât să fie? Un kil, două?', 'Câte kilograme?'], [[/\b(jumatate|jumate)\b/, 'Numai jumate? Pun un pic peste.'], [/\b(kil\w*|kg|bucat\w*|un|unu|doua|doi|trei|patru|cinci|\d+)\b/, 'A ieșit puțin peste. Lăsăm așa.', 'Două sute de grame în plus, de la mine.']], [['Două kilograme.', 'Zwei Kilo.'], ['O jumătate de kilogram ajunge.', 'Ein halbes Kilo reicht.']]),
      s(['Doisprezece lei kilul.', 'Vă costă douăzeci de lei.', 'Cincisprezece lei, preț bun.'], [[/\b(scump\w*|mult|reducere|lasati|ieftin\w*|zece|opt|putin|negociem)\b/, 'Scump? Uitați-vă la ele! Hai, zece și batem palma.', 'Mai jos nu pot. Dar vă dau o ceapă pe deasupra.'], [YES, 'Așa da.'], [/\b(iau|luam)\b/, 'Bravo.']], [['Cam scump. Nu lăsați mai ieftin?', 'Ziemlich teuer. Geht es nicht billiger?'], ['Bine, le iau.', 'Gut, ich nehme sie.']]),
      s(['Mai luați ceva? Am și mărar proaspăt.', 'Și niște castraveți nu vreți?', 'Altceva mai punem?'], [[/\b(marar|castraveti|ceapa|patrunjel|usturoi|ardei|cartofi|mere)\b/, 'Pun și asta.', 'Trei lei în plus.'], [NO, 'Bine, atât.'], [YES, 'Le pun în aceeași pungă.']], [['Și o legătură de mărar.', 'Und einen Bund Dill.'], ['Nu, atât.', 'Nein, das ist alles.']]),
      s(['Aveți mărunt?', 'Aveți schimb? N-am să vă dau rest.'], [[/\bnu\b/, 'Nu-i bai, schimb eu la vecin.'], [/\b(da|am|poftim|poftiti|uitati|cred)\b/, 'Mulțam.', 'Exact cât trebuie.']], [['Da, poftiți.', 'Ja, bitte.'], ['Nu, am doar o sută.', 'Nein, ich habe nur einen Hunderter.']]),
    ] },
  { id: 'programare', title: 'Arzttermin abmachen', de: 'Du rufst die Praxis an', who: 'Secretară', v: 'F5', phone: true,
    open: ['Cabinetul doctor Munteanu, bună ziua.', 'Alo, policlinica, vă rog.', 'Bună ziua, recepția.'],
    back: ['Asta discutați cu domnul doctor. Eu fac programări.', 'Da. Și programarea?', 'Vă aud greu. Reiau întrebarea.'],
    end: ['Vă așteptăm. La revedere.', 'Dacă nu puteți veni, sunați din timp. O zi bună.', 'Gata, v-am trecut în agendă. La revedere.'],
    steps: [
      s(['Cu ce vă pot ajuta?', 'Spuneți, vă rog.'], [[/\b(programare|consult\w*|control\w*|doctor\w*|medic\w*|vin|veni)\b/, 'Sigur, mă uit în agendă.', 'O clipă, deschid calendarul.']], [['Aș dori o programare.', 'Ich hätte gern einen Termin.']]),
      s(['Pentru ce anume?', 'Despre ce e vorba?'], [[/\b(control\w*|doare|dor|durer\w*|reteta|analize|raceala|racit\w*|febra|spate\w*|cap\w*|tus\w*|alergi\w*|ochi\w*|dinte\w*|adeverinta)\b/, 'Am înțeles.', 'Bine, am trecut.']], [['Mă doare spatele.', 'Mir tut der Rücken weh.'], ['Pentru un control.', 'Für eine Kontrolle.']]),
      s(['Joi la zece ar merge?', 'Am liber marți la patru. E bine?', 'Primul loc e miercuri dimineață. Vă convine?'], [[/\b(nu|alta|tarziu|devreme|lucrez|munca)\b/, 'Atunci vineri la cinci, altceva nu mai am.', 'Bine, vă pun luni la opt.'], [/\b(convine|pot)\b/, 'Rămâne așa.'], [YES, 'Perfect, am notat.']], [['Da, îmi convine.', 'Ja, das passt mir.'], ['Nu pot, lucrez. Mai târziu se poate?', 'Ich kann nicht, ich arbeite. Geht es später?']]),
      s(['Numele și prenumele?', 'Pe ce nume vă trec?'], [], [['Mă numesc Andrei Pop.', 'Ich heisse Andrei Pop.']], ['Gata, am înțeles.', 'Am scris.']),
      s(['Ați mai fost la noi?', 'Sunteți la prima vizită?'], [[/\b(da|am|nu|prima|niciodata|fost)\b/, 'Bine. Veniți cu zece minute mai devreme.', 'În regulă, aduceți și un act.']], [['Nu, e prima dată.', 'Nein, es ist das erste Mal.'], ['Da, am mai fost.', 'Ja, ich war schon mal da.']]),
    ] },
  { id: 'pizza', title: 'Pizza bestellen', de: 'Lieferung am Telefon', who: 'Pizzerie', v: 'M1', phone: true,
    open: ['Pizzeria Moldova, bună seara.', 'Alo, pizzeria.', 'Bună, te ascult.'],
    back: ['Am cuptorul plin. Deci?', 'Haha, bine. Și comanda?', 'N-am înțeles. Mai zi o dată.'],
    end: ['În patruzeci de minute e gata. Poftă bună!', 'O oră, că e nebunie azi. Pa!', 'Gata, pa, poftă mare!'],
    steps: [
      s(['Ce pizza să fie?', 'Ia zi, ce îți fac?'], [[/\b(margherita|margarita|quattro|stagioni|formaggi|diavola|salam\w*|ciuperci|sunca|casei|vegetarian\w*|ton|prosciutto|ananas|pizza)\b/, 'Bun, asta se cere mult.', 'Aia iese bine azi.']], [['O margherita și una cu ciuperci.', 'Eine Margherita und eine mit Pilzen.'], ['Una cu salam.', 'Eine mit Salami.']]),
      s(['Mare sau mijlocie?', 'Ce mărime?'], [[/\b(mare|mari|medi\w*|mijloci\w*|mica|mici)\b/, 'Notat.', 'Bun, am scris.']], [['Mare.', 'Gross.'], ['Două medii.', 'Zwei mittlere.']]),
      s(['Sos vrei? Dulce, picant?', 'Îți pun și sos de usturoi?'], [[/\b(dulce|picant|iute|amandoua)\b/, 'Pun două.'], [NO, 'Fără sos.'], [YES, 'Bun, pun.']], [['Picant, te rog.', 'Scharf, bitte.'], ['Fără sos.', 'Ohne Sauce.']]),
      s(['Unde livrez?', 'Adresa?'], [[/\bridic\b/, 'Bine, vii tu după ea.'], [/\b(strada|bloc\w*|numarul|scara|apartament\w*|bulevard\w*|etaj\w*|hotel\w*|camin\w*|copou|tatarasi|centru|nicolina|pacurari|podu)\b/, 'Știu zona.', 'Am scris. Să meargă interfonul.']], [['Strada Păcurari, blocul cinci, scara B.', 'Strada Păcurari, Block fünf, Aufgang B.'], ['O ridic eu.', 'Ich hole sie ab.']]),
      s(['Cash sau card?', 'Cum plătești?'], [[/\b(card\w*|cash|numerar|bani|livrare)\b/, 'Șaptezeci și cinci de lei.', 'Perfect, șaizeci de lei.']], [['Cash, la livrare.', 'Bar, bei Lieferung.'], ['Cu cardul.', 'Mit Karte.']]),
    ] },
  { id: 'curier', title: 'Der Kurier ruft an', de: 'Er findet dich nicht', who: 'Curier', v: 'M3', phone: true,
    open: ['Alo, curierul. Am un colet pentru dumneavoastră.', 'Bună ziua, de la curierat vă sun.', 'Alo? Sunt cu pachetul, în fața blocului.'],
    back: ['Mai am treizeci de colete. Spuneți-mi repede.', 'Nu de asta am sunat. Coletul!', 'Bine, dar eu stau pe avarii aici.'],
    end: ['Gata, o zi bună!', 'Mulțam, hai, pa.', 'Bun, în două minute rezolv.'],
    steps: [
      s(['Sunteți acasă?', 'Sunteți la adresă acum?'], [[/\b(nu|serviciu|munca|plecat\w*|ajung)\b/, 'Aha. Păi trebuie să-l las undeva.'], [/\b(da|acasa|sunt|aici)\b/, 'Bun, că altfel îl duceam înapoi.']], [['Da, sunt acasă.', 'Ja, ich bin zu Hause.'], ['Nu, sunt la serviciu.', 'Nein, ich bin bei der Arbeit.']]),
      s(['Unde îl las? Interfonul nu merge.', 'Pot să-l las la un vecin sau urc?'], [[/\b(scara|etaj\w*|parter|vecin\w*|cobor|urcati|usa|lift\w*|stanga|dreapta|poarta|cutie|lasati|intrare\w*)\b/, 'Am înțeles.', 'Bine, așa fac.']], [['Scara B, etajul trei.', 'Aufgang B, dritter Stock.'], ['Lăsați-l la vecina de la parter.', 'Lassen Sie es bei der Nachbarin im Parterre.'], ['Cobor eu imediat.', 'Ich komme gleich runter.']]),
      s(['E de plată, o sută patruzeci de lei.', 'Aveți ramburs, optzeci de lei. Cash sau card?'], [[/\b(platit|deja|online)\b/, 'A, da, scrie aici achitat. Scuze.'], [/\b(card\w*|cash|numerar|bani|bine|da|am)\b/, 'Perfect.', 'Bun, pregătiți banii.']], [['Am plătit deja online.', 'Ich habe schon online bezahlt.'], ['Cu cardul se poate?', 'Geht es mit Karte?']]),
      s(['Pe cine trec la semnătură?', 'Cine semnează?'], [], [['Semnez eu.', 'Ich unterschreibe.']], ['Bine.', 'Am trecut.']),
    ] },
  { id: 'parcare', title: 'Streit um den Parkplatz', de: 'Jemand nimmt dir den Platz weg, wehr dich', who: 'Șofer', v: 'M3', fight: true,
    open: ['Ce te uiți așa? Locul e al meu.', 'Băi, tu de ce claxonezi?', 'Da, am parcat aici. Și?'],
    back: ['Ce bâigui acolo? Vorbește clar!', 'Nu schimba vorba, frate.', 'Lasă poveștile. Zi-mi în față!', 'Atât poți? Hai, mai încearcă.'],
    end: ['Bine, bine, plec. Ce nervos ești!', 'Las-o baltă. Mă mut, na!', 'Gata, frate, ia-l, nu merită.'],
    steps: [
      s(['N-ai decât să cauți alt loc.', 'Cine vine primul, parchează. Ai vreo problemă?', 'Scrie numele tău pe el?'], [[INSULT, 'Uite cine vorbește!', 'Ia uite, are gură!'], [/\b(locul|loc|eu|primul|prima|asteptam|semnalizam|mutati|muta|pleaca|da|problema)\b/, 'N-am văzut nimic.', 'Și ce dacă?']], [['Bă, nesimțitule!', 'Du unverschämter Kerl!'], ['Eu am fost primul aici!', 'Ich war zuerst hier!'], ['Mută mașina, te rog.', 'Fahr das Auto weg, bitte.']]),
      s(['Hai, cară-te, că mă grăbesc.', 'Valea, că n-am timp de tine!', 'Mai slăbește-mă, omule!'], [[INSULT, 'Vai, ce m-am speriat!', 'Pe mine mă înjuri?'], [/\b(nu|vorbeste|vorbesti|frumos|crezi|grija|pace|treaba|politia|plec)\b/, 'Ia te uită, boierul!', 'Vorbesc cum vreau.']], [['Cară-te tu!', 'Hau du ab!'], ['Du-te dracului!', 'Geh zum Teufel!'], ['Cu cine crezi că vorbești?', 'Was glaubst du, mit wem du redest?']]),
      s(['Nici să conduci nu știi, fraiere!', 'Ți-ai luat permisul la tombolă, prostule?', 'Mașina ta e bună doar de fier vechi!'], [[INSULT, 'Măi, ai ceva vocabular.', 'Asta a fost urâtă.'], [/\b(cine|intrebat|stii|zici|sanatos|prostii|campii|gura|taci|vorbesti|tu|masina|permis\w*)\b/, 'Hm. Asta a fost bună.', 'Ha! Bine zis.']], [['Taci din gură, prostule!', 'Sei still, du Dummkopf!'], ['Vorbești prostii.', 'Du redest Blödsinn.'], ['Cine te-a întrebat?', 'Wer hat dich gefragt?']]),
      s(['Și ce-mi faci dacă nu mă mut?', 'Ultima dată: ce vrei de la mine?'], [[INSULT, 'Gata, gata, nu țipa.', 'Bine, mă, am înțeles.'], [/\b(politia|chem|sun|112|lasa|merita|muta|muti|pleaca|locul|pace|poza|numarul)\b/, 'Stai așa, nu suna pe nimeni.', 'Bine, mă, nu te ambala.']], [['Te muți sau chem poliția!', 'Du fährst weg, oder ich rufe die Polizei!'], ['Las-o baltă, nu merită.', 'Lass es, das ist es nicht wert.'], ['Mută-te dracului odată!', 'Fahr endlich weg, verdammt!']]),
    ] },
];
export const callLines = (c) => [...new Set([...c.open, ...c.back, ...c.end, ...c.steps.flatMap((x) => [...x.ask, ...x.on.flatMap((o) => o.slice(1)), ...(x.any || [])])])];

// Zusätzliche Rollen für das freie KI-Gespräch
export const MORE_ROLES = [
  { id: 'r-frizer', title: 'Beim Coiffeur', role: 'un frizer din cartier care vrea să știe exact cum să tundă', open: 'Salut, ia loc. Cum te tund?' },
  { id: 'r-vama', title: 'An der Grenze', role: 'un vameș scurt la vorbă care verifică mașina și actele', open: 'Bună ziua. Actele la control. De unde veniți?' },
  { id: 'r-politie', title: 'Polizeikontrolle', role: 'un polițist rutier corect care a oprit mașina pentru viteză', open: 'Bună ziua, poliția rutieră. Știți de ce v-am oprit?' },
  { id: 'r-apartament', title: 'Wohnungsbesichtigung', role: 'un agent imobiliar care vrea să închirieze repede un apartament cu mici defecte', open: 'Bună ziua, intrați. Aici e holul. Ce vreți să vedeți întâi?' },
  { id: 'r-sala', title: 'Im Fitnessstudio', role: 'un recepționer de la sală care vinde abonamente', open: 'Salut! Abonament sau o ședință?' },
  { id: 'r-retur', title: 'Etwas umtauschen', role: 'o vânzătoare de haine care nu acceptă ușor un retur', open: 'Bună ziua. Bonul îl aveți?' },
  { id: 'r-telefon', title: 'Handyvertrag', role: 'un agent de la telefonie mobilă care citește oferte', open: 'Bună ziua, aveți cartelă sau abonament la noi?' },
  { id: 'r-vecin', title: 'Lärm im Block', role: 'un vecin de la etajul de jos, supărat din cauza zgomotului', open: 'Bună seara. Dumneavoastră mutați mobila la ora asta?' },
  { id: 'r-aeroport', title: 'Check-in am Flughafen', role: 'o angajată de la check-in, cursa spre Zürich are întârziere', open: 'Bună ziua, pașaportul, vă rog. Aveți bagaj de cală?' },
  { id: 'r-benzina', title: 'An der Tankstelle', role: 'un angajat de la benzinărie', open: 'Bună. La ce pompă ați fost?' },
  { id: 'r-brutarie', title: 'In der Bäckerei', role: 'o brutăreasă grăbită, dimineața devreme', open: 'Neața! Ce vă dau? Covrigii sunt calzi.' },
  { id: 'r-muzeu', title: 'Im Kulturpalast', role: 'o doamnă de la casa de bilete a Palatului Culturii', open: 'Bună ziua. Toate muzeele sau doar unul?' },
  { id: 'r-mobila', title: 'Möbellieferung', role: 'un montator care a venit cu un dulap greșit', open: 'Bună ziua, am adus dulapul alb. Unde îl punem?' },
  { id: 'r-scoala', title: 'Anmeldung zum Kurs', role: 'o secretară de la o școală de dans', open: 'Bună ziua, secretariatul. Pentru ce curs?' },
];

// Streit zum Üben der Flüche. Nur mit KI, die Figur teilt selber aus.
export const FIGHTS = [
  { id: 's-parcare', title: 'Er steht auf deinem Parkplatz', role: 'un șofer obraznic care ți-a luat locul de parcare în fața blocului', open: 'Ce te uiți așa? Nu scrie numele tău pe el.' },
  { id: 's-coada', title: 'Sie drängelt sich vor', role: 'o femeie care se bagă în față la coadă și neagă tot', open: 'Eu am fost aici înainte, să știi. Doar am ieșit puțin.' },
  { id: 's-taxi', title: 'Der Taxifahrer zockt dich ab', role: 'un taximetrist care cere de cinci ori prețul normal și face pe prostul', open: 'Două sute de lei. Ce, credeai că merg pe gratis?' },
  { id: 's-trafic', title: 'Krach im Stau', role: 'un șofer nervos care înjură pe geam la semafor', open: 'Băi, ai adormit? E verde, frate!' },
  { id: 's-vecin', title: 'Bohrmaschine um sieben', role: 'un vecin care dă găuri duminica dimineața și nu vrea să se oprească', open: 'Ce vrei? La mine în casă fac ce vreau.' },
  { id: 's-bar', title: 'Dein Bier verschüttet', role: 'un tip arogant într-un bar, care ți-a vărsat berea și nu își cere scuze', open: 'Păi dacă stai în drum! Uită-te și tu pe unde mergi.' },
  { id: 's-fotbal', title: 'Streit um den Fussballmatch', role: 'un suporter înfocat al echipei adverse, în tramvai, după meci', open: 'Echipa ta joacă de parcă ar avea pietre în ghete.' },
  { id: 's-mester', title: 'Der Handwerker hat gepfuscht', role: 'un meșter care a lucrat prost și vrea și bani în plus', open: 'Cum adică strâmb? E drept, tu ții capul strâmb.' },
];

// C1 und C2: verhandeln, überzeugen, genau formulieren
export const HARD_ROLES = [
  { id: 'h-interviu', title: 'Radiointerview', role: 'o jurnalistă de radio care pune întrebări incomode despre o decizie a primăriei; interlocutorul e purtătorul de cuvânt', open: 'Suntem în direct. De ce s-a amânat din nou lucrarea?' },
  { id: 'h-avocat', title: 'Vertrag beim Notar', role: 'un notar meticulos care explică un contract de vânzare în limbaj juridic', open: 'Bună ziua. Am pregătit contractul. Aveți observații la clauza a patra?' },
  { id: 'h-dezbatere', title: 'Debatte im Quartierrat', role: 'un consilier local care vrea o parcare în locul parcului și argumentează strâns', open: 'Dați-mi un singur argument solid pentru păstrarea parcului.' },
  { id: 'h-salariu', title: 'Lohnverhandlung', role: 'o directoare de resurse umane abilă, cu buget limitat', open: 'Am citit solicitarea dumneavoastră. Pe ce vă bazați când cereți suma aceasta?' },
  { id: 'h-examen', title: 'Mündliche Prüfung', role: 'un examinator de la universitate care cere definiții, exemple și nuanțe despre un articol de presă la alegerea candidatului', open: 'Poftiți. Rezumați-ne articolul în trei fraze, apoi îl discutăm.' },
  { id: 'h-reclamatie', title: 'Beschwerde bei der Airline', role: 'un reprezentant al unei companii aeriene care refuză politicos despăgubirea, cu formulări birocratice', open: 'Am analizat cererea. Din păcate, situația se încadrează la circumstanțe excepționale.' },
];

// Passt eine Antwort? Kleine Wörter wie «un», «nu» oder «am» stecken in fast jedem Satz.
// Sie zählen nur in kurzen Antworten oder ganz am Anfang, sonst käme man mit jedem Thema durch.
const SMALL = { un: 0, o: 0, una: 0, am: 1, cred: 1, da: 2, nu: 2, bine: 2, bun: 2, buna: 1, hai: 2, merge: 1, sigur: 2, ok: 2, vreau: 1, fara: 2, doar: 2, normal: 2, perfect: 2, exact: 2, nimic: 2, gata: 2 };
export function fits(re, t, loose) {
  if (loose || t.split(' ').length <= 4) return re.test(t);
  return [...t.matchAll(new RegExp(re.source, 'g'))].some((m) => !Object.hasOwn(SMALL, m[0]) || t.slice(0, m.index).split(' ').length <= SMALL[m[0]]);
}
