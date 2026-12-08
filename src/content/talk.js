import { INSULT } from './calls.js';
// Was die Figuren am Telefon zwischendurch sagen. Alles wird mit scripts/voice.mjs eingesprochen.
export const TALK = {
  unclear: ['Se aude cam prost. Mai spuneți o dată?', 'Cum ați zis? N-am prins.', 'Scuze, e zgomot aici. Încă o dată?', 'Nu v-am auzit bine.'],
  again: ['Deci, mai zic o dată.', 'Ziceam așa.', 'Sigur, repet.'],
  slow: ['Bine, o luăm mai încet.', 'Sigur, vorbesc mai rar.'],
  wait: ['Sigur, aștept.', 'Nicio grabă.', 'Bine, vă las un moment.'],
  lang: ['Eu doar română știu. Ne înțelegem noi.', 'Mergem pe română, că altfel mă încurc.'],
  price: ['Vă spun la final cât face.', 'Depinde. Facem socoteala la urmă.', 'Nu e scump, vedeți imediat.'],
  rush: ['Mă mișc cât pot de repede.', 'Imediat, mai avem puțin.', 'Atunci scurtăm.'],
  sorry: ['Nu-i nimic.', 'Se mai întâmplă.', 'Nicio problemă.'],
  how: ['Mult de lucru, ca de obicei.', 'Merge, merge. Să revenim.', 'Greu, dar rezistăm.'],
  hello: ['Bună, bună.', 'Da, bună ziua.'],
  thanks: ['Cu plăcere, dar n-am terminat.', 'Pentru puțin. Mai am o întrebare.'],
  rude: ['Vorbiți frumos, vă rog.', 'Alo, ce-i cu tonul ăsta?', 'Eu v-am vorbit frumos.'],
  rude2: ['Încă una și am încheiat discuția.', 'Vă mai rog o singură dată: fără înjurături.', 'Nu stau să ascult așa ceva.'],
  hangup: ['Gata, până aici. La revedere!', 'Mergeți să înjurați în altă parte.', 'Am încheiat. Următorul!'],
  hum: ['Aha.', 'Așa.', 'Da, da.', 'Hm, stați așa.'],
};
export const TALK_DU = {
  unclear: ['Nu se aude, frate. Mai zi o dată.', 'Ce? E gălăgie în bucătărie.', 'N-am prins. Cum?'],
  again: ['Ziceam așa.', 'Deci, încă o dată.'], slow: ['Bine, o iau mai încet.'], wait: ['Hai că aștept.', 'Bine, gândește-te.'],
  lang: ['Eu știu doar română și un pic de italiană. De la pizza.'], price: ['Îți zic la final.', 'Vreo șaizeci, hai.'],
  rush: ['Fac cât pot, n-am decât două mâini.', 'Pizza nu știe că te grăbești.'], sorry: ['Stai liniștit.', 'Nu-i bai.'], how: ['Cald, frate. Stau lângă cuptor.', 'Nebunie aici. Zi comanda.'],
  hello: ['Salut, salut.'], thanks: ['Cu drag, dar stai, că n-am terminat.'],
  rude: ['Băi, ușor cu vorba.', 'Ai sunat să înjuri sau să mănânci?'], rude2: ['Mai zi una și rămâi flămând.', 'Ultima dată îți zic: vorbește normal.'], hangup: ['Gata, fă-ți singur pizza!', 'Pa! Mănâncă pâine.'],
  hum: ['Aha.', 'Așa.', 'Da, da.'],
};

const e = (ask, on, help, any) => ({ ask, on, help, any });
const YES = /\b(da|sigur|bine|ok|desigur|perfect|vreau|va rog|te rog|hai|merge|bun|buna|aduceti|puneti|pot)\b/;
const NO = /\b(nu|fara|nimic|lasati|las o|altceva|nu conteaza)\b/;
// Zwischenfälle. Jede Antwort zählt, aber Ja und Nein werden verschieden beantwortet.
export const EVENTS = {
  restaurant: [
    e(['Vai, îmi pare rău, tocmai mi-a zis bucătăria că durează patruzeci de minute. Așteptați?'], [[NO, 'Atunci le spun să se grăbească.'], [YES, 'Vă aduc niște măsline între timp.']], [['Da, așteptăm.', 'Ja, wir warten.'], ['Nu, e prea mult.', 'Nein, das ist zu lang.']], ['Bine, vedem ce putem face.']),
    e(['Scuzați, masa asta era de fapt rezervată. Vă deranjează să vă mutați lângă geam?'], [[/\b(nu ma|nu ne|nu deranjeaza|nicio|bine|da|sigur|ok)\b/, 'Mulțumesc mult, foarte amabil.'], [NO, 'Bine, atunci îi mut pe ei.']], [['Nu, nicio problemă.', 'Nein, kein Problem.'], ['Noi rămânem aici.', 'Wir bleiben hier.']], ['Bine, rezolvăm.']),
    e(['Vedeți că azi cântă și o formație. Vă deranjează muzica tare?'], [[NO, 'Perfect, că altfel era greu.'], [YES, 'Vă pun mai în spate atunci.']], [['Nu, îmi place.', 'Nein, gefällt mir.'], ['Da, vrem liniște.', 'Ja, wir wollen Ruhe.']], ['Am înțeles.']),
  ],
  casa: [
    e(['Domnul din spate are doar o apă. Îl lăsați în față?'], [[NO, 'Nu-i nimic, așteaptă omul.'], [YES, 'Foarte amabil. Gata, continuăm.']], [['Da, sigur.', 'Ja, sicher.'], ['Nu, mă grăbesc și eu.', 'Nein, ich habe es auch eilig.']], ['Bine, mergem mai departe.']),
    e(['Stați puțin, mi-a picat sistemul. Aveți răbdare două minute?'], [[NO, 'Nici eu nu am, credeți-mă. Gata, merge.'], [YES, 'Mulțumesc. Uite, și-a revenit.']], [['Da, nu-i problemă.', 'Ja, kein Problem.'], ['Nu prea, mă grăbesc.', 'Nicht wirklich, ich habe es eilig.']], ['Gata, merge din nou.']),
  ],
  taxi: [
    e(['Mașina cea mai apropiată n-are aer condiționat. E bine și așa?'], [[NO, 'Atunci mai durează zece minute.'], [YES, 'Bun, vine repede.']], [['Da, nu contează.', 'Ja, egal.'], ['Nu, vreau alta.', 'Nein, ich will ein anderes.']], ['Bine, notez.']),
    e(['E blocat la Podu Roș, un accident. Ocolim, dar costă mai mult. De acord?'], [[NO, 'Atunci stați în trafic, vă spun de pe acum.'], [YES, 'Bine, îi zic șoferului.']], [['Da, ocoliți.', 'Ja, fahren Sie aussen rum.'], ['Nu, mergem normal.', 'Nein, wir fahren normal.']], ['Bine, vedem pe drum.']),
  ],
  farmacie: [
    e(['Aspirina obișnuită s-a terminat. Vă dau ceva asemănător?'], [[NO, 'Atunci încercați la farmacia de peste drum.'], [YES, 'E același lucru, doar altă cutie.']], [['Da, e bine.', 'Ja, ist gut.'], ['Nu, atunci fără.', 'Nein, dann ohne.']], ['Bine, vedem.']),
    e(['Conduceți azi? Că asta vă face somnoros.'], [[NO, 'Perfect, atunci puteți lua liniștit.'], [/\b(da|conduc|masina|lucrez)\b/, 'Atunci luați abia diseară.']], [['Nu, sunt pe jos.', 'Nein, ich bin zu Fuss.'], ['Da, trebuie să conduc.', 'Ja, ich muss fahren.']], ['Aveți grijă oricum.']),
  ],
  hotel: [
    e(['Vă spun cinstit, liftul e stricat azi. Vă ajut cu bagajele?'], [[NO, 'Cum doriți. Scara e în stânga.'], [YES, 'Vine imediat un coleg.']], [['Da, vă rog.', 'Ja, bitte.'], ['Nu, mă descurc.', 'Nein, ich komme zurecht.']], ['Bine, ne descurcăm.']),
    e(['Sus e o nuntă, până pe la trei. Vă mut mai departe de sală?'], [[NO, 'Atunci poate coborâți și dumneavoastră la dans.'], [YES, 'Vă dau camera din capăt.']], [['Da, vreau să dorm.', 'Ja, ich will schlafen.'], ['Nu, nu mă deranjează.', 'Nein, stört mich nicht.']], ['Bine, am notat.']),
  ],
  gara: [
    e(['Trenul ăsta are deja o oră întârziere. Îl vreți totuși?'], [[NO, 'Vă caut altul. Gata, am găsit.'], [YES, 'Curajos. Bine, îl las.']], [['Da, n-am încotro.', 'Ja, ich habe keine Wahl.'], ['Nu, alt tren.', 'Nein, einen anderen Zug.']], ['Bine, vedem.']),
    e(['Mi s-a blocat imprimanta. Vă trimit biletul pe telefon?'], [[NO, 'Atunci îi dau un pumn. Uite, merge.'], [YES, 'Gata, ar trebui să ajungă.']], [['Da, e mai simplu.', 'Ja, ist einfacher.'], ['Nu, îl vreau pe hârtie.', 'Nein, ich will es auf Papier.']], ['Stați, că și-a revenit.']),
  ],
  piata: [
    e(['Gustați o felie! Nu-i așa că e dulce?'], [[NO, 'Cum nu? Mai gustați una!'], [YES, 'V-am zis eu. De la mama, din Vaslui.']], [['Da, e foarte bună.', 'Ja, sehr gut.'], ['Nu prea.', 'Nicht wirklich.']], ['Vă spun eu, e cea mai bună.']),
    e(['Vecinul de alături vinde mai ieftin, dar ale lui sunt din Turcia. Ce preferați?'], [[/\b(vecin\w*|ieftin\w*|turcia)\b/, 'Duceți-vă, duceți-vă. Vă întoarceți voi.'], [/\b(dumneavoastra|astea|romanesti|tau|bune|aici|ale)\b/, 'Așa te vreau, om cu gust.']], [['Pe astea, românești.', 'Diese hier, rumänische.'], ['Ce e mai ieftin.', 'Was billiger ist.']], ['Eu zic să rămâneți la mine.']),
  ],
  programare: [
    e(['Rămâneți pe fir, îmi sună și celălalt telefon. Gata, am revenit. Mai sunteți?'], [[/\b(da|sunt|aici|alo)\b/, 'Bun, scuze.']], [['Da, sunt aici.', 'Ja, ich bin da.']], ['Bun, continuăm.']),
    e(['Domnul doctor e plecat toată luna. Vă văd la doamna doctor Rusu, e bine?'], [[NO, 'Atunci trebuie să așteptați până în ianuarie.'], [YES, 'E foarte bună, o să vedeți.']], [['Da, e bine.', 'Ja, ist gut.'], ['Nu, îl aștept pe el.', 'Nein, ich warte auf ihn.']], ['Bine, am notat.']),
  ],
  pizza: [
    e(['Stai, că tocmai mi-a ars una. Mai ești acolo?'], [[/\b(da|sunt|aici|alo)\b/, 'Bun. A ta iese bine, promit.']], [['Da, sunt aici.', 'Ja, ich bin da.']], ['Bun, continuăm.']),
    e(['Avem azi două la preț de una. Mai bagi una?'], [[NO, 'Tu pierzi, frate.'], [YES, 'Așa te vreau. Două, deci.']], [['Da, hai.', 'Ja, los.'], ['Nu, ajunge una.', 'Nein, eine reicht.']], ['Bine, vedem.']),
  ],
  curier: [
    e(['Stați, că mă claxonează unu. Ce nesimțit! Gata. Mai sunteți?'], [[/\b(da|sunt|aici|alo)\b/, 'Bun, scuze.']], [['Da, vă aud.', 'Ja, ich höre Sie.']], ['Bun, continuăm.']),
    e(['Pachetul e cam lovit la un colț. Îl luați așa?'], [[NO, 'Atunci scriu refuz și îl duc înapoi.'], [YES, 'Dinăuntru sigur e bun.']], [['Da, îl iau.', 'Ja, ich nehme es.'], ['Nu, vreau să-l deschid întâi.', 'Nein, ich will es zuerst öffnen.']], ['Bine, facem poză.']),
  ],
};
// Diese Fragen kommen nicht in jedem Gespräch
export const OPTIONAL = { restaurant: [3], casa: [0, 4], taxi: [4], farmacie: [4], hotel: [4], gara: [4], piata: [3], programare: [4], pizza: [2], curier: [3] };

const BOLD = /\b(nu|ba|tu|eu|da|si|ce|cine|vorbeste|vorbesti|frumos|crezi|politia|chem|locul|loc|masina|muta|pleaca|taci|gura|treaba|lasa|pace|zici|stii|auda|abia|terminat|nimeni|inceput|rusine|tie)\b/;
export const FIGHT_TALK = {
  same: ['Asta ai mai zis-o. Altceva n-ai?', 'Te repeți, campionule.', 'Schimbă placa, că am auzit-o.'],
  mother: ['Băi, de mama să nu te legi!', 'Mama mea te-ar bate cu papucul.', 'Zi-i și ei în față, dacă ai curaj!'],
  polite: ['Ce politicos ești! Tot nu mă mut.', 'Cu frumosul nu merge la mine.', 'Acum o dai pe drăgălășenii?'],
  sorry: ['Acum îți pare rău, da?', 'Scuzele nu mută mașina.'],
  again: ['Ești și surd?', 'Curăță-ți urechile! Zic încă o dată.'],
  hum: ['Ha!', 'Ia auzi!', 'Măi, să fie!'],
  steps: [
    e(['Ai mașină de fițe și zero bun-simț.', 'Te crezi șmecher pentru că ai claxon?', 'De unde ai ieșit, din pădure?'], [[INSULT, 'Uuu, ne-am enervat!', 'Vezi că te doare gâtul de la atâta țipat.'], [BOLD, 'Las-o mai ușor, filozofule.', 'Vorbe, vorbe.']], [['Din pădure ești tu, țărane!', 'Aus dem Wald kommst du, du Bauer!'], ['Vezi-ți de treaba ta!', 'Kümmere dich um deinen Kram!']]),
    e(['Uite, se uită tot cartierul la tine. Nu ți-e rușine?', 'Țipă mai tare, că nu te-a auzit și bunica de la patru!'], [[INSULT, 'Auziți, oameni buni, cum vorbește!', 'Bravo, acum știe toată strada.'], [BOLD, 'Mie? Niciodată.', 'Să se uite, n-am treabă.']], [['Să-ți fie ție rușine, nesimțitule!', 'Schäm du dich, du unverschämter Kerl!'], ['Nu mi-e rușine deloc.', 'Ich schäme mich gar nicht.']]),
    e(['Stau cinci minute. Ce, mori?', 'Doar iau o pâine și plec. Ai răbdare!'], [[INSULT, 'Pentru cinci minute te ambalezi așa?', 'Cu gura aia nu mai mănânci nimic azi.'], [BOLD, 'Bine, zece minute atunci.', 'Răbdare, frate, răbdare.']], [['Cinci minute, pe dracu!', 'Fünf Minuten, am Arsch!'], ['Nu, pleacă acum!', 'Nein, fahr jetzt weg!']]),
    e(['Știi tu cine sunt eu?', 'Eu am pile la primărie, să știi!'], [[INSULT, 'Îți notez numărul, să știi!', 'O să regreți vorba asta.'], [BOLD, 'Mă rog, nici nu contează.', 'Bine, nu sunt nimeni. Și?']], [['Ești un fraier, atât.', 'Du bist ein Trottel, mehr nicht.'], ['Cine te-a întrebat?', 'Wer hat dich gefragt?']]),
  ],
};
// Für jeden anderen Streit, ohne Parkplatz
export const FIGHT_ANY = {
  same: FIGHT_TALK.same, mother: FIGHT_TALK.mother, again: FIGHT_TALK.again, hum: FIGHT_TALK.hum,
  polite: ['Ce politicos, dintr-odată! Nu ține.', 'Cu frumosul nu merge la mine.', 'Acum o dai pe drăgălășenii?'],
  sorry: ['Acum îți pare rău, da?', 'Scuzele nu ajută la nimic.'],
  steps: [
    e(['Știi tu cine sunt eu?', 'Am un văr la poliție, să știi!'], [[INSULT, 'O să regreți vorba asta.', 'Îi spun și lui văru-meu ce-ai zis!'], [BOLD, 'Mă rog, nici nu contează.', 'E văr de-al doilea, dar tot văr.']], [['Cine te-a întrebat?', 'Wer hat dich gefragt?'], ['Ești un nimeni, atât.', 'Du bist ein Niemand, mehr nicht.'], ['Mă doare-n cur cine ești!', 'Mir scheissegal, wer du bist!']]),
    e(['Se uită lumea la noi. Nu ți-e rușine?', 'Mai încet, că ne aude tot cartierul!'], [[INSULT, 'Bravo, acum știe toată strada.', 'Auziți, oameni buni, cum vorbește!'], [BOLD, 'Mie? Niciodată.', 'Să se uite, n-am treabă.']], [['Să-ți fie ție rușine!', 'Schäm du dich!'], ['Nu mi-e rușine deloc.', 'Ich schäme mich gar nicht.'], ['Să audă toți ce nesimțire!', 'Sollen alle hören, was für eine Frechheit!']]),
    e(['Ai terminat sau mai ai?', 'Atât poți? Mă așteptam la mai mult.'], [[INSULT, 'A, mai aveai. Frumos.', 'Asta e nouă, o țin minte.'], [BOLD, 'Bine, te ascult. Sau nu.', 'Vorbe, vorbe.']], [['Nu, abia am început!', 'Nein, ich fange gerade erst an!'], ['Tacă-ți fleanca!', 'Halt die Klappe!'], ['Cu tine am terminat.', 'Mit dir bin ich fertig.']]),
  ],
};
export const eventsOf = (c) => EVENTS[c.id] || c.events || [];
export const talkOf = (c) => ({ ...(c.id === 'parcare' ? FIGHT_TALK : c.fight ? FIGHT_ANY : c.id === 'pizza' ? TALK_DU : TALK), ...c.talk });
// Alle Sätze pro Stimme, für die Aufnahme
export const talkLines = (c) => { const { steps = [], ...l } = talkOf(c); return [...Object.values(l).flat(), ...[...eventsOf(c), ...steps].flatMap((x) => [...x.ask, ...x.on.flatMap((o) => o.slice(1)), ...(x.any || [])])]; };
