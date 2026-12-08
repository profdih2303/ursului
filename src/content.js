import { err, gap, pick } from './content/h.js';
import line2 from './content/line2.js';
import line3 from './content/line3.js';
import line4 from './content/line4.js';
import { MORE_ACCENT, MORE_SCENARIOS, MORE_TEXTS } from './content/extra.js';

// Alle Lerninhalte. Aufbau einer Lektion:
//   s: [rumänisch, deutsch]            -> daraus entstehen Hör-, Bau-, Diktat- und Sprechaufgaben
//   x: pick(deutsch, satz mit ___, [richtig, falsch, ...], warum)
//      gap(deutsch, satz mit ___, hinweis, lösung, warum)
//      err(deutsch, satz, falsches wort, korrektur, warum)
export const UNITS = [
  {
    id: 'u1', stop: 'Tătărași', title: 'Acasă la bunica', de: 'Bei Oma zu Hause', skill: 'Familie',
    lessons: [
      {
        id: 'u1a', title: 'Der Artikel klebt hinten',
        rule: {
          text: 'Im Deutschen steht «der, die, das» vor dem Wort. Im Rumänischen wird es hinten angehängt. Du machst das schon automatisch, jetzt siehst du das Muster.',
          table: [['băiat', 'băiatul', 'der Junge'], ['câine', 'câinele', 'der Hund'], ['casă', 'casa', 'das Haus'], ['carte', 'cartea', 'das Buch']],
          tip: 'Nach pe, în, la, sub fällt der Artikel meistens weg: «pe masă», nicht «pe masa». Kommt noch etwas dazu, bleibt er: «pe masa mea».',
        },
        s: [
          ['Unde e telefonul?', 'Wo ist das Telefon?'],
          ['Bunica face plăcinte.', 'Oma macht Plăcinte.'],
          ['Câinele doarme în curte.', 'Der Hund schläft im Hof.'],
          ['Cheia e pe masă.', 'Der Schlüssel ist auf dem Tisch.'],
        ],
        x: [
          pick('Der Hund bellt.', '___ latră.', ['Câinele', 'Câinea', 'Câineul'], 'Männliche Wörter auf -e bekommen -le: câine, câinele.'),
          pick('Das Buch ist auf dem Tisch.', 'Cartea e pe ___.', ['masă', 'masa', 'mesei'], 'Nach «pe» ohne Zusatz fällt der Artikel weg.'),
          gap('Der Schlüssel ist hier.', '___ e aici.', 'cheie, mit Artikel', 'cheia', 'cheie wird mit Artikel zu cheia.'),
          gap('Wo ist der Junge?', 'Unde e ___?', 'băiat, mit Artikel', 'băiatul', 'Männlich auf Konsonant: -ul anhängen. Im Alltag hörst du das l oft gar nicht: «băiatu».'),
          err('Ich gehe in den Laden.', 'Mă duc la magazinul.', 'magazinul', 'magazin', 'Nach «la» ohne Zusatz kein Artikel.'),
        ],
      },
      {
        id: 'u1b', title: 'Doi oder două?',
        rule: {
          text: 'Rumänisch hat drei Geschlechter. Das dritte ist ein Mix: in der Einzahl männlich, in der Mehrzahl weiblich. Der Test ist einfach: Sag «eins» und «zwei» davor.',
          table: [['un frate', 'doi frați', 'männlich'], ['o soră', 'două surori', 'weiblich'], ['un tren', 'două trenuri', 'gemischt']],
          tip: 'Copii heisst «Kinder», copiii heisst «die Kinder». Das dritte i ist der Artikel.',
        },
        s: [
          ['Am doi frați și o soră.', 'Ich habe zwei Brüder und eine Schwester.'],
          ['Două cafele, vă rog.', 'Zwei Kaffee, bitte.'],
          ['Copiii sunt la școală.', 'Die Kinder sind in der Schule.'],
          ['Avem oaspeți diseară.', 'Wir haben heute Abend Gäste.'],
        ],
        x: [
          pick('zwei Telefone', 'două ___', ['telefoane', 'telefoni', 'telefonuri'], 'Un telefon, două telefoane: gemischtes Geschlecht, Mehrzahl auf -e, und aus o wird oa.'),
          pick('zwei Züge', '___ trenuri', ['două', 'doi'], 'Un tren, aber două trenuri: gemischtes Geschlecht.'),
          gap('Ich habe drei Schwestern.', 'Am trei ___.', 'soră, Mehrzahl', 'surori', 'Unregelmässig: o soră, două surori.'),
          gap('Die Kinder schlafen.', '___ dorm.', 'copil, Mehrzahl mit Artikel', 'copiii', 'Copii = Kinder, copiii = die Kinder.'),
          err('Ich habe zwei Autos.', 'Am doi mașini.', 'doi', 'două', 'O mașină ist weiblich, also două.'),
        ],
      },
      {
        id: 'u1c', title: 'Am Tisch bei Oma', scene: true,
        s: [
          ['Mai vrei niște sarmale?', 'Willst du noch ein paar Sarmale?'],
          ['Mulțumesc, m-am săturat.', 'Danke, ich bin satt.'],
          ['A fost foarte bun, bunico!', 'Es war sehr gut, Oma!'],
          ['Mă bucur să vă văd.', 'Ich freue mich, euch zu sehen.'],
          ['Te ajut să strângi masa.', 'Ich helfe dir, den Tisch abzuräumen.'],
        ],
        x: [
          pick('Oma will dir zum vierten Mal schöpfen. Du bist satt.', 'Mulțumesc, ___.', ['m-am săturat', 'mă satur', 'm-am săturat de tine'], '«M-am săturat» = ich bin satt. Vorsicht: «m-am săturat de tine» heisst «ich habe genug von dir».'),
          pick('Du sprichst Oma direkt an. Wie lautet die Ruf-Form?', 'Ce faci, ___?', ['bunico', 'bunicii', 'bunicile'], 'Beim Ansprechen gibt es eine eigene Form: bunica wird zu bunico.'),
          err('Ich freue mich, dich zu sehen.', 'Mă bucur că să te văd.', 'că', '(weglassen)', 'Entweder «să te văd» oder «că te văd», nie beides.'),
        ],
      },
    ],
  },
  {
    id: 'u2', stop: 'Hala Centrală', title: 'La piață', de: 'Auf dem Markt', skill: 'Einkaufen',
    lessons: [
      {
        id: 'u2a', title: 'Wer macht was?',
        rule: {
          text: 'Die Endung zeigt, wer etwas tut. Darum kannst du «eu, tu, el» meistens weglassen.',
          table: [['eu merg', 'noi mergem', ''], ['tu mergi', 'voi mergeți', ''], ['el merge', 'ei merg', '']],
          tip: 'Viele Verben schieben etwas ein: a lucra wird zu lucrez, a vorbi zu vorbesc.',
        },
        s: [
          ['Mergem împreună la piață.', 'Wir gehen zusammen auf den Markt.'],
          ['Ce cauți aici?', 'Was suchst du hier?'],
          ['Nu știu cât costă.', 'Ich weiss nicht, wie viel es kostet.'],
          ['Ei lucrează în Germania.', 'Sie arbeiten in Deutschland.'],
        ],
        x: [
          pick('Ihr sprecht schnell.', 'Voi ___ repede.', ['vorbiți', 'vorbeți', 'vorbesc'], 'Verben auf -i haben bei «voi» die Endung -iți.'),
          pick('Ich arbeite heute.', 'Eu ___ azi.', ['lucrez', 'lucru', 'lucrezi'], 'A lucra schiebt -ez ein. «Lucru» heisst «Ding, Arbeit».'),
          gap('Sprichst du Rumänisch?', 'Tu ___ română?', 'a vorbi', 'vorbești', 'Eu vorbesc, tu vorbești, el vorbește.'),
          gap('Wir gehen auf den Markt.', 'Noi ___ la piață.', 'a merge', 'mergem', 'Noi: Endung -em.'),
          err('Sie (mehrere) gehen nach Hause.', 'Ei merge acasă.', 'merge', 'merg', 'El merge, aber ei merg. Das gleiche merg wie bei «eu».'),
        ],
      },
      {
        id: 'u2b', title: 'Zahlen ohne Stolpern',
        rule: {
          text: 'Ab 20 kommt ein «de» zwischen Zahl und Wort. Bis 19 nicht. Es zählen die letzten zwei Ziffern.',
          table: [['19 lei', 'nouăsprezece lei', 'ohne de'], ['20 lei', 'douăzeci de lei', 'mit de'], ['105 lei', 'o sută cinci lei', 'ohne de']],
          tip: 'Das gilt für alles: douăzeci de ani, treizeci de minute.',
        },
        s: [
          ['Costă douăzeci de lei.', 'Es kostet zwanzig Lei.'],
          ['Un kilogram de roșii, vă rog.', 'Ein Kilo Tomaten, bitte.'],
          ['Aveți rest de la o sută?', 'Können Sie auf hundert herausgeben?'],
          ['E ora cinci și jumătate.', 'Es ist halb sechs.'],
        ],
        x: [
          pick('25 Lei', 'douăzeci și cinci ___', ['de lei', 'lei'], 'Ab 20 immer mit «de».'),
          pick('15 Lei', 'cincisprezece ___', ['lei', 'de lei'], 'Bis 19 ohne «de».'),
          pick('zwei Kilo Äpfel', '___ kilograme de mere', ['două', 'doi'], 'Un kilogram, două kilograme: gemischtes Geschlecht.'),
          gap('Es kostet dreissig Lei.', 'Costă treizeci ___ lei.', 'kleines Wort', 'de', 'Ab 20 mit «de».'),
          err('Ich bin neunzehn Jahre alt.', 'Am nouăsprezece de ani.', 'de', '(weglassen)', '19 ist noch unter 20, also ohne «de».'),
        ],
      },
      {
        id: 'u2c', title: 'Einkaufen wie die Einheimischen', scene: true,
        s: [
          ['Cât costă roșiile?', 'Was kosten die Tomaten?'],
          ['Sunt proaspete?', 'Sind sie frisch?'],
          ['E cam scump, nu lăsați mai ieftin?', 'Das ist etwas teuer, geht es nicht günstiger?'],
          ['Dați-mi un kilogram, vă rog.', 'Geben Sie mir ein Kilo, bitte.'],
          ['Se poate plăti cu cardul?', 'Kann man mit Karte zahlen?'],
        ],
        x: [
          pick('Höflich zur Verkäuferin', '___ un kilogram de cartofi, vă rog.', ['Dați-mi', 'Dă-mi', 'Dau-mi'], '«Dă-mi» ist per Du. Zu Fremden: «dați-mi».'),
          pick('Was kosten die Tomaten?', 'Cât ___ roșiile?', ['costă', 'costați', 'cost'], 'Costă gilt für Einzahl und Mehrzahl.'),
          gap('Kann man mit Karte zahlen?', 'Se poate plăti cu ___?', 'card, mit Artikel', 'cardul', '«Cu» ist die Ausnahme: Bei Mitteln bleibt der Artikel. Cu cardul, cu mașina, cu trenul.'),
        ],
      },
    ],
  },
  {
    id: 'u3', stop: 'Gara Iași', title: 'Ce-ai mai făcut?', de: 'Von früher erzählen', skill: 'Erzählen',
    lessons: [
      {
        id: 'u3a', title: 'Was passiert ist',
        rule: {
          text: 'Für abgeschlossene Dinge: kurzes Hilfswort plus Partizip. Das Partizip ändert sich nie.',
          table: [['eu am mers', 'noi am mers', ''], ['tu ai mers', 'voi ați mers', ''], ['el a mers', 'ei au mers', '']],
          tip: 'Anders als im Deutschen gibt es nur «haben», nie «sein»: ich BIN gegangen = AM mers.',
        },
        s: [
          ['Ieri am fost la bunica.', 'Gestern war ich bei Oma.'],
          ['Ce ai făcut în weekend?', 'Was hast du am Wochenende gemacht?'],
          ['N-am înțeles, mai spune o dată.', 'Ich habe es nicht verstanden, sag es noch einmal.'],
          ['Au ajuns acasă târziu.', 'Sie sind spät nach Hause gekommen.'],
        ],
        x: [
          pick('Er ist schon gegangen.', 'El ___ plecat deja.', ['a', 'are', 'au'], '«Are» heisst «er hat (etwas)». Als Hilfswort ist es nur «a».'),
          pick('Wir sind zu Fuss gegangen.', 'Noi am ___ pe jos.', ['mers', 'mergut', 'mergeam'], 'A merge hat das Partizip mers.'),
          gap('Gestern habe ich ein Buch gelesen.', 'Ieri am ___ o carte.', 'a citi', 'citit', 'Verben auf -i: citi wird citit.'),
          gap('Sie (mehrere) haben den Film gesehen.', 'Ei ___ văzut filmul.', 'Hilfswort', 'au', 'El a, ei au.'),
          err('Gestern habe ich einen Film gesehen.', 'Ieri am văd un film.', 'văd', 'văzut', 'Nach dem Hilfswort kommt das Partizip: văzut.'),
        ],
      },
      {
        id: 'u3b', title: 'Wie es früher war',
        rule: {
          text: 'Für Hintergrund, Gewohnheiten und «gerade dabei sein» gibt es eine eigene Zeit. Denk an «war gerade am...» oder «früher immer».',
          table: [['mergeam', 'ich ging / wir gingen', ''], ['mergeai', 'du gingst', ''], ['mergea', 'er ging', ''], ['mergeau', 'sie gingen', '']],
          tip: 'Zusammen klingt es so: Dormeam (Hintergrund), când ai sunat (Ereignis).',
        },
        s: [
          ['Când eram copil, mergeam vara la țară.', 'Als ich ein Kind war, ging ich im Sommer aufs Land.'],
          ['Dormeam când ai sunat.', 'Ich schlief, als du angerufen hast.'],
          ['Nu știam că vii.', 'Ich wusste nicht, dass du kommst.'],
          ['Locuiam lângă parc.', 'Ich wohnte neben dem Park.'],
        ],
        x: [
          pick('Ich schlief gerade, als du angerufen hast.', '___ când ai sunat.', ['Dormeam', 'Am dormit', 'Dorm'], 'Gerade dabei sein = Imperfekt.'),
          pick('Früher gingen wir jeden Sommer ans Meer.', 'În fiecare vară ___ la mare.', ['mergeam', 'mergem', 'mergeați'], 'Gewohnheit von früher = Imperfekt. «Mergem» wäre heute.'),
          gap('Als ich ein Kind war, wohnte ich auf dem Land.', 'Când ___ copil, locuiam la țară.', 'a fi, ich', 'eram', 'Eram, erai, era, eram, erați, erau.'),
          gap('Wusstest du nicht, dass ich komme?', 'Tu nu ___ că vin?', 'a ști', 'știai', 'Tu: Endung -ai.'),
          err('Ich ass gerade, als er kam.', 'Mănâncam când a venit.', 'Mănâncam', 'Mâncam', 'Eu mănânc, aber im Imperfekt kurz: mâncam.'),
        ],
      },
      {
        id: 'u3c', title: 'Und, wie war die Reise?', scene: true,
        s: [
          ['Am venit cu avionul acum două zile.', 'Ich bin vor zwei Tagen mit dem Flugzeug gekommen.'],
          ['Stau două săptămâni.', 'Ich bleibe zwei Wochen.'],
          ['Am crescut în străinătate, dar familia mea e din Iași.', 'Ich bin im Ausland aufgewachsen, aber meine Familie ist aus Iași.'],
          ['Vorbesc mai mult după ureche, dar învăț.', 'Ich spreche eher nach Gehör, aber ich lerne.'],
          ['Drumul a fost lung, dar frumos.', 'Die Fahrt war lang, aber schön.'],
        ],
        x: [
          pick('Ich bin vor zwei Tagen gekommen.', 'Am venit ___ două zile.', ['acum', 'înainte', 'de'], '«Vor» bei Zeit = acum. Wörtlich: «jetzt zwei Tage».'),
          pick('Ich bin seit zwei Tagen hier.', 'Sunt aici ___ două zile.', ['de', 'acum', 'din'], '«Seit» + Dauer = de, und das Verb steht in der Gegenwart.'),
          err('Ich bin mit dem Zug gekommen.', 'Am venit cu tren.', 'tren', 'trenul', 'Nach «cu» bleibt der Artikel bei Verkehrsmitteln.'),
        ],
      },
    ],
  },
  {
    id: 'u4', stop: 'Sfântul Spiridon', title: 'La doctor', de: 'Beim Arzt', skill: 'Gesundheit',
    lessons: [
      {
        id: 'u4a', title: 'Das kleine Wort să',
        rule: {
          text: 'Nach wollen, müssen, können kommt «să» plus Verb. Nur bei er/sie ändert sich die Form.',
          table: [['vreau să merg', 'ich will gehen', ''], ['vrei să mergi', 'du willst gehen', ''], ['vrea să meargă', 'er will gehen', '!']],
          tip: 'Bei er/sie tauschen die Endungen: -e wird -ă (merge, meargă) und -ă wird -e (mănâncă, mănânce). A fi: să fiu, să fii, să fie.',
        },
        s: [
          ['Vreau să merg acasă.', 'Ich will nach Hause gehen.'],
          ['Trebuie să iau pastile.', 'Ich muss Tabletten nehmen.'],
          ['Poți să mă ajuți?', 'Kannst du mir helfen?'],
          ['Hai să mâncăm ceva!', 'Komm, lass uns etwas essen!'],
        ],
        x: [
          pick('Er will gehen.', 'El vrea să ___.', ['meargă', 'merge', 'merg'], 'Bei er/sie wird aus merge: meargă.'),
          pick('Ich muss zum Arzt gehen.', 'Trebuie să ___ la doctor.', ['merg', 'meargă', 'a merge'], '«Ich» bleibt normal: să merg.'),
          gap('Sie will etwas essen.', 'Ea vrea să ___ ceva.', 'a mânca', 'mănânce', 'Mănâncă wird nach să zu mănânce.'),
          gap('Ich will hier sein.', 'Vreau să ___ aici.', 'a fi', 'fiu', 'Nie «să sunt», immer «să fiu».'),
          err('Sie muss einen Termin machen.', 'Ea trebuie să face o programare.', 'face', 'facă', 'Er/sie nach să: -e wird -ă.'),
        ],
      },
      {
        id: 'u4b', title: 'Mir ist, mir gefällt, mir tut weh',
        rule: {
          text: 'Wie im Deutschen: «mir ist kalt» und nicht «ich bin kalt». Beim Schmerz heisst es dagegen «mich schmerzt der Kopf».',
          table: [['îmi e frig', 'mir ist kalt', ''], ['îți place', 'dir gefällt', ''], ['mă doare', 'mich schmerzt', '']],
          tip: 'Mehrere Dinge? Dann Mehrzahl: îmi plac filmele, mă dor picioarele.',
        },
        s: [
          ['Mă doare capul.', 'Mir tut der Kopf weh.'],
          ['Îmi e rău.', 'Mir ist schlecht.'],
          ['Mi-e frig.', 'Mir ist kalt.'],
          ['Îți place aici?', 'Gefällt es dir hier?'],
        ],
        x: [
          pick('Mir tun die Beine weh.', 'Mă ___ picioarele.', ['dor', 'doare', 'doresc'], 'Mehrere Beine, also Mehrzahl: dor.'),
          pick('Mir ist kalt.', '___ e frig.', ['Îmi', 'Eu', 'Mă'], 'Mir = îmi. Schnell gesprochen: mi-e frig.'),
          gap('Magst du Kaffee?', '___ place cafeaua?', 'dir', 'îți', 'Îmi, îți, îi, ne, vă, le.'),
          gap('Mir tut der Rücken weh.', '___ doare spatele.', 'mich', 'mă', 'A durea braucht «mich», nicht «mir».'),
          err('Mir gefallen rumänische Filme.', 'Îmi place filmele românești.', 'place', 'plac', 'Mehrere Filme, also plac.'),
        ],
      },
      {
        id: 'u4c', title: 'Termin und Apotheke', scene: true,
        s: [
          ['Am febră de două zile.', 'Ich habe seit zwei Tagen Fieber.'],
          ['Aș vrea o programare, vă rog.', 'Ich hätte gern einen Termin, bitte.'],
          ['Am alergie la penicilină.', 'Ich habe eine Penicillin-Allergie.'],
          ['De câte ori pe zi?', 'Wie oft am Tag?'],
          ['Unde e cea mai apropiată farmacie?', 'Wo ist die nächste Apotheke?'],
        ],
        x: [
          pick('Was fragt die Ärztin?', 'Ce vă supără?', ['Was für Beschwerden haben Sie?', 'Warum sind Sie wütend?', 'Wer stört Sie?'], '«Ce vă supără?» ist beim Arzt die Standardfrage nach Beschwerden.'),
          pick('dreimal am Tag', 'de trei ori ___ zi', ['pe', 'cu', 'din'], 'Pro Tag = pe zi.'),
          gap('Ich habe Kopfschmerzen.', 'Am dureri ___ cap.', 'kleines Wort', 'de', 'Dureri de cap, dureri de burtă.'),
        ],
      },
    ],
  },
  {
    id: 'u5', stop: 'Palatul Roznovanu', title: 'La ghișeu', de: 'Auf dem Amt', skill: 'Behörden',
    lessons: [
      {
        id: 'u5a', title: 'Höflich sein, etwas bekommen',
        rule: {
          text: '«Würde» und «hätte gern» bildest du mit einem Hilfswort plus Grundform.',
          table: [['aș vrea', 'am vrea', ''], ['ai vrea', 'ați vrea', ''], ['ar vrea', 'ar vrea', '']],
          tip: 'Dumneavoastră steht immer mit der voi-Form: dumneavoastră sunteți.',
        },
        s: [
          ['Aș vrea o informație, vă rog.', 'Ich hätte gern eine Auskunft, bitte.'],
          ['Ați putea să repetați?', 'Könnten Sie das wiederholen?'],
          ['Dumneavoastră unde lucrați?', 'Wo arbeiten Sie?'],
          ['Dacă aș avea timp, aș veni.', 'Wenn ich Zeit hätte, würde ich kommen.'],
        ],
        x: [
          pick('Könnten Sie mir helfen?', '___ să mă ajutați?', ['Ați putea', 'Ai putea', 'Ați putut'], 'Höflich = voi-Form: ați putea.'),
          pick('Sie sind sehr freundlich.', 'Dumneavoastră ___ foarte amabil.', ['sunteți', 'ești', 'este'], 'Dumneavoastră immer mit der voi-Form.'),
          gap('Ich hätte gern einen Tee.', 'Eu ___ vrea un ceai.', 'Hilfswort', 'aș', 'Aș, ai, ar, am, ați, ar.'),
          gap('Sie (mehrere) würden kommen, haben aber keine Zeit.', 'Ei ___ veni, dar nu au timp.', 'Hilfswort', 'ar', 'Er und sie (mehrere) haben beide «ar».'),
          err('Was möchten Sie?', 'Dumneavoastră ce vrei?', 'vrei', 'vreți', 'Vrei ist per Du. Noch feiner: «Ce doriți?»'),
        ],
      },
      {
        id: 'u5b', title: 'Wem gehört das?',
        rule: {
          text: 'Besitz zeigt sich am Wortende. Männer bekommen -lui, Frauen -ei oder -ii.',
          table: [['fratele', 'fratelui', 'des Bruders'], ['mama', 'mamei', 'der Mutter'], ['bunica', 'bunicii', 'der Oma'], ['Andrei', 'lui Andrei', 'Andreis']],
          tip: 'Bei Männernamen steht lui davor: cartea lui Andrei. Bei Frauennamen hinten: cartea Mariei.',
        },
        s: [
          ['Casa bunicii e la țară.', 'Omas Haus ist auf dem Land.'],
          ['E mașina fratelui meu.', 'Das ist das Auto meines Bruders.'],
          ['Numele mamei este Elena.', 'Der Name der Mutter ist Elena.'],
          ['Asta e ideea mea.', 'Das ist meine Idee.'],
        ],
        x: [
          pick('Omas Haus', 'casa ___', ['bunicii', 'bunica', 'bunico'], 'Bunica wird zu bunicii.'),
          pick('das Auto des Bruders', 'mașina ___', ['fratelui', 'fratele', 'fratei'], 'Männlich: -lui.'),
          pick('Andreis Buch', 'cartea ___', ['lui Andrei', 'Andreiului', 'Andreiei'], 'Männernamen: lui davor.'),
          gap('Marias Telefon', 'telefonul ___', 'Maria', 'Mariei', 'Frauennamen auf -a: Endung -ei.'),
          err('Er ist ein Freund von Andrei.', 'E un prieten a lui Andrei.', 'a', 'al', 'Un prieten ist männlich, also al. Weiblich wäre: o prietenă a lui Andrei.'),
        ],
      },
      {
        id: 'u5c', title: 'Formulare und Schlangen', scene: true,
        s: [
          ['Ce acte îmi trebuie?', 'Welche Unterlagen brauche ich?'],
          ['Unde trebuie să semnez?', 'Wo muss ich unterschreiben?'],
          ['Mi-a expirat pașaportul.', 'Mein Pass ist abgelaufen.'],
          ['Cine e ultimul la rând?', 'Wer ist der Letzte in der Schlange?'],
          ['Cât durează până e gata?', 'Wie lange dauert es, bis es fertig ist?'],
        ],
        x: [
          pick('Was sollst du tun?', 'Completați formularul cu majuscule.', ['Formular in Grossbuchstaben ausfüllen', 'Formular unterschrieben abgeben', 'Formular im Original mitbringen'], 'Majuscule = Grossbuchstaben.'),
          pick('Was will die Beamtin sehen?', 'Buletinul, vă rog.', ['den Personalausweis', 'die Rechnung', 'das Arztzeugnis'], 'Buletin ist das Alltagswort für den Ausweis, offiziell «carte de identitate».'),
          gap('Wo muss ich unterschreiben?', 'Unde trebuie să ___?', 'a semna, ich', 'semnez', 'A semna schiebt -ez ein: semnez.'),
        ],
      },
    ],
  },
  {
    id: 'u6', stop: 'Copou', title: 'Hai în oraș!', de: 'Unterwegs in Iași', skill: 'Ausgehen',
    lessons: [
      {
        id: 'u6a', title: 'Was kommt',
        rule: {
          text: 'Im Alltag sagst du «o să» plus Verb. Die Form mit voi, vei, va ist für Formelles und Nachrichten.',
          table: [['o să merg', 'ich werde gehen', 'Alltag'], ['am să merg', 'ich werde gehen', 'Alltag'], ['voi merge', 'ich werde gehen', 'formell']],
          tip: 'Das «o» bleibt immer gleich: o să merg, o să mergi, o să meargă.',
        },
        s: [
          ['O să te sun mâine.', 'Ich rufe dich morgen an.'],
          ['Am să vin mai târziu.', 'Ich komme später.'],
          ['Mâine mergem la plimbare.', 'Morgen gehen wir spazieren.'],
          ['Ce faci diseară?', 'Was machst du heute Abend?'],
        ],
        x: [
          pick('Morgen wird es regnen. (Alltag)', 'Mâine ___ să plouă.', ['o', 'va', 'vor'], 'Alltag: o să plouă. Formell: va ploua, ohne să.'),
          pick('Der Zug wird um zehn ankommen. (Durchsage)', 'Trenul ___ sosi la ora zece.', ['va', 'o', 'vrea'], 'Formell: va plus Grundform.'),
          gap('Ich werde morgen kommen.', 'O să ___ mâine.', 'a veni, ich', 'vin', 'Nach «o să» die normale ich-Form.'),
          gap('Wir werden um acht abreisen. (formell)', 'Noi ___ pleca la opt.', 'Hilfswort', 'vom', 'Voi, vei, va, vom, veți, vor.'),
          err('Ich werde dich morgen anrufen.', 'Voi să te sun mâine.', 'Voi', 'O', 'Nicht mischen: «o să te sun» oder «te voi suna».'),
        ],
      },
      {
        id: 'u6b', title: 'Pe cine? Personen doppelt',
        rule: {
          text: 'Ist eine bestimmte Person das Objekt, steht «pe» davor, und ein kleines Wort nimmt sie vorweg. Klingt doppelt, ist aber richtig.',
          table: [['L-am văzut pe Andrei', 'ihn', ''], ['Am văzut-o pe Maria', 'sie, hinten!', ''], ['I-am văzut pe băieți', 'sie, mehrere', '']],
          tip: 'Nur das weibliche «o» rutscht in der Vergangenheit nach hinten: am văzut-o.',
        },
        s: [
          ['L-am văzut pe Andrei.', 'Ich habe Andrei gesehen.'],
          ['Te-am așteptat o oră.', 'Ich habe eine Stunde auf dich gewartet.'],
          ['O cunosc pe sora ta.', 'Ich kenne deine Schwester.'],
          ['Pe cine cauți?', 'Wen suchst du?'],
        ],
        x: [
          pick('Ich habe Andrei gesehen.', 'L-am văzut ___ Andrei.', ['pe', 'la', 'cu'], 'Bestimmte Person als Objekt: pe.'),
          pick('Ich habe Maria gesehen.', '___ pe Maria.', ['Am văzut-o', 'L-am văzut', 'O am văzut'], 'Das weibliche «o» hängt hinten: am văzut-o.'),
          gap('Ich kenne Maria.', 'O cunosc ___ Maria.', 'kleines Wort', 'pe', 'Bestimmte Person: pe.'),
          gap('Ich kenne Andrei.', '___ cunosc pe Andrei.', 'ihn', 'îl', 'Ihn = îl, vor Vokal wird es l-.'),
          err('Ich kenne Ana.', 'Îl cunosc pe Ana.', 'Îl', 'O', 'Ana ist weiblich: o cunosc.'),
        ],
      },
      {
        id: 'u6c', title: 'Ein Abend in Iași', scene: true,
        s: [
          ['Hai la o bere în centru!', 'Komm auf ein Bier ins Zentrum!'],
          ['Ne vedem în Copou la opt.', 'Wir sehen uns um acht im Copou.'],
          ['Fac eu cinste.', 'Ich lade ein.'],
          ['Nota, vă rog.', 'Die Rechnung, bitte.'],
          ['Mi-a părut bine de cunoștință.', 'Es hat mich gefreut, dich kennenzulernen.'],
        ],
        x: [
          pick('Was sagt dein Cousin?', 'Lasă, fac eu cinste.', ['Lass, ich zahle.', 'Ich bin ganz ehrlich.', 'Ich mache nur Spass.'], 'Cinste heisst «Ehre». «A face cinste» = einladen, ausgeben.'),
          pick('Was bedeutet das?', 'Lasă, merge și așa.', ['Passt schon so.', 'Lass das und geh.', 'Er kommt auch mit.'], 'A merge heisst auch «funktionieren».'),
          gap('Wir sehen uns um acht.', 'Ne vedem ___ opt.', 'kleines Wort', 'la', 'Uhrzeit: la opt.'),
        ],
      },
    ],
  },
  ...line2, ...line3, ...line4,
];

// Akzent. dialect: true = nie von der Standard-Computerstimme sprechen lassen, nur mit echter Aufnahme.
export const ACCENT = [
  {
    id: 'a1', title: 'Die Laute, die dich verraten', level: 'Basis',
    info: 'Diese Laute hört man sofort, wenn jemand im deutschsprachigen Raum aufgewachsen ist. Sie gelten in ganz Rumänien.',
    items: [
      ['Pâinea e în cămară.', 'Das Brot ist in der Vorratskammer.', 'â/î: Zunge wie bei u, Lippen breit wie bei i. Kein ü.'],
      ['Doi lupi, trei pomi, patru bani.', 'Zwei Wölfe, drei Bäume, vier Münzen.', 'Das i am Ende wird nur gehaucht: lup’, pom’, ban’. Keine eigene Silbe.'],
      ['Țara noastră are munți înalți.', 'Unser Land hat hohe Berge.', 'ț wie deutsches z, r mit der Zungenspitze gerollt.'],
      ['Pe tata îl cheamă Petru.', 'Papa heisst Petru.', 'p, t, k ohne Lufthauch! Halte die Hand vor den Mund: Du solltest fast nichts spüren.'],
      ['Bate vântul dinspre deal.', 'Der Wind weht vom Hügel her.', 'b, d, g immer stimmhaft, v wie deutsches w.'],
    ],
  },
  {
    id: 'a2', title: 'Iași, Stadt', level: 'Leicht', dialect: true,
    info: 'So klingt es heute in Iași im Alltag: leichte Färbung, nichts übertrieben.',
    items: [
      ['Îi bini, lasă.', 'E bine, lasă. Ist gut, lass.', 'Unbetontes e am Ende geht Richtung i: bine klingt wie bini. Und «îi» statt «e».'],
      ['Stai oleacă.', 'Stai puțin. Warte kurz.', 'Oleacă ist das Moldau-Wort für «ein bisschen».'],
      ['Mamî, undi ești?', 'Mamă, unde ești? Mama, wo bist du?', 'Das ă am Ende geht Richtung î, unde wird undi.'],
      ['Hai sî mergim.', 'Hai să mergem. Gehen wir.', 'Să klingt wie sî, -em wie -im.'],
      ['Amu vin.', 'Acum vin. Ich komme jetzt.', 'Amu statt acum.'],
    ],
  },
  {
    id: 'a3', title: 'Dorf und Grosseltern', level: 'Stark', dialect: true,
    info: 'Starker Dialekt, vor allem bei Älteren auf dem Land. Gut zum Verstehen. In der Stadt wirkt er schnell wie eine Parodie.',
    items: [
      ['Și faș, măi?', 'Ce faci, măi? Wie geht’s?', 'ce und ci werden weich: ce klingt wie și.'],
      ['Ghini ai vinit!', 'Bine ai venit! Willkommen!', 'b vor i wird zu ghi: bine, ghini.'],
      ['Mă doari cheptu.', 'Mă doare pieptul. Mir tut die Brust weh.', 'pie wird zu che: piept, chept.'],
      ['Da’ și-ai pățât?', 'Dar ce-ai pățit? Was ist dir denn passiert?', 'Nach ț wird i zu â: pățit, pățât.'],
      ['Aista-i băietu meu.', 'Acesta e băiatul meu. Das ist mein Junge.', 'Aista statt acesta, ia wird zu ie.'],
    ],
  },
  ...MORE_ACCENT,
];

export const WORDS = [
  ['oleacă', 'puțin', 'ein bisschen'], ['barabule', 'cartofi', 'Kartoffeln'], ['harbuz', 'pepene verde', 'Wassermelone'],
  ['păpușoi', 'porumb', 'Mais'], ['perje', 'prune', 'Pflaumen'], ['curechi', 'varză', 'Kohl'], ['hulub', 'porumbel', 'Taube'],
  ['glod', 'noroi', 'Schlamm'], ['amu', 'acum', 'jetzt'], ['ciubote', 'cizme', 'Stiefel'], ['zamă', 'supă, ciorbă', 'Suppe'], ['ogheal', 'plapumă', 'Bettdecke'],
];

// Lesetexte, selbst geschrieben. g = Antipp-Wörterbuch (klein geschrieben).
export const TEXTS = [
  {
    id: 't1', title: 'Anunț la scara blocului', de: 'Aushang im Treppenhaus', kind: 'Alltag',
    body: 'Stimați vecini, mâine, între orele 9 și 15, se va opri apa caldă în tot blocul. Instalatorii vor schimba o țeavă veche la subsol. Vă rugăm să lăsați robinetele închise. Cine nu este acasă poate lăsa cheia la administrator. Vă mulțumim pentru înțelegere!',
    g: { stimați: 'sehr geehrte', vecini: 'Nachbarn · Mehrzahl von vecin', 'între': 'zwischen', va: 'wird · formelle Zukunft', opri: 'abstellen, anhalten · Grundform nach «va»', apa: 'das Wasser · apă + Artikel', caldă: 'warm · weiblich, passt zu apa', instalatorii: 'die Sanitäre · Mehrzahl mit Artikel', vor: 'werden · formelle Zukunft, sie', schimba: 'wechseln', țeavă: 'Rohr · weiblich, Mehrzahl țevi', subsol: 'Keller, Untergeschoss', rugăm: 'wir bitten · a ruga', 'lăsați': 'lassen Sie · nach să', robinetele: 'die Wasserhähne · un robinet, două robinete', 'închise': 'geschlossen · Partizip, weibliche Mehrzahl', poate: 'kann · a putea', cheia: 'der Schlüssel · cheie + Artikel', administrator: 'Hausverwalter', 'înțelegere': 'Verständnis' },
  },
  {
    id: 't2', title: 'Mesaj de la mătușa', de: 'Nachricht von der Tante', kind: 'Alltag',
    body: 'Bună, puiule! Am auzit că vii săptămâna viitoare. Ce bucurie! Ți-am pregătit camera mare și am pus deja murăturile la rece. Spune-mi la ce oră ajunge avionul, ca să te aștepte unchiul tău la aeroport. Dacă întârzii, nu-i problemă, el stă și bea o cafea. Să-ți iei o geacă, că serile sunt răcoroase. Te pupăm!',
    g: { puiule: 'Schätzchen · pui (Küken) in der Ruf-Form', auzit: 'gehört · Partizip von a auzi', vii: 'du kommst · a veni', 'viitoare': 'nächste, kommende · weiblich', bucurie: 'Freude', 'ți-am': 'ich habe dir · îți + am', 'pregătit': 'vorbereitet · Partizip', pus: 'gestellt · Partizip von a pune', 'murăturile': 'das Eingelegte · Mehrzahl mit Artikel', rece: 'kalt · «la rece» = kühl gestellt', 'spune-mi': 'sag mir · Befehlsform', ajunge: 'kommt an', 'aștepte': 'wartet · er-Form nach să', unchiul: 'der Onkel', 'întârzii': 'du verspätest dich · a întârzia', 'geacă': 'Jacke', serile: 'die Abende · Mehrzahl von seară mit Artikel', 'răcoroase': 'kühl · weibliche Mehrzahl', 'pupăm': 'wir küssen · a pupa' },
  },
  {
    id: 't3', title: 'Iași, orașul pe șapte coline', de: 'Kurzporträt der Stadt', kind: 'Wissen',
    body: 'Iașul se află în estul României, aproape de granița cu Republica Moldova. Se spune că orașul a fost construit pe șapte coline, la fel ca Roma. Timp de aproape trei secole a fost capitala Moldovei. Aici s-a deschis, în 1860, prima universitate modernă din România. Simbolul orașului este Palatul Culturii, iar localnicii se plimbă cu drag prin parcul Copou, unde crește teiul lui Eminescu.',
    g: { 'află': 'befindet sich · a se afla', estul: 'der Osten', aproape: 'nah, fast', 'granița': 'die Grenze · graniță + Artikel', spune: 'sagt · «se spune» = man sagt', construit: 'gebaut · «a fost construit» = wurde gebaut', coline: 'Hügel · Mehrzahl von colină', fel: 'Art · «la fel ca» = genauso wie', secole: 'Jahrhunderte · un secol, două secole', capitala: 'die Hauptstadt', moldovei: 'der Moldau · Genitiv', 's-a': 'hat sich, wurde · se + a', deschis: 'geöffnet · Partizip von a deschide', prima: 'die erste', 'orașului': 'der Stadt · Genitiv, männlich -lui', culturii: 'der Kultur · Genitiv, weiblich -ii', localnicii: 'die Einheimischen', 'plimbă': 'spazieren · a se plimba', drag: 'lieb · «cu drag» = gern', 'crește': 'wächst · a crește', teiul: 'die Linde · männlich im Rumänischen' },
  },
  {
    id: 't4', title: 'Mămăliga', de: 'Das Nationalgericht', kind: 'Wissen',
    body: 'Mămăliga se face din apă, sare și mălai. Pe vremuri, țăranii o mâncau în loc de pâine, pentru că era ieftină și ținea de foame. Se fierbe încet și se amestecă mult, ca să nu se prindă. În Moldova se mănâncă adesea cu brânză de oi și smântână. Bunicile spun că o mămăligă bună se taie cu ața, nu cu cuțitul.',
    g: { face: 'macht · «se face» = wird gemacht', sare: 'Salz', 'mălai': 'Maismehl', vremuri: 'Zeiten · «pe vremuri» = früher', 'țăranii': 'die Bauern', 'mâncau': 'sie assen · Imperfekt, Gewohnheit', loc: 'Ort · «în loc de» = anstatt', era: 'war · Imperfekt von a fi', 'ieftină': 'günstig · weiblich', 'ținea': 'hielt · «ține de foame» = macht satt', fierbe: 'kocht · a fierbe', 'încet': 'langsam', 'amestecă': 'rührt · a amesteca', 'prindă': 'anbrennt, festklebt · er-Form nach să', adesea: 'oft', 'brânză': 'Käse', oi: 'Schafe · Mehrzahl von oaie', 'smântână': 'Sauerrahm', taie: 'schneidet · a tăia', 'ața': 'der Faden · ață + Artikel', 'cuțitul': 'das Messer' },
  },
  ...MORE_TEXTS,
];

export const SCENARIOS = [
  { id: 'bunica', title: 'Kaffee bei Oma', role: 'o bunică din Iași, caldă, curioasă și puțin insistentă cu mâncarea', open: 'Vai, ce mare te-ai făcut! Hai, intră, stai jos. Ai mâncat ceva?' },
  { id: 'piata', title: 'Feilschen auf dem Markt', role: 'un vânzător de legume din piață, glumeț, care negociază', open: 'Poftiți, poftiți! Roșii de grădină, proaspete! Ce vă dau?' },
  { id: 'doctor', title: 'Beim Arzt', role: 'o doctoriță de familie, calmă, care pune întrebări despre simptome', open: 'Bună ziua, luați loc. Ce vă supără?' },
  { id: 'ghiseu', title: 'Auf dem Amt', role: 'o funcționară la ghișeu, corectă, dar cam grăbită', open: 'Următorul! Bună ziua. Pentru ce ați venit?' },
  { id: 'taxi', title: 'Im Taxi durch Iași', role: 'un taximetrist din Iași, vorbăreț, cu păreri despre orice', open: 'Bună ziua! Unde mergem? Nu sunteți de pe aici, nu?' },
  { id: 'prieteni', title: 'Abend mit Freunden', role: 'un prieten de 25 de ani din Iași, relaxat, vorbește colocvial', open: 'Salut! Ce faci, omule? Ieșim diseară?' },
  ...MORE_SCENARIOS,
];

// Artikel für «Überrasch mich»
export const WIKI = ['Iași', 'Palatul Culturii din Iași', 'Mihai Eminescu', 'Ion Creangă', 'Ștefan cel Mare', 'Mănăstirea Voroneț', 'Delta Dunării', 'Munții Carpați', 'Transfăgărășan', 'Castelul Bran', 'Vlad Țepeș', 'Sarmale', 'Mămăligă', 'Mărțișor', 'Automobile Dacia', 'Dacia 1300', 'Gheorghe Hagi', 'Nadia Comăneci', 'Simona Halep', 'Revoluția Română din 1989', 'Nicolae Ceaușescu', 'București', 'Cluj-Napoca', 'Brașov', 'Constanța', 'Marea Neagră', 'Urs brun', 'Henri Coandă', 'Constantin Brâncuși', 'George Enescu', 'Maria Tănase', 'Ciorbă', 'Dunărea', 'Limba română', 'Moldova', 'Cultura Cucuteni'];
