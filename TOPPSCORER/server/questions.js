'use strict';
// Fasit. Hver linje: "Navn|vekt|alias1;alias2". Vekt 100 = svært kjent, 3 = svært nisje.
// Vekten gir et forhåndsanslag på hvor vanlig svaret er. Ekte svar fra spillere veier tyngre jo flere som spiller.

const Q = [];
function q(id, text, hint, lines) {
  const answers = lines.trim().split('\n').map((l) => {
    const [name, w, al] = l.split('|');
    return { name: name.trim(), weight: Number(w), aliases: al ? al.split(';').map((s) => s.trim()) : [] };
  });
  Q.push({ id, text, hint, answers });
}

q('chelsea', 'Nevn en spiller som har spilt for Chelsea', 'Skriv navnet, gjerne bare etternavnet', `
Didier Drogba|100
Frank Lampard|100
John Terry|90
Eden Hazard|95
Petr Cech|70|Čech
Ashley Cole|60
Fernando Torres|60
N'Golo Kanté|60|Kante
Mohamed Salah|40
Kevin De Bruyne|35|De Bruyne
Romelu Lukaku|45
Thibaut Courtois|50
Claude Makélélé|30|Makelele
Gianfranco Zola|30
Michael Ballack|30
Michael Essien|30
Juan Mata|35
Cesc Fàbregas|35|Fabregas
Diego Costa|40
Nicolas Anelka|25
Joe Cole|25
Raheem Sterling|30
Cole Palmer|45
Kai Havertz|35
Mason Mount|35
Christian Pulisic|30
Jorginho|30
Eidur Gudjohnsen|25|Gudjohnsen
Tore André Flo|15|Flo
Willian|25
David Luiz|30
Hernán Crespo|12|Crespo
Marcos Alonso|15
Andreas Christensen|15
Pedro|15
Samuel Eto'o|8|Etoo
Pierre-Emerick Aubameyang|8|Aubameyang
Enzo Fernández|25|Enzo Fernandez
Moisés Caicedo|20|Caicedo
Nicolas Jackson|20
`);

q('barca-chelsea', 'Nevn en spiller som har spilt for både Barcelona og Chelsea', 'En vanskelig en', `
Cesc Fàbregas|100|Fabregas
Pedro|60
Eidur Gudjohnsen|40|Gudjohnsen
Samuel Eto'o|30|Etoo
Marcos Alonso|20
Pierre-Emerick Aubameyang|25|Aubameyang
Andreas Christensen|12
`);

q('norsk-landslag', 'Nevn en norsk landslagsspiller', 'Nålevende eller tidligere', `
Erling Haaland|100|Haaland
Martin Ødegaard|100|Odegaard
John Arne Riise|55|Riise
Ole Gunnar Solskjær|60|Solskjaer
Tore André Flo|35|Flo
John Carew|30|Carew
Morten Gamst Pedersen|30|Gamst
Sander Berge|40
Alexander Sørloth|50|Sorloth
Mohamed Elyounoussi|20
Jørgen Strand Larsen|30|Strand Larsen
Kristoffer Ajer|35|Ajer
Joshua King|30
Brede Hangeland|30|Hangeland
Henning Berg|25
Steffen Iversen|15|Iversen
Kjetil Rekdal|15|Rekdal
Stig Inge Bjørnebye|15|Bjornebye
Håvard Nordtveit|10|Nordtveit
Ørjan Nyland|10|Nyland
Antonio Nusa|25|Nusa
Oscar Bobb|20|Bobb
Fredrik Aursnes|15|Aursnes
Julian Ryerson|15|Ryerson
Leo Skiri Østigård|8|Ostigard
Stefan Strandberg|6|Strandberg
Alexander Tettey|6|Tettey
Mats Møller Dæhli|4|Daehli
`);

q('real', 'Nevn en spiller som har spilt for Real Madrid', 'Alle tider teller', `
Cristiano Ronaldo|100|Ronaldo
Zinedine Zidane|90|Zidane
Raúl|60|Raul
Gareth Bale|65|Bale
Karim Benzema|80|Benzema
Luka Modrić|75|Modric
Toni Kroos|70|Kroos
Sergio Ramos|75|Ramos
Iker Casillas|70|Casillas
Luís Figo|50|Figo
David Beckham|60|Beckham
Ronaldo Nazário|55|R9;Ronaldo Nazario
Roberto Carlos|55
Eden Hazard|40|Hazard
Martin Ødegaard|35|Odegaard
Kylian Mbappé|70|Mbappe
Vinícius Júnior|65|Vinicius;Vinicius Junior
Jude Bellingham|65|Bellingham
Thibaut Courtois|40|Courtois
Kaká|35|Kaka
Michael Owen|15|Owen
Mesut Özil|35|Ozil
Ángel Di María|30|Di Maria
Gonzalo Higuaín|25|Higuain
Arjen Robben|12|Robben
Claude Makélélé|15|Makelele
Fernando Hierro|15|Hierro
Emilio Butragueño|8|Butragueno
Alfredo Di Stéfano|20|Di Stefano
Ferenc Puskás|15|Puskas
Wesley Sneijder|8|Sneijder
Marcelo|45
Dani Carvajal|35|Carvajal
Marco Asensio|25|Asensio
Isco|35
James Rodríguez|30|James
Xabi Alonso|30
Pepe|35
Raphaël Varane|35|Varane
Fabio Cannavaro|20|Cannavaro
Clarence Seedorf|8|Seedorf
Predrag Mijatović|5|Mijatovic
Davor Šuker|5|Suker
Rodrygo|35
Federico Valverde|35|Valverde
Antonio Rüdiger|30|Rudiger
`);

q('liverpool', 'Nevn en spiller som har spilt for Liverpool', 'Alle tider teller', `
Steven Gerrard|100|Gerrard
Mohamed Salah|100|Salah
Virgil van Dijk|85|Van Dijk
Sadio Mané|60|Mane
Roberto Firmino|55|Firmino
Luis Suárez|55|Suarez
Fernando Torres|50|Torres
Jamie Carragher|45|Carragher
Kenny Dalglish|35|Dalglish
Ian Rush|30|Rush
Robbie Fowler|40|Fowler
Michael Owen|40|Owen
Xabi Alonso|30
Philippe Coutinho|40|Coutinho
Raheem Sterling|25|Sterling
Trent Alexander-Arnold|55|Alexander-Arnold;Trent
Andrew Robertson|45|Robertson
Alisson|50|Alisson Becker
Jordan Henderson|35|Henderson
Dirk Kuyt|25|Kuyt
John Arne Riise|30|Riise
Luis Díaz|30|Diaz
Darwin Núñez|30|Nunez
Diogo Jota|40|Jota
Florian Wirtz|30|Wirtz
Alexander Isak|30|Isak
Peter Crouch|25|Crouch
Jerzy Dudek|12|Dudek
Pepe Reina|20|Reina
Javier Mascherano|15|Mascherano
Emre Can|8
Daniel Sturridge|20|Sturridge
Jan Mølby|4|Molby
Graeme Souness|8|Souness
Ronnie Whelan|3|Whelan
`);

q('united', 'Nevn en spiller som har spilt for Manchester United', 'Alle tider teller', `
Wayne Rooney|100|Rooney
Cristiano Ronaldo|95|Ronaldo
David Beckham|85|Beckham
Ryan Giggs|75|Giggs
Paul Scholes|65|Scholes
Eric Cantona|60|Cantona
Roy Keane|60|Keane
Peter Schmeichel|55|Schmeichel
Ole Gunnar Solskjær|50|Solskjaer
Bruno Fernandes|65|Fernandes
Marcus Rashford|60|Rashford
Paul Pogba|55|Pogba
Zlatan Ibrahimović|35|Ibrahimovic;Zlatan
Robin van Persie|45|Van Persie
Dimitar Berbatov|30|Berbatov
Nemanja Vidić|35|Vidic
Rio Ferdinand|50|Ferdinand
Gary Neville|40|Neville
Denis Irwin|10|Irwin
Andy Cole|30|Cole
Dwight Yorke|30|Yorke
Teddy Sheringham|15|Sheringham
David de Gea|50|De Gea
Edwin van der Sar|35|Van der Sar
Patrice Evra|40|Evra
Michael Carrick|35|Carrick
Carlos Tevez|30|Tevez
Ruud van Nistelrooy|50|Van Nistelrooy
George Best|35|Best
Bobby Charlton|35|Charlton
Denis Law|20|Law
Ronny Johnsen|8|Johnsen
Henning Berg|6|Berg
Jesper Blomqvist|2|Blomqvist
Casemiro|35
Harry Maguire|30|Maguire
Mason Mount|20
Rasmus Højlund|25|Hojlund
Bryan Mbeumo|20|Mbeumo
`);

q('vm-vinner', 'Nevn et land som har vunnet fotball-VM', 'Herrer', `
Brasil|100|Brazil
Tyskland|85|Vest-Tyskland;Germany
Italia|80|Italy
Argentina|95
Frankrike|85|France
Uruguay|35
England|35
Spania|50|Spain
`);

q('vm-finale', 'Nevn en spiller som har scoret i en VM-finale', 'Ikke i straffekonkurranse', `
Kylian Mbappé|100|Mbappe
Lionel Messi|100|Messi
Zinedine Zidane|75|Zidane
Pelé|60|Pele
Ronaldo Nazário|50|Ronaldo;R9
Ángel Di María|55|Di Maria
Geoff Hurst|25|Hurst
Gerd Müller|30|Muller
Paul Breitner|10|Breitner
Johan Neeskens|10|Neeskens
Andreas Brehme|10|Brehme
Marco Tardelli|10|Tardelli
Paolo Rossi|15|Rossi
Alessandro Altobelli|6|Altobelli
Mario Götze|35|Gotze
Andrés Iniesta|35|Iniesta
Paul Pogba|35|Pogba
Antoine Griezmann|30|Griezmann
Ivan Perišić|15|Perisic
Mario Mandžukić|10|Mandzukic
Vavá|6|Vava
Jairzinho|8
Gérson|5|Gerson
Carlos Alberto|8
Martin Peters|10|Peters
Wolfgang Weber|2|Weber
Helmut Haller|2|Haller
Karl-Heinz Rummenigge|5|Rummenigge
`);

q('gullball', 'Nevn en spiller som har vunnet Gullballen (Ballon d\'Or)', 'Fra 1956 og fram til i dag', `
Lionel Messi|100|Messi
Cristiano Ronaldo|95|Ronaldo
Luka Modrić|40|Modric
Karim Benzema|50|Benzema
Rodri|35|Rodrigo Hernández
Ousmane Dembélé|35|Dembele
Ronaldinho|55
Kaká|40|Kaka
Fabio Cannavaro|20|Cannavaro
Zinedine Zidane|45|Zidane
Ronaldo Nazário|40|R9
Rivaldo|20
Luís Figo|20|Figo
Michael Owen|20|Owen
Pavel Nedvěd|6|Nedved
Andriy Shevchenko|15|Shevchenko;Sjevtsjenko
Johan Cruyff|30|Cruyff
Marco van Basten|25|Van Basten
Michel Platini|20|Platini
Franz Beckenbauer|20|Beckenbauer
Roberto Baggio|15|Baggio
George Weah|15|Weah
Hristo Stoichkov|8|Stoichkov
Jean-Pierre Papin|5|Papin
Karl-Heinz Rummenigge|6|Rummenigge
Paolo Rossi|6|Rossi
Kevin Keegan|6|Keegan
Oleg Blokhin|3|Blokhin
George Best|15|Best
Bobby Charlton|10|Charlton
Denis Law|8|Law
Eusébio|10|Eusebio
Lev Yashin|10|Yashin;Jasjin
Stanley Matthews|5|Matthews
Alfredo Di Stéfano|8|Di Stefano
Raymond Kopa|2|Kopa
Matthias Sammer|3|Sammer
Gerd Müller|8|Muller
`);

q('barca', 'Nevn en spiller som har spilt for Barcelona', 'Alle tider teller', `
Lionel Messi|100|Messi
Xavi|70|Xavi Hernández
Andrés Iniesta|75|Iniesta
Carles Puyol|45|Puyol
Gerard Piqué|55|Pique
Sergio Busquets|50|Busquets
Ronaldinho|65
Neymar|65
Luis Suárez|60|Suarez
Samuel Eto'o|35|Etoo
Thierry Henry|30|Henry
Zlatan Ibrahimović|25|Ibrahimovic;Zlatan
David Villa|25|Villa
Dani Alves|45|Alves
Robert Lewandowski|55|Lewandowski
Pedri|55
Gavi|45
Lamine Yamal|70|Yamal
Frenkie de Jong|45|De Jong
Marc-André ter Stegen|35|Ter Stegen
Antoine Griezmann|30|Griezmann
Philippe Coutinho|25|Coutinho
Ousmane Dembélé|30|Dembele
Rivaldo|25
Luís Figo|25|Figo
Ronaldo Nazário|15|Ronaldo;R9
Romário|15|Romario
Hristo Stoichkov|10|Stoichkov
Gary Lineker|10|Lineker
Diego Maradona|12|Maradona
Johan Cruyff|20|Cruyff
Patrick Kluivert|15|Kluivert
Michael Laudrup|8|Laudrup
Deco|10
Thiago Alcântara|8|Thiago;Thiago Alcantara
Javier Mascherano|8|Mascherano
Jordi Alba|35|Alba
Cesc Fàbregas|20|Fabregas
Rafinha|6
Arthur|4|Arthur Melo
Ivan Rakitić|10|Rakitic
Raphinha|40
Ferran Torres|15
Dani Olmo|20|Olmo
`);

q('arsenal', 'Nevn en spiller som har spilt for Arsenal', 'Alle tider teller', `
Thierry Henry|100|Henry
Dennis Bergkamp|70|Bergkamp
Patrick Vieira|60|Vieira
Robert Pirès|20|Pires
Freddie Ljungberg|35|Ljungberg
Cesc Fàbregas|45|Fabregas
Robin van Persie|45|Van Persie
Mesut Özil|45|Ozil
Alexis Sánchez|40|Sanchez
Bukayo Saka|65|Saka
Martin Ødegaard|65|Odegaard
Declan Rice|55|Rice
Gabriel Jesus|35|Jesus
Gabriel Martinelli|35|Martinelli
William Saliba|40|Saliba
Aaron Ramsdale|25|Ramsdale
David Raya|20|Raya
Pierre-Emerick Aubameyang|45|Aubameyang
Alexandre Lacazette|30|Lacazette
Ian Wright|35|Wright
Tony Adams|25|Adams
Ashley Cole|30
Sol Campbell|25|Campbell
Jens Lehmann|25|Lehmann
Gilberto Silva|10|Gilberto
Kolo Touré|15|Toure
Emmanuel Adebayor|20|Adebayor
Samir Nasri|15|Nasri
Theo Walcott|35|Walcott
Jack Wilshere|25|Wilshere
Santi Cazorla|20|Cazorla
Per Mertesacker|10|Mertesacker
Nicolas Anelka|8|Anelka
Marc Overmars|10|Overmars
Kai Havertz|25|Havertz
Viktor Gyökeres|20|Gyokeres
`);

q('eliteserien', 'Nevn et lag som har spilt i Eliteserien (eller Tippeligaen)', 'Norsk toppdivisjon', `
Rosenborg|100|RBK
Molde|95
Brann|95|SK Brann
Viking|90
Vålerenga|85|Valerenga;VIF
Bodø/Glimt|90|Glimt;Bodo/Glimt;Bodø Glimt
Lillestrøm|85|LSK;Lillestrom
Tromsø|70|Tromso;TIL
Strømsgodset|60|Stromsgodset
Odd|50
Stabæk|40|Stabaek
Sarpsborg 08|40|Sarpsborg
Haugesund|40|FK Haugesund
Aalesund|40|Ålesund;AaFK
Start|40|IK Start
Sandefjord|35
Kristiansund|30
HamKam|30|Hamarkameratene
Fredrikstad|35
KFUM Oslo|25|KFUM
Mjøndalen|20|Mjondalen
Sogndal|20
Lyn|25
Ranheim|12
Jerv|8
Bryne|10
Kongsvinger|8
Moss|6
Raufoss|2
`);

q('cl-trener', 'Nevn en trener som har vunnet Champions League', 'Eller Europacupen', `
Pep Guardiola|100|Guardiola
Carlo Ancelotti|90|Ancelotti
José Mourinho|85|Mourinho
Jürgen Klopp|85|Klopp
Zinedine Zidane|75|Zidane
Alex Ferguson|75|Ferguson
Thomas Tuchel|55|Tuchel
Jupp Heynckes|30|Heynckes
Hansi Flick|40|Flick
Luis Enrique|45|Enrique
Vicente del Bosque|15|Del Bosque
Frank Rijkaard|20|Rijkaard
Rafael Benítez|30|Benitez
Fabio Capello|15|Capello
Marcello Lippi|15|Lippi
Louis van Gaal|30|Van Gaal
Ottmar Hitzfeld|10|Hitzfeld
Roberto Di Matteo|25|Di Matteo
Bob Paisley|6|Paisley
Brian Clough|10|Clough
Ernst Happel|3|Happel
Arrigo Sacchi|10|Sacchi
Johan Cruyff|12|Cruyff
Joe Fagan|2|Fagan
Helenio Herrera|3|Herrera
Udo Lattek|2|Lattek
`);

q('europacup-lag', 'Nevn et lag som har vunnet Champions League eller Europacupen', 'Herrer', `
Real Madrid|100
Barcelona|85
Bayern München|85|Bayern
Liverpool|85
AC Milan|70|Milan
Inter|60|Internazionale
Manchester United|75|United
Juventus|45
Ajax|45
Chelsea|65
Benfica|30
Porto|35|FC Porto
Manchester City|60|City
Paris Saint-Germain|60|PSG
Borussia Dortmund|40|Dortmund
Nottingham Forest|25
Hamburg|12|Hamburger SV
Steaua București|5|Steaua;Steaua Bucuresti
Marseille|20|Olympique de Marseille
Feyenoord|12
Aston Villa|15
Celtic|15
PSV|12|PSV Eindhoven
Røde Stjerne|5|Rode Stjerne;Red Star Belgrade;Crvena Zvezda
`);

q('premier-stadion', 'Nevn en stadion i Premier League (nåværende eller tidligere)', 'Hjemmebane', `
Old Trafford|100
Anfield|100
Emirates Stadium|90|Emirates
Etihad Stadium|75|Etihad
Stamford Bridge|85
Tottenham Hotspur Stadium|60|Spurs stadium
London Stadium|30
Villa Park|45
St James' Park|50|St James Park
Goodison Park|45
Craven Cottage|20
Selhurst Park|20
Molineux|15
Turf Moor|8
Elland Road|20
American Express Stadium|10|Amex
King Power Stadium|20|King Power
Vitality Stadium|3
Gtech Community Stadium|4|Brentford Community Stadium
Bramall Lane|8
City Ground|8
Carrow Road|6
St Mary's Stadium|10|St Marys
The Hawthorns|6|Hawthorns
Hillsborough|6
Highbury|25
White Hart Lane|30
Upton Park|10
Boleyn Ground|10
Hill Dickinson Stadium|6
Portman Road|3
Kenilworth Road|3
`);

q('pl-100', 'Nevn en spiller som har scoret over 100 mål i Premier League', 'Totalt i karrieren i ligaen', `
Alan Shearer|100|Shearer
Harry Kane|90|Kane
Wayne Rooney|85|Rooney
Andy Cole|50|Cole
Sergio Agüero|65|Aguero
Frank Lampard|70|Lampard
Thierry Henry|85|Henry
Robbie Fowler|40|Fowler
Jermain Defoe|35|Defoe
Michael Owen|40|Owen
Les Ferdinand|15|Ferdinand
Teddy Sheringham|20|Sheringham
Mohamed Salah|85|Salah
Son Heung-min|55|Son
Jamie Vardy|50|Vardy
Didier Drogba|45|Drogba
Robin van Persie|35|Van Persie
Dwight Yorke|15|Yorke
Emile Heskey|8|Heskey
Nicolas Anelka|20|Anelka
Peter Crouch|15|Crouch
Romelu Lukaku|30|Lukaku
Raheem Sterling|40|Sterling
Sadio Mané|20|Mane
Steven Gerrard|30|Gerrard
Ryan Giggs|20|Giggs
Paul Scholes|20|Scholes
Darren Bent|6|Bent
Ian Wright|8|Wright
Erling Haaland|40|Haaland
`);

q('norsk-pl', 'Nevn en norsk spiller som har spilt i Premier League', 'Nålevende eller tidligere', `
Erling Haaland|100|Haaland
Martin Ødegaard|100|Odegaard
John Arne Riise|60|Riise
Ole Gunnar Solskjær|65|Solskjaer
Tore André Flo|35|Flo
John Carew|35|Carew
Morten Gamst Pedersen|35|Gamst
Brede Hangeland|35|Hangeland
Sander Berge|40
Kristoffer Ajer|35|Ajer
Joshua King|35
Henning Berg|25
Stig Inge Bjørnebye|20|Bjornebye
Steffen Iversen|20|Iversen
Alf-Inge Haaland|15|Alf-Inge
Ronny Johnsen|12|Johnsen
Øyvind Leonhardsen|12|Leonhardsen
Egil Østenstad|6|Ostenstad
Lars Bohinen|6|Bohinen
Erik Thorstvedt|6|Thorstvedt
Gunnar Halle|5|Halle
Claus Lundekvam|4|Lundekvam
Mohamed Elyounoussi|10
Alexander Sørloth|12|Sorloth
Håvard Nordtveit|6|Nordtveit
Oscar Bobb|18|Bobb
Jostein Flo|3
Frode Grodås|3|Grodas
`);

q('keeper', 'Nevn en keeper', 'Nålevende eller tidligere', `
Manuel Neuer|90|Neuer
Gianluigi Buffon|85|Buffon
Iker Casillas|75|Casillas
Peter Schmeichel|60|Schmeichel
Thibaut Courtois|70|Courtois
Alisson|65|Alisson Becker
Ederson|55
Jan Oblak|40|Oblak
Gianluigi Donnarumma|60|Donnarumma
Marc-André ter Stegen|50|Ter Stegen
Petr Čech|45|Cech
Edwin van der Sar|35|Van der Sar
David de Gea|55|De Gea
Hugo Lloris|40|Lloris
Jordan Pickford|35|Pickford
Oliver Kahn|40|Kahn
Lev Yashin|20|Yashin;Jasjin
Dino Zoff|10|Zoff
Gordon Banks|8|Banks
Víctor Valdés|20|Valdes
Aaron Ramsdale|25|Ramsdale
David Raya|20|Raya
Emiliano Martínez|35|Martinez;Emi Martinez
Wojciech Szczęsny|20|Szczesny
Fabien Barthez|20|Barthez
Dida|8
Ørjan Nyland|12|Nyland
Rune Almenning Jarstein|4|Jarstein
Erik Thorstvedt|4|Thorstvedt
Frode Olsen|2
`);

q('bayern', 'Nevn en spiller som har spilt for Bayern München', 'Alle tider teller', `
Robert Lewandowski|75|Lewandowski
Thomas Müller|85|Muller
Manuel Neuer|80|Neuer
Franck Ribéry|60|Ribery
Arjen Robben|60|Robben
Bastian Schweinsteiger|50|Schweinsteiger
Philipp Lahm|50|Lahm
Harry Kane|65|Kane
Jamal Musiala|60|Musiala
Joshua Kimmich|60|Kimmich
Leroy Sané|40|Sane
Kingsley Coman|35|Coman
Serge Gnabry|40|Gnabry
Alphonso Davies|40|Davies
Sadio Mané|20|Mane
Franz Beckenbauer|35|Beckenbauer
Gerd Müller|35
Oliver Kahn|30|Kahn
Lothar Matthäus|30|Matthaus
Mario Götze|25|Gotze
Mario Gómez|20|Gomez
Luca Toni|12|Toni
Mats Hummels|20|Hummels
Jérôme Boateng|20|Boateng
David Alaba|35|Alaba
Thiago Alcântara|20|Thiago
Xabi Alonso|15
Arturo Vidal|10|Vidal
Javi Martínez|10|Javi Martinez
Luis Díaz|20|Diaz
Michael Olise|20|Olise
Dayot Upamecano|18|Upamecano
Karl-Heinz Rummenigge|10|Rummenigge
Giovane Élber|5|Elber
Claudio Pizarro|6|Pizarro
`);

q('juventus', 'Nevn en spiller som har spilt for Juventus', 'Alle tider teller', `
Cristiano Ronaldo|95|Ronaldo
Gianluigi Buffon|80|Buffon
Alessandro Del Piero|60|Del Piero
Zinedine Zidane|55|Zidane
Paul Pogba|55|Pogba
Andrea Pirlo|55|Pirlo
Paulo Dybala|55|Dybala
Gonzalo Higuaín|40|Higuain
Carlos Tevez|40|Tevez
Zlatan Ibrahimović|25|Ibrahimovic
Pavel Nedvěd|20|Nedved
David Trezeguet|20|Trezeguet
Michel Platini|20|Platini
Roberto Baggio|15|Baggio
Gianluca Vialli|15|Vialli
Giorgio Chiellini|50|Chiellini
Leonardo Bonucci|45|Bonucci
Arturo Vidal|35|Vidal
Claudio Marchisio|25|Marchisio
Fabio Cannavaro|12|Cannavaro
Lilian Thuram|20|Thuram
Dusan Vlahovic|30|Vlahovic
Federico Chiesa|30|Chiesa
Angel Di María|20|Di Maria
Kingsley Coman|10|Coman
Mario Mandžukić|15|Mandzukic
Sami Khedira|15|Khedira
Dino Zoff|5|Zoff
Gaetano Scirea|4|Scirea
Kenan Yıldız|18|Yildiz
Randal Kolo Muani|8|Kolo Muani
`);

q('milan', 'Nevn en spiller som har spilt for AC Milan', 'Alle tider teller', `
Kaká|75|Kaka
Paolo Maldini|60|Maldini
Andriy Shevchenko|55|Shevchenko;Sjevtsjenko
Zlatan Ibrahimović|50|Ibrahimovic;Zlatan
Ronaldinho|40
Marco van Basten|35|Van Basten
Ruud Gullit|30|Gullit
Frank Rijkaard|20|Rijkaard
Franco Baresi|25|Baresi
Andrea Pirlo|40|Pirlo
Clarence Seedorf|25|Seedorf
Filippo Inzaghi|25|Inzaghi
Gennaro Gattuso|25|Gattuso
Alessandro Nesta|20|Nesta
Cafu|20
Thiago Silva|20
Dida|15
Rafael Leão|40|Leao
Olivier Giroud|25|Giroud
Christian Pulisic|20|Pulisic
Theo Hernández|25|Hernandez
Mike Maignan|25|Maignan
Sandro Tonali|15|Tonali
Hakan Çalhanoğlu|8|Calhanoglu
Robinho|12
George Weah|20|Weah
Roberto Baggio|8|Baggio
Jon Dahl Tomasson|6|Tomasson
Luka Modrić|4|Modric
Luka Jović|8|Jovic
Ricardo Oliveira|2
Hernán Crespo|8|Crespo
Patrick Kluivert|6|Kluivert
Dejan Savićević|4|Savicevic
Alexandre Pato|10|Pato
Christian Abbiati|2|Abbiati
`);

q('city', 'Nevn en spiller som har spilt for Manchester City', 'Alle tider teller', `
Sergio Agüero|90|Aguero
Kevin De Bruyne|85|De Bruyne
Erling Haaland|95|Haaland
David Silva|50|Silva
Vincent Kompany|50|Kompany
Yaya Touré|45|Toure
Joe Hart|35|Hart
Raheem Sterling|35|Sterling
Phil Foden|65|Foden
Bernardo Silva|55|Bernardo
Rodri|60|Rodrigo Hernández
Ederson|45
Kyle Walker|45|Walker
John Stones|40|Stones
Rúben Dias|45|Dias;Ruben Dias
Jack Grealish|45|Grealish
Riyad Mahrez|30|Mahrez
Gabriel Jesus|30|Jesus
Carlos Tevez|35|Tevez
Mario Balotelli|35|Balotelli
Edin Džeko|25|Dzeko
Pablo Zabaleta|20|Zabaleta
Joleon Lescott|8|Lescott
Micah Richards|12|Richards
Fernandinho|25
Jérémy Doku|20|Doku
Julián Álvarez|20|Alvarez
Ilkay Gündogan|35|Gundogan
Nicolas Anelka|2
Nigel de Jong|10|De Jong
Robinho|15
Shaun Wright-Phillips|8|Wright-Phillips
Peter Schmeichel|2
Colin Bell|2
Kasper Schmeichel|3
Stefan Ortega|6|Ortega
Oscar Bobb|12|Bobb
Savinho|12|Savio
`);

q('spurs', 'Nevn en spiller som har spilt for Tottenham', 'Alle tider teller', `
Harry Kane|100|Kane
Son Heung-min|80|Son
Gareth Bale|65|Bale
Luka Modrić|40|Modric
Dele Alli|40|Alli
Christian Eriksen|45|Eriksen
Hugo Lloris|45|Lloris
Jan Vertonghen|30|Vertonghen
Toby Alderweireld|30|Alderweireld
Dimitar Berbatov|20|Berbatov
Rafael van der Vaart|15|Van der Vaart
Jermain Defoe|25|Defoe
Paul Gascoigne|20|Gascoigne
Glenn Hoddle|15|Hoddle
Teddy Sheringham|15|Sheringham
Jürgen Klinsmann|12|Klinsmann
Ledley King|20|King
Michael Dawson|8|Dawson
Aaron Lennon|10|Lennon
Emmanuel Adebayor|10|Adebayor
Heurelho Gomes|5|Gomes
Erik Lamela|15|Lamela
Lucas Moura|12|Moura
Giovani Lo Celso|10|Lo Celso
Dejan Kulusevski|25|Kulusevski
James Maddison|30|Maddison
Cristian Romero|30|Romero
Pedro Porro|20|Porro
Richarlison|15
Dominic Solanke|15|Solanke
Brennan Johnson|15|Johnson
Mohammed Kudus|15|Kudus
Mathys Tel|8|Tel
Gary Lineker|12|Lineker
Ossie Ardiles|3|Ardiles
Erik Thorstvedt|4|Thorstvedt
Steffen Iversen|4|Iversen
Robbie Keane|15|Keane
Darren Bent|2|Bent
`);

q('psg', 'Nevn en spiller som har spilt for Paris Saint-Germain', 'Alle tider teller', `
Kylian Mbappé|90|Mbappe
Neymar|85
Lionel Messi|80|Messi
Zlatan Ibrahimović|70|Ibrahimovic;Zlatan
Ousmane Dembélé|50|Dembele
Marco Verratti|40|Verratti
Thiago Silva|30
Edinson Cavani|45|Cavani
Ángel Di María|35|Di Maria
David Beckham|25|Beckham
Ronaldinho|25
Gianluigi Donnarumma|40|Donnarumma
Achraf Hakimi|40|Hakimi
Marquinhos|45
Vitinha|25
Bradley Barcola|25|Barcola
Khvicha Kvaratskhelia|20|Kvaratskhelia;Kvara
Gonçalo Ramos|10|Goncalo Ramos
Lucas Hernández|8|Hernandez
Sergio Ramos|25|Ramos
Gianluigi Buffon|10|Buffon
Javier Pastore|12|Pastore
Ezequiel Lavezzi|8|Lavezzi
Marco Asensio|8|Asensio
Mauro Icardi|10|Icardi
Keylor Navas|12|Navas
Julian Draxler|8|Draxler
Dani Alves|10|Alves
George Weah|8|Weah
Raí|4|Rai
Pauleta|4
Jay-Jay Okocha|8|Okocha
Nuno Mendes|15|Mendes
Presnel Kimpembe|10|Kimpembe
Layvin Kurzawa|5|Kurzawa
Lucas Moura|8|Moura
`);

q('rosenborg', 'Nevn en spiller som har spilt for Rosenborg', 'Nålevende eller tidligere', `
Harald Brattbakk|70|Brattbakk
Steffen Iversen|50|Iversen
Roar Strand|50|Strand
Bent Skammelsrud|35|Skammelsrud
Frode Johnsen|35|Johnsen
Vidar Riseth|25|Riseth
Bjørn Tore Kvarme|30|Kvarme
Erik Hoftun|15|Hoftun
Trond Henriksen|10|Henriksen
Tore Reginiussen|20|Reginiussen
Mikael Dorsin|15|Dorsin
Alexander Søderlund|20|Soderlund
Sigurd Rushfeldt|15|Rushfeldt
Jahn Ivar Jakobsen|15|Mini;Mini Jakobsen
Stig Inge Bjørnebye|3|Bjornebye
Nicklas Bendtner|20|Bendtner
Markus Henriksen|15|Markus Henriksen
Mike Jensen|10|Jensen
Anders Konradsen|15|Konradsen
Ole Selnæs|10|Selnaes
Pål André Helland|10|Helland
`);

q('barca-real', 'Nevn en spiller som har spilt for både Real Madrid og Barcelona', 'En vanskelig en', `
Luís Figo|100|Figo
Ronaldo Nazário|70|Ronaldo;R9
Michael Laudrup|35|Laudrup
Bernd Schuster|25|Schuster
Luis Enrique|25|Enrique
Julen Lopetegui|8|Lopetegui
Javier Saviola|8|Saviola
`);

q('ajax', 'Nevn en spiller som har spilt for Ajax', 'Alle tider teller', `
Johan Cruyff|80|Cruyff
Marco van Basten|60|Van Basten
Dennis Bergkamp|60|Bergkamp
Marc Overmars|30|Overmars
Patrick Kluivert|35|Kluivert
Edgar Davids|35|Davids
Clarence Seedorf|25|Seedorf
Frank de Boer|20|De Boer
Ronald de Boer|15|De Boer
Jari Litmanen|12|Litmanen
Wesley Sneijder|35|Sneijder
Luis Suárez|35|Suarez
Zlatan Ibrahimović|45|Ibrahimovic;Zlatan
Klaas-Jan Huntelaar|20|Huntelaar
Rafael van der Vaart|25|Van der Vaart
Christian Eriksen|45|Eriksen
Edwin van der Sar|25|Van der Sar
Jaap Stam|15|Stam
Frank Rijkaard|15|Rijkaard
Matthijs de Ligt|30|De Ligt
Frenkie de Jong|30|De Jong
Donny van de Beek|20|Van de Beek
Hakim Ziyech|30|Ziyech
Dušan Tadić|15|Tadic
André Onana|25|Onana
Noussair Mazraoui|10|Mazraoui
Antony|30
Sébastien Haller|18|Haller
Mohammed Kudus|15|Kudus
Brian Brobbey|20|Brobbey
Steven Berghuis|10|Berghuis
Daley Blind|20|Blind
Davy Klaassen|10|Klaassen
Kasper Dolberg|10|Dolberg
Ryan Gravenberch|15|Gravenberch
Jurriën Timber|20|Timber
Steven Bergwijn|10|Bergwijn
Kenneth Taylor|4|Taylor
`);

module.exports = Q;
