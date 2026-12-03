import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { matchesTypedCharacter, storeTypedCharacter } from './characters.js';

const durations = [1, 3, 5, 10, 15, 30];
const passageBank = [
  'A clear thought deserves a clear path from mind to page. Read a few words ahead, keep your shoulders soft, and let your hands move without force.',
  'Precision matters: a missing comma, an extra underscore, or a changed quote can alter the meaning of a message. Notice every mark and type it as shown.',
  'Practice is a quiet form of progress. Each measured session builds focus, rhythm, and the confidence to keep going when a passage becomes more demanding.',
  'Use this record: user_name = "Ari_7"; status = ready; score >= 95%. Save it at /projects/typing-test/final_v2.txt before sharing.',
  'She asked, "Is this the right file?" I replied, \'Yes—check notes_3.md, then open the folder named "final-draft".\'',
  'The review begins at 10:30 a.m. on 10/21/2026; bring 2 copies, a pen, and the updated total: $248.60 - $19.95 = $228.65.',
  'function calculateSpeed(correct, seconds) { return Math.round((correct / 5) * (60 / seconds)); } // Keep the inputs accurate.',
  'A steady typist does not chase every second. They maintain a sustainable cadence, correct errors thoughtfully, and protect accuracy as the text grows longer.',
  'Symbols to notice: ! @ # $ % ^ & * ( ) - _ + = [ ] { } \\ | ; : \' " , . < > / ? ~ `',
  'At the end of a focused practice, ask: What felt smooth? Which keys slowed you down? What small adjustment will make tomorrow\'s session more comfortable?',
].join('\n\n');
const continuousPassage = `${passageBank}\n\n`.repeat(800);

const readBest = () => {
  try { return JSON.parse(localStorage.getItem('rhytype-test-bests') || '{}'); }
  catch { return {}; }
};

export default function TypingTest({ playKeySound, warmAudio, onBackToLessons, isVisible }) {
  const [duration, setDuration] = useState(1);
  const [session, setSession] = useState(null);
  const [typed, setTyped] = useState('');
  const [counts, setCounts] = useState({ correct: 0, mistakes: 0, backspaces: 0, progress: 0 });
  const [now, setNow] = useState(Date.now());
  const [bests, setBests] = useState(readBest);
  const passageRef = useRef(null);
  const captureRef = useRef(null);
  const scrollLockRef = useRef(false);
  const scrollTimerRef = useRef(null);
  const active = Boolean(session && !session.finishedAt);
  const elapsedMs = session?.startedAt
    ? Math.max(0, Math.min(session.durationMs, session.elapsedMs + (session.runStartedAt ? (session.finishedAt ? session.durationMs - session.elapsedMs : Math.max(0, now - session.runStartedAt)) : 0)))
    : 0;
  const secondsLeft = session ? Math.max(0, Math.ceil((session.durationMs - elapsedMs) / 1000)) : duration * 60;
  const elapsedMinutes = elapsedMs / 60000;
  const wpm = elapsedMinutes > 0 ? Math.round((counts.progress / 5) / elapsedMinutes) : 0;
  const accuracy = counts.correct + counts.mistakes ? Math.round(counts.correct / (counts.correct + counts.mistakes) * 100) : 100;
  const totalKeys = counts.correct + counts.mistakes;
  const cursor = typed.length;
  const desiredWindowStart = Math.max(0, cursor - 80);
  const previousParagraph = continuousPassage.lastIndexOf('\n\n', desiredWindowStart);
  const windowStart = previousParagraph >= 0 ? previousParagraph + 2 : 0;
  const nextParagraph = continuousPassage.indexOf('\n\n', cursor + 260);
  const windowEnd = nextParagraph >= 0 ? nextParagraph + 2 : cursor + 300;
  const visiblePassage = useMemo(() => continuousPassage.slice(windowStart, windowEnd), [windowStart, windowEnd]);

  useEffect(() => {
    if (!active || !session.runStartedAt) return undefined;
    const timer = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      const runningElapsed = session.elapsedMs + currentTime - session.runStartedAt;
      if (runningElapsed >= session.durationMs) {
        setSession((current) => current && !current.finishedAt ? { ...current, elapsedMs: current.durationMs, runStartedAt: null, pausedAt: null, finishedAt: currentTime } : current);
      } else if (session.lastInputAt && currentTime - session.lastInputAt >= 10_000) {
        setSession((current) => current && !current.finishedAt && current.runStartedAt
          ? { ...current, elapsedMs: current.elapsedMs + currentTime - current.runStartedAt, runStartedAt: null, pausedAt: currentTime }
          : current);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [active, session?.runStartedAt, session?.durationMs, session?.elapsedMs, session?.lastInputAt]);
  useLayoutEffect(() => {
    if (!isVisible) return;
    const panel = passageRef.current;
    const cursorElement = panel?.querySelector('[data-current-character="true"]');
    if (!panel || !cursorElement) return;
    const panelBounds = panel.getBoundingClientRect();
    const cursorBounds = cursorElement.getBoundingClientRect();
    if (scrollLockRef.current) return;
    const lineHeight = Number.parseFloat(window.getComputedStyle(panel).lineHeight) || 34;
    const safeTop = panelBounds.top + lineHeight * 2.5;
    const safeBottom = panelBounds.bottom - lineHeight * 2;
    const nextTop = panel.scrollTop + cursorBounds.top - safeTop;
    const shouldScrollDown = cursorBounds.bottom > safeBottom;
    const shouldScrollUp = panel.scrollTop > 0 && cursorBounds.top < safeTop;
    if (shouldScrollDown || shouldScrollUp) {
      scrollLockRef.current = true;
      panel.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => { scrollLockRef.current = false; }, 380);
    }
  }, [cursor, windowStart, windowEnd, isVisible]);

  useEffect(() => {
    if (!session?.finishedAt || !session.startedAt) return;
    const key = String(session.durationMinutes);
    const result = { wpm, accuracy, mistakes: counts.mistakes, backspaces: counts.backspaces, completedAt: Date.now() };
    setBests((current) => {
      const next = { ...current, [key]: { ...result, wpm: Math.max(current[key]?.wpm || 0, wpm) } };
      localStorage.setItem('rhytype-test-bests', JSON.stringify(next));
      return next;
    });
  // A completed session should save once, using its final counters.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.finishedAt]);
  useEffect(() => () => window.clearTimeout(scrollTimerRef.current), []);

  const start = () => {
    setTyped('');
    setCounts({ correct: 0, mistakes: 0, backspaces: 0, progress: 0 });
    setNow(Date.now());
    setSession({ durationMinutes: duration, durationMs: duration * 60_000, elapsedMs: 0, startedAt: null, runStartedAt: null, lastInputAt: null, pausedAt: null, finishedAt: null });
    requestAnimationFrame(() => captureRef.current?.focus({ preventScroll: true }));
  };

  const handleKey = (event) => {
    if (!active || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.key === 'Tab') {
      event.preventDefault();
      captureRef.current?.focus({ preventScroll: true });
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (!typed.length) return;
      setTyped((current) => current.slice(0, -1));
      const removedCorrectCharacter = matchesTypedCharacter(typed[typed.length - 1], continuousPassage[typed.length - 1]);
      setCounts((current) => ({ ...current, mistakes: current.mistakes + 1, backspaces: current.backspaces + 1, progress: Math.max(0, current.progress - (removedCorrectCharacter ? 1 : 0)) }));
      playKeySound?.(true, 'backspace');
      return;
    }
    const character = event.key === 'Enter' ? '\n' : event.key;
    if (character.length !== 1 || cursor >= continuousPassage.length) return;
    event.preventDefault();
    const expected = continuousPassage[cursor];
    const isCorrect = matchesTypedCharacter(character, expected);
    const currentTime = Date.now();
    setTyped((current) => current + storeTypedCharacter(character, expected));
    setCounts((current) => ({ ...current, correct: current.correct + (isCorrect ? 1 : 0), mistakes: current.mistakes + (isCorrect ? 0 : 1), progress: current.progress + (isCorrect ? 1 : 0) }));
    setSession((current) => current ? {
      ...current,
      startedAt: current.startedAt || currentTime,
      runStartedAt: current.runStartedAt || currentTime,
      lastInputAt: currentTime,
      pausedAt: null,
    } : current);
    setNow(currentTime);
    playKeySound?.(!isCorrect, event.key === 'Enter' ? 'enter' : character === ' ' ? 'space' : 'regular');
  };

  const formatTime = (value) => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  const best = bests[String(duration)];

  return <div className="kp-test-page">
    <div className="kp-test-heading">
      <div><span className="kp-eyebrow">FOCUSED PERFORMANCE</span><h2>Typing speed test</h2><p>Choose a duration, then type continuously. A fresh passage is always waiting.</p></div>
      <button className="kp-test-back" onClick={onBackToLessons}>← Back to lessons</button>
    </div>
    <div className="kp-test-durations" aria-label="Test duration">
      {durations.map((minutes) => <button key={minutes} className={duration === minutes ? 'selected' : ''} disabled={active} onClick={() => setDuration(minutes)}><strong>{minutes}</strong><span>min</span></button>)}
    </div>
    <div className="kp-test-card">
      {!session && <div className="kp-test-intro"><span className="kp-test-mark">⌁</span><h3>Make every minute count.</h3><p>Type the highlighted text exactly. Punctuation, spaces, numbers, and symbols all count. Your test ends when the timer reaches zero.</p><button className="kp-test-start" onPointerDown={warmAudio} onClick={start}>Start {duration}-minute test <span>→</span></button></div>}
      {session && <>
        <div className="kp-test-toolbar"><div><span className={`kp-live-dot ${active && session.runStartedAt ? 'kp-test-pulse' : ''}`} />{session.finishedAt ? 'TEST COMPLETE' : session.pausedAt ? 'PAUSED · TYPE TO RESUME' : session.startedAt ? 'TEST IN PROGRESS' : 'READY WHEN YOU ARE'}</div><strong className={secondsLeft <= 10 && active ? 'kp-time-urgent' : ''}>{formatTime(secondsLeft)}</strong></div>
        <textarea ref={captureRef} className="kp-test-capture" aria-label="Typing speed test keyboard capture" tabIndex={-1} readOnly value="" onKeyDown={handleKey} />
        <div ref={passageRef} className="kp-prompt kp-typeable kp-test-prompt" role="textbox" aria-label="Typing speed test passage. Click here and type the text." aria-multiline="false" tabIndex={-1} onPaste={(event) => event.preventDefault()} onPointerDown={warmAudio} onClick={() => captureRef.current?.focus({ preventScroll: true })}>
          {visiblePassage.split('').map((char, localIndex) => {
            const index = windowStart + localIndex;
            const userChar = typed[index];
            return <span data-current-character={index === cursor ? 'true' : undefined} key={index} className={index < cursor ? (matchesTypedCharacter(userChar, char) ? 'correct' : 'incorrect') : index === cursor ? 'next' : ''}>{char}</span>;
          })}
        </div>
        <div className="kp-test-input-label"><span>CLICK THE PASSAGE AND TYPE · EXACT CHARACTER MATCHING</span><span>{totalKeys.toLocaleString()} keys pressed</span></div>
        <div className="kp-test-metrics"><div><span>Net speed</span><strong>{wpm}<small> WPM</small></strong></div><div><span>Accuracy</span><strong>{accuracy}<small>%</small></strong></div><div><span>Mistakes</span><strong>{counts.mistakes}<small> keys</small></strong></div><div><span>Corrections</span><strong>{counts.backspaces}<small> keys</small></strong></div></div>
        {session.finishedAt ? <div className="kp-test-finish"><strong>Nice work. Your {session.durationMinutes}-minute result is saved.</strong><span>Best speed for this duration: {bests[String(session.durationMinutes)]?.wpm ?? wpm} WPM</span><button onClick={start}>Try again</button></div> : <div className="kp-test-foot">Timer pauses after 10 seconds without a key and resumes when you type. Slow WPM alone never pauses it. Backspace corrections count as mistakes.</div>}
      </>}
    </div>
    {best && <div className="kp-test-best"><span>YOUR {duration}-MIN BEST</span><strong>{best.wpm} <small>WPM</small></strong><span>{best.accuracy}% accuracy · {best.mistakes} mistakes</span></div>}
  </div>;
}
