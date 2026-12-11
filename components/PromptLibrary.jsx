'use client';

// Banque de prompts — reproduction fidèle de l'application intégrée dans Google Sites
// (source/embeds/prompt-library__402a8d8b5b74adbc_0.html).
// Données : la page est construite avec content/prompts.json, puis, dans le navigateur,
// les prompts sont relus dans Firestore (si Firebase est configuré) pour afficher la version à jour.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadPromptLibrary } from '@/lib/firebase';
import s from './PromptLibrary.module.css';

const STORAGE_KEY = 'bp-classe';
const DEFAULT_CLASS = { langue: 'anglais', niveau: 'A2', public: 'élèves de 13-14 ans (2e secondaire)', theme: 'la nourriture et les habitudes alimentaires' };
const LEVELS = ['A1', 'A1+', 'A2', 'A2+', 'B1', 'B1+', 'B2', 'C1'];
const LANGS = ['anglais', 'néerlandais', 'allemand', 'espagnol', 'italien'];
/* champs propres à une langue : laissés vides, l'exemple sert d'indication */
const BL = /^(point|contenu)$/;

const trimAll = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v).trim()]));

/** Remplace les {variables} : en texte brut pour la copie, ou en éléments surlignés pour l'aperçu. */
function fill(tpl, vals, labels) {
  return tpl.split(/(\{[a-z]+\})/).map((part) => {
    const m = part.match(/^\{([a-z]+)\}$/);
    if (!m) return part;
    const v = vals[m[1]];
    return v || `[${(labels[m[1]] || m[1]).toLowerCase()}]`;
  }).join('');
}
function fillNodes(tpl, vals, labels) {
  return tpl.split(/(\{[a-z]+\})/).map((part, i) => {
    const m = part.match(/^\{([a-z]+)\}$/);
    if (!m) return part;
    const v = vals[m[1]];
    if (v) return <mark key={i}>{v}</mark>;
    return <span key={i} className={s.gap}>[{(labels[m[1]] || m[1]).toLowerCase()}]</span>;
  });
}

/** Copie dans le presse-papiers, avec une méthode de secours pour les navigateurs qui la bloquent. */
function copyText(txt, rawRef) {
  return new Promise((resolve) => {
    const fallback = () => {
      const r = rawRef.current;
      r.value = txt; r.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* bloqué */ }
      resolve(ok);
    };
    try { navigator.clipboard.writeText(txt).then(() => resolve(true), fallback); } catch { fallback(); }
  });
}

export default function PromptLibrary({ library: initialLibrary }) {
  const [library, setLibrary] = useState(initialLibrary);
  const [source, setSource] = useState('fichier');
  useEffect(() => {
    let alive = true;
    loadPromptLibrary()
      .then((lib) => { if (alive && lib) { setLibrary(lib); setSource('firestore'); } })
      .catch((err) => console.warn('Firestore indisponible, prompts du fichier utilisés :', err?.message || err));
    return () => { alive = false; };
  }, []);
  const { categories, commonVariables, prompts, followUps } = library;
  const CATS = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const LAB = useMemo(() => Object.fromEntries(commonVariables.map((v) => [v.key, v.label])), [commonVariables]);

  const [cls, setCls] = useState(DEFAULT_CLASS);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [cur, setCur] = useState(null);     // prompt ouvert
  const [extra, setExtra] = useState({});   // valeurs des champs propres au prompt
  const rawRef = useRef(null);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);

  // « Ma classe » est mémorisée dans le navigateur, comme dans l'original.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved) setCls((c) => Object.fromEntries(Object.keys(c).map((k) => [k, saved[k] || c[k]])));
    } catch { /* ignore */ }
  }, []);
  const updateCls = (k, v) => {
    setCls((c) => {
      const next = { ...c, [k]: v };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trimAll(next))); } catch { /* ignore */ }
      return next;
    });
  };
  const gv = trimAll(cls);

  const count = (k) => (k === 'all' ? prompts.length : prompts.filter((p) => p.category === k).length);
  const query = q.trim().toLowerCase();
  const list = prompts.filter((p) => (cat === 'all' || p.category === cat)
    && (!query || `${p.title} ${p.description} ${p.template}`.toLowerCase().includes(query)));

  const open = (p) => {
    lastFocus.current = document.activeElement;
    const init = {};
    p.fields.forEach(({ key, example }) => { if (example && !BL.test(key)) init[key] = example; });
    setExtra(init);
    setCur(p);
  };
  const close = useCallback(() => {
    setCur(null);
    lastFocus.current?.focus?.();
  }, []);

  useEffect(() => {
    if (!cur) return undefined;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [cur, close]);

  const labels = { ...LAB };
  (cur?.fields || []).forEach(({ key, label }) => { labels[key] = label; });
  const vals = { ...gv, ...extra };

  const [copyState, setCopyState] = useState({ label: 'Copier le prompt', msg: '' });
  useEffect(() => { setCopyState({ label: 'Copier le prompt', msg: '' }); }, [cur]);
  const copyPrompt = async () => {
    const ok = await copyText(fill(cur.template, vals, labels), rawRef);
    if (ok) {
      setCopyState({ label: 'Copié ✓', msg: 'Collez-le dans votre IA (Ctrl+V ou Cmd+V).' });
      setTimeout(() => setCopyState((c) => ({ ...c, label: 'Copier le prompt' })), 1800);
    } else {
      setCopyState({ label: 'Copier le prompt', msg: 'Copie bloquée par le navigateur : sélectionnez le texte et faites Ctrl+C.' });
    }
  };

  const [relCopied, setRelCopied] = useState({});
  const copyRel = async (i) => {
    const ok = await copyText(fill(followUps[i], gv, LAB), rawRef);
    setRelCopied((r) => ({ ...r, [i]: ok ? 'Copié ✓' : 'Copie bloquée' }));
    if (ok) setTimeout(() => setRelCopied((r) => ({ ...r, [i]: undefined })), 1800);
  };

  return (
    <div className={s.root} data-source={source}>
      <header className={`${s.band} ${s.top}`}>
        <div className={s.wrap}>
          <h1>Banque de prompts pour les cours de langues</h1>
          <p>Décrivez votre classe une fois : chaque prompt se complète automatiquement. Choisissez une fiche, ajustez-la, copiez-la et collez-la dans ChatGPT, Copilot, Gemini, Le Chat ou Claude.</p>
          <form className={s.cls} onSubmit={(e) => e.preventDefault()}>
            <h2>Ma classe</h2>
            <div className={s.fld}>
              <label htmlFor="g-langue">Langue enseignée</label>
              <input id="g-langue" list="langs" value={cls.langue} onChange={(e) => updateCls('langue', e.target.value)} />
              <datalist id="langs">{LANGS.map((l) => <option key={l} value={l} />)}</datalist>
            </div>
            <div className={s.fld}>
              <label htmlFor="g-niveau">Niveau CECRL</label>
              <select id="g-niveau" value={cls.niveau} onChange={(e) => updateCls('niveau', e.target.value)}>
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className={s.fld}>
              <label htmlFor="g-public">Public</label>
              <input id="g-public" value={cls.public} onChange={(e) => updateCls('public', e.target.value)} />
            </div>
            <div className={s.fld}>
              <label htmlFor="g-theme">Thème de l&apos;unité</label>
              <input id="g-theme" value={cls.theme} onChange={(e) => updateCls('theme', e.target.value)} />
            </div>
          </form>
        </div>
      </header>

      <section className={s.band}>
        <div className={s.wrap}>
          <div className={s.bar}>
            <div className={s.tabs} role="group" aria-label="Filtrer par compétence">
              {[{ id: 'all', label: 'Toutes', color: 'var(--ink)' }, ...categories].map((c) => (
                <button key={c.id} type="button" className={s.tab} aria-pressed={cat === c.id} style={{ '--c': c.color }} onClick={() => setCat(c.id)}>
                  <i />{c.label} <small>{count(c.id)}</small>
                </button>
              ))}
            </div>
            <div className={s.search}>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher : dialogue, QCM, feedback…" aria-label="Rechercher un prompt" />
            </div>
          </div>
          <div className={s.grid}>
            {list.length ? list.map((p) => (
              <button key={p.order} type="button" className={s.pc} style={{ '--c': CATS[p.category].color }} onClick={() => open(p)}>
                <span className={s.k}>{CATS[p.category].label}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <span className={s.use}>Utiliser ce prompt →</span>
              </button>
            )) : (
              <div className={s.none}>Aucun prompt ne correspond à « {query} ». Essayez un autre mot ou une autre compétence.</div>
            )}
          </div>
        </div>
      </section>

      <section className={`${s.band} ${s.tips}`}>
        <div className={`${s.wrap} ${s.cols}`}>
          <div>
            <h2>Pour un résultat de qualité</h2>
            <ul>
              <li>Relisez toujours le résultat : l&apos;IA peut se tromper sur un accord, un article ou une réponse du corrigé.</li>
              <li>Ne collez jamais le nom d&apos;un élève ni de données personnelles dans une IA.</li>
              <li>Le premier résultat est un brouillon : demandez des ajustements avec les relances ci-contre.</li>
              <li>Les textes générés sont fictifs ; pour des documents authentiques, partez d&apos;une source réelle et utilisez les prompts « d&apos;après un texte fourni ».</li>
              <li>Pour la mise en page, demandez « présente-le en tableau » puis copiez-le dans Word ou Google Docs.</li>
            </ul>
          </div>
          <div>
            <h2>Relances utiles</h2>
            <div className={s.rel}>
              {followUps.map((r, i) => (
                <div key={i} className={s.rl}>
                  <span>{fill(r, gv, LAB)}</span>
                  <button type="button" className={s.mini} onClick={() => copyRel(i)}>{relCopied[i] || 'Copier'}</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {cur && (
        <div className={`${s.ov} ${s.open}`} role="dialog" aria-modal="true" aria-labelledby="mt" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className={s.md} style={{ '--c': CATS[cur.category].color }}>
            <div className={s.hd}>
              <div>
                <div className={s.k}>{CATS[cur.category].label}</div>
                <h2 id="mt">{cur.title}</h2>
                <p className={s.d}>{cur.description}</p>
              </div>
              <button type="button" className={s.x} ref={closeRef} aria-label="Fermer" onClick={close}>×</button>
            </div>
            <div className={s.side}>
              <div className={s.glob}>
                {commonVariables.map(({ key, label }) => (
                  <div key={key}><b>{label} :</b> {gv[key] ? gv[key] : <em>non renseigné</em>}</div>
                ))}
                <div style={{ marginTop: 6 }}>Modifiables dans « Ma classe », en haut de la page.</div>
              </div>
              {cur.fields.map(({ key, label, example }) => (
                <div key={key} className={s.fld}>
                  <label htmlFor={`f-${key}`}>{label}</label>
                  {!example ? (
                    <textarea id={`f-${key}`} placeholder="Collez ou tapez ici…" onChange={(e) => setExtra((x) => ({ ...x, [key]: e.target.value.trim() }))} />
                  ) : BL.test(key) ? (
                    <input id={`f-${key}`} placeholder={`ex. : ${example}`} onChange={(e) => setExtra((x) => ({ ...x, [key]: e.target.value.trim() }))} />
                  ) : (
                    <input id={`f-${key}`} defaultValue={example} onChange={(e) => setExtra((x) => ({ ...x, [key]: e.target.value.trim() }))} />
                  )}
                </div>
              ))}
              {cur.tip && <p className={s.tip}>{cur.tip}</p>}
              <p className={s.msg}>Les passages surlignés en jaune viennent de vos réglages ; ceux entre crochets restent à compléter.</p>
            </div>
            <div>
              <div className={s.pv}>{fillNodes(cur.template, vals, labels)}</div>
              <div className={s.act}>
                <button type="button" className={`${s.btn} ${s.main}`} onClick={copyPrompt}>{copyState.label}</button>
                <span className={s.msg} role="status">{copyState.msg}</span>
              </div>
            </div>
          </div>
        </div>
      )}
      <textarea ref={rawRef} className={s.raw} aria-hidden="true" tabIndex={-1} readOnly />
    </div>
  );
}
