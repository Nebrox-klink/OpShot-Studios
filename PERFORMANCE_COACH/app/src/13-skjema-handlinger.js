  // ---------- Skjemahandlere ----------

  // Lagrer en økt i loggen og i planen: krysser av planpunktet den kom fra, eller legger den inn som gjennomført.
  // Bilder tar plass i dataene: bare de 12 nyeste øktene beholder bildet sitt.
  const PHOTO_KEEP = 12;
  function prunePhotos() {
    const withPhoto = state.sessions.filter((x) => x.photo).sort((a, b) => b.date.localeCompare(a.date));
    for (const x of withPhoto.slice(PHOTO_KEEP)) delete x.photo;
  }
  function logSession(s, planId) {
    if (planId) s.planId = planId;
    state.sessions.push(s);
    if (s.photo) prunePhotos();
    touch();
    if (isFollower()) return;
    // Faktisk tid og innsats inn i planen der utøveren selv eier punktet (trenerens punkter krysses bare av).
    const done = (id) => { const x = Plan.find(id); const own = Plan.local() || !x || Plan.mine(x);
      return Plan.update(id, Object.assign({ done: true, sessionId: s.id }, own && x ? { minutes: s.minutes, rpe: s.rpe } : {})); };
    const p = planId ? done(planId)
      : Plan.add([{ date: s.date, kind: 'trening', title: tr(SESSION_TYPES[s.type] || s.type || 'Økt'), minutes: s.minutes, rpe: s.rpe, sessionType: s.type }])
        .then((made) => { const x = made && made[0]; if (!x) return null; s.planId = x.id; touch(); return done(x.id); });
    p.then(() => { Plan.loadedKey = null; render(); }).catch((e) => toast(e.message, true));
  }

  function cleanEx(e) {
    const n = (v, max) => { const x = Number(v); return v === '' || v == null || !Number.isFinite(x) ? null : Math.max(0, Math.min(max, Math.round(x))); };
    const t = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
    if (e.sec) return { sec: EX_BLOCKS[e.sec] ? e.sec : 'hoveddel', title: t(e.title, 40), rounds: n(e.rounds, 50), rest: n(e.rest, 900), minutes: n(e.minutes, 120) };
    return { ex: t(e.ex, 40), name: t(e.name, 80), p: t(e.p, 30), eq: t(e.eq, 10), cue: t(e.cue, 600), note: t(e.note, 300),
      sets: n(e.sets, 20), reps: t(e.reps, 20), load: t(e.load, 30), rest: n(e.rest, 900), tempo: t(e.tempo, 12),
      work: n(e.work, 3600), workRest: n(e.workRest, 3600), rounds: n(e.rounds, 100), minutes: n(e.minutes, 600), rpe: n(e.rpe, 10) || null };
  }
  const FORMS = {
    async plan(fd) {
      const id = String(fd.get('id') || '');
      const kind = String(fd.get('kind') || 'notat');
      const title = String(fd.get('title') || '').trim();
      if (!title) return ['Skriv en tittel', true];
      const date = String(fd.get('date') || today());
      const item = { kind, title, date, time: String(fd.get('time') || ''), details: String(fd.get('details') || '').trim() };
      item.minutes = kind === 'trening' || kind === 'restitusjon' ? numOrNull(fd.get('minutes')) : null;
      item.rpe = kind === 'trening' ? numOrNull(fd.get('rpe')) : null;
      item.sessionType = kind === 'trening' ? String(fd.get('sessionType') || 'styrke').slice(0, 40) : null;
      item.exercises = kind === 'trening' ? Ex.draft.filter((e) => e.sec || e.name || e.ex).map(cleanEx) : [];
      item.exercises.filter((e) => !e.ex && !e.sec).forEach((e) => Ex.saveMine(e));
      // Tom varighet: regn den ut fra øvelsene og pausene.
      if (kind === 'trening' && item.minutes == null) item.minutes = PC.estimateMinutes(item.exercises);
      if (id) { await Plan.update(id, item); Plan.loadedKey = null; return ['Lagret']; }
      const repeat = Number(fd.get('repeat') || 0);
      const list = [item];
      for (let w = 1; w <= repeat; w++) list.push(Object.assign({}, item, { date: PC.addDays(date, 7 * w) }));
      await Plan.add(list);
      if (weekStartOf(date) !== Plan.week) Plan.week = weekStartOf(date);
      return [list.length > 1 ? `Lagt inn i ${list.length} uker` : 'Lagt til i planen'];
    },
    'food-add'(fd) {
      const item = Food.pick;
      const grams = numOrNull(fd.get('grams'));
      if (!item) return ['Velg en matvare', true];
      if (!(grams > 0 && grams <= 5000)) return ['Skriv inn mengden, f.eks. 2 ss eller 150 g', true];
      const meal = String(fd.get('meal') || 'snacks');
      const d = Food.date || today();
      const amt = amtOf(fd);
      Food.add(item, grams, meal, d, amt ? PC.amountText(amt.q, amt.k, item) : null, amt);
      Food.meal = meal;
      tab = 'okter';
      logMode = 'mat';
      return [`${item.name} er lagt til`];
    },
    'sess-edit'(fd) {
      const s = state.sessions.find((x) => x.id === String(fd.get('id')));
      if (!s) return ['Fant ikke økta', true];
      const minutes = numOrNull(fd.get('minutes'));
      const rpe = numOrNull(fd.get('rpe'));
      const date = String(fd.get('date') || s.date);
      if (!(minutes >= 1 && minutes <= 600)) return ['Skriv inn varighet mellom 1 og 600 minutter', true];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today()) return ['Velg en dato som ikke er fram i tid', true];
      s.type = String(fd.get('type') || s.type);
      s.minutes = Math.round(minutes);
      if (rpe >= 1 && rpe <= 10) s.rpe = rpe;
      s.date = date;
      s.note = String(fd.get('note') || '').trim().slice(0, 500);
      touch();
      // Planpunktet utøveren selv eier, følger med.
      const x = s.planId && !isFollower() ? Plan.find(s.planId) : null;
      if (x && (Plan.local() || Plan.mine(x))) Plan.update(x.id, { minutes: s.minutes, rpe: s.rpe }).then(() => { Plan.loadedKey = null; render(); }).catch(() => {});
      return ['Økta er oppdatert · belastning ' + Math.round(PC.sessionLoad(s))];
    },
    'food-edit'(fd) {
      const x = (state.foods || []).find((f) => f.id === String(fd.get('id')));
      const grams = numOrNull(fd.get('grams'));
      if (!x) return ['Fant ikke matvaren', true];
      if (!(grams > 0 && grams <= 5000)) return ['Skriv inn mengden, f.eks. 2 ss eller 150 g', true];
      const amt = amtOf(fd);
      if (grams !== x.grams || amt) { x.amt = amt; x.portion = amt ? PC.amountText(amt.q, amt.k, Food.itemFor(x)) : null; }
      x.grams = grams;
      x.meal = String(fd.get('meal') || x.meal);
      touch();
      return ['Lagret'];
    },
    'food-goal'(fd) {
      const kcal = numOrNull(fd.get('kcal'));
      if (!(kcal >= 800 && kcal <= 8000)) return ['Skriv inn kalorier mellom 800 og 8000', true];
      const pos = (v) => { const n = numOrNull(v); return n != null && n >= 0 ? Math.round(n) : null; };
      state.athlete.foodGoal = { kcal: Math.round(kcal), prot: pos(fd.get('prot')), carb: pos(fd.get('carb')), fat: pos(fd.get('fat')) };
      touch();
      return ['Målet er lagret'];
    },
    'scan-code'(fd) {
      const code = barcodeFrom(String(fd.get('code') || '').replace(/\s/g, ''));
      if (!code) return ['Skriv inn 8 til 14 siffer', true];
      Scanner.found(code);
      return [''];
    },
    async 'tpl-save'(fd) {
      const name = String(fd.get('name') || '').trim();
      if (!name) return ['Gi malen et navn', true];
      const src = await tplSource(String(fd.get('ref') || 'uke'));
      const items = Templates.fromRange(src.items, src.start, TPL_SPANS[src.span].days);
      if (!items.length) return ['Det er ingenting å lagre', true];
      try { await Templates.save(name, items, src.span); } catch (err) {
        if (err.code === 'upgrade_required') { closeSheet(); tab = 'mer'; sub = 'pro'; render(); }
        throw err;
      }
      return [`Malen «${name}» er lagret`];
    },
    async 'tpl-apply'(fd) {
      const t = Templates.find(String(fd.get('id') || ''));
      if (!t) return ['Fant ikke malen', true];
      const weeks = fd.getAll('week').map(String).sort();
      const span = tplSpan(t);
      const byDate = span === 'okt' || span === 'dag';
      if (!weeks.length) return [byDate ? 'Velg minst én dag' : 'Velg minst én uke', true];
      const n = await Templates.apply(t, weeks);
      Plan.week = weekStartOf(weeks[0]);
      Plan.loadedKey = null;
      if (byDate) return [weeks.length === 1 ? `La inn ${n} ${n === 1 ? 'punkt' : 'punkter'} ${shortDate(weeks[0])}` : `La inn ${n} punkter på ${weeks.length} dager`];
      return [weeks.length === 1 ? `La inn ${n} punkter fra uke ${isoWeek(weeks[0])}` : `La inn ${n} punkter i ${weeks.length} ${span === 'maned' ? 'perioder' : 'uker'}`];
    },
    async 'plan-note'(fd) {
      await Plan.update(String(fd.get('id')), { athleteNote: String(fd.get('athleteNote') || '').trim() });
      return ['Kommentar lagret'];
    },
    session(fd) {
      if (!sessDraft.type) { setTimeout(() => { const i = $('#sess-type-own'); if (i) i.focus(); }, 30); return ['Skriv hva slags økt det var, eller velg en type', true]; }
      const minutes = sessDraft.minutes;
      const s = { id: uid(), date: String(fd.get('date') || today()), type: sessDraft.type, minutes, rpe: sessDraft.rpe, note: String(fd.get('note') || '') };
      if (sessDraft.healthId) s.healthId = sessDraft.healthId;
      if (sessDraft.hr) s.hr = sessDraft.hr;
      if (sessDraft.feel) s.feel = sessDraft.feel;
      if (sessDraft.planId && sessDraft.label) s.title = String(sessDraft.label).slice(0, 80);
      if (sessDraft.cover) s.cover = sessDraft.cover;
      if (sessDraft.photo) s.photo = sessDraft.photo;
      const planId = sessDraft.planId || null;
      if (sportOf().combat) { if (sessDraft.rounds) s.rounds = sessDraft.rounds; }
      else if (sportOf().kind === 'mosjon' || sportOf().kind === 'styrke' || sportOf().kind === 'teknikk' || sportOf().kind === 'funksjonell') { /* ingen teller */ }
      else if (sessDraft.sprints) s.sprints = sessDraft.sprints;
      logSession(s, planId);
      sessDraft = null;
      return [isPaid() ? 'Økt lagret i loggen og planen · belastning ' + Math.round(PC.sessionLoad(s)) : 'Økt lagret i loggen og planen'];
    },
    test(fd) {
      const value = numOrNull(fd.get('value'));
      if (value == null) return ['Skriv inn en verdi', true];
      progTest = String(fd.get('test'));
      state.tests.push({ id: uid(), date: String(fd.get('date') || today()), test: progTest, value, note: String(fd.get('note') || '').trim() });
      touch();
      return ['Måling lagret'];
    },
    goal(fd) {
      const text = String(fd.get('text') || '').trim();
      if (!text) return ['Skriv hva målet er', true];
      state.goals.push({ id: uid(), text, kind: String(fd.get('kind') || 'prosess').slice(0, 80), due: fd.get('due') || null, done: false });
      touch();
      return ['Mål lagt til'];
    },
    injury(fd) {
      const part = String(fd.get('part') || '');
      const side = String(fd.get('side') || '');
      const bp = BODY_PARTS[part];
      const area = part === 'annet' || !bp ? String(fd.get('areaText') || fd.get('area') || '').trim().slice(0, 60)
        : tr(bp[0]) + (bp[1] && side ? ` · ${tr(side)}` : '');
      if (!area) return [part === 'annet' ? 'Skriv hvor det gjør vondt' : 'Trykk der det gjør vondt', true];
      state.injuries.push({ id: uid(), area, severity: numOrNull(fd.get('severity')) ?? 0, startDate: today(), status: String(fd.get('status') || 'aktiv').slice(0, 80), note: String(fd.get('note') || '') });
      touch();
      return ['Registrert'];
    },
    async remind(fd) {
      const to = fd.getAll('to');
      if (!to.length) return ['Velg hvem som skal få påminnelsen', true];
      const type = String(fd.get('rtype') || 'innsjekk');
      const when = String(fd.get('when') || today());
      const time = String(fd.get('time') || '');
      const note = String(fd.get('note') || '').trim();
      const day = when === today() ? tr('i dag') : when === PC.addDays(today(), 1) ? tr('i morgen') : shortDate(when, { weekday: 'long', day: 'numeric', month: 'short' });
      const at = `${day}${time ? ` ${tr('kl.')} ${time}` : ''}`;
      const head = type === 'innsjekk' ? `${tr('Husk innsjekken')} ${at}.` : type === 'mote' ? `${tr('Påminnelse: møte')} ${at}.` : type === 'frist' ? `${tr('Påminnelse: frist')} ${at}.` : `${tr('Påminnelse')} (${at}):`;
      if (type === 'annet' && !note) return ['Skriv hva påminnelsen gjelder', true];
      const text = `${head}${note ? ' ' + note : ''}`;
      if (!Chat.threads) await Chat.loadThreads();
      let n = 0;
      for (const id of to) {
        const th = Chat.byPerson(id);
        if (!th) continue;
        await api('POST', `/api/chat/${th.linkId}`, { text });
        n++;
      }
      Chat.loadThreads();
      return [n === 1 ? 'Påminnelse sendt' : `Påminnelse sendt til ${n}`];
    },
    weigh(fd) {
      const kg = numOrNull(fd.get('kg'));
      if (kg == null || kg < 25 || kg > 250) return ['Skriv inn vekten i kg', true];
      const date = String(fd.get('date') || today());
      const fat = numOrNull(String(fd.get('fatPct') || '').replace(',', '.'));
      const waist = numOrNull(String(fd.get('waistCm') || '').replace(',', '.'));
      if (fat != null && (fat < 3 || fat > 60)) return ['Fettprosent må være mellom 3 og 60', true];
      if (waist != null && (waist < 40 || waist > 200)) return ['Midjemål må være mellom 40 og 200 cm', true];
      const entry = { id: uid(), date, kg: Math.round(kg * 10) / 10 };
      if (fat != null) entry.fatPct = Math.round(fat * 10) / 10;
      if (waist != null) entry.waistCm = Math.round(waist * 10) / 10;
      state.weighIns = (state.weighIns || []).filter((x) => x.date !== date).concat(entry);
      const c = state.checkins.find((x) => x.date === date);
      if (c) c.bodyMassKg = Math.round(kg * 10) / 10;
      const a = state.athlete;
      if (!a.weightAt || date >= a.weightAt) { a.weightKg = Math.round(kg * 10) / 10; a.weightAt = date; }
      touch();
      return ['Veiing lagret'];
    },
    weight(fd) {
      state.athlete.targetWeightKg = numOrNull(fd.get('targetWeightKg'));
      state.athlete.weighInDate = fd.get('weighInDate') || null;
      touch();
      return ['Vektmål lagret'];
    },
    review(fd) {
      const weekStart = String(fd.get('weekStart'));
      const ratings = {};
      for (const k of ['progresjon', 'soevn', 'helse', 'motivasjon']) {
        const v = numOrNull(fd.get('r_' + k));
        if (v != null) ratings[k] = Math.min(10, Math.max(1, v));
      }
      const prev = state.reviews.find((r) => r.weekStart === weekStart);
      const rev = {
        id: prev ? prev.id : uid(), weekStart, ratings,
        highlights: String(fd.get('highlights') || ''), problems: String(fd.get('problems') || ''),
        nextFocus: String(fd.get('nextFocus') || ''), coachNote: String(fd.get('coachNote') || ''),
        tags: fd.getAll('tag').map(String).filter((k) => WEEK_TAG_TXT[k]),
      };
      state.reviews = state.reviews.filter((r) => r.weekStart !== weekStart).concat(rev);
      touch();
      return ['Ukeoppfølging lagret'];
    },
    athlete(fd) {
      const a = state.athlete;
      const prev = { sport: a.sport, sex: a.sex, birthYear: a.birthYear, heightCm: a.heightCm, goal: a.goal, activity: a.activity, weight: latestWeight() };
      const before = needFor();
      if (fd.has('name')) a.name = String(fd.get('name') || '').trim();
      a.sport = PC.SPORTS[fd.get('sport')] ? String(fd.get('sport')) : a.sport || 'mosjon';
      a.sportName = PC.SPORTS[a.sport].other ? String(fd.get('sportName') || '').trim().slice(0, 40) : '';
      const goal = String(fd.get('goal') || '').trim();
      a.goal = PC.GOALS[goal] ? goal : goal ? goal.slice(0, 80) : null;
      if (fd.has('phase')) a.phase = String(fd.get('phase') || 'akkumulering').slice(0, 80);
      const by = numOrNull(fd.get('birthYear'));
      a.birthYear = by && by >= 1920 && by <= new Date().getFullYear() - 8 ? Math.round(by) : null;
      const hc = numOrNull(fd.get('heightCm'));
      a.heightCm = hc && hc >= 120 && hc <= 230 ? Math.round(hc) : null;
      const wk = numOrNull(String(fd.get('weightKg') || '').replace(',', '.'));
      if (wk && wk >= 30 && wk <= 250 && wk !== prev.weight) { a.weightKg = Math.round(wk * 10) / 10; a.weightAt = today(); }
      a.sex = ['mann', 'kvinne'].includes(fd.get('sex')) ? fd.get('sex') : null;
      if (fd.has('cycle') || fd.has('name')) {
        const wantCycle = a.sex === 'kvinne' && fd.get('cycle') === '1';
        // Syklusen settes opp før den slås på: uten en mensstart kan ingenting regnes ut.
        if (wantCycle && !(state.periods || []).length) afterSubmit = () => openSheet('cycle-setup');
        a.cycle = wantCycle && !!(state.periods || []).length;
      } else if (a.sex !== 'kvinne') a.cycle = false;
      a.activity = PC.ACTIVITY[fd.get('activity')] ? String(fd.get('activity')) : 'lav';
      touch();
      const after = needFor();
      // Hva endringen betyr, i klartekst.
      const changes = [];
      const sportLabel = (id) => tr(PC.SPORTS[id] ? PC.SPORTS[id].label : id);
      if (prev.sport !== a.sport) {
        const tests = sportOf().tests.filter((t) => PC.TESTS[t]).slice(0, 3).map((t) => PC.TESTS[t].label);
        changes.push(`Idrett: ${sportLabel(a.sport)}. Matrådene, karbohydratene på treningsdager og testene under Progresjon (${tests.join(', ')}) følger nå denne idretten.`);
      }
      if (prev.sex !== a.sex) changes.push(a.sex ? `Kjønn: ${a.sex === 'kvinne' ? 'kvinne' : 'mann'}. Hvileforbrenningen er regnet om.${a.sex === 'kvinne' ? ' Du kan følge syklusen under Oppfølging.' : ''}` : 'Kjønn er ikke oppgitt. Appen bruker et snitt.');
      if (prev.birthYear !== a.birthYear && after && after.age != null) changes.push(`Alder: ${after.age} år. ${after.age < 18 ? 'Under 18 får du aldri kaloriunderskudd i målet.' : after.age >= 50 ? 'Fra 50 år anbefales mer protein for å holde på musklene.' : 'Hvileforbrenningen er regnet om.'}`);
      if (prev.heightCm !== a.heightCm && a.heightCm) changes.push(`Høyde: ${a.heightCm} cm. Hvileforbrenningen regnes nå mer nøyaktig.`);
      if (after && prev.weight !== after.weightKg) changes.push(`Vekt: ${fmt(after.weightKg, 1)} kg. Protein og karbohydrater regnes per kilo.`);
      if (prev.goal !== a.goal) changes.push(`Mål: ${tr(PC.GOALS[a.goal] || a.goal || PC.GOALS[PC.goalOf(a)])}.${a.goal === 'vektned' || a.goal === 'vektklasse' ? ' Målet har et lite, rolig underskudd og høyt protein, hvis det er trygt for deg.' : a.goal === 'styrke' ? ' Mer protein og et lite overskudd for å bygge muskler.' : ''}`);
      if (prev.activity !== a.activity) changes.push(`Hverdagen: ${tr(PC.ACTIVITY[a.activity].label)}.`);
      const first = fd.get('onb') === 'first';
      const res = { before: first ? null : before, after, changes: first ? [] : changes, first };
      if (!afterSubmit) afterSubmit = () => openSheet('profile-result', res); // syklusoppsett går foran når det trengs
      return [first ? 'Profilen er lagret' : 'Profil lagret'];
    },
    'meno-setup'(fd) {
      const a = state.athlete;
      const stage = String(fd.get('stage') || '').trim();
      a.menoStage = ['nylig', 'etter'].includes(stage) ? stage : 'ukjent';
      a.menoStageOwn = ['nylig', 'etter', 'ukjent', ''].includes(stage) ? '' : stage.slice(0, 80);
      const by = numOrNull(fd.get('birthYear'));
      if (fd.has('birthYear') && fd.get('birthYear') !== '') {
        if (!by || by < 1920 || by > new Date().getFullYear() - 25) return ['Skriv et gyldig fødselsår', true];
        a.birthYear = Math.round(by);
      }
      a.menoHrt = String(fd.get('hrt') || '').trim().slice(0, 80);
      a.cycleShare = !!fd.get('share');
      a.sex = 'kvinne';
      a.cycle = true;
      a.cycleMode = 'overgang';
      touch();
      tab = 'innsjekk'; sub = 'syklus';
      return ['Lagret'];
    },
    'cycle-setup'(fd) {
      const d = String(fd.get('start') || '');
      if (!/^\d{4}-\d\d-\d\d$/.test(d)) return ['Velg første dag av siste mens', true];
      if (d > today()) return ['Datoen kan ikke være frem i tid', true];
      if (PC.daysBetween(d, today()) > 90) return ['Velg en dato innen de siste tre månedene', true];
      const a = state.athlete;
      const pl = Math.max(1, Math.min(99, Math.round(Number(fd.get('periodLen')) || 5)));
      const cl = Math.max(15, Math.min(99, Math.round(Number(fd.get('cycleLen')) || 28)));
      a.periodLen = pl;
      if (fd.get('unsure') === '1') delete a.cycleLen; else a.cycleLen = cl;
      a.cycleHormonal = String(fd.get('hormonal') || '').trim().slice(0, 80);
      a.cycleShare = !!fd.get('share');
      a.sex = 'kvinne';
      a.cycle = true;
      a.cycleMode = 'syklus';
      state.periods = (state.periods || []).slice();
      const end = PC.addDays(d, pl - 1);
      const near = state.periods.find((p) => Math.abs(PC.daysBetween(p.start, d)) < 10);
      if (near) { near.start = d; if (end < today()) near.end = end; }
      else state.periods.push(end < today() ? { start: d, end } : { start: d });
      touch();
      tab = 'innsjekk'; sub = 'syklus';
      return ['Syklusen er satt opp'];
    },
    async 'soc-set'(fd) {
      const first = fd.get('first') === '1';
      await Social.save({ on: true, bio: String(fd.get('bio') || ''),
        share: { sessions: fd.get('share_sessions') === 'on', tests: fd.get('share_tests') === 'on', activity: fd.get('share_activity') === 'on' } });
      if (first) { Social.view = 'finn'; localStorage.setItem(Social.setupKey(), 'done'); }
      Social.users = null;
      return [first ? 'Profilen er lagret. Her er noen du kanskje kjenner.' : 'Lagret'];
    },
    async 'coach-set'(fd) {
      const id = String(fd.get('id') || '');
      const sec = fd.get('sec');
      const n = (k) => { const v = String(fd.get(k) || '').trim().replace(',', '.'); return v === '' ? null : Number(v); };
      const txt = (k) => String(fd.get(k) || '').trim();
      let patch;
      if (sec === 'food') {
        const kcal = n('kcal');
        if (!(kcal >= 800)) return ['Skriv inn kalorier per dag', true];
        patch = { foodGoal: { kcal, prot: n('prot'), carb: n('carb'), fat: n('fat'), note: txt('note') } };
      } else if (sec === 'load') {
        patch = { load: { change: n('change'), maxRpe: n('maxRpe'), maxSessions: n('maxSessions'), restDays: n('restDays'), note: txt('note') } };
      } else if (sec === 'focus') {
        patch = { focus: txt('focus') };
      } else {
        patch = { checkins: { weekly: fd.get('weekly') === 'on', monthly: fd.get('monthly') === 'on' } };
      }
      await Trener.saveSettings(id, patch);
      return ['Lagret. Utøveren får beskjed.'];
    },
    async 'coach-assess'(fd) {
      const id = String(fd.get('id') || '');
      const ratings = {};
      for (const [k] of ASSESS_KEYS) { const v = fd.get('r_' + k); if (v) ratings[k] = Number(v); }
      const body = { kind: fd.get('kind'), period: String(fd.get('period') || ''), ratings, text: String(fd.get('text') || '').trim(), nextFocus: String(fd.get('nextFocus') || '').trim() };
      if (!body.text && !Object.keys(ratings).length) return ['Skriv en vurdering eller gi en karakter', true];
      await api('POST', `/api/athletes/${id}/assessments`, body);
      if (fd.get('setFocus') === 'on' && body.nextFocus) await api('PUT', `/api/athletes/${id}/settings`, { focus: body.nextFocus });
      await Trener.refresh(id);
      return ['Vurderingen er sendt til utøveren'];
    },
    async 'parent-code'(fd) {
      const code = String(fd.get('code') || '').toUpperCase().replace(/\s/g, '');
      if (code.length < 6) return ['Skriv inn foreldrekoden', true];
      await api('POST', '/api/parents/accept', { code });
      return ['Forespørsel sendt. Barnet må godkjenne.'];
    },
    async 'accept-code'(fd) {
      const code = String(fd.get('code') || '').toUpperCase().replace(/\s/g, '');
      if (code.length < 6) return ['Skriv inn koden du har fått', true];
      try {
        await api('POST', '/api/links/accept', { code });
      } catch (err) {
        if (err.code === 'upgrade_required' && isCoach()) { sub = 'pro'; render(); }
        throw err;
      }
      return ['Forespørsel sendt. Utøveren må godkjenne.'];
    },
    async password(fd) {
      const oldPassword = String(fd.get('oldPassword') || '');
      const newPassword = String(fd.get('newPassword') || '');
      if (newPassword.length < 8) return ['Nytt passord må ha minst 8 tegn', true];
      const r = await api('POST', '/api/password', { oldPassword, newPassword });
      me = r.user;
      saveMe();
      return ['Passordet er byttet'];
    },
    async 'admin-purge'(fd) {
      const c = String(fd.get('confirm') || '').trim().toUpperCase();
      if (c !== 'SLETT') return ['Skriv SLETT for å bekrefte', true];
      if (!confirm('Slette alle andre brukere og alle dataene deres for godt?')) return ['Ikke slettet', true];
      const r = await api('POST', '/api/admin/purge', { confirm: 'SLETT' });
      await loadAdminUsers();
      return [`${r.deleted} brukere er slettet`];
    },
    async 'delete-account'(fd) {
      const password = String(fd.get('password') || '');
      if (!password) return ['Skriv passordet ditt', true];
      if (!confirm('Slette kontoen og alle data for godt?')) return ['Ikke slettet', true];
      await api('DELETE', '/api/account', { password });
      clearSession();
      state = emptyState();
      localStorage.removeItem(LOCAL_KEY);
      localStorage.removeItem(OWNER_KEY);
      saveLocal();
      tab = 'hjem';
      sub = null;
      return ['Kontoen er slettet'];
    },
    async plandone(fd) {
      const id = String(fd.get('id') || '');
      const rpe = numOrNull(fd.get('rpe'));
      if (rpe == null) return ['Velg hvor hardt det var', true];
      await Plan.update(id, { doneMinutes: numOrNull(fd.get('minutes')), doneRpe: rpe });
      Social.stale();
      if (Plan.backlog) Plan.backlog = Plan.backlog.filter((y) => y.id !== id);
      if (fd.get('chain') && Plan.backlog && Plan.backlog.length) { const nx = Plan.backlog[0].id; afterSubmit = () => openSheet('plan-done', nx + '|chain'); }
      return ['Lagret'];
    },
    async auth(fd) {
      const username = String(fd.get('username') || '').trim().toLowerCase();
      const password = String(fd.get('password') || '');
      const keep = !!fd.get('keep');
      localStorage.setItem(KEEP_KEY, keep ? '1' : '0');
      if (fd.get('remember') && username) localStorage.setItem(REMEMBER_KEY, username); else localStorage.removeItem(REMEMBER_KEY);
      if (authMode === 'register') {
        const name = String(fd.get('name') || '').trim();
        if (!name) return ['Skriv navnet ditt', true];
        const signupCode = String(fd.get('signupCode') || '').trim();
        if (signupRequired && !signupCode) return ['Skriv inn registreringskoden', true];
        if (!fd.get('consent')) return ['Du må bekrefte alder og vilkår', true];
        const data = await api('POST', '/api/register', { username, password, name, role: authRole, signupCode, consent: true });
        await afterAuth(data, keep);
      } else {
        const data = await api('POST', '/api/login', { username, password });
        await afterAuth(data, keep);
      }
      return ['Velkommen'];
    },
  };

  // ---------- Handlinger ----------

  async function loadLinks() {
    if (!token) return;
    try {
      links = await api('GET', '/api/links');
    } catch (e) { links = links || { asAthlete: [], asFollower: [] }; }
    await loadParents();
    await loadCoachSet();
  }

  // Moderator bytter mellom utøver- og coachvisning. Egne data og oppfølging hentes på nytt.
  async function switchModView(view) {
    if (view === modView()) return;
    localStorage.setItem(MOD_VIEW_KEY, view === 'coach' ? 'coach' : 'utover');
    Plan.reset();
    Chat.reset();
    followed = null;
    render();
    await loadLinks();
    if (isFollower()) await loadFollowed();
    else { await pullData(); if (state._pending) scheduleSync(); }
    toast(view === 'coach' ? 'Coachvisning' : 'Utøvervisning');
    render();
  }

  // Henter utøverne treneren følger. Flere kall samtidig deler samme henting, og listen byttes ut i ett
  // stykke når alt er hentet. Før kunne to samtidige hentinger skrive inn i samme liste, så antallet
  // hoppet mens den lastet og samme utøver kunne dukke opp to til fire ganger.
  let followedLoading = null;
  function loadFollowed() {
    if (!token || !isFollower()) { followed = followed || []; return Promise.resolve(); }
    if (followedLoading) return followedLoading;
    followedLoading = (async () => {
      await loadLinks();
      const seen = new Set();
      const approved = ((links && links.asFollower) || []).filter((l) => l.status === 'approved' && !seen.has(l.athleteId) && seen.add(l.athleteId));
      followed = await Promise.all(approved.map(async (l) => {
        if (l.locked) return { athleteId: l.athleteId, locked: true, summary: { name: l.person, empty: true } };
        try {
          const r = await api('GET', `/api/athletes/${l.athleteId}/summary`);
          return { athleteId: l.athleteId, summary: r.summary };
        } catch (e) {
          return { athleteId: l.athleteId, summary: { name: l.person, empty: true } };
        }
      }));
    })().finally(() => { followedLoading = null; });
    return followedLoading;
  }

  function exportJson() {
    const payload = Object.assign({}, state);
    delete payload._pending;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-coach-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Eksport startet');
  }

  async function importFile(file) {
    try {
      const obj = JSON.parse(await file.text());
      if (!obj || obj.version !== 1 || !Array.isArray(obj.sessions) || !Array.isArray(obj.checkins)) throw new Error('format');
      if (!confirm('Erstatte dataene på denne enheten med filen?')) return;
      state = normalize(obj);
      touch();
      toast('Data importert');
    } catch (e) {
      toast('Kunne ikke importere: ugyldig fil', true);
    }
  }

  function startWizard() {
    wiz = { step: 0, draft: {} };
    const done = state.checkins.find((c) => c.date === today());
    if (done) wiz.draft = Object.assign({}, done);
    const h = Health.enabled() ? Health.today() : null;
    if (h) {
      wiz.fromHealth = [];
      const fill = (k, v) => { if (v != null && wiz.draft[k] == null) { wiz.draft[k] = v; wiz.fromHealth.push(k); } };
      fill('sleepHours', h.sleepHours);
      fill('hrv', h.hrv);
      fill('restingHr', h.restingHr);
      fill('bodyMassKg', h.weightKg);
    }
    wiz.draft.pain = wiz.draft.pain || [];
    for (const p of wiz.draft.pain) wiz.draft['pain__' + (state.injuries.find((i) => i.area === p.area) || {}).id] = p.score;
  }

  function saveWizard(extra) {
    const d = wiz.draft;
    const pain = [];
    for (const inj of state.injuries.filter((i) => i.status !== 'gjenopptatt')) {
      const v = d['pain__' + inj.id];
      if (v != null) pain.push({ area: inj.area, score: v });
    }
    const prev = state.checkins.find((c) => c.date === today());
    const c = {
      id: prev ? prev.id : uid(), date: today(),
      sleepHours: d.sleepHours ?? null,
      sleepQuality: d.sleepQuality ?? null, fatigue: d.fatigue ?? null, soreness: d.soreness ?? null,
      mood: d.mood ?? null, stress: d.stress ?? null, digestion: d.digestion ?? null,
      hrv: numOrNull(extra.hrv), restingHr: numOrNull(extra.restingHr), bodyMassKg: numOrNull(extra.weight),
      pain, note: String(extra.note || ''),
    };
    if ((wiz.fromHealth && wiz.fromHealth.length) || (prev && prev.fromHealth)) c.fromHealth = true;
    state.checkins = state.checkins.filter((x) => x.date !== c.date).concat(c);
    touch();
    const single = wiz.single;
    wiz = null;
    tab = 'hjem';
    toast(single ? 'Svaret er endret' : 'Innsjekk lagret');
  }

