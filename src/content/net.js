// Handgemachtes Wortnetz. syn gleich, ant Gegenteil, mit gehört dazu, tun Verben dazu, fam Wortfamilie, note Unterschied.
const raw = `
musafir|syn:oaspete,invitat|ant:gazdă|mit:vizită,masă,casă|tun:primi,invita,vizita,găzdui|note:Musafir sagt man zu Hause im Alltag, besonders für Besuch. Oaspete klingt gehobener, etwa im Hotel oder in einer Rede. Invitat ist, wer eingeladen wurde.
oaspete|syn:musafir,invitat|ant:gazdă|mit:hotel,vizită|fam:ospitalitate,ospitalier|note:Bedeutet dasselbe wie musafir, klingt aber feierlicher. Bei deinen Eltern heisst es musafir, und das ist völlig richtig.
aeroport|mit:avion,zbor,bilet,bagaj,pașaport,pilot,poartă,vamă|tun:zbura,decola,ateriza,pleca,sosi|fam:sosire,plecare,decolare,aterizare
avion|mit:aeroport,zbor,pilot,aripă,pasager,loc|tun:zbura,decola,ateriza,urca,coborî|fam:aviație,aviator
zbor|mit:avion,aeroport,bilet,întârziere|tun:zbura,rata,rezerva
plecare|syn:drum|ant:sosire,venire|mit:aeroport,gară,tren|tun:pleca|fam:pleca
sosire|syn:venire|ant:plecare|mit:aeroport,gară|tun:sosi,ajunge,veni
gară|mit:tren,peron,bilet,linie,călător,vagon|tun:aștepta,pleca,ajunge,urca|fam:sosire,plecare
tren|mit:gară,vagon,bilet,șină,controlor,locomotivă|tun:lua,pierde,urca,coborî
tramvai|mit:stație,șină,bilet,șofer,linie|tun:lua,aștepta,urca,coborî
mașină|syn:automobil|mit:șofer,volan,roată,motor,benzină,drum|tun:conduce,parca,repara,frâna|note:Im Alltag sagt man immer mașină, auf Formularen automobil oder autoturism.
casă|syn:locuință,cămin|mit:cameră,ușă,fereastră,acoperiș,curte,cheie|tun:locui,construi,închiria|fam:acasă
curte|syn:ogradă|mit:casă,poartă,gard,grădină,câine|tun:mătura|note:Curte ist der Hof. Ogradă sagt man in der Moldau und auf dem Land.
bucătărie|mit:aragaz,frigider,oală,tigaie,cuțit,chiuvetă,bucătar|tun:găti,fierbe,prăji,tăia
mâncare|syn:hrană|mit:masă,farfurie,foame,gust,bucătărie|tun:mânca,găti,gusta|fam:mânca
restaurant|mit:chelner,meniu,notă,bacșiș,masă,mâncare|tun:comanda,mânca,plăti,rezerva
piață|syn:târg|mit:legumă,fruct,preț,tarabă,vânzător|tun:cumpăra,vinde,negocia,alege
magazin|syn:prăvălie|mit:preț,client,vânzător,casă,reducere|tun:cumpăra,vinde,plăti
bani|syn:lovele|mit:leu,portofel,bancă,salariu,preț|tun:plăti,cheltui,economisi,împrumuta|note:Lovele und biștari sind Slang.
ban|syn:monedă|mit:leu,portofel,bancă,salariu,preț|tun:plăti,cheltui,economisi
muncă|syn:lucru,serviciu,treabă|ant:odihnă,vacanță|mit:șef,coleg,salariu,birou|tun:munci,lucra,câștiga|note:Serviciu ist die Arbeitsstelle, treabă die konkrete Aufgabe, muncă die Anstrengung.
serviciu|syn:muncă,slujbă,loc|mit:birou,șef,coleg,program|tun:lucra,angaja,concedia
lucra|syn:munci|ant:odihni,lenevi|mit:muncă,serviciu|fam:lucru,lucrător|note:Munci klingt nach körperlicher, harter Arbeit, lucra ist neutral.
munci|syn:lucra,trudi|ant:odihni|fam:muncă,muncitor
școală|mit:elev,profesor,clasă,temă,carte,examen|tun:învăța,citi,scrie,preda|fam:școlar
profesor|syn:învățător|ant:elev|mit:școală,clasă,lecție|tun:preda,explica,învăța|note:Învățător unterrichtet die ersten Klassen, profesor die höheren.
doctor|syn:medic|ant:pacient|mit:spital,rețetă,boală,medicament|tun:vindeca,trata,consulta|note:Doctor sagt man im Gespräch, medic ist die Berufsbezeichnung.
spital|mit:doctor,asistentă,pacient,boală,operație|tun:interna,opera,vindeca
farmacie|mit:medicament,pastilă,rețetă,farmacist,sirop|tun:cumpăra,trata
boală|syn:maladie|ant:sănătate|mit:febră,durere,doctor,medicament|tun:îmbolnăvi,vindeca|fam:bolnav
durere|syn:suferință|mit:cap,spate,medicament|tun:durea,suferi|fam:dureros
mamă|syn:mămică,maică|ant:tată|mit:copil,familie|note:Maică ist alt oder ein Wort für Nonne.
tată|syn:tătic|ant:mamă|mit:copil,familie
copil|syn:puști,prunc|ant:adult|mit:părinte,joacă,școală|fam:copilărie|note:Puști ist ein Bengel, prunc ein Säugling in der Literatur.
prieten|syn:amic|ant:dușman|mit:prietenie,încredere|tun:ajuta,întâlni|fam:prietenie,prietenos,prietenă
vecin|mit:bloc,scară,zgomot|tun:saluta|fam:vecină,vecinătate
familie|mit:mamă,tată,frate,soră,copil,bunic,văr,unchi|fam:familiar
dragoste|syn:iubire,amor|ant:ură|mit:inimă,pereche|tun:iubi,săruta,îmbrățișa|note:Dragoste ist das Alltagswort, iubire klingt poetischer, amor oft ironisch.
iubi|syn:adora,îndrăgi|ant:urî|fam:iubire,iubit
fericit|syn:bucuros,vesel|ant:trist,nefericit|fam:fericire
trist|syn:supărat,amărât|ant:vesel,fericit|tun:plânge|fam:tristețe
supărat|syn:nervos,furios|ant:vesel|fam:supăra,supărare|note:Supărat kann traurig und wütend heissen. Furios ist nur wütend.
frumos|syn:drăguț,superb,fain|ant:urât|fam:frumusețe|note:Fain sagt man in Siebenbürgen und im lockeren Gespräch.
urât|syn:hidos|ant:frumos|fam:urî
bun|syn:grozav,excelent,mișto|ant:rău,prost|fam:bunătate
rău|syn:prost,răutăcios|ant:bun|fam:răutate
mare|syn:uriaș,imens|ant:mic|fam:mărime|mit:plajă,val,nisip,vapor|note:Als Nomen ist mare das Meer, als Adjektiv heisst es gross.
mic|syn:mărunt,minuscul|ant:mare|fam:micime
vechi|syn:bătrân|ant:nou|fam:vechime|note:Vechi für Sachen, bătrân für Menschen und Tiere.
bătrân|syn:vârstnic|ant:tânăr|fam:bătrânețe,îmbătrâni
nou|syn:recent,proaspăt|ant:vechi|fam:noutate,înnoi
repede|syn:rapid,iute|ant:încet,lent|note:Iute heisst schnell, beim Essen aber scharf.
încet|syn:lent|ant:repede,tare|note:Încet heisst langsam und auch leise.
tare|syn:puternic,solid|ant:slab,încet|fam:tărie|note:Tare heisst hart, stark, laut und im Slang cool.
greu|syn:dificil,complicat|ant:ușor|fam:greutate
ușor|syn:simplu|ant:greu|fam:ușura,ușurință
scump|syn:costisitor,drag|ant:ieftin|fam:scumpete|note:Scump heisst teuer, zu Menschen auch lieb.
ieftin|syn:accesibil|ant:scump|fam:ieftini
cald|syn:fierbinte,călduros|ant:rece,frig|fam:căldură,încălzi
rece|syn:înghețat|ant:cald|fam:răceală,răci
frig|syn:ger|ant:căldură|mit:iarnă,zăpadă,haină|tun:îngheța|note:Mi-e frig: mir ist kalt. Rece beschreibt Dinge.
vreme|syn:timp|mit:soare,ploaie,nor,vânt,zăpadă,furtună|tun:ploua,ninge
timp|syn:vreme|mit:oră,minut,ceas,zi|fam:timpuriu
ploaie|mit:nor,umbrelă,furtună,fulger|tun:ploua,uda|fam:ploios
zăpadă|syn:omăt,nea|mit:iarnă,frig,sanie|tun:ninge|note:Omăt sagt man in der Moldau, nea in Gedichten.
soare|ant:lună|mit:cer,vară,rază,plajă|tun:străluci,răsări,apune|fam:însorit
noapte|ant:zi|mit:lună,stea,somn,întuneric|tun:dormi,visa|fam:înnopta
zi|ant:noapte|mit:dimineață,prânz,seară,săptămână|fam:zilnic
somn|mit:pat,pernă,vis,noapte|tun:dormi,visa,trezi,sforăi|fam:somnoros
vorbi|syn:spune,zice,discuta,povesti|ant:tăcea|fam:vorbă,vorbitor|note:Vorbi ist reden, spune etwas Bestimmtes sagen, zice lockerer sagen, povesti erzählen.
spune|syn:zice,povesti|ant:tăcea,ascunde|note:Spune und zice heissen beide sagen. Zice ist lockerer: zi-mi.
zice|syn:spune|fam:zicală
merge|syn:umbla,pleca,duce|ant:sta|fam:mers|mit:drum,picior|note:Merge passt zu Fuss, im Bus und auch für «es funktioniert»: merge!
pleca|syn:porni|ant:veni,rămâne,sosi|fam:plecare
veni|syn:sosi,ajunge|ant:pleca|fam:venire,venit
începe|syn:porni|ant:termina,sfârși|fam:început
termina|syn:sfârși,încheia|ant:începe
cumpăra|syn:lua|ant:vinde|fam:cumpărătură,cumpărător|note:Im Alltag hörst du oft lua statt cumpăra: Iau niște pâine.
vinde|ant:cumpăra|fam:vânzare,vânzător
găsi|syn:descoperi|ant:pierde
pierde|syn:rata|ant:găsi,câștiga|fam:pierdere
deschide|ant:închide|fam:deschidere
închide|syn:încuia|ant:deschide|fam:închidere,închisoare|note:Încuia heisst mit dem Schlüssel abschliessen.
urca|syn:sui|ant:coborî
coborî|ant:urca
da|syn:oferi,dărui|ant:lua,primi|fam:dar
primi|syn:căpăta|ant:da,trimite
ști|syn:cunoaște|ant:ignora|fam:știre,știință|note:Ști für Fakten und Können, cunoaște für Menschen und Orte.
cunoaște|syn:ști|fam:cunoștință,cunoscut
vedea|syn:observa|fam:vedere|mit:ochi|note:Vedea ist sehen, a se uita ist hinschauen, privi ist gehoben.
uita|syn:privi|ant:aminti|note:Uita heisst vergessen, a se uita heisst schauen.
asculta|syn:auzi|fam:ascultător|note:Auzi passiert einfach, asculta tust du mit Absicht.
telefon|syn:mobil|mit:număr,mesaj,apel,baterie,ecran|tun:suna,răspunde,încărca
carte|mit:pagină,autor,bibliotecă,titlu,librărie|tun:citi,scrie,răsfoi
muzică|mit:cântec,cântăreț,chitară,concert,versuri|tun:cânta,asculta,dansa|fam:muzical,muzician
cântec|syn:melodie,piesă|mit:muzică,versuri,voce|tun:cânta|fam:cânta,cântăreț
petrecere|syn:chef|mit:muzică,dans,băutură,musafir|tun:petrece,dansa,bea
nuntă|mit:mire,mireasă,naș,biserică,inel,tort|tun:căsători,dansa|fam:nuntaș
biserică|mit:preot,cruce,icoană,rugăciune,duminică|tun:ruga,boteza
câine|syn:cățel|mit:curte,lanț,os|tun:lătra,mușca|note:Cățel ist ein Welpe oder Hündchen.
pisică|syn:mâță|mit:lapte,șoarece|tun:zgâria,toarce|note:Mâță sagt man in der Moldau und in Siebenbürgen.
cartof|syn:barabulă|mit:pământ,supă|tun:curăța,prăji,fierbe|note:Barabule hört man in der Moldau.
porumb|syn:păpușoi|mit:mămăligă,câmp|note:Păpușoi ist das Moldau-Wort.
pâine|mit:făină,brutărie,felie,unt|tun:coace,tăia|fam:brutar
apă|mit:pahar,râu,sete,robinet|tun:bea,curge,uda|fam:apos
băutură|mit:pahar,sticlă,bere,vin,suc|tun:bea,turna|fam:bea
haină|syn:veșmânt|mit:cămașă,pantalon,rochie,pantof,buzunar|tun:îmbrăca,dezbrăca,purta,spăla
drum|syn:cale,șosea,stradă|mit:mașină,hartă,călătorie|tun:merge,conduce
călătorie|syn:excursie,drum|mit:bagaj,pașaport,bilet,hotel,hartă|tun:călători,pleca,vizita|fam:călător
oraș|ant:sat|mit:stradă,bloc,centru,primărie|tun:locui|fam:orășean
sat|ant:oraș|mit:câmp,fântână,animal,țăran|fam:sătean
grădină|mit:floare,legumă,pom,gard|tun:planta,uda,săpa|fam:grădinar
bucura|syn:veseli|ant:întrista,supăra|fam:bucurie,bucuros
frică|syn:teamă,spaimă|ant:curaj|tun:speria,teme|fam:fricos|note:Mi-e frică: ich habe Angst. Teamă klingt gehobener.
problemă|syn:necaz,bucluc|ant:soluție|tun:rezolva|note:Necaz ist Kummer, bucluc ist Ärger.
greșeală|syn:eroare|tun:greși,corecta|fam:greșit
adevăr|syn:realitate|ant:minciună|fam:adevărat
minciună|ant:adevăr|tun:minți|fam:mincinos
bloc|syn:clădire|mit:scară,lift,apartament,vecin,interfon|tun:locui
râu|syn:pârâu,fluviu|mit:apă,pod,mal,munte|tun:curge|note:Pârâu ist der Bach, râu ein normaler Fluss, fluviu ein grosser Strom, der ins Meer fliesst, wie die Donau.
fluviu|syn:râu|mit:apă,mare,mal,pod|tun:curge|note:Pârâu ist der Bach, râu ein normaler Fluss, fluviu ein grosser Strom, der ins Meer fliesst, wie die Donau.
pârâu|syn:râu|mit:apă,munte,pădure|tun:curge|note:Pârâu ist der Bach, râu ein normaler Fluss, fluviu ein grosser Strom, der ins Meer fliesst, wie die Donau.
notă|mit:restaurant,școală,bacșiș|tun:cere,plăti|note:Im Restaurant die Rechnung, in der Schule die Note.
`;
export const NET = Object.fromEntries(raw.trim().split('\n').map((l) => {
  const [w, ...f] = l.split('|');
  return [w, Object.fromEntries(f.map((x) => { const i = x.indexOf(':'); const k = x.slice(0, i); const v = x.slice(i + 1); return [k, k === 'note' ? v : v.split(',')]; }))];
}));
export const TOPICS = ['musafir', 'aeroport', 'casă', 'restaurant', 'piață', 'muncă', 'doctor', 'familie', 'dragoste', 'vreme', 'călătorie', 'bucătărie', 'nuntă', 'telefon', 'vorbi', 'merge', 'tare', 'frumos'];
