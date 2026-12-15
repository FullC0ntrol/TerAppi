import { useEffect, useRef, useState } from 'react';
import { db, type Substance } from '../db';
import { pad } from '../lib';
import { I, LineChart, Scale, SubstancePicker, useApp } from '../ui';

const DURATION = 20 * 60; // sekundy
const ASK_EVERY = 3 * 60;

const STEPS = [
  { t: 'Zauważ, gdzie to czujesz', d: 'Żołądek, łydki, twarz, ręce? Opisz to sobie w myślach jak obserwator: „ściska”, „ciepło”, „pulsuje”.' },
  { t: 'Oddychaj z kołem', d: 'Wdech, gdy koło rośnie, długi wydech, gdy maleje. Kilka spokojnych oddechów obniża napięcie w ciele.' },
  { t: 'To jest fala', d: 'Głód rośnie, dochodzi do szczytu i opada – zwykle w ciągu kilkudziesięciu minut. Nie musisz z nim walczyć ani go spełniać. Tylko na nim płyniesz.' },
  { t: 'Nazwij myśl', d: 'Powiedz w głowie: „Pojawia się myśl, że byłoby fajnie…”. Myśl to nie rozkaz. Przyszła i może odejść.' },
  { t: 'Zrób coś z listy', d: 'Wybierz jedną rzecz z listy niżej i zrób ją teraz. Ciało w ruchu = głowa mniej się kręci wokół tematu.' },
  { t: 'Co dalej dziś?', d: 'Zaplanuj najbliższe 2 godziny. Gdzie będziesz, z kim, co robisz. Unikaj miejsca i ludzi, którzy kojarzą się z piciem / braniem.' },
];

export default function Sos({ onClose }: { onClose: () => void }) {
  const { settings, go, toast } = useApp();
  const [phase, setPhase] = useState<'start' | 'run' | 'end' | 'saved'>('start');
  const [start, setStart] = useState<number | undefined>();
  const [subs, setSubs] = useState<Substance[]>([]);
  const [curve, setCurve] = useState<{ t: number; v: number }[]>([]);
  const [now, setNow] = useState(0); // sekundy od startu
  const [step, setStep] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [end, setEnd] = useState<number | undefined>();
  const [ask, setAsk] = useState(false);
  const t0 = useRef(0);
  const lastAsk = useRef(0);

  useEffect(() => {
    if (phase !== 'run') return;
    const iv = window.setInterval(() => {
      const s = Math.floor((Date.now() - t0.current) / 1000);
      setNow(s);
      setStep(Math.min(STEPS.length - 1, Math.floor(s / (DURATION / STEPS.length))));
      if (s - lastAsk.current >= ASK_EVERY) { lastAsk.current = s; setAsk(true); navigator.vibrate?.(120); }
      if (s >= DURATION) { setPhase('end'); }
    }, 500);
    return () => clearInterval(iv);
  }, [phase]);

  const begin = () => {
    t0.current = Date.now();
    lastAsk.current = 0;
    setCurve([{ t: 0, v: start! }]);
    setPhase('run');
  };

  const rate = (v: number) => {
    setCurve((c) => [...c, { t: Math.round(now / 6) / 10, v }]);
    setAsk(false);
  };

  const save = async () => {
    const finalCurve = end != null ? [...curve, { t: Math.round(now / 6) / 10, v: end }] : curve;
    await db.entries.add({
      ts: Date.now(), kind: 'sos', substances: subs, craving: start, cravingEnd: end,
      curve: finalCurve, usedDistractions: used,
    });
    setCurve(finalCurve);
    setPhase('saved');
  };

  const left = Math.max(0, DURATION - now);
  const last = curve[curve.length - 1]?.v;
  // kolejne oceny jedna po drugiej
  const chartPts: (number | null)[] = curve.map((c) => c.v);
  if (end != null && phase !== 'run') chartPts.push(end);

  return (
    <div className="sos-screen">
      <div className="app stack-lg">
        <div className="topbar">
          <h1 style={{ fontSize: 26 }}>Przeczekaj falę</h1>
          <button className="icon-btn" onClick={() => {
            if (phase === 'run' && !confirm('Zamknąć bez zapisywania?')) return;
            onClose();
          }} aria-label="Zamknij">{I.close}</button>
        </div>

        {phase === 'start' && (
          <>
            <p className="muted">Głód jest normalną częścią zdrowienia. Nie trzeba go spełniać – wystarczy go przeczekać. Zaczynamy od oceny.</p>
            <div className="card stack">
              <h3>Jak silny jest głód teraz?</h3>
              <Scale value={start} onChange={setStart} />
            </div>
            <div className="card stack">
              <h3>Na co? <span className="faint small">(opcjonalnie)</span></h3>
              <SubstancePicker value={subs} onChange={setSubs} />
            </div>
            <button className="btn warm block" disabled={start == null} onClick={begin}>Start – 20 minut</button>
            <Reasons reasons={settings.reasons} />
          </>
        )}

        {phase === 'run' && (
          <>
            <div className="timer">{pad(Math.floor(left / 60))}:{pad(left % 60)}</div>
            <div className="breath">oddychaj</div>

            <div className="card stack">
              <div className="row between">
                <span className="tiny faint">krok {step + 1} z {STEPS.length}</span>
                <button className="link small" onClick={() => setStep((s) => (s + 1) % STEPS.length)}>następny</button>
              </div>
              <div className="wave-step stack" style={{ gap: 6 }}>
                <h3>{STEPS[step].t}</h3>
                <p className="muted">{STEPS[step].d}</p>
              </div>
            </div>

            <div className="card stack" style={ask ? { borderColor: 'var(--amber)' } : undefined}>
              <div className="row between">
                <h3>{ask ? 'Ile teraz?' : 'Siła głodu'}</h3>
                <span className="faint small">ostatnio: {last}</span>
              </div>
              <Scale value={undefined} onChange={rate} />
              <LineChart points={chartPts} height={100} />
              <p className="tiny faint">Oceniaj co kilka minut (przypomnę wibracją) – zobaczysz, jak fala opada.</p>
            </div>

            <div className="card stack">
              <h3>Zrób coś z tego</h3>
              <div className="stack" style={{ gap: 8 }}>
                {settings.distractions.map((d) => {
                  const on = used.includes(d);
                  return (
                    <button key={d} className="row" style={{ textAlign: 'left' }}
                      onClick={() => setUsed(on ? used.filter((x) => x !== d) : [...used, d])}>
                      <span className={'check' + (on ? ' on' : '')}>{on && I.check}</span>
                      <span className={on ? 'muted' : ''}>{d}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Reasons reasons={settings.reasons} />
            <button className="btn block" onClick={() => setPhase('end')}>Głód opadł – kończę</button>
          </>
        )}

        {phase === 'end' && (
          <>
            <p className="muted">{now >= DURATION ? '20 minut za Tobą.' : 'Dobrze, kończymy.'} Jak silny jest głód teraz?</p>
            <div className="card"><Scale value={end} onChange={setEnd} /></div>
            <button className="btn primary block" disabled={end == null} onClick={save}>Zapisz</button>
          </>
        )}

        {phase === 'saved' && (
          <>
            <div className="card stack" style={{ textAlign: 'center', padding: 24 }}>
              <div className="timer" style={{ fontSize: 56 }}>{start} → {end}</div>
              <p>{end! < start! ? 'Fala opadła. Przeczekałeś ją – to jest właśnie ta umiejętność.' : 'Głód wciąż jest. To nie porażka – możesz zacząć jeszcze jedną rundę albo zadzwonić do kogoś.'}</p>
            </div>
            <LineChart points={chartPts} height={110} />
            {end! >= start! && <button className="btn warm block" onClick={() => { setPhase('start'); setStart(end); setEnd(undefined); setNow(0); setUsed([]); }}>Jeszcze jedna runda</button>}
            <button className="btn block" onClick={() => { onClose(); go({ name: 'entry', kind: 'situation' }); toast('Opisz, co się wydarzyło'); }}>Dopisz sytuację (tabela myśli)</button>
            <button className="btn ghost block" onClick={onClose}>Zamknij</button>
          </>
        )}
      </div>
    </div>
  );
}

function Reasons({ reasons }: { reasons: string[] }) {
  if (!reasons.length) return null;
  return (
    <details className="card">
      <summary>Po co to robię ›</summary>
      <ul className="muted" style={{ margin: '10px 0 0', paddingLeft: 18 }}>
        {reasons.map((r) => <li key={r} style={{ margin: '4px 0' }}>{r}</li>)}
      </ul>
    </details>
  );
}
