import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { computeStats, dayKey, fmtDay, plural, zl } from '../lib';
import { I, TopBar, useApp } from '../ui';
import Calendar from './Calendar';
import { EntryRow } from './History';

export default function Home() {
  const { settings, go, openSos } = useApp();
  const today = dayKey();
  const diary = useLiveQuery(() => db.diary.toArray(), [], []);
  const entries = useLiveQuery(() => db.entries.orderBy('ts').reverse().toArray(), [], []);
  const openTasks = useLiveQuery(() => db.tasks.filter((t) => !t.done).count(), [], 0);
  const [month, setMonth] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });

  const st = computeStats(diary, entries, settings, today);
  const diaryToday = diary.find((d) => d.date === today);
  const hour = new Date().getHours();
  const hello = hour < 5 ? 'Dobranoc' : hour < 12 ? 'Dzień dobry' : hour < 18 ? 'Cześć' : 'Dobry wieczór';

  const cnt = (n: number | null) => (n == null ? '–' : String(n));

  return (
    <div className="stack-lg">
      <TopBar
        title={hello}
        right={<button className="icon-btn" onClick={() => go({ name: 'settings' })} aria-label="Ustawienia">{I.gear}</button>}
      />
      <p className="muted" style={{ marginTop: -14 }}>{fmtDay(today, true)}</p>

      <button className="sos-btn" onClick={openSos}>
        <div>
          <div className="big">Łapie mnie głód</div>
          <div className="sub">Przeczekaj falę. 20 minut, krok po kroku.</div>
        </div>
        {I.wave}
      </button>

      <div className="counters">
        <div className="card counter">
          <span className="tag tag-a">Alkohol</span>
          <div className="num">{cnt(st.streakA)}</div>
          <div className="lbl">{st.streakA == null ? 'brak daty' : plural(st.streakA, 'dzień', 'dni', 'dni') + ' bez picia'}</div>
        </div>
        <div className="card counter">
          <span className="tag tag-n">(N)</span>
          <div className="num">{cnt(st.streakN)}</div>
          <div className="lbl">{st.streakN == null ? 'brak daty' : plural(st.streakN, 'dzień', 'dni', 'dni') + ' bez brania'}</div>
        </div>
      </div>

      <div className="card">
        <div className="money">
          <div>
            <div className="card-title" style={{ margin: 0 }}>Zostało w kieszeni</div>
            <p className="tiny faint">{st.totalDays === 0
              ? 'liczę od dziś – każdy pełny dzień bez doda się jutro'
              : `od ${fmtDay(settings.startDate)} · ${st.cleanDays} z ${st.totalDays} ${plural(st.totalDays, 'dnia', 'dni', 'dni')} bez niczego`}</p>
          </div>
          <div className="num">{zl(st.saved)}</div>
        </div>
      </div>

      <div className="quick">
        <button onClick={() => go({ name: 'diary' })}>
          <b>{diaryToday ? 'Dzienniczek ✓' : 'Dzienniczek'}</b>
          <span>{diaryToday ? 'dziś uzupełniony' : 'objawy z dzisiaj'}</span>
        </button>
        <button onClick={() => go({ name: 'entry', kind: 'situation' })}>
          <b>Sytuacja</b><span>myśl, emocje, głód</span>
        </button>
        <button onClick={() => go({ name: 'tasks' })}>
          <b>Kartki</b><span>{openTasks ? `${openTasks} do zrobienia` : 'zadania z terapii'}</span>
        </button>
        <button onClick={() => go({ name: 'entry', kind: 'slip' })}>
          <b>Wpadka</b><span>zapisz bez oceniania</span>
        </button>
      </div>

      <div className="card">
        <Calendar month={month} setMonth={setMonth} diary={diary} st={st} start={settings.startDate} onPick={(d) => go({ name: 'diary', date: d })} />
      </div>

      {entries.length > 0 && (
        <div className="card">
          <div className="row between">
            <div className="card-title" style={{ margin: 0 }}>Ostatnie wpisy</div>
            <button className="link small" onClick={() => go({ name: 'history' })}>Wszystkie</button>
          </div>
          {entries.slice(0, 3).map((e) => <EntryRow key={e.id} e={e} />)}
        </div>
      )}
    </div>
  );
}
