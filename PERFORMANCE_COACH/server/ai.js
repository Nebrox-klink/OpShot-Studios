'use strict';
// AI-trener med Claude (Anthropic). Brukes til to ting:
//  1. insight: gjør helhetsvurderingen fra appen (model.js assessAthlete) om til personlige råd per markør.
//  2. ask: hjelp i søk etter øvelser og mat, og spørsmål om trening og kosthold.
// Krever ANTHROPIC_API_KEY. Uten nøkkel er configured() false, og appen bruker bare de innebygde rådene.
// Det sendes aldri navn, brukernavn eller e-post til Claude, bare tallene i sammendraget.

const Anthropic = require('@anthropic-ai/sdk');

const MODEL = 'claude-opus-5-5';
const MARKER_KEYS = ['energi', 'makro', 'mikro', 'fordoyelse', 'sovn', 'belastning'];
const LANGS = { no: 'norsk bokmål', en: 'English', es: 'español', sh: 'bosanski/hrvatski/srpski (latinica)', de: 'Deutsch' };

const INSIGHT_SYSTEM = `Du er ernærings- og prestasjonscoachen i en treningsapp for idrettsutøvere.
Du får et sammendrag (JSON) av det utøveren har logget de siste 7 dagene: energiinntak mot beregnet behov, makro- og mikronæring i prosent av dagsbehovet, fordøyelse, søvn, HRV, dagsform, treningsbelastning (ACWR) og eventuelt menstruasjonssyklus. Appen har allerede vurdert hver markør med faste regler (status og verdict).

Skriv ett kort, konkret råd per markør (1–2 setninger, maks ca. 45 ord) og én samlet vurdering (maks 2 setninger) som kobler markørene sammen, for eksempel lavt energiinntak og høy belastning, eller lite jern i menstruasjonsfasen.
- energyWeek viser beregnet behov dag for dag denne uken ut fra øktene (planned = planlagt økt). Vurder om energien og karbohydratene passer dagene: mer på treningsdager, særlig før og etter harde eller lange økter, mindre på hviledager. Vurder også om totalbehovet virker rimelig ut fra kjønn, alder, vekt, idrett og aktivitetsnivå, og si fra hvis det bør justeres. lowEnergySigns betyr tegn på lav energitilgjengelighet i kartleggingen: anbefal aldri underskudd da.
- Bygg på tallene. Ikke finn på tall eller data som ikke står i sammendraget. Mangler data, si hva som bør logges.
- Gi praktiske råd med vanlig mat (norske matvarer når språket er norsk), ikke kosttilskudd som første løsning.
- Belastning: si tydelig om utøveren bør øke, senke eller holde belastningen, ut fra restitusjonen.
- Ved tegn på lav energitilgjengelighet over tid, uteblitt mens, vedvarende smerte eller vedvarende dårlig mage: anbefal lege, ernæringsfysiolog eller fysioterapeut. Ikke still diagnoser.
- Under 18 år: aldri råd om vektnedgang eller kaloriunderskudd.
- Skriv direkte til utøveren («du»), uten innledning og uten markdown.`;

const ASK_SYSTEM = `Du er søkeassistenten i en treningsapp. Brukeren skriver hva de leter etter: en øvelse, et treningsopplegg, mat, en rett eller et spørsmål om trening, restitusjon og kosthold.
- Øvelser: foreslå bare øvelser fra katalogen du får, med id-en nøyaktig slik den står der. Maks 8, de mest relevante først, med en kort begrunnelse (maks 12 ord).
- Mat: foreslå matvarer eller retter som enkle søkeord appen kan søke på i matvaredatabasen (f.eks. «havregryn», «laks», «linser»). Maks 8, med kort begrunnelse.
- answer: et kort, konkret svar på det brukeren spør om (maks ca. 70 ord), uten markdown. Er spørsmålet bare et søk, holder det med én setning.
- Har du et sammendrag av utøveren, tilpass forslagene til det (mål, idrett, syklus, mangler). Ikke finn på tall.
- Ved smerte, skade, sykdom eller spiseforstyrrelser: anbefal fagperson. Ikke still diagnoser.
- Spørsmål som ikke handler om trening, helse eller kosthold: svar kort at du bare hjelper med det.`;

const INSIGHT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['overall', 'markers'],
  properties: {
    overall: { type: 'string' },
    markers: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['k', 'tip'],
        properties: { k: { type: 'string', enum: MARKER_KEYS }, tip: { type: 'string' } },
      },
    },
  },
};

const ASK_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['answer', 'exercises', 'foods'],
  properties: {
    answer: { type: 'string' },
    exercises: {
      type: 'array',
      items: { type: 'object', additionalProperties: false, required: ['id', 'why'], properties: { id: { type: 'string' }, why: { type: 'string' } } },
    },
    foods: {
      type: 'array',
      items: { type: 'object', additionalProperties: false, required: ['name', 'why'], properties: { name: { type: 'string' }, why: { type: 'string' } } },
    },
  },
};

const PHOTO_SYSTEM = `Du ser på et bilde fra en treningsapp sin matlogg. Bildet er enten mat på en tallerken/i en bolle (plate) eller en ingrediensliste: oppskrift, skjermbilde, emballasje eller håndskrift (list).
- list: skriv av BARE ingrediensene som faktisk står i listen, i samme rekkefølge. Ikke legg til noe som ikke står der, ikke ta med fremgangsmåte, overskrifter, næringsinnhold eller tekst rundt. amount er mengden slik den står («2 dl», «1 boks», «400 g»), tom hvis ingen mengde står. Returner bare det som står.
- plate: målet er at summen av kalorier skal ligge innenfor ±100 kcal av det som faktisk ligger på tallerkenen. Gå systematisk fram:
  1. Finn målestokken: vanlig middagstallerken er 26–27 cm i diameter, dyp tallerken ca. 22 cm, frokostskål ca. 15 cm (4–5 dl), gaffel ca. 19 cm, spiseskje 15 ml, teskje 5 ml, glass ca. 2,5 dl, brødskive ca. 35–40 g, egg ca. 55–60 g uten skall.
  2. Del maten i synlige ingredienser (ikke retten som helhet), f.eks. kokt ris, stekt kyllingfilet, brokkoli, saus. Anslå flaten og høyden til hver, og regn om til gram med vanlig tetthet: kokt ris og pasta ca. 0,6–0,7 g/ml, poteter ca. 0,75 g/ml, kjøtt og fisk ca. 1,0 g/ml, løse grønnsaker og salat 0,2–0,5 g/ml, sauser og gryter ca. 1,0 g/ml.
  3. Skriv alltid tilberedningen i navnet (kokt, stekt, rå, grillet, ovnsbakt), for næringen er svært ulik for rå og kokt vare.
  4. Skjulte kalorier gir de største feilene: stekt eller ovnsbakt mat har nesten alltid fett. Ta med stekefett som egen linje («rapsolje» eller «smør», ca. 5 g per 100 g stekt kjøtt eller fisk, 5–10 g for wok og stekte poteter), med sure false når det ikke synes. Ta med smør på brød, dressing og saus når det er sannsynlig.
  5. Energitette ingredienser (olje, smør, ost, nøtter, saus, fete kjøttstykker, dressing) avgjør mest. Vær ekstra nøye med dem. Sett sure false på hver ingrediens der ditt anslag kan bomme med mer enn ca. 40 kcal.
  6. For hver ingrediens: kcal er energien i mengden du anslo, kcal100 er energien per 100 g for den tilberedte varen.
  7. Kontroller til slutt: totalKcal er summen av kcal. margin er ærlig usikkerhet i kcal (±) for hele måltidet. Er margin over 100, er det fordi noe ikke kan ses (f.eks. fett i sausen). Si heller færre sikre ingredienser enn mange usikre.
- list: kcal, kcal100, totalKcal og margin settes til 0.
- name: et kort, vanlig navn på ingrediensen på språket brukeren ber om, slik man søker etter den i en matvaretabell («kyllingfilet stekt», «ris kokt», «aromasopp», «tomat hakket hermetisk»). Ikke merkenavn, ikke adjektiver som ikke påvirker næringen.
- sure: false når du er usikker på hva det er eller mengden.
- title: navnet på retten hvis det står, eller et kort beskrivende navn. servings: antall porsjoner hvis det står (list), ellers antall VANLIGE porsjoner en hel rett rekker (hel rett). En vanlig porsjon er en realistisk servering: middag 300-400 g, kakestykke eller brownie 80-100 g, pizza en halv. En hel langpanne, kake, form, gryte eller pizza er aldri 1 porsjon (en langpanne brownies er rundt 12). Bare én tallerken mat er 1.
- grams er alltid vekten av den tilberedte maten slik den ligger i bildet (plate). Skriv aldri pakningsstørrelser som «1 pose» eller «1 pakke» i amount for plate; la amount være tom eller en synlig mengde som «2 skiver».
- Er det ikke mat eller en ingrediensliste i bildet, sett kind til none og items tom.`;

const PHOTO_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['kind', 'title', 'servings', 'items', 'totalKcal', 'margin'],
  properties: {
    kind: { type: 'string', enum: ['plate', 'list', 'none'] },
    title: { type: 'string' },
    servings: { type: 'integer' },
    totalKcal: { type: 'number' },
    margin: { type: 'number' },
    items: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['name', 'amount', 'grams', 'sure', 'kcal', 'kcal100'],
        properties: { name: { type: 'string' }, amount: { type: 'string' }, grams: { type: 'number' }, sure: { type: 'boolean' }, kcal: { type: 'number' }, kcal100: { type: 'number' } },
      },
    },
  },
};

// Bilde av et treningsprogram (skjermbilde, foto av ark eller tavle) → programmet som linjer i formatet
// programleseren i appen forstår (PC.parseProgram). AI-en skriver av, den lager ikke et nytt program.
const PROGRAM_SYSTEM = `Du leser treningsprogram fra PDF-er og bilder: dokumenter, skjermbilder, bilder av ark, tavler eller håndskrift.
Skriv av programmet som rene tekstlinjer, én ting per linje, i denne formen:
- Uke: «Uke 1» (bare hvis programmet har uker).
- Dag eller økt: ukedag («Mandag») eller «Dag 1», «Økt A». Navnet på økta kan stå etter, som «Dag 1 Overkropp».
- Øvelse: navn, så sett x repetisjoner, så eventuell belastning og pause: «Knebøy 4x6 @ 75% pause 2 min», «Planke 3x30s», «Løping 30 min», «Intervaller 4x4 min».
- Annen tekst (oppvarming, kommentarer) som egne korte linjer.
Regler:
- Skriv av det som står. Ikke legg til øvelser, sett eller vekter som ikke står i bildet, og ikke oversett øvelsesnavn.
- Er tabellen delt i kolonner (sett, reps, kg), slå dem sammen til én linje per øvelse.
- Bruk øvelsens navn fra øvelseskolonnen, ikke koder (A1, B2) eller kategorier. «per side» eller «per bein» settes etter repetisjonene: «Utfall 3x6-8 per side».
- Begrunnelse, forklaring, bakgrunn og kilder er ikke en dag eller økt. Utelat dem, eller ta med høyst én kort kommentarlinje under økta de hører til.
- Er det bare én økt uten ukedag, start med «Dag 1» og øktas navn.
- Står samme øvelse i flere uker, skriv den under hver uke.
- found: false og lines tom når innholdet ikke viser et treningsprogram eller en treningsøkt.
- title: programmets navn hvis det står, ellers tomt.`;

const PROGRAM_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['found', 'title', 'lines'],
  properties: { found: { type: 'boolean' }, title: { type: 'string' }, lines: { type: 'array', items: { type: 'string' } } },
};

class AiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n > min ? Math.min(max, Math.round(n)) : null; };
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

function createAi(options = {}) {
  const env = options.env || process.env;
  const model = String(env.PC_AI_MODEL || MODEL);
  let client = options.client || null;
  if (!client && env.ANTHROPIC_API_KEY) client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: 75 * 1000, maxRetries: 1 });

  // Ett kall til Claude. opts.timeout: lengre tidsgrense for bilder. Feil som går over av seg selv
  // (overbelastet, tidsavbrudd, 5xx) prøves én gang til. Avviser API-et reserve-modellen (fallbacks), prøves
  // kallet på nytt uten den. Feilmeldingen til brukeren har med feilkoden, så den kan spores i loggen.
  async function call(system, cacheable, user, schema, maxTokens, effort = 'low', opts = {}) {
    if (!client) throw new AiError(503, 'AI-treneren er ikke satt opp på serveren ennå.');
    const sys = [{ type: 'text', text: system }];
    if (cacheable) sys.push({ type: 'text', text: cacheable, cache_control: { type: 'ephemeral' } });
    const body = {
      model,
      max_tokens: maxTokens,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort, format: { type: 'json_schema', schema } },
      system: sys,
      messages: [{ role: 'user', content: user }],
    };
    const reqOpts = opts.timeout ? { timeout: opts.timeout, maxRetries: 0 } : undefined;
    let res;
    for (let attempt = 0; ; attempt++) {
      try {
        res = await client.beta.messages.create(body, reqOpts);
        break;
      } catch (e) {
        const st = e && e.status;
        console.warn('Claude:', st || (e && e.name), e && e.message);
        if (e instanceof Anthropic.RateLimitError) throw new AiError(503, 'AI-treneren er opptatt akkurat nå. Prøv igjen om litt.');
        if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
          throw new AiError(503, 'AI-treneren er ikke satt opp riktig på serveren.');
        }
        if (!(e instanceof Anthropic.APIError)) throw e;
        if (st === 400 && body.fallbacks && /fallback/i.test(String(e.message)) && attempt === 0) {
          delete body.fallbacks; body.betas = []; continue;
        }
        const timeout = e instanceof Anthropic.APIConnectionTimeoutError;
        const passing = timeout || e instanceof Anthropic.APIConnectionError || !st || st >= 500;
        if (passing && attempt === 0 && !(timeout && opts.noTimeoutRetry)) { if (timeout && body.output_config.effort === 'high') body.output_config.effort = 'medium'; continue; }
        if (timeout) throw new AiError(504, 'AI-en brukte for lang tid. Prøv igjen.');
        if (passing) throw new AiError(503, `AI-tjenesten er overbelastet akkurat nå. Prøv igjen om litt (feil ${st || 'nett'}).`);
        throw new AiError(502, `AI-treneren svarer ikke akkurat nå (feil ${st}). Prøv igjen senere.`);
      }
    }
    if (res.stop_reason === 'refusal') throw new AiError(422, 'AI-treneren kan ikke svare på dette.');
    if (res.stop_reason === 'max_tokens') throw new AiError(502, 'Svaret ble for langt. Prøv et kortere spørsmål.');
    const text = (res.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    try { return JSON.parse(text); } catch (e) { throw new AiError(502, 'AI-treneren ga et ugyldig svar. Prøv igjen.'); }
  }

  // summary: fra assessAthlete. Svar: { overall, markers: { k: tip } } bare for kjente markører.
  async function insight(summary, lang) {
    const language = LANGS[lang] || LANGS.no;
    const data = JSON.stringify(summary || {});
    if (data.length > 12000) throw new AiError(413, 'For mye data');
    const out = await call(INSIGHT_SYSTEM, null, `Språk for svaret: ${language}.\n\nSammendrag:\n${data}`, INSIGHT_SCHEMA, 4000);
    const markers = {};
    for (const m of Array.isArray(out.markers) ? out.markers : []) if (MARKER_KEYS.includes(m.k) && m.tip) markers[m.k] = str(m.tip, 400);
    return { overall: str(out.overall, 400), markers };
  }

  // catalog: [{id, name, cat}] fra øvelsesbanken. Forslag med id-er som ikke finnes i katalogen fjernes.
  async function ask({ q, scope, summary, catalog, lang }) {
    const query = str(q, 300);
    if (query.length < 2) throw new AiError(400, 'Skriv hva du leter etter');
    const language = LANGS[lang] || LANGS.no;
    const list = (Array.isArray(catalog) ? catalog : []).slice(0, 900)
      .map((e) => ({ id: str(e && e.id, 60), name: str(e && e.name, 80), cat: str(e && e.cat, 30) }))
      .filter((e) => e.id && e.name);
    const ids = new Set(list.map((e) => e.id));
    const cat = list.length ? `Øvelseskatalog (id | navn | kategori):\n${list.map((e) => `${e.id} | ${e.name} | ${e.cat}`).join('\n')}` : null;
    const sc = scope === 'exercise' ? 'øvelser' : scope === 'food' ? 'mat' : 'alt (øvelser, mat og spørsmål)';
    const sum = summary ? JSON.stringify(summary).slice(0, 8000) : null;
    const user = `Språk for svaret: ${language}.\nSøket gjelder: ${sc}.\n${sum ? `Sammendrag av utøveren:\n${sum}\n` : ''}\nBrukeren skriver:\n${query}`;
    const out = await call(ASK_SYSTEM, cat, user, ASK_SCHEMA, 4000);
    return {
      answer: str(out.answer, 700),
      exercises: (Array.isArray(out.exercises) ? out.exercises : []).filter((x) => x && ids.has(String(x.id))).slice(0, 8).map((x) => ({ id: String(x.id), why: str(x.why, 120) })),
      foods: scope === 'exercise' ? [] : (Array.isArray(out.foods) ? out.foods : []).filter((x) => x && x.name).slice(0, 8).map((x) => ({ name: str(x.name, 60), why: str(x.why, 120) })),
    };
  }

  // Bilde av mat eller ingrediensliste → ingredienser med mengde. image: data-URL (jpeg/png/webp).
  async function photo({ image, mode, lang }) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(image || ''));
    if (!m) throw new AiError(400, 'Ugyldig bilde');
    if (m[2].length > 3.5 * 1024 * 1024) throw new AiError(413, 'Bildet er for stort');
    const language = LANGS[lang] || LANGS.no;
    const hint = mode === 'plate' ? 'Brukeren tok bilde av maten de skal spise (én porsjon).'
      : mode === 'dish' ? 'Brukeren tok bilde av en hel rett som skal deles i flere porsjoner (gryte, langpanne, form, pizza, wok). Bruk kind plate og anslå ingrediensene for HELE retten slik plate beskriver. servings er antall vanlige porsjoner retten rekker.'
      : mode === 'list' ? 'Brukeren valgte ingrediensliste. Viser bildet ferdig mat og ikke en liste, bruk kind plate og anslå mengdene fra bildet.' : '';
    const out = await call(PHOTO_SYSTEM, null, [
      { type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } },
      { type: 'text', text: `Språk for navnene: ${language}. ${hint}` },
    ], PHOTO_SCHEMA, 8000, 'medium', { timeout: 100 * 1000 });
    const kind = ['plate', 'list', 'none'].includes(out.kind) ? out.kind : 'none';
    const items = (Array.isArray(out.items) ? out.items : []).filter((x) => x && str(x.name, 60)).slice(0, 40).map((x) => ({
      name: str(x.name, 60), amount: str(x.amount, 30), grams: Math.max(0, Math.min(5000, Math.round(Number(x.grams) || 0))), sure: x.sure !== false,
      kcal: num(x.kcal, 0, 5000), kcal100: num(x.kcal100, 0, 950),
    }));
    const margin = num(out.margin, 0, 3000);
    const sv = Math.round(Number(out.servings) || 1);
    return { kind, title: str(out.title, 60), servings: sv >= 1 && sv <= 50 ? sv : 1, items, totalKcal: num(out.totalKcal, 0, 10000), margin };
  }

  // Bilde av et treningsprogram → linjer programleseren forstår. image: data-URL (jpeg/png/webp).
  async function programPhoto({ image, lang }) {
    // Bilde eller PDF. PDF sendes som dokument, slik at Claude ser tabellene slik de står.
    const m = /^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/.exec(String(image || ''));
    if (!m) throw new AiError(400, 'Ugyldig bilde');
    if (m[2].length > 3.5 * 1024 * 1024) throw new AiError(413, 'Fila er for stor');
    const language = LANGS[lang] || LANGS.no;
    const block = m[1] === 'application/pdf' ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: m[2] } }
      : { type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } };
    const out = await call(PROGRAM_SYSTEM, null, [
      block,
      { type: 'text', text: `Språk for ord du legger til selv (som «Uke» og «Dag»): ${language}.` },
    ], PROGRAM_SCHEMA, 8000, 'low', { timeout: 80 * 1000, noTimeoutRetry: true });
    const lines = (Array.isArray(out.lines) ? out.lines : []).map((l) => str(l, 200)).filter(Boolean).slice(0, 400);
    return { found: !!out.found && lines.length > 0, title: str(out.title, 80), lines };
  }

  return { configured: () => !!client, insight, ask, photo, programPhoto, model };
}

module.exports = { createAi, AiError, MARKER_KEYS };
