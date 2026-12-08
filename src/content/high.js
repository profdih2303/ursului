// Feinschliff für C1 und C2. Listen nur hinten ergänzen, der Fortschritt hängt an der Position.
// Auswahl: satz mit ___ | deutsch | richtig | falsch | falsch | warum
const rows = (t) => t.trim().split('\n').map((l) => l.trim().split(' | '));

export const HIGH = {
  coll: { name: 'Feste Verbindungen', pick: rows(`
Guvernul trebuie să ___ măsuri. | Die Regierung muss Massnahmen ergreifen. | ia | facă | pună | A lua măsuri: Massnahmen «nimmt» man.
Am ___ o hotărâre importantă. | Ich habe einen wichtigen Entschluss gefasst. | luat | făcut | prins | A lua o hotărâre, nicht a face.
Nu-ți ___ griji degeaba. | Mach dir nicht unnötig Sorgen. | face | lua | pune | A-și face griji.
Vreau să-ți ___ o întrebare. | Ich will dir eine Frage stellen. | pun | fac | dau | A pune o întrebare.
Firma a ___ faliment anul trecut. | Die Firma ist letztes Jahr in Konkurs gegangen. | dat | luat | pus | A da faliment.
Mi-a ___ dor de bunici. | Ich habe die Grosseltern vermisst. | fost | avut | făcut | Mi-e dor, also mi-a fost dor.
Proiectul a fost ___ în aplicare. | Das Projekt wurde umgesetzt. | pus | luat | dat | A pune în aplicare.
Trebuie să ___ cont de vreme. | Wir müssen das Wetter berücksichtigen. | ținem | luăm | avem | A ține cont de.
Discuția nu ___ niciun rost. | Die Diskussion hat keinen Sinn. | are | face | dă | A avea rost. «Face sens» ist eine Übersetzung aus dem Englischen.
Ploaia ne-a ___ peste cap planurile. | Der Regen hat unsere Pläne über den Haufen geworfen. | dat | pus | luat | A da peste cap.
Martorul a ___ o declarație. | Der Zeuge hat eine Aussage gemacht. | dat | pus | luat | A da o declarație. A lua o declarație macht der Polizist.
Au ___ de acord asupra prețului. | Sie haben sich auf den Preis geeinigt. | căzut | ajuns | venit | A cădea de acord.
Concursul va ___ loc în mai. | Der Wettbewerb findet im Mai statt. | avea | lua | ține | A avea loc.
Și-a ___ seama prea târziu. | Er hat es zu spät gemerkt. | dat | luat | făcut | A-și da seama.
Vestea l-a ___ pe gânduri. | Die Nachricht hat ihn nachdenklich gemacht. | pus | dat | luat | A pune pe gânduri.
Polițistul i-a ___ o amendă. | Der Polizist hat ihm eine Busse gegeben. | dat | făcut | pus | A da o amendă, formell: a aplica o amendă.
Profesorul ___ ore la liceu. | Der Lehrer unterrichtet am Gymnasium. | ține | face | pune | A ține ore oder a preda.
Au ___ capăt relației. | Sie haben die Beziehung beendet. | pus | dat | făcut | A pune capăt plus Dativ.
Nu ___ de cuviință să răspundă. | Er hielt es nicht für nötig zu antworten. | a găsit | a luat | a avut | A găsi de cuviință, gehoben.
Situația a ___ de sub control. | Die Lage ist ausser Kontrolle geraten. | scăpat | căzut | plecat | A scăpa de sub control.
A ___ la bun sfârșit lucrarea. | Sie hat die Arbeit zu Ende gebracht. | dus | pus | luat | A duce la bun sfârșit.
Ideea lui a ___ naștere într-un bar. | Seine Idee ist in einer Bar entstanden. | luat | dat | făcut | A lua naștere: entstehen. A da naștere: auslösen, gebären.
Reforma a ___ naștere unor proteste. | Die Reform hat Proteste ausgelöst. | dat | luat | pus | A da naștere plus Dativ.
Și-a ___ rămas-bun de la toți. | Er hat sich von allen verabschiedet. | luat | dat | spus | A-și lua rămas-bun.
Vă rog să ___ o cerere. | Bitte stellen Sie ein Gesuch. | depuneți | aruncați | băgați | A depune o cerere ist Amtssprache.
Judecătorul a ___ sentința. | Der Richter hat das Urteil verkündet. | pronunțat | spus | vorbit | A pronunța o sentință.
S-a ___ o greșeală. | Es ist ein Fehler passiert. | strecurat | intrat | căzut | S-a strecurat o greșeală: hat sich eingeschlichen.
Am dormit ___. | Ich habe wie ein Stein geschlafen. | buștean | pietre | perete | A dormi buștean.
E beat ___. | Er ist stockbetrunken. | mort | tun de apă | greu | Beat mort oder beat criță.
Era întuneric ___. | Es war stockdunkel. | beznă | noapte | mort | Întuneric beznă.
E sănătos ___. | Er ist kerngesund. | tun | fier | piatră | Sănătos tun.
Hainele mele sunt ude ___. | Meine Kleider sind klatschnass. | leoarcă | apă | ploaie | Ud leoarcă.
Mașina e nou-___. | Das Auto ist nagelneu. | nouță | nouă | cuie | Nou-nouț, nou-nouță.
S-a supărat ___. | Er ist furchtbar wütend geworden. | foc | tare-tare mult de | lemn | Supărat foc.
E îndrăgostit ___. | Er ist bis über beide Ohren verliebt. | lulea | ureche | cap | Îndrăgostit lulea.`) },
  reg: { name: 'Der richtige Ton', pick: rows(`
Stimată doamnă director, vă ___ să aprobați cererea mea. | Formeller Brief: Ich bitte Sie, mein Gesuch zu genehmigen. | rog | zic | implor, frate, | Vă rog să aprobați ist die feste Formel.
___, vă mulțumesc pentru răspuns. | Anfang eines formellen Mails | Stimate domnule Popa | Salutare, domnu' Popa | Dragul meu Popa | Stimate domnule plus Name.
___, Ana Ionescu | Schluss eines formellen Mails | Cu stimă | Pa-pa | Vă pup | Cu stimă oder Cu respect.
Ne ___ să vă informăm că cererea a fost respinsă. | Wir müssen Ihnen leider mitteilen, dass das Gesuch abgelehnt wurde. | vedem nevoiți | bagă-n seamă | doare-n cot | A se vedea nevoit să: gehoben für müssen.
Subsemnatul Ion Pop, ___ în Iași, solicit o adeverință. | Der Unterzeichnende Ion Pop, wohnhaft in Iași, ersucht um eine Bestätigung. | domiciliat | stau | căzut | So beginnt fast jede cerere.
Vă aducem la ___ că programul s-a modificat. | Wir teilen Ihnen mit, dass der Fahrplan geändert hat. | cunoștință | ureche | știre, băi, | A aduce la cunoștință.
Te bagi la o bere? ___! | Kommst du auf ein Bier? Bin dabei! | Mă bag | Accept cu deosebită plăcere | Se aprobă | Mă bag ist lockere Umgangssprache.
N-am ___ de mers acolo. | Kein Bock, dahin zu gehen. (locker) | chef | disponibilitatea | dispoziția sufletească | N-am chef.
Filmul a fost ___! | Der Film war mega! (unter Freunden) | mișto | satisfăcător | de natură plăcută | Mișto ist umgangssprachlich, nicht für den Chef.
În ___ celor de mai sus, vă solicităm o ofertă. | Aufgrund des oben Genannten bitten wir um eine Offerte. | baza | fața | spatele | În baza plus Genitiv.
Potrivit ___, accidentul s-a produs la ora șapte. | Laut den Behörden geschah der Unfall um sieben. | autorităților | autorități | autoritățile | Potrivit verlangt den Dativ.
Conform ___, chiria se plătește lunar. | Laut Vertrag wird die Miete monatlich bezahlt. | contractului | contractul | contract lui | Conform plus Dativ.
Datorită ___ tău am reușit. | Dank deiner Hilfe habe ich es geschafft. | ajutorului | ajutorul | ajutor | Datorită plus Dativ, nur bei Gutem.
Din cauza ___ am întârziat. | Wegen des Regens bin ich zu spät. | ploii | ploaia | ploaie | Din cauza plus Genitiv, bei Schlechtem.
Grație ___ medicilor, pacientul trăiește. | Dank der Mühe der Ärzte lebt der Patient. | eforturilor | eforturile | eforturi | Grație plus Dativ, gehoben.
V-aș fi ___ dacă mi-ați răspunde până vineri. | Ich wäre Ihnen dankbar, wenn Sie mir bis Freitag antworten. | recunoscător | mulțumit | de ajutor | Höfliche Bitte im Konditional.
Îmi ___ să vă contrazic. | Ich erlaube mir, Ihnen zu widersprechen. | permit | dau | las | Îmi permit să macht Widerspruch höflich.
Cu tot ___, nu sunt de acord. | Bei allem Respekt, ich bin nicht einverstanden. | respectul | respect | respectului | Cu tot respectul.
Dânsa vine mai târziu. «Dânsa» ist ___. | Sie kommt später. | höflicher als «ea» | eine Beleidigung | nur für Kinder | Dânsul, dânsa: mittlere Höflichkeit. In der Moldau auch für Dinge.
Dumneavoastră ___ dreptate. | Sie haben recht. (zu einer Person) | aveți | are | ai | Immer die Form von voi, auch für eine Person.
Mata ce ___ de vânzare? | Was haben Sie zu verkaufen? (Dorf, moldauisch) | ai | aveți | au | Mata steht mit der Form von tu.
Raportul ___ în evidență lipsa fondurilor. | Der Bericht hebt den Geldmangel hervor. | scoate | bagă | zice | A scoate în evidență.
Fenomenul se ___ în rândul tinerilor. | Das Phänomen zeigt sich bei Jugendlichen. | manifestă | face văzut de | pune | Sachlicher Stil.
Este de la sine ___ că plătim noi. | Es versteht sich von selbst, dass wir zahlen. | înțeles | știut | zis | De la sine înțeles.`) },
  nuan: { name: 'Feine Unterschiede', pick: rows(`
Nu e prost, ___ leneș. | Er ist nicht dumm, sondern faul. | ci | dar | iar | Nach einer Verneinung, die korrigiert wird, steht ci.
Eu gătesc, ___ tu speli vasele. | Ich koche, und du wäschst ab. | iar | ci | însă că | Iar stellt zwei Dinge nebeneinander.
E scump, ___ merită. | Es ist teuer, aber es lohnt sich. | dar | ci | iar | Dar ist das normale aber.
Mi-a spus ___ vine mâine. | Er hat mir gesagt, dass er morgen kommt. | că | să | ca | Că für Tatsachen.
Mi-a spus ___ vin mâine. | Er hat mir gesagt, ich solle morgen kommen. | să | că | dacă | Să macht daraus eine Aufforderung.
Vreau ca Ana ___ rămână. | Ich will, dass Ana bleibt. | să | că | a | Ca ... să, wenn etwas dazwischensteht.
Nu știu ___ vine. | Ich weiss nicht, ob er kommt. | dacă | că | să | Dacă heisst hier ob.
Deși era obosit, ___ lucrat până târziu. | Obwohl er müde war, hat er bis spät gearbeitet. | a | să | ar | Nach deși steht die Wirklichkeit, kein Konditional.
Chiar dacă ___ ploua, tot am ieși. | Selbst wenn es regnen würde, gingen wir raus. | ar | a | va fi | Chiar dacă plus Konditional für Ausgedachtes.
Să fi știut, nu ___. | Hätte ich es gewusst, wäre ich nicht gekommen. | veneam | vin | venisem mâine | Imperfekt statt aș fi venit ist völlig normal im Gespräch.
O fi acasă la ora asta. Das heisst: ___ | O fi acasă la ora asta. | Er ist wohl zu Hause | Er war zu Hause | Er muss nach Hause | O fi drückt eine Vermutung aus.
Cică s-a mutat. Das heisst: ___ | Cică s-a mutat. | Angeblich ist er umgezogen | Er will umziehen | Zum Glück ist er umgezogen | Cică: man sagt, dass.
Parcă îl cunosc. Das heisst: ___ | Parcă îl cunosc. | Ich glaube, ich kenne ihn | Ich parkiere bei ihm | Ich kenne ihn gar nicht | Parcă: es scheint mir, als ob.
Era să cad. Das heisst: ___ | Era să cad. | Ich wäre fast gefallen | Ich musste fallen | Ich bin gefallen | Era să plus Verb: beinahe.
Tocmai ___ când ai sunat. | Ich wollte gerade gehen, als du anriefst. | plecam | am plecat mâine | plec | Imperfekt für das, was gerade im Gang war.
Mai bine ___ acasă ieri. | Wärst du gestern besser zu Hause geblieben. | rămâneai | rămâi | vei rămâne | Mai bine plus Imperfekt: verpasste bessere Möglichkeit.
Pe cât e de frumoasă, pe ___ e de deșteaptă. | So schön sie ist, so klug ist sie auch. | atât | cât | așa | Pe cât, pe atât.
Cu cât citești mai mult, cu ___ știi mai multe. | Je mehr du liest, desto mehr weisst du. | atât | cât | tot | Cu cât, cu atât.
Nu numai că a venit, ___ a adus și tort. | Er ist nicht nur gekommen, sondern hat auch Torte gebracht. | dar | iar | ori | Nu numai că ..., dar ... și.
Fie vii, ___ nu, tot plecăm. | Ob du kommst oder nicht, wir gehen. | fie | ci | iar | Fie ... fie oder fie că ... fie că.
Oricât ___ de greu, continuăm. | So schwer es auch sein mag, wir machen weiter. | ar fi | este să | fusese | Oricât ar fi de.
De-ar ___ odată vacanța! | Wenn doch endlich Ferien wären! | veni | vine | venit | De-ar plus Grundform: Wunsch.
Casa ___ geamuri sunt sparte e goală. | Das Haus, dessen Fenster kaputt sind, ist leer. | ale cărei | a cărei | al cărei | Erstes Wort nach dem Besessenen (geamuri), cărei nach dem Besitzer (casa).
Omul ___ i-am dat cheia a plecat. | Der Mann, dem ich den Schlüssel gab, ist weg. | căruia | pe care | cărui | Căruia steht allein, cărui vor einem Nomen.
Cartea pe care ___ citit-o e bună. | Das Buch, das ich gelesen habe, ist gut. | am | o am | am o | Das o hängt hinten: am citit-o.
E cel mai bun film ___ l-am văzut. | Es ist der beste Film, den ich gesehen habe. | pe care | care | ce pe | Gepflegt immer pe care.
Niciunul dintre ei nu ___. | Keiner von ihnen ist gekommen. | a venit | au venit | veniră | Niciunul ist Einzahl.
Majoritatea oamenilor ___ asta. | Die meisten Leute glauben das. | cred | crezi | credem că | Majoritatea plus Mehrzahl ist üblich und erlaubt.
Mă ___ capul. | Ich habe Kopfweh. | doare | dor | durează | Ein Kopf: doare. Mă dor picioarele: mehrere.
Filmul ___ două ore. | Der Film dauert zwei Stunden. | durează | doare | ține minte | A dura, nicht a durea.`) },
  norm: { name: 'Was sogar Rumänen falsch machen', pick: rows(`
___ place muzica. | Mir gefällt die Musik. | Îmi | Mă | Eu | Mie îmi place ist betont, îmi place neutral.
Vreau să ___ atent. | Ich will, dass du aufmerksam bist. | fii | fi | fiii | Să fii mit zwei i. A fi, voi fi, aș fi mit einem.
Nu ___ supărat! | Sei nicht böse! | fi | fii | fiți tu | Verneinter Befehl zu einer Person: nu fi.
___ cuminte! | Sei brav! | Fii | Fi | Fiii | Bejahter Befehl: fii.
Ar trebui să ___ mai des. | Du solltest öfter schreiben. | scrii | scri | scriii | Das i gehört zum Stamm, das zweite zur Endung.
Nu ___ nimic pe perete. | Schreib nichts an die Wand. (zu einer Person) | scrie | scrii | scri | Nu plus Grundform: nu scrie.
___ doi frați ai mei sunt plecați. | Meine beiden Brüder sind weg. | Cei | Ce-i | Cei-i | Cei: die. Ce-i: was ist.
Vino ___ repede. | Komm so schnell wie möglich. | cât mai | cât de cât | cât-mai | Cât mai plus Adverb.
Am văzut ___ o dată. | Ich habe es nur einmal gesehen. | numai | nu mai | num-ai | Numai: nur. Nu mai: nicht mehr.
___ vreau să aud. | Ich will nichts mehr hören. | Nu mai | Numai | Nu-mai | Nu mai: nicht mehr.
Nu am ___ bilet. | Ich habe kein einziges Billett. | niciun | nici un | nici-un | Seit 2005 zusammen: niciun, nicio.
Nu am nici un bilet, ___ două. | Ich habe weder ein Billett noch zwei. | nici | ci | niciun | Getrennt nur beim Zählen: nici un, nici două.
Ei ___ plac dulciurile. | Ihr gefallen Süssigkeiten. | îi | își | ii | Ei îi plac: Dativ doppelt.
Copiii ___ jucăriile. | Die Kinder räumen ihre Sachen auf. | își strâng | îi strâng | iși strâng | Își mit î: ihre eigenen.
Fetele sunt ___ de obosite. | Die Mädchen sind so müde. | atât | atâte | atâtea | Atât de bleibt immer gleich.
E o problemă ___ gravă. | Es ist ein ziemlich schweres Problem. | destul de | destulă de | destul | Destul de plus Eigenschaft, unverändert.
Sunt fete ___ frumoase. | Es sind nun wirklich schöne Mädchen. | chiar | chiare | chiară | Chiar ändert sich nie.
Ea este ___ bolnavă. | Sie ist schwer krank. | foarte | foartă | multă | Foarte ändert sich nie.
Ne vedem la ora ___. | Wir sehen uns um zwölf. | douăsprezece | doisprezece | doișpe | Uhrzeiten sind weiblich: douăsprezece.
Am cumpărat două ouă ___. | Ich habe zwei frische Eier gekauft. | proaspete | proaspăte | proaspeți | Proaspăt, proaspătă, proaspeți, proaspete.
Mă ___ la film. | Ich schaue einen Film. | uit | uite | ui | A se uita la.
Lui ___ placă filmul. | Ihm wird der Film gefallen. | o să-i | o să-l | o săi | Lui îi place: Dativ, also o să-i placă.
Azi nu merg la ___. | Heute gehe ich nicht zur Arbeit. | serviciu | servici | servicii | La serviciu. Servici hört man oft, gilt aber als Fehler.
Repede, ca să nu ___! | Schnell, damit wir nicht zu spät kommen! | întârziem | întărziem | intârziăm | A întârzia: întârziem, immer mit â.
Vă ___ la masă. | Ich lade Sie zum Essen ein. | poftesc | poftez | poftiesc | A pofti: poftesc.
Eu ___ devreme. | Ich stehe früh auf. | mă trezesc | mă trez | mă trezăsc | Verben auf -i oft mit -esc.
Ieri m-am ___ la dentist. | Gestern war ich beim Zahnarzt. | dus | duit | ducat | Dus ist das Partizip von a duce.
Trebuiau ___ toate. | Alles hätte verkauft werden müssen. | vândute | vinde | vândut | Trebuie plus Partizip richtet sich nach der Sache.`) },
};

// Redewendungen: rumänisch = was es heisst = wörtlich
export const IDIOMS = `
A bate câmpii=Unsinn reden=die Felder schlagen
A o lua la sănătoasa=abhauen, die Beine in die Hand nehmen=es zum Gesunden nehmen
A face din țânțar armăsar=aus einer Mücke einen Elefanten machen=aus der Mücke einen Hengst
A se uita ca pisica la calendar=nur Bahnhof verstehen=schauen wie die Katze auf den Kalender
A plimba ursul=sich verziehen, Leine ziehen=den Bären spazieren führen
A-i pica fisa=es endlich kapieren=der Jeton fällt
A vinde castraveți la grădinar=jemandem etwas erklären, was er besser weiss=dem Gärtner Gurken verkaufen
A-i sări muștarul=an die Decke gehen=der Senf springt
A tăia frunză la câini=faulenzen=den Hunden Laub schneiden
A freca menta=herumhängen statt arbeiten=die Minze reiben
A umbla cu cioara vopsită=jemanden täuschen wollen=mit der gefärbten Krähe herumlaufen
A căuta nod în papură=das Haar in der Suppe suchen=einen Knoten im Schilf suchen
A-și lua inima în dinți=sich ein Herz fassen=das Herz zwischen die Zähne nehmen
A da ortul popii=den Löffel abgeben=dem Priester die Münze geben
A face cu ochiul=zuzwinkern=mit dem Auge machen
A trage pe sfoară=übers Ohr hauen=auf die Schnur ziehen
A duce de nas=an der Nase herumführen=an der Nase führen
A scoate din sărite=zur Weissglut treiben=aus den Sprüngen holen
A fi în al nouălea cer=im siebten Himmel sein=im neunten Himmel sein
A-i lăsa gura apă=das Wasser läuft einem im Mund zusammen=der Mund lässt Wasser
A pune bețe în roate=Steine in den Weg legen=Stöcke in die Räder stecken
A bate fierul cât e cald=eine Gelegenheit sofort nutzen=das Eisen schlagen, solange es warm ist
A da din casă=Geheimnisse ausplaudern=aus dem Haus geben
A avea pâinea și cuțitul=am Drücker sitzen=Brot und Messer haben
A se da cu capul de pereți=verzweifelt bereuen=sich den Kopf an die Wände schlagen
A-și băga nasul unde nu-i fierbe oala=sich in fremde Sachen einmischen=die Nase reinstecken, wo der Topf nicht kocht
A nu avea toate țiglele pe casă=nicht alle Tassen im Schrank haben=nicht alle Ziegel auf dem Haus haben
A fi cu musca pe căciulă=ein schlechtes Gewissen haben=mit der Fliege auf der Mütze sein
A strica orzul pe gâște=Perlen vor die Säue werfen=Gerste an Gänse verschwenden
A ajunge la sapă de lemn=völlig verarmen=bei der Holzhacke ankommen
A face haz de necaz=mit Galgenhumor nehmen=Spass aus dem Kummer machen
A-i merge buhul=einen Ruf haben, in aller Munde sein=das Gerücht geht
A lua la rost=zur Rede stellen=nach dem Sinn nehmen
A lua pe cineva peste picior=jemanden auf den Arm nehmen=über das Bein nehmen
A o face de oaie=es gründlich vermasseln=es nach Schafsart machen
A da cu bâta în baltă=ins Fettnäpfchen treten=mit dem Knüppel in den Teich schlagen
A călca pe bec=einen Fehltritt begehen=auf die Glühbirne treten
A se face luntre și punte=alles Mögliche versuchen=sich zu Kahn und Brücke machen
A-i ieși pe nas=einem teuer zu stehen kommen=aus der Nase wieder herauskommen
A rămâne cu buza umflată=leer ausgehen=mit geschwollener Lippe bleiben
A da sfoară în țară=es überall herumerzählen=Schnur ins Land geben
A-și face de cap=tun, was einem passt=sich nach dem Kopf machen
A avea un as în mânecă=ein Ass im Ärmel haben=ein Ass im Ärmel haben
A fi tobă de carte=sehr belesen sein=eine Trommel voll Buch sein
A fi ușă de biserică=ein Unschuldslamm sein=eine Kirchentür sein
A avea mâncărime la limbă=kein Geheimnis für sich behalten=Juckreiz an der Zunge haben
A se lăsa păgubaș=es aufgeben=sich als Geschädigter geben
A îndruga verzi și uscate=dummes Zeug schwatzen=Grünes und Trockenes spinnen
A lega două vorbe=einen Satz zustande bringen=zwei Wörter verbinden
A trage un pui de somn=ein Nickerchen machen=ein Küken Schlaf ziehen
A sta cu mâinile în sân=untätig zuschauen=mit den Händen an der Brust stehen
A o lăsa moartă=ein Thema ruhen lassen=sie tot lassen
A-și da arama pe față=sein wahres Gesicht zeigen=das Kupfer zeigen
A nu-i fi boii acasă=schlecht gelaunt sein=die Ochsen sind nicht zu Hause
A mânca pe cineva din ochi=jemanden anhimmeln=mit den Augen essen
A pune paie pe foc=Öl ins Feuer giessen=Stroh aufs Feuer legen
A nu mai avea încotro=keine andere Wahl haben=kein Wohin mehr haben
Cât ai zice pește=im Nu=so lange, wie man Fisch sagt
La paștele cailor=am Sankt-Nimmerleins-Tag=an Ostern der Pferde
Din cale-afară de=überaus=aus dem Weg hinaus
Cu noaptea-n cap=in aller Herrgottsfrühe=mit der Nacht im Kopf
Ca pe roate=wie geschmiert=wie auf Rädern
Vrând-nevrând=wohl oder übel=wollend, nicht wollend
Pe apa sâmbetei=verloren, den Bach runter=auf dem Wasser des Samstags
Câinele care latră nu mușcă=Wer laut droht, tut meistens nichts=Der Hund, der bellt, beisst nicht
Ai carte, ai parte=Bildung zahlt sich aus=Hast du ein Buch, hast du Anteil
Cine se scoală de dimineață departe ajunge=Morgenstund hat Gold im Mund=Wer früh aufsteht, kommt weit
Nu da vrabia din mână pe cioara de pe gard=Lieber der Spatz in der Hand als die Taube auf dem Dach=Gib den Spatz in der Hand nicht für die Krähe auf dem Zaun
Așchia nu sare departe de trunchi=Der Apfel fällt nicht weit vom Stamm=Der Splitter springt nicht weit vom Stamm
Buturuga mică răstoarnă carul mare=Auch Kleine können Grosse zu Fall bringen=Der kleine Baumstumpf kippt den grossen Karren
La plăcinte înainte, la război înapoi=Beim Vergnügen vorne, bei der Arbeit hinten=Bei Kuchen nach vorn, im Krieg nach hinten
Lupul își schimbă părul, dar năravul ba=Niemand ändert seinen Charakter=Der Wolf wechselt das Haar, aber nicht die Unart
Vorba dulce mult aduce=Mit Freundlichkeit erreicht man viel=Das süsse Wort bringt viel
Graba strică treaba=Eile mit Weile=Die Eile verdirbt die Arbeit
Cine râde la urmă râde mai bine=Wer zuletzt lacht, lacht am besten=Wer am Ende lacht, lacht besser
`.trim().split('\n').map((l) => l.split('='));
