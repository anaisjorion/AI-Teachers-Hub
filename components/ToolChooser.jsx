'use client';

// Assistant « Quel outil d'IA pour ma classe de langues ? » — reproduction fidèle de l'application
// intégrée dans Google Sites (source/embeds/ai-tools__quel-outil-choisir__6aea34d3c0080b6_22.html).
// Le catalogue (outils, questions, libellés) vient de content/tools.json.

import { useEffect, useRef, useState } from 'react';
import s from './ToolChooser.module.css';

const LN = { anglais: 'Anglais', allemand: 'Allemand', espagnol: 'Espagnol', italien: 'Italien', neerlandais: 'Néerlandais' };

/** Calcul d'adéquation d'un outil avec les réponses (identique à l'original). */
function score(t, a, L) {
  const { needs: NEED, skills: SK, ages: AGE, ecosystems: ECO } = L;
  const why = [], warn = []; let s = 0;
  const stu = a.who !== 'prof';
  if (t.langs !== 'all' && !t.langs.includes(a.lang)) return null;
  if (a.budget === 'gratuit' && t.price === 'payant') return null;
  if (t.ecoReq && t.eco !== a.eco) return null;
  const i = t.needs.indexOf(a.need);
  if (i < 0) return null;
  if (i === 0) { s += 45; why.push('Spécialisé pour ' + NEED[a.need]); } else { s += 32; why.push('Couvre bien ' + NEED[a.need]); }
  if (a.who === 'auto' && t.who === 'prof') return null;
  if (a.who === 'classe' && t.who === 'prof') { s -= 10; warn.push('Outil pensé pour l\'enseignant : utilisez-le en projection.'); }
  if (a.who === 'prof' && t.who === 'eleves') { s -= 20; warn.push('Conçu pour être utilisé par les élèves.'); }
  if (stu && t.who !== 'prof') why.push(t.who === 'eleves' ? 'Conçu pour être utilisé par les élèves' : 'Utilisable par vous et vos élèves');
  if (stu && t.minAge && t.minAge > AGE[a.age]) {
    if (a.who === 'auto') return null;
    s -= 12; warn.push('Âge minimum ' + t.minAge + ' ans : seul·e l\'enseignant·e manipule l\'outil.');
  }
  const k = (a.sk || []).filter((x) => t.sk.includes(x));
  if (k.length) { s += Math.min(k.length, 3) * 5; why.push('Travaille : ' + k.map((x) => SK[x]).join(', ')); }
  const lv = +a.level, d = t.level - lv;
  if (d > 0) { s -= 12 * d; warn.push('Prise en main un peu plus exigeante.'); } else { s += 6; if (t.level === 1) why.push('Prise en main rapide'); }
  if (t.price === 'gratuit') { s += 4; why.push(t.eco ? 'Gratuit avec un compte scolaire' : 'Gratuit'); }
  else if (t.price === 'freemium' && a.budget === 'gratuit') warn.push('La version gratuite est limitée.');
  if (t.eco && t.eco === a.eco) { s += 10; why.push('S\'intègre à ' + ECO[t.eco]); } else if (t.eco && a.eco !== 'none') s -= 4;
  if (a.data === 'max') {
    if (t.data === 'ue') { s += 12; why.push('Entreprise ou hébergement européen'); }
    if (t.data === 'ecole') { s += 8; why.push('Fonctionne avec les comptes scolaires'); }
    if (stu && t.acct) { s -= 12; warn.push('Demande un compte pour chaque élève.'); }
    if (stu && !t.acct) { s += 6; why.push('Les élèves participent sans compte'); }
  } else if (a.data === 'mid') { if (t.data === 'ue' || t.data === 'ecole') s += 5; if (stu && t.acct) s -= 4; }
  if (a.lang === 'autre' && t.langs === 'all') warn.push('Testez la qualité dans votre langue avant de l\'adopter.');
  warn.push(t.watch);
  return { t, pct: Math.max(8, Math.min(99, Math.round(s / 80 * 100))), why, warn, s };
}

const fresh = () => ({ step: 0, a: { sk: [] } });

export default function ToolChooser({ catalog }) {
  const { tools: TOOLS, questions: Q, labels: L } = catalog;
  const { needs: NEED, prices: PRICE } = L;
  const [st, setSt] = useState(fresh);
  const [copyLabel, setCopyLabel] = useState('Copier la synthèse');
  const appRef = useRef(null);
  const stampsRef = useRef(null);
  const headingRef = useRef(null);
  const timer = useRef(null);
  const first = useRef(true);

  const answered = (q) => { const v = st.a[q.id]; return q.type === 'many' ? true : !!v; };
  const go = (i) => {
    clearTimeout(timer.current);
    setSt((x) => ({ ...x, step: i }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Place le focus sur le titre de la question à chaque étape (accessibilité), comme l'original.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const active = document.activeElement;
    const inside = active && (appRef.current?.contains(active) || stampsRef.current?.contains(active) || active === document.body);
    if (st.step >= Q.length || inside) headingRef.current?.focus({ preventScroll: true });
  }, [st.step, Q.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (st.step < Q.length && e.key === 'Enter' && e.target === document.body && answered(Q[st.step])) go(st.step + 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  const choose = (q, val) => {
    if (q.type === 'many') {
      setSt((x) => {
        const list = x.a[q.id] || [];
        const next = list.includes(val) ? list.filter((v) => v !== val) : [...list, val];
        return { ...x, a: { ...x.a, [q.id]: next } };
      });
    } else {
      const step = st.step;
      setSt((x) => ({ ...x, a: { ...x.a, [q.id]: val } }));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => go(step + 1), 220);
    }
  };

  const stamps = (
    <nav className={s.stamps} ref={stampsRef} aria-label="Étapes du questionnaire">
      {Q.map((q, i) => {
        const done = i < Q.length && st.a[q.id] && (q.type !== 'many' || st.a[q.id].length);
        const can = i <= st.step || Q.slice(0, i).every(answered);
        return (
          <button key={q.id} type="button" className={`${s.st} ${done ? s.done : ''} ${i === st.step ? s.now : ''}`}
            disabled={!can} title={q.s} aria-label={`Étape ${i + 1} : ${q.t}`} onClick={() => go(i)}>
            {i + 1}
          </button>
        );
      })}
    </nav>
  );

  let body;
  if (st.step < Q.length) {
    const q = Q[st.step], v = st.a[q.id], multi = q.type === 'many';
    body = (
      <div className={s.q}>
        <div className={s.qmeta}><span>Question {st.step + 1} sur {Q.length}</span><span>{multi ? 'Choix multiples' : ''}</span></div>
        <div className={s.bar}><i style={{ width: `${(st.step / Q.length) * 100}%` }} /></div>
        <h2 id="qt" tabIndex={-1} ref={headingRef}>{q.t}</h2>
        {q.h ? <p className={s.hint}>{q.h}</p> : <div style={{ height: 24 }} />}
        <div className={s.opts} role="group" aria-labelledby="qt">
          {q.o.map(([val, l, d]) => {
            const on = multi ? (v || []).includes(val) : v === val;
            return (
              <button key={val} type="button" className={`${s.opt} ${multi ? s.multi : ''}`} aria-pressed={on} onClick={() => choose(q, val)}>
                <span className={s.tick} />
                <span><b>{l}</b>{d ? <small>{d}</small> : null}</span>
              </button>
            );
          })}
        </div>
        <div className={s.nav}>
          <button type="button" className={s.btn} disabled={!st.step} onClick={() => go(st.step - 1)}>Précédent</button>
          {multi
            ? <button type="button" className={`${s.btn} ${s.main}`} onClick={() => go(st.step + 1)}>{(v || []).length ? 'Continuer' : 'Passer cette question'}</button>
            : (v ? <button type="button" className={`${s.btn} ${s.main}`} onClick={() => go(st.step + 1)}>Continuer</button> : null)}
        </div>
      </div>
    );
  } else {
    const a = st.a;
    const r = TOOLS.map((t) => score(t, a, L)).filter(Boolean).sort((x, y) => y.s - x.s);
    const top = r.slice(0, 3), more = r.slice(3, 8);
    const summary = top.length
      ? ('Outils d\'IA recommandés — ' + NEED[a.need] + '\n\n' + top.map((x) => `${x.t.n} (${x.pct} %) — ${x.t.url}\nPourquoi : ${x.why.join(' ; ')}\nPour démarrer : ${x.t.go}\nAttention : ${x.warn.join(' ')}`).join('\n\n'))
      : '';
    const copy = () => {
      const ok = () => { setCopyLabel('Copié'); setTimeout(() => setCopyLabel('Copier la synthèse'), 1800); };
      try { navigator.clipboard.writeText(summary).then(ok, () => setCopyLabel('Copie impossible ici')); } catch { setCopyLabel('Copie impossible ici'); }
    };
    body = (
      <div className={`${s.wrap} ${s.res}`}>
        <h2 id="qt" tabIndex={-1} ref={headingRef}>
          {top.length ? (top.length > 1 ? 'Vos ' + top.length + ' outils recommandés' : 'Votre outil recommandé') : 'Aucun outil ne correspond à tous vos critères'}
        </h2>
        <p className={s.lead}>
          {top.length ? `Pour ${NEED[a.need]}, en ${a.lang === 'autre' ? 'langue étrangère' : a.lang === 'neerlandais' ? 'néerlandais' : a.lang}. Le pourcentage indique l'adéquation avec vos réponses, pas la qualité absolue de l'outil.` : ''}
        </p>
        {top.length ? (
          <div className={s.cards}>
            {top.map((x, i) => (
              <article key={x.t.n} className={`${s.card} ${i ? '' : s.first}`}>
                <div><h3>{x.t.n}</h3><div style={{ color: 'var(--mut)', fontSize: 14 }}>{x.t.by}</div></div>
                <div className={s.chips}>
                  <span className={s.chip}>{x.t.cat}</span><span className={s.chip}>{PRICE[x.t.price]}</span>
                  {x.t.data === 'ue' ? <span className={s.chip}>Europe</span> : null}
                </div>
                <div className={s.meter} aria-label={`Adéquation ${x.pct} %`}><span><i style={{ width: `${x.pct}%` }} /></span>{x.pct} %</div>
                <p>{x.t.d}</p>
                <div><h4>Pourquoi cet outil</h4><ul>{x.why.map((w) => <li key={w}>{w}</li>)}</ul></div>
                <div className={s.go}><h4>Pour démarrer</h4><p>{x.t.go}</p></div>
                <div><h4>Points d&apos;attention</h4><ul className={s.warn}>{x.warn.map((w) => <li key={w}>{w}</li>)}</ul></div>
                <a className={s.visit} href={x.t.url} target="_blank" rel="noopener">Ouvrir {x.t.n} ↗</a>
              </article>
            ))}
          </div>
        ) : (
          <div className={s.empty}><p>Essayez d&apos;assouplir un critère : le budget, l&apos;usage en autonomie par les élèves ou la langue. Cliquez sur une réponse ci-dessous pour la modifier.</p></div>
        )}
        {more.length ? (
          <div className={s.more}>
            <h3>À explorer aussi</h3>
            {more.map((x) => (
              <div key={x.t.n} className={s.mrow}>
                <div><b><a href={x.t.url} target="_blank" rel="noopener" style={{ color: 'inherit' }}>{x.t.n}</a></b><small>{x.t.cat} · {PRICE[x.t.price]}</small></div>
                <div className={s.meter}><span><i style={{ width: `${x.pct}%` }} /></span></div>
                <em>{x.pct} %</em>
              </div>
            ))}
          </div>
        ) : null}
        <div className={s.recap}>
          <h3>Vos réponses</h3>
          <div className={s.rl}>
            {Q.map((q, i) => {
              const v = a[q.id];
              const lab = q.type === 'many' ? (v.length ? v.map((x) => q.o.find((o) => o[0] === x)[1]).join(', ') : 'Non précisé') : q.o.find((o) => o[0] === v)[1];
              return (
                <div key={q.id}>
                  <span>{q.s === 'Compét.' ? 'Compétences' : q.s === 'Environ.' ? 'Environnement' : q.s}</span>
                  <button type="button" onClick={() => go(i)}>{lab}</button>
                </div>
              );
            })}
          </div>
          <div className={s.nav}>
            <button type="button" className={`${s.btn} ${s.main}`} onClick={() => { setSt(fresh()); go(0); }}>Recommencer</button>
            <button type="button" className={s.btn} onClick={copy}>{copyLabel}</button>
          </div>
        </div>
        <p className={s.note}>Recommandations indicatives établies à partir d&apos;un catalogue de {TOOLS.length} outils. Vérifiez toujours les conditions d&apos;utilisation, les limites d&apos;âge et la politique de votre établissement avant d&apos;utiliser un outil avec des élèves.</p>
      </div>
    );
  }

  return (
    <div className={s.root}>
      <header className={`${s.band} ${s.top}`}>
        <div className={s.wrap}>
          <div>
            <h1>Quel outil d&apos;IA pour ma classe de langues ?</h1>
            <p>Répondez à neuf questions courtes. L&apos;assistant vous propose les outils les plus adaptés, explique pourquoi et vous donne une idée pour démarrer.</p>
          </div>
          {stamps}
        </div>
      </header>

      <section className={s.band} ref={appRef} aria-live="polite">{body}</section>

      <section className={`${s.band} ${s.cat}`}>
        <div className={s.wrap}>
          <details>
            <summary>Voir tout le catalogue ({TOOLS.length} outils)</summary>
            <p className={s.note} style={{ marginTop: 6 }}>Tarifs, limites d&apos;âge et fonctions changent souvent : vérifiez-les sur le site de chaque outil avant de le recommander à vos collègues ou à vos élèves.</p>
            <div className={s.tbl}>
              <table className={s.stack}>
                <thead><tr><th>Outil</th><th>Type</th><th>Pour</th><th>Prix</th><th>Langues</th></tr></thead>
                <tbody>
                  {TOOLS.map((t) => (
                    <tr key={t.n}>
                      <td data-l="Outil"><a href={t.url} target="_blank" rel="noopener">{t.n}</a></td>
                      <td data-l="Type">{t.cat}</td>
                      <td data-l="Pour">{t.who === 'prof' ? 'Enseignant' : t.who === 'eleves' ? 'Élèves' : 'Les deux'}</td>
                      <td data-l="Prix">{PRICE[t.price]}</td>
                      <td data-l="Langues">{t.langs === 'all' ? 'Multilingue' : t.langs.map((l) => LN[l]).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
