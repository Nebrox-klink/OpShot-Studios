// Leser tekst fra en PDF i nettleseren, uten eksterne biblioteker. Brukes til å importere treningsprogram.
// Støtter komprimerte strømmer (FlateDecode), objektstrømmer (PDF 1.5+) og ToUnicode-tabeller for innebygde fonter.
// Skannede PDF-er (bare bilder) har ingen tekst; da returneres en tom streng.
(function () {
  'use strict';

  const latin1 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return s; };
  const bytes = (str) => { const u = new Uint8Array(str.length); for (let i = 0; i < str.length; i++) u[i] = str.charCodeAt(i) & 255; return u; };

  async function inflate(u8) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Nettleseren kan ikke lese komprimerte PDF-er');
    for (const fmt of ['deflate', 'deflate-raw']) {
      try {
        const src = fmt === 'deflate-raw' ? u8.subarray(2) : u8;
        const ds = new DecompressionStream(fmt);
        const w = ds.writable.getWriter();
        w.write(src).catch(() => {}); w.close().catch(() => {});
        const r = ds.readable.getReader();
        const parts = []; let n = 0;
        for (;;) {
          let x;
          try { x = await r.read(); } catch (e) { if (n) break; throw e; }
          if (x.done) break;
          parts.push(x.value); n += x.value.length;
        }
        const out = new Uint8Array(n); let o = 0;
        for (const p of parts) { out.set(p, o); o += p.length; }
        return out;
      } catch (e) { /* prøv neste format */ }
    }
    return new Uint8Array(0);
  }

  // Alle objekter i fila: { num: { dict, raw } }. Objektstrømmer pakkes ut.
  async function objects(buf) {
    const s = latin1(new Uint8Array(buf));
    const objs = {};
    const re = /(\d+)\s+(\d+)\s+obj\b/g;
    let m;
    const starts = [];
    while ((m = re.exec(s))) starts.push([Number(m[1]), m.index + m[0].length]);
    for (let i = 0; i < starts.length; i++) {
      const [num, from] = starts[i];
      const endObj = s.indexOf('endobj', from);
      const body = s.slice(from, endObj < 0 ? (starts[i + 1] ? starts[i + 1][1] : s.length) : endObj);
      const si = body.search(/\bstream\r?\n/);
      if (si < 0) { objs[num] = { dict: body, raw: null }; continue; }
      const dict = body.slice(0, si);
      let ds = si + body.slice(si).match(/\bstream\r?\n/)[0].length;
      const lm = dict.match(/\/Length\s+(\d+)(\s+\d+\s+R)?/);
      let len = lm && !lm[2] ? Number(lm[1]) : -1;
      const endS = body.indexOf('endstream', ds);
      if (len < 0 || ds + len > body.length) len = (endS < 0 ? body.length : endS) - ds;
      objs[num] = { dict, raw: body.substr(ds, len) };
    }
    const data = async (o) => {
      if (!o || o.raw == null) return '';
      if (o.data != null) return o.data;
      const filt = (o.dict.match(/\/Filter\s*\[?\s*\/(\w+)/) || [])[1];
      if (!filt) o.data = o.raw;
      else if (filt === 'FlateDecode') o.data = latin1(await inflate(bytes(o.raw)));
      else o.data = '';
      return o.data;
    };
    for (const k of Object.keys(objs)) {
      const o = objs[k];
      if (!/\/Type\s*\/ObjStm/.test(o.dict)) continue;
      const d = await data(o);
      const n = Number((o.dict.match(/\/N\s+(\d+)/) || [])[1] || 0);
      const first = Number((o.dict.match(/\/First\s+(\d+)/) || [])[1] || 0);
      const head = d.slice(0, first).trim().split(/\s+/).map(Number);
      for (let i = 0; i < n; i++) {
        const num = head[i * 2], off = head[i * 2 + 1];
        const nextOff = i + 1 < n ? head[i * 2 + 3] : d.length - first;
        if (!objs[num]) objs[num] = { dict: d.slice(first + off, first + nextOff), raw: null };
      }
    }
    return { objs, data };
  }

  const refOf = (dict, key) => { const m = dict.match(new RegExp('/' + key + '\\s+(\\d+)\\s+\\d+\\s+R')); return m ? Number(m[1]) : null; };

  // ToUnicode: kode (hex) → tekst.
  function parseCMap(t) {
    const map = {}; let width = 1;
    const hex = (h) => { let out = ''; for (let i = 0; i + 4 <= h.length; i += 4) out += String.fromCharCode(parseInt(h.substr(i, 4), 16)); if (h.length % 4 === 2) out += String.fromCharCode(parseInt(h.slice(-2), 16)); return out; };
    const cs = t.match(/begincodespacerange\s*<([0-9a-fA-F]+)>/);
    if (cs) width = cs[1].length / 2;
    t.replace(/beginbfchar([\s\S]*?)endbfchar/g, (_, b) => {
      b.replace(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g, (__, a, u) => { map[parseInt(a, 16)] = hex(u); width = a.length / 2; });
    });
    t.replace(/beginbfrange([\s\S]*?)endbfrange/g, (_, b) => {
      b.replace(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]*)>|\[([^\]]*)\])/g, (__, a, z, ___, u, arr) => {
        const lo = parseInt(a, 16), hi = parseInt(z, 16);
        width = a.length / 2;
        if (u != null) { const base = parseInt(u, 16); for (let c = lo; c <= hi && c - lo < 65536; c++) map[c] = String.fromCharCode(base + c - lo); }
        else { const items = arr.match(/<([0-9a-fA-F]*)>/g) || []; items.forEach((h, i) => { map[lo + i] = hex(h.slice(1, -1)); }); }
      });
    });
    return { map, width };
  }

  // Tekst fra én innholdsstrøm. fonts: navn → cmap.
  function contentText(c, fonts) {
    let out = '', cm = null, lastY = null, lineX = null, fs = 1, since = 0;
    const decode = (str) => {
      if (!cm) return str;
      let r = '';
      for (let i = 0; i < str.length; i += cm.width) {
        let code = 0;
        for (let j = 0; j < cm.width; j++) code = code * 256 + (str.charCodeAt(i + j) || 0);
        r += cm.map[code] != null ? cm.map[code] : (cm.width === 1 ? String.fromCharCode(code) : '');
      }
      return r;
    };
    const lit = (i) => {
      let depth = 1, r = '';
      i++;
      for (; i < c.length && depth; i++) {
        const ch = c[i];
        if (ch === '\\') {
          const n = c[++i];
          if (n === 'n') r += '\n'; else if (n === 'r') r += '\r'; else if (n === 't') r += '\t';
          else if (n === 'b' || n === 'f') { /* */ }
          else if (/[0-7]/.test(n)) { let o = n; while (o.length < 3 && /[0-7]/.test(c[i + 1])) o += c[++i]; r += String.fromCharCode(parseInt(o, 8) & 255); }
          else if (n === '\r' || n === '\n') { if (n === '\r' && c[i + 1] === '\n') i++; }
          else r += n;
        } else if (ch === '(') { depth++; r += ch; }
        else if (ch === ')') { depth--; if (depth) r += ch; }
        else r += ch;
      }
      return [r, i];
    };
    // Avstand som betyr nytt ord: lengre enn teksten som er skrevet siden forrige flytting, pluss et mellomrom.
    // Bredden på teksten siden forrige posisjonering, i em. Brede tegn (m, w, store bokstaver) teller mer,
    // ellers blir «Rumenske» til «Rum enske» når PDF-en plasserer hvert stykke for seg.
    const glyphW = (t) => { let w = 0; for (const ch of t) w += /[mwMW]/.test(ch) ? 0.86 : /[A-ZÆØÅ]/.test(ch) ? 0.68 : /[iljtfrI.,:;'!|]/.test(ch) ? 0.3 : ch === ' ' ? 0.28 : 0.54; return w; };
    const gapAt = (w, em) => w * em + em * (w < 1.2 ? 0.35 : 0.2);
    const stack = [];
    const nl = () => { if (out && !out.endsWith('\n')) out += '\n'; };
    let i = 0;
    while (i < c.length) {
      const ch = c[i];
      if (ch === '(') { const [r, j] = lit(i); stack.push({ s: r }); i = j; continue; }
      if (ch === '<' && c[i + 1] !== '<') {
        const j = c.indexOf('>', i);
        const h = c.slice(i + 1, j).replace(/\s+/g, '');
        let r = ''; for (let k = 0; k < h.length; k += 2) r += String.fromCharCode(parseInt((h.substr(k, 2) + '0').slice(0, 2), 16));
        stack.push({ s: r }); i = j + 1; continue;
      }
      if (ch === '[') { stack.push({ arr: true }); i++; continue; }
      if (ch === ']') {
        const items = []; while (stack.length && !stack[stack.length - 1].arr) items.unshift(stack.pop()); stack.pop();
        stack.push({ list: items }); i++; continue;
      }
      if (ch === '%') { const j = c.indexOf('\n', i); i = j < 0 ? c.length : j; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      const m = c.slice(i, i + 64).match(/^(\/[^\s/\[\]()<>]+|[-+]?\d*\.?\d+|[A-Za-z'"*]+\d?|<<|>>|.)/);
      const tok = m[0];
      i += tok.length;
      if (tok[0] === '/' || /^[-+]?\d*\.?\d+$/.test(tok) || tok === '<<' || tok === '>>') { stack.push({ v: tok }); continue; }
      const nums = () => stack.filter((x) => x.v != null && !isNaN(x.v)).map((x) => Number(x.v));
      switch (tok) {
        case 'Tf': { const nm = (stack.find((x) => x.v && x.v[0] === '/') || {}).v; cm = nm ? fonts[nm.slice(1)] || null : null; const n = nums(); if (n.length) fs = n[n.length - 1] || 1; break; }
        case 'Tj': case "'": case '"': { if (tok !== 'Tj') nl(); const x = stack.filter((y) => y.s != null).pop(); if (x) { const t = decode(x.s); out += t; since += glyphW(t); } break; }
        case 'TJ': {
          const x = stack.filter((y) => y.list).pop();
          if (x) x.list.forEach((it) => { if (it.s != null) { const t = decode(it.s); out += t; since += glyphW(t); } else if (it.v != null && Number(it.v) < -200 && !out.endsWith(' ')) out += ' '; });
          break;
        }
        case 'Td': case 'TD': {
          const n = nums(); const dy = n[n.length - 1], dx = n[n.length - 2];
          if (dy && Math.abs(dy) > 0.5) nl();
          else if (dx > gapAt(since, fs) && !out.endsWith(' ') && !out.endsWith('\n')) out += ' ';
          since = 0; break;
        }
        case 'Tm': {
          const n = nums(); const y = n[n.length - 1], x = n[n.length - 2], em = Math.abs(n[0] || 1) * fs;
          if (lastY != null && Math.abs(y - lastY) > em * 0.4) nl();
          else if (lastY != null && lineX != null && x - lineX > gapAt(since, em) && !out.endsWith(' ')) out += ' ';
          lastY = y; lineX = x; since = 0; break;
        }
        case 'T*': nl(); break;
        case 'BT': lastY = lastY; break;
        case 'ET': break;
        default: break;
      }
      stack.length = 0;
    }
    return out;
  }

  async function text(buf) {
    const { objs, data } = await objects(buf);
    const cmaps = {};
    const cmapOf = async (fontNum) => {
      if (fontNum in cmaps) return cmaps[fontNum];
      cmaps[fontNum] = null;
      const f = objs[fontNum];
      if (!f) return null;
      const tu = refOf(f.dict, 'ToUnicode');
      if (tu != null && objs[tu]) cmaps[fontNum] = parseCMap(await data(objs[tu]));
      return cmaps[fontNum];
    };
    const dictOf = (d, key) => {
      // Inline-ordbok eller referanse.
      const r = refOf(d, key);
      if (r != null && objs[r]) return objs[r].dict;
      const i = d.indexOf('/' + key);
      if (i < 0) return null;
      let j = d.indexOf('<<', i), depth = 0, k = j;
      for (; k < d.length; k++) { if (d.substr(k, 2) === '<<') { depth++; k++; } else if (d.substr(k, 2) === '>>') { depth--; k++; if (!depth) break; } }
      return d.slice(j, k + 1);
    };
    // Sider i rekkefølge fra sidetreet.
    const pages = [];
    const walk = (num, inherited, seen) => {
      if (seen.has(num) || !objs[num]) return; seen.add(num);
      const d = objs[num].dict;
      const res = dictOf(d, 'Resources') || inherited;
      if (/\/Type\s*\/Pages\b/.test(d)) {
        const kids = (d.match(/\/Kids\s*\[([^\]]*)\]/) || [])[1] || '';
        kids.replace(/(\d+)\s+\d+\s+R/g, (_, n) => walk(Number(n), res, seen));
      } else if (/\/Type\s*\/Page\b/.test(d)) pages.push({ d, res });
    };
    const root = Object.keys(objs).find((k) => /\/Type\s*\/Catalog/.test(objs[k].dict));
    if (root) { const p = refOf(objs[root].dict, 'Pages'); if (p != null) walk(p, null, new Set()); }
    if (!pages.length) Object.keys(objs).forEach((k) => { if (/\/Type\s*\/Page\b/.test(objs[k].dict)) pages.push({ d: objs[k].dict, res: dictOf(objs[k].dict, 'Resources') }); });
    let out = '';
    for (const pg of pages) {
      const fonts = {};
      const fd = pg.res ? dictOf(pg.res, 'Font') : null;
      if (fd) { const re = /\/([^\s/<>\[\]()]+)\s+(\d+)\s+\d+\s+R/g; let m; while ((m = re.exec(fd))) fonts[m[1]] = await cmapOf(Number(m[2])); }
      let refs = [];
      const cm = pg.d.match(/\/Contents\s*(\[([^\]]*)\]|(\d+)\s+\d+\s+R)/);
      if (cm) { if (cm[3]) refs = [Number(cm[3])]; else cm[2].replace(/(\d+)\s+\d+\s+R/g, (_, n) => refs.push(Number(n))); }
      let c = '';
      for (const r of refs) c += (await data(objs[r])) + '\n';
      out += contentText(c, fonts) + '\n\n';
    }
    return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  const api = { text, parseCMap };
  if (typeof window !== 'undefined') window.PCPdf = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
