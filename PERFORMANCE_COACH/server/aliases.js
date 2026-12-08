'use strict';
// Navn fra norske dagligvarebutikker som ikke står i Matvaretabellen, koblet til matvaren som har samme
// næringsinnhold. Ordene legges til søkeordene (kw) for matvarene som passer, så søk på «aromasopp» finner
// «Sjampinjong, champignon, rå».
const ALIASES = [
  ['aromasopp brun champignon brune sjampinjonger', /^Sjampinjong, champignon/],
  ['champignon champignoner sjampinjonger', /^Sjampinjong/],
  ['rucola', /^Ruccolasalat/],
  ['snacktomat snacktomater minitomat minitomater cocktailtomat cocktailtomater', /^Cherrytomat/],
  ['haricots verts grønne bønner brekkbønner', /^Aspargesbønner/],
  ['mandelpotet mandelpoteter nypotet nypoteter småpotet småpoteter', /^Potet, (høstpotet|lagringspotet)/],
  ['laksefilet laksefileter', /^Laks, (oppdrett, rå|filet)/],
  ['svinefilet svinefileter', /^Svin, (indrefilet|ytrefilet)/],
  ['lompe lomper', /^Potetlompe/],
  ['bagett baguett', /^Baguette, (grov|fin), hjemmelaget$/],
  ['spaghetti spagetti makaroni penne fusilli tagliatelle', /^Pasta, (naturell|fullkorn)/],
  ['lasagneplater lasagneplate', /^Pasta, naturell, tørr/],
  ['fetaost salatost', /^Feta/],
  ['mandelmelk mandeldrikk', /^Mandelbasert drikke/],
  ['havremelk havredrikk', /^Havrebasert drikke/],
  ['soyamelk soyadrikk', /^Soyabasert drikke/],
  ['kyllingbryst kyllingfilet kyllingfileter', /^Kylling, filet/],
  ['kalkunbryst', /^Kalkunfilet/],
  ['gresskar butternut', /^Gresskar/],
  ['pak choi pakchoi bok choy', /^Pak-choi/],
  ['vårløk salatløk', /^Vårløk/],
  ['issalat', /^Isbergsalat/],
  ['blandingssalat salatmiks', /^Salat, blandet|^Salatblanding/],
];

const cache = new WeakMap();
// Matvarelisten med ekstra søkeord. Listen lages én gang per tabell.
function withAliases(foods) {
  if (!Array.isArray(foods)) return [];
  if (cache.has(foods)) return cache.get(foods);
  const out = foods.map((f) => {
    const extra = ALIASES.filter(([, re]) => re.test(f.name)).map(([w]) => w).join(' ');
    return extra ? Object.assign({}, f, { kw: ((f.kw || '') + ' ' + extra).trim(), alias: extra }) : f;
  });
  cache.set(foods, out);
  return out;
}

module.exports = { ALIASES, withAliases };
