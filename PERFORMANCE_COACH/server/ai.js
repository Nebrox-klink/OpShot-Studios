'use strict';
// AI-coach med Claude (Anthropic). Brukes til to ting:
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
- list: skriv av BARE ingrediensene som faktisk står i listen, i samme rekkefølge. Ikke legg til noe som ikke står der, ikke ta med fremgangsmåte, overskrifter, næringsinnhold eller tekst rundt. amount er mengden slik den står («2 dl», «1 boks», «400 g»), tom hvis ingen mengde står. Rett åpenbare lesefeil i navnet, men ikke bytt ingrediens. grams er ditt anslag i gram for mengden, 0 hvis du ikke kan anslå.
- plate: del maten i synlige ingredienser (ikke retten som helhet), f.eks. kokt ris, stekt kyllingfilet, brokkoli, saus. Anslå vekten i gram for hver ut fra porsjonsstørrelse, tallerken og bestikk. amount er «<gram> g». Ta med olje/smør/saus bare når det synes. Si heller færre sikre ingredienser enn mange gjetninger.
- name: et kort, vanlig navn på ingrediensen på språket brukeren ber om, slik man søker etter den i en matvaretabell («kyllingfilet stekt», «ris kokt», «aromasopp», «tomat hakket hermetisk»). Ikke merkenavn, ikke adjektiver som ikke påvirker næringen.
- sure: false når du er usikker på hva det er eller mengden.
- title: navnet på retten hvis det står, eller et kort beskrivende navn. servings: antall porsjoner hvis det står (list), ellers 1.
- Er det ikke mat eller en ingrediensliste i bildet, sett kind til none og items tom.`;

const PHOTO_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['kind', 'title', 'servings', 'items'],
  properties: {
    kind: { type: 'string', enum: ['plate', 'list', 'none'] },
    title: { type: 'string' },
    servings: { type: 'integer' },
    items: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['name', 'amount', 'grams', 'sure'],
        properties: { name: { type: 'string' }, amount: { type: 'string' }, grams: { type: 'number' }, sure: { type: 'boolean' } },
      },
    },
  },
};

class AiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

function createAi(options = {}) {
  const env = options.env || process.env;
  const model = String(env.PC_AI_MODEL || MODEL);
  let client = options.client || null;
  if (!client && env.ANTHROPIC_API_KEY) client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: 40 * 1000, maxRetries: 1 });

  async function call(system, cacheable, user, schema, maxTokens) {
    if (!client) throw new AiError(503, 'AI-coachen er ikke satt opp på serveren ennå.');
    const sys = [{ type: 'text', text: system }];
    if (cacheable) sys.push({ type: 'text', text: cacheable, cache_control: { type: 'ephemeral' } });
    let res;
    try {
      res = await client.beta.messages.create({
        model,
        max_tokens: maxTokens,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low', format: { type: 'json_schema', schema } },
        system: sys,
        messages: [{ role: 'user', content: user }],
      });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) throw new AiError(503, 'AI-coachen er opptatt akkurat nå. Prøv igjen om litt.');
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
        console.warn('Claude: nøkkelen ble avvist', e.status);
        throw new AiError(503, 'AI-coachen er ikke satt opp riktig på serveren.');
      }
      if (e instanceof Anthropic.APIError) { console.warn('Claude:', e.status, e.message); throw new AiError(502, 'AI-coachen svarer ikke akkurat nå. Prøv igjen senere.'); }
      throw e;
    }
    if (res.stop_reason === 'refusal') throw new AiError(422, 'AI-coachen kan ikke svare på dette.');
    if (res.stop_reason === 'max_tokens') throw new AiError(502, 'Svaret ble for langt. Prøv et kortere spørsmål.');
    const text = (res.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    try { return JSON.parse(text); } catch (e) { throw new AiError(502, 'AI-coachen ga et ugyldig svar. Prøv igjen.'); }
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
    const hint = mode === 'plate' ? 'Brukeren tok bilde av maten de skal spise.' : mode === 'list' ? 'Brukeren tok bilde av en ingrediensliste.' : '';
    const out = await call(PHOTO_SYSTEM, null, [
      { type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } },
      { type: 'text', text: `Språk for navnene: ${language}. ${hint}` },
    ], PHOTO_SCHEMA, 3000);
    const kind = ['plate', 'list', 'none'].includes(out.kind) ? out.kind : 'none';
    const items = (Array.isArray(out.items) ? out.items : []).filter((x) => x && str(x.name, 60)).slice(0, 40).map((x) => ({
      name: str(x.name, 60), amount: str(x.amount, 30), grams: Math.max(0, Math.min(5000, Math.round(Number(x.grams) || 0))), sure: x.sure !== false,
    }));
    const sv = Math.round(Number(out.servings) || 1);
    return { kind, title: str(out.title, 60), servings: sv >= 1 && sv <= 50 ? sv : 1, items };
  }

  return { configured: () => !!client, insight, ask, photo, model };
}

module.exports = { createAi, AiError, MARKER_KEYS };
