# Fremdrift

Les dette først i en ny økt. Nyeste øverst.

## Leveranser
- v172 Plan: kort «Ukestruktur» i ukevisningen med belastningsstripe for uka, kort forklaring og det viktigste funnet. Åpner Ukestruktur i samme uke inne i Plan, med «‹ Plan» tilbake. Lenker videre (kalender, fase) går til Oppfølging.
- v171 Mat i etterkant: energikortet på Hjem har Skann, Søk mat og Dagbok også for tidligere dager, og maten lagres på den valgte dagen (arket viser «· i går»). Dagboken har datovelger for dager lenger tilbake. Knappene bærer datoen, så Hjem legger aldri mat på en gammel dag ved et uhell.
- v170 Plan: Fullført / Ikke fullført ved avkryssing (ikke fullført lukker punktet, telles ikke som gjort, vises ikke i feeden, coach varsles «fullførte ikke»), og kort som fyller inn tid og intensitet på avkryssede økter de siste 60 dagene, én etter én.
- v169 Belastning i feeden: nye grenser (120/250/450/800) og nivået kan ikke gå over intensiteten (8/10 gir høyst 4 streker, bare 9–10/10 kan gi 5). Nivå 2 heter Moderat.
- v168 Feed: avkrysset planøkt spør «Hvordan gikk det?» (tid og intensitet, lagres som doneMinutes/doneRpe, også på coachens punkter), så alle innlegg får tid, intensitet og belastning. Kroppsfiguren: forfra og bakfra side om side, skiller mellom muskler, sterkere lys og skygge, fargeprikk per muskel.
- v167 Innlogging: «Hold meg innlogget» (ellers varer innloggingen bare mens appen er åpen, sessionStorage) og «Husk meg» (brukernavnet fylles inn). Fikset skjev tekst i Logg inn-knappen.
- v166 Hjem i Gratis: nytt kartleggingskort (under ett minutt, ikoner per område) først, og én smakebit på Utøver (låst dagsform-ring, tre fordeler, pris) i stedet for prisbanner og uskarpt formkort.
- v165 Ny innloggingsskjerm: animert dagsform-ring, flytende feltetiketter, vis passord, rollekort, segmentert Logg inn / Ny konto. Lys og mørk modus.
- v164 Start som drar folk inn: ny «Om deg»-flyt første gang (ett spørsmål per skjerm, store kort med egne symboler, glidebrytere, energibehovet vokser fram øverst og telles opp til slutt). Rask kartlegging med symbol per område, en linje om hvorfor vi spør, glidebryter med vennlig dom (Sterkt / Godt utgangspunkt / Mye å hente), og en profilring med det som er låst opp til slutt. Kortere og mer fengende intro (7 skjermer, «Kom i gang»). Nye symboler: female, male.
- v163 Grunnform: områdefargen i kartleggingen bruker nå samme vurdering som grunnformnivået (svar, tall og treningslogg), også hos coachen. Lav grunnform er gul med råd om å bygge seg opp, ikke rød.
- v162 Lavere terskel: kartleggingen første gang er 8 kjernespørsmål, ett per skjerm, der et trykk går videre (under ett minutt). Resten kan utdypes per område under Oppfølging → Kartlegging ("Svar på N spørsmål til"). Appen spør ikke om nye deler de første 3 dagene. Introen er kortet fra 10 til 8 skjermer.
- v161 CNS-belastning: nivå per økt (tunge løft, sprint, hopp, harde intervaller, kamp), 48-timersregel, samme-dag-sjekk, tegn fra HRV, hvilepuls, søvn og dagsform. Kort i Ukestruktur med 5-barsmåler og konkrete justeringstips, varsel på Hjem ved høy belastning. Oversatt.
- v160 Feed: belastning vises som fem streker som fylles opp (grønn, gul, oransje, rød) med «Belastning» og nivå ved siden av, i stedet for tall og utregning.
- v159 Topp grunnform deles i nedre sjikt (6–7 tegn) og øvre sjikt (8–9 tegn, bekreftet av loggen), med konkret fokus for hvert tegn som mangler. Tall skrevet med «Annet, skriv selv» (f.eks. 200 knebøy) teller nå som tall. Feeden forklarer belastning: nivå (lett/middels/hard/svært hard økt) og utregning (min × RPE). Dagsform på Hjem: «Klar for HARD trening» og forklaring om at skalaen er anbefalt innsats og belastning på trening.
- v158 Oversettelser: 1000+ tekster som manglet på engelsk, spansk, serbokroatisk og tysk er lagt inn (Plan, Logg, Oppfølging, Mer, abonnement, coach, tester, faser, forebygging m.m.). Oversetteren blander ikke lenger språk når et kort mønster («Velg {}», «{} av {}») treffer en lang norsk setning. Forebyggingsrådene i ukeplanen og «Mangler mest» for topp grunnform oversettes del for del.
- v157 Grunnform: skiller topp fra veldig god. Fem ekstra spørsmål (økter og timer i uka, år med jevn trening, konkurransenivå, restitusjon) vises bare for dem som svarer best; topp krever 6 av 9 tegn inkl. logg. Ukeplanen gir flere økter, maks/eksplosiv styrke og egne råd for topp; coach og Kartlegging viser nivå og hva som mangler.
- v156 Foreldre: egen foreldrekode (Mer → Foreldre) som barnet godkjenner. Forelderen ser dagsform, treningsbelastning, aktivitet siste 7 dager, anbefalt restitusjon (søvn mot alder, harde økter, rask økning) og kostholdsråd ved for lite eller for mye. Under 40 % av planlagt mat etter kl. 15: påminnelse til barnet og beskjed til foreldrene, og forelderen kan sende påminnelse selv (maks hver 2. time). Ingen vekt, notater, syklus, chat eller enkeltmåltider. Egen kobling, gir ikke coachtilgang.
- v155 Kartlegging: ny del «Hva bør planen ta hensyn til?» med områder å styrke, utholdenhet og tidligere skader. Ukeplanen legger inn 10 min forebygging på øktene (skader først, to økter per område), 3D-balansen og coachens Kropp-fane tar med områdene, coach og AI ser dem. Popup for de som allerede har svart.
- v154 Coach: ny fane Kropp i utøverprofilen med 3D-figuren, prosent for hvor godt treningen dekker idretten og målet, områder som bør få mer fokus (med begrunnelse, tips, Sett som fokus og Send forslag), ubalanse (forside/bakside lår, press/trekk) og godt dekkede områder. Serveren regner ut uten private notater. Utøverens egen 3D-figur bruker samme idrettskrav.
- v153 Coach i samme stil som utøver: utøverprofilen har samme dagsformkort som Hjem og kapselknapper (Melding, Plan, Vurder, Juster). Snarveiene på Oppfølging bruker samme kapsler.
- v152 Coach: knapp for å legge til utøver øverst på Hjem og Oppfølging, egen flis i oversikten og et ark med stegene og koden.
- v151: «Spiser for lite» regnes nå som energitilgjengelighet (inntak minus trening og fysisk jobb, per kg fettfri masse): 45+ er nok, 30–45 redusert (greit kortvarig eller i planlagt vektnedgang), under 30 er lav (IOC RED-S). Under 18 år er grensen 40. Fettfri masse fra målt fettprosent, ellers Boer-formelen. Teksten sier hvor mange kcal mer per dag som trengs.
- v150: Grensen for «spiser for lite» følger den samlede belastningen: 20 % under vedlikeholdsbehovet som utgangspunkt, strengere ned mot 5 % ved mye trening, fysisk jobb, stress, lite søvn eller tegn på lav energitilgjengelighet. Vektmål gir litt slakk (maks 25 %). Teksten forklarer hvorfor grensen er som den er.
- v149: Langsiktig råd på Hjem (eget kort under Dagens råd: neste viktige konkurranse, fasen, belastning over fire uker, viktigste punkt fra helhetlig vurdering). Belastningsmålet i fasene forklart i klartekst («Fra 10 % mindre til 30 % mer enn vanlig») med skala og markør for siste uke; tallet står bare i parentes.
- v148: Idrettsøkter i treningsfasene (boksing, kickboksing, MMA, bryting, lagidretter, racket, utholdenhet) med egen «Typisk uke». Ukestrukturen velger økter etter fasen (eller kalenderen), avlastningsuke etter tre uker med økende belastning, forberedelser og evaluering rundt konkurranser i dagsarket, og «Helhetlig vurdering» med fem områder (hverdagsliv, trening, forberedelser, konkurranse, restitusjon).
- v147 Kalender (Oppfølging → Uka → Kalender): kamper, konkurranser, stevner, turneringer, testdager, hendelser og reiser fremover, med viktighet (Hovedmål/Viktig/Del av treningen), flerdagers hendelser, månedsvisning og nedtelling. Ukestrukturen bygges rundt kalenderen: 14 dagers nedtrapping før hovedmål (40–60 % mindre mengde, samme intensitet, Bosquet 2007), lette dager før viktige kamper, aktivering dagen før, restitusjon dagen etter, hendelser/reiser gir hviledag. Uka-kapselen teller ned når noe er under 3 uker unna.
- v146 Ukestruktur: nytt dashboard (erstatter Vekt-kapselen, Vekt flyttet til eget kort). Normal uke-oppsett, tidslinje per dag med søvn, skole/jobb, reise, hendelser, trening og måltider, dagsredigering, maler som kan brukes på kommende uker, legg økter inn i planen. Forslag fra kartlegging og mål med en gang, fra treningsloggen etter 4 uker. Nye profiler får «Lag din normale uke» rett etter profilen, før kartleggingen. Intro nevner Uka.
- v145 (2026-12-09): Mål-ruten viser en roterende 3D-figur (24 bilder rendret rundt modellen, media/anat-spin-*.webp, CSS-steps). Tester-kurven tegnes i loop, coach-ikonet dulter, ny-melding-prikken pulserer. Respekterer redusert bevegelse.
- v144 (2026-12-09): Mål-ruten på Oppfølging viser et bilde av 3D-figuren (media/anat-mann/kvinne.png, rendret fra modellen) med en liten fremdriftsstrek i stedet for målskiven. Siden heter «Mål og progresjon».
- v143 (2026-12-09): popup ber alle som har gjort kartleggingen om å fylle ut den nye delen Grunnform (Senere = spør igjen om 3 dager). Introduksjonen fornyet (energi låst per uke, Foreslå økt, feed, 3D i Mål og skader, kartlegging med grunnform) og vises én gang for alle (v3). Mer: «Slik bruker du Tenata».
- v142 (2026-12-09): stabilt kalorimål: låst per uke (fire ukers treningssnitt, signaler fra uka før), dagene innenfor -10/+12 % av snittet, energi heves ikke for karbo. Ny grunnform i kartleggingen (jogg, trapp, jevn trening, knebøy) pluss treningslogg styrer underskudd: lav grunnform = vedlikehold først, middels 10 %, god 15 %. Fettprosent gir Cunningham-snitt og 30 kcal/kg FFM-gulv.
- v141 (2026-12-09): feed viser treningspunkter fra planen som krysses av som gjort (også uten logget økt), og feeden hentes på nytt i stillhet etter synk og avkrysning.
- v140 (2026-12-09): treningsforslag lettere å finne: knappen «Foreslå økt» med tekst i Plan-toppen, «Foreslå økt» på tomme dager og i dagvisning, arket heter «Forslag til økt» og forklarer hva det gjør.
- v139 (2026-12-09): lysere anatomifigur: pastellfarger uten blått, mindre skygge, glatt porselenshode i stedet for hodeskalle, dempet blå fokusmarkering.
- v138 (2026-12-09): anatomifiguren uten hud: hånd- og fotmuskler fjernet (knoklene vises), hodet er hodeskalle med ansiktsmuskler, ingen bryst på kvinneversjonen.
- v137 (2026-12-09): 3D-anatomi som skulpturert ecorche, egen farge per muskel, anatomisk ansikt, bakt skyggelegging.
- v136: smart beregning av hvor mye hver økt lyser opp musklene (øvelse, sett, innsats, kosthold).
- v135: skjelett under musklene og kvinneversjon av anatomifiguren.
- v134: sosial profil på for alle, oppsett og venneforslag første gang.
- v133: anatomifiguren roteres bare med glidebryteren, trykk gir forklaring.
- v132: mørkt treningsrom rundt 3D-figurene.
- v131: illustrasjoner i halv fart med fram-og-tilbake-loop.

## Gjenstår for brukeren
- Miljøvariabler i Render: `DATABASE_URL`, `PC_ADMINS`, `KASSAL_API_KEY`.
- Laste opp .aab (Google Play) og TestFlight-bygg.
- Opprette produkter i butikkene og entitlement i RevenueCat.
- Kreditering av BodyParts3D (CC BY-SA 2.1 Japan) synlig i appen.

## Kjente svakheter
