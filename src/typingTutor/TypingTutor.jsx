import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { curricula, flattenLessons } from './curriculum.js';
import TypingTest from './TypingTest.jsx';
import { matchesTypedCharacter, storeTypedCharacter } from './characters.js';
import keyPress0 from './audio/generic-r0.mp3';
import keyPress1 from './audio/generic-r1.mp3';
import keyPress2 from './audio/generic-r2.mp3';
import keyPress3 from './audio/generic-r3.mp3';
import keyPress4 from './audio/generic-r4.mp3';
import keySpace from './audio/space.mp3';
import keyEnter from './audio/enter.mp3';
import keyBackspace from './audio/backspace.mp3';

const keyboardSoundUrls = {
  regular: [keyPress0, keyPress1, keyPress2, keyPress3, keyPress4],
  space: [keySpace],
  enter: [keyEnter],
  backspace: [keyBackspace],
};

const readProgress = () => {
  try { return JSON.parse(localStorage.getItem('rhytype-progress') || localStorage.getItem('keyloom-progress') || localStorage.getItem('keypath-progress') || '{}'); }
  catch { return {}; }
};

export default function TypingTutor() {
  const [level, setLevel] = useState('Beginner');
  const lessons = useMemo(() => flattenLessons(level), [level]);
  const [progress, setProgress] = useState(readProgress);
  const [selectedId, setSelectedId] = useState('beginner-1');
  const [typed, setTyped] = useState('');
  const [attempt, setAttempt] = useState({ startedAt: null, finishedAt: null, correctKeys: 0, mistakes: 0, backspaces: 0 });
  const [clockNow, setClockNow] = useState(Date.now());
  const [tab, setTab] = useState('Lessons');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [keySoundsEnabled, setKeySoundsEnabled] = useState(true);
  const [voiceRate, setVoiceRate] = useState(0.9);
  const inputRef = useRef(null);
  const audioRef = useRef(null);
  const keyboardSamplesRef = useRef({});
  const keySampleIndexRef = useRef(0);
  const scrollLockRef = useRef(false);
  const scrollTimerRef = useRef(null);
  const selected = lessons.find((lesson) => lesson.id === selectedId) || lessons[0];
  const chapterGroups = curricula[level];
  const completedLessons = lessons.filter((lesson) => progress[lesson.id]?.done);
  const completedCount = completedLessons.length;
  const courseAverageWpm = completedCount
    ? Math.round(completedLessons.reduce((sum, lesson) => sum + (progress[lesson.id]?.latestWpm || progress[lesson.id]?.bestWpm || 0), 0) / completedCount)
    : null;
  const courseAverageAccuracy = completedCount
    ? Math.round(completedLessons.reduce((sum, lesson) => sum + (progress[lesson.id]?.accuracy || 0), 0) / completedCount)
    : null;
  const correct = typed.split('').filter((char, i) => char === selected.exercise[i]).length;
  const totalAttempts = attempt.correctKeys + attempt.mistakes;
  const accuracy = totalAttempts ? Math.round(attempt.correctKeys / totalAttempts * 100) : 100;
  const elapsedEnd = attempt.finishedAt || clockNow;
  const elapsedMs = attempt.startedAt ? Math.max(0, elapsedEnd - attempt.startedAt) : 0;
  const elapsedSeconds = elapsedMs / 1000;
  const wpm = elapsedSeconds >= 1 ? Math.round((correct / 5) / (elapsedSeconds / 60)) : 0;

  useEffect(() => { localStorage.setItem('rhytype-progress', JSON.stringify(progress)); }, [progress]);
  useEffect(() => {
    setTyped('');
    setAttempt({ startedAt: null, finishedAt: null, correctKeys: 0, mistakes: 0, backspaces: 0 });
  }, [selectedId, level]);
  useEffect(() => {
    if (!attempt.startedAt || attempt.finishedAt) return undefined;
    const timer = window.setInterval(() => setClockNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [attempt.startedAt, attempt.finishedAt]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useLayoutEffect(() => {
    if (tab !== 'Lessons') return;
    const panel = inputRef.current;
    const cursor = panel?.querySelector('[data-current-character="true"]');
    if (!panel || !cursor || scrollLockRef.current) return;
    const panelBounds = panel.getBoundingClientRect();
    const cursorBounds = cursor.getBoundingClientRect();
    const lineHeight = Number.parseFloat(window.getComputedStyle(panel).lineHeight) || 34;
    const safeTop = panelBounds.top + lineHeight * 2.5;
    const safeBottom = panelBounds.bottom - lineHeight * 2;
    const shouldScrollDown = cursorBounds.bottom > safeBottom;
    const shouldScrollUp = panel.scrollTop > 0 && cursorBounds.top < safeTop;
    if (!shouldScrollDown && !shouldScrollUp) return;
    scrollLockRef.current = true;
    panel.scrollTo({ top: Math.max(0, panel.scrollTop + cursorBounds.top - safeTop), behavior: 'smooth' });
    window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => { scrollLockRef.current = false; }, 380);
  }, [typed, tab]);
  useEffect(() => () => window.clearTimeout(scrollTimerRef.current), []);
  useEffect(() => {
    try {
      const audio = getAudioContext();
      Promise.all(Object.entries(keyboardSoundUrls).map(async ([name, urls]) => {
        const buffers = await Promise.all(urls.map(async (url) => {
          const response = await fetch(url);
          if (!response.ok) throw new Error('Keyboard sound could not be loaded.');
          return audio.decodeAudioData(await response.arrayBuffer());
        }));
        return [name, buffers];
      })).then((entries) => { keyboardSamplesRef.current = Object.fromEntries(entries); }).catch(() => {});
    } catch { /* Recorded sounds are an optional enhancement. */ }
  }, []);

  const speak = (text) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const message = new SpeechSynthesisUtterance(text);
    message.rate = Number(voiceRate);
    message.pitch = 1.03;
    window.speechSynthesis.speak(message);
  };

  const getAudioContext = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioRef.current) {
      const audio = new AudioContextClass({ latencyHint: 'interactive' });
      audioRef.current = audio;
    }
    return audioRef.current;
  };

  const warmAudio = () => {
    if (keySoundsEnabled) {
      try { getAudioContext().resume().catch(() => {}); } catch { /* Audio is optional when the browser blocks it. */ }
    }
  };

  const playKeySound = (mistake = false, keyType = 'regular') => {
    if (!keySoundsEnabled) return;
    try {
      const audio = getAudioContext();
      if (!audio) return;
      const play = () => {
        const now = audio.currentTime;
        const sampleGroup = keyboardSamplesRef.current[keyType] || keyboardSamplesRef.current.regular;
        if (sampleGroup?.length) {
          const index = keyType === 'regular' ? keySampleIndexRef.current++ % sampleGroup.length : 0;
          const source = audio.createBufferSource();
          const gain = audio.createGain();
          source.buffer = sampleGroup[index];
          gain.gain.setValueAtTime(0.72, now);
          source.connect(gain);
          gain.connect(audio.destination);
          source.start(now);
        }
        if (mistake) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(510, now);
        oscillator.frequency.exponentialRampToValueAtTime(95, now + 0.16);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        oscillator.start(now);
        oscillator.stop(now + 0.18);
        }
      };
      if (audio.state === 'suspended') audio.resume().then(play).catch(() => {});
      else play();
    } catch { /* Audio stays optional when the browser blocks sound. */ }
  };

  const handleTypingKey = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.repeat || attempt.finishedAt) return;
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (typed.length) {
        playKeySound(true, 'backspace');
        setTyped((current) => current.slice(0, -1));
        setAttempt((current) => ({ ...current, mistakes: current.mistakes + 1, backspaces: current.backspaces + 1 }));
      }
      return;
    }
    const character = event.key === 'Enter' ? '\n' : event.key;
    if (character.length !== 1 || typed.length >= selected.exercise.length) return;
    event.preventDefault();
    const expected = selected.exercise[typed.length];
    const mistake = !matchesTypedCharacter(character, expected);
    const nextTyped = `${typed}${storeTypedCharacter(character, expected)}`;
    const now = Date.now();
    const startedAt = attempt.startedAt || now;
    const nextAttempt = {
      ...attempt,
      startedAt,
      finishedAt: nextTyped === selected.exercise ? now : null,
      correctKeys: attempt.correctKeys + (mistake ? 0 : 1),
      mistakes: attempt.mistakes + (mistake ? 1 : 0),
    };
    playKeySound(mistake, event.key === 'Enter' ? 'enter' : character === ' ' ? 'space' : 'regular');
    setTyped(nextTyped);
    setAttempt(nextAttempt);
    if (nextTyped === selected.exercise) {
      const durationSeconds = Math.max((now - startedAt) / 1000, 1);
      const finalWpm = Math.round((nextTyped.length / 5) / (durationSeconds / 60));
      const finalAccuracy = nextAttempt.correctKeys + nextAttempt.mistakes
        ? Math.round(nextAttempt.correctKeys / (nextAttempt.correctKeys + nextAttempt.mistakes) * 100)
        : 100;
      setProgress((current) => ({
        ...current,
        [selected.id]: {
          ...current[selected.id],
          done: true,
          accuracy: finalAccuracy,
          latestWpm: finalWpm,
          bestWpm: Math.max(current[selected.id]?.bestWpm || 0, finalWpm),
          mistakes: nextAttempt.mistakes,
          backspaces: nextAttempt.backspaces,
          elapsedSeconds: Math.round(durationSeconds),
        },
      }));
      speak('Lesson complete. Well done.');
    }
  };

  const chooseLesson = (lesson) => {
    setSelectedId(lesson.id);
    setTyped('');
    setAttempt({ startedAt: null, finishedAt: null, correctKeys: 0, mistakes: 0, backspaces: 0 });
    setTab('Lessons');
  };

  const restartLesson = () => {
    setTyped('');
    setAttempt({ startedAt: null, finishedAt: null, correctKeys: 0, mistakes: 0, backspaces: 0 });
    inputRef.current?.focus();
  };

  const nextLesson = () => {
    const index = lessons.findIndex((lesson) => lesson.id === selected.id);
    if (index < lessons.length - 1) chooseLesson(lessons[index + 1]);
  };

  return <div className="kp-app">
    <header className="kp-topbar">
      <a className="kp-brand" href="/typing-tutor.html"><span className="kp-logo"><i /><i /><i /></span><span>rhytype<small>the craft of confident typing</small></span></a>
      <nav className="kp-nav" aria-label="Main navigation">
        {['Lessons', 'Tests', 'Games', 'Progress', 'Themes'].map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}
      </nav>
      <button className="kp-account" onClick={() => setTab('Progress')}><span className="kp-avatar">↗</span><span>My progress</span></button>
    </header>

    <div className="kp-stats">
      <div><span>Average speed</span><strong>{courseAverageWpm ?? '--'} <small>{courseAverageWpm !== null ? 'WPM' : ''}</small></strong></div>
      <div><span>Average accuracy</span><strong>{courseAverageAccuracy !== null ? `${courseAverageAccuracy}%` : '--'}</strong></div>
      <div><span>Daily goal</span><strong><span className="kp-goal-dot" /> 00:00 <small>/ 15 min</small></strong></div>
      <div className="kp-streak"><span>✦</span> A little practice goes a long way</div>
    </div>

    <main className="kp-layout">
      <aside className="kp-sidebar">
        <div className="kp-course-heading"><div><span className="kp-eyebrow">YOUR STUDIO</span><h1>Learning path</h1></div><span className="kp-course-icon">⌘</span></div>
        <label className="kp-select-label" htmlFor="kp-level">Curriculum</label>
        <select id="kp-level" value={level} onChange={(event) => { setLevel(event.target.value); setSelectedId(`${event.target.value.toLowerCase()}-1`); }}>
          {Object.keys(curricula).map((name) => <option key={name}>{name}</option>)}
        </select>
        <div className="kp-progress-line"><div><span>Course progress</span><strong>{completedCount}/{lessons.length}</strong></div><div className="kp-progress-track"><i style={{ width: `${completedCount / lessons.length * 100}%` }} /></div></div>
        <div className="kp-lesson-list">
          {chapterGroups.map(([chapter, chapterLessons], chapterIndex) => <section className="kp-chapter" key={chapter}>
            <div className="kp-chapter-title"><span>{String(chapterIndex + 1).padStart(2, '0')}</span>{chapter}</div>
            {chapterLessons.map(([title], lessonIndex) => {
              const lesson = lessons.find((item) => item.title === title && item.chapter === chapter);
              const done = progress[lesson.id]?.done;
              const active = selected.id === lesson.id;
              return <button key={lesson.id} className={`kp-lesson-row ${active ? 'selected' : ''}`} onClick={() => chooseLesson(lesson)}>
                <span className={`kp-lesson-status ${done ? 'done' : active ? 'current' : ''}`}>{done ? '✓' : String(lessonIndex + 1).padStart(2, '0')}</span>
                <span className="kp-lesson-name">{title}</span><span className="kp-row-arrow">{active ? '›' : ''}</span>
              </button>;
            })}
          </section>)}
        </div>
        <div className="kp-sidebar-foot"><span className="kp-sparkle">✦</span><div><strong>Progress, at your pace</strong><p>Small, accurate steps build lasting confidence.</p></div></div>
      </aside>

      <section className="kp-workspace">
        {tab === 'Lessons' ? <>
          <div className="kp-lesson-head"><div><div className="kp-breadcrumb"><span className="kp-breadcrumb-kicker">TODAY'S PRACTICE</span><span className="kp-breadcrumb-dot">·</span>{level} <span className="kp-breadcrumb-slash">/</span> {selected.chapter}</div><h2>{selected.title}</h2><p>Settle into a steady rhythm. Accuracy first, speed will follow.</p></div><div className="kp-audio-toggles"><button className={`kp-sound-toggle ${keySoundsEnabled ? 'on' : ''}`} onClick={() => setKeySoundsEnabled(!keySoundsEnabled)}><span>⌨</span>{keySoundsEnabled ? 'Key sounds' : 'Sounds off'}</button><button className={`kp-sound-toggle ${voiceEnabled ? 'on' : ''}`} onClick={() => setVoiceEnabled(!voiceEnabled)}><span>♫</span>{voiceEnabled ? 'Voice guide' : 'Voice off'}</button></div></div>
          <div className="kp-practice-card">
            <div className="kp-practice-toolbar"><div><span className="kp-live-dot" /> PRACTICE</div><div className="kp-audio-controls"><label>Voice speed <input type="range" min="0.65" max="1.2" step="0.05" value={voiceRate} onChange={(event) => setVoiceRate(event.target.value)} /></label><button aria-label="Listen to lesson" title="Listen to lesson" onClick={() => speak(`${selected.title}. ${selected.exercise}`)}>▶ Listen</button></div></div>
            <div ref={inputRef} className="kp-prompt kp-typeable" role="textbox" aria-label="Typing practice. Click here, then type the passage." aria-multiline="false" tabIndex={0} onKeyDown={handleTypingKey} onPaste={(event) => event.preventDefault()} onPointerDown={warmAudio} onClick={() => inputRef.current?.focus()}>
              {selected.exercise.split('').map((char, index) => <span data-current-character={index === typed.length ? 'true' : undefined} key={`${selected.id}-${index}`} className={index < typed.length ? (matchesTypedCharacter(typed[index], char) ? 'correct' : 'incorrect') : index === typed.length ? 'next' : ''}>{char}</span>)}
            </div>
            <div className="kp-input-label"><span>CLICK THE PASSAGE AND TYPE</span><span>{typed.length}/{selected.exercise.length}</span></div>
            <div className="kp-practice-bottom"><span>Backspace corrections count as mistakes. The timer starts with your first key.</span><button onClick={restartLesson}>↻ Start again</button></div>
          </div>
          <div className="kp-live-stats"><div><span>Net speed</span><strong>{wpm} <small>WPM</small></strong></div><div><span>Accuracy</span><strong>{accuracy}<small>%</small></strong></div><div><span>Mistakes</span><strong>{attempt.mistakes}<small> keys</small></strong></div><div><span>Time</span><strong>{elapsedSeconds.toFixed(1)}<small> sec</small></strong></div><div className="kp-next-wrap"><button className="kp-next-button" onClick={nextLesson} disabled={!progress[selected.id]?.done || lessons.at(-1).id === selected.id}>Continue <span>→</span></button></div></div>
          <div className="kp-tip"><span>✦</span><p><strong>Little tip</strong> Keep your wrists relaxed and return your fingers gently to the home row.</p><button onClick={() => speak('Little tip. Keep your wrists relaxed and return your fingers gently to the home row.')}>Hear tip</button></div>
        </> : tab === 'Tests' ? null : <div className="kp-placeholder"><div className="kp-placeholder-icon">✦</div><span className="kp-eyebrow">COMING UP IN YOUR LEARNING PATH</span><h2>{tab}</h2><p>Your lesson progress is saved on this device. Complete a lesson to see more here.</p><button onClick={() => setTab('Lessons')}>Back to lessons</button></div>}
        <div style={{ display: tab === 'Tests' ? 'block' : 'none' }}><TypingTest playKeySound={playKeySound} warmAudio={warmAudio} onBackToLessons={() => setTab('Lessons')} isVisible={tab === 'Tests'} /></div>
      </section>
    </main>
    <footer className="kp-footer"><span>RHYTYPE <span className="kp-footer-dot">·</span> Build a calmer, more confident rhythm.</span><span>Progress saved on this device</span></footer>
  </div>;
}
