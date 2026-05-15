import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

// ============================================================================
// GAME DATA — 9 questions across 3 rounds. Each question loops an mp3 track
// from /public/musics/ during the 'playing' phase.
// ============================================================================

const QUESTIONS = [
  // ───── ROUND 1 — BEGINNER ─────
  {
    id: 'mario',
    difficulty: 'beginner',
    audioSrc: '/musics/super-mario.mp3',
    options: ['Super Mario Bros', 'Sonic the Hedgehog', 'Mega Man'],
    correctIndex: 0,
    info: {
      title: 'Super Mario Bros',
      year: '1985 • Nintendo',
      icon: '🍄',
      description: "The platformer that defined a genre — Mario's quest to rescue Princess Peach from Bowser set the blueprint for side-scrolling action.",
      pros: ['Tight, iconic platforming controls', 'Endlessly memorable soundtrack', 'Perfectly tuned difficulty curve'],
      cons: ['Limited save options in the original', 'Story is razor-thin', 'Shows its age visually'],
    },
    impact: {
      positive: 'Improves reflexes and timing.',
      negative: 'Playing too long can cause eye strain and reduce focus on studies.',
    },
  },
  {
    id: 'pacman',
    difficulty: 'beginner',
    audioSrc: '/musics/pacman.mp3',
    options: ['Donkey Kong', 'Galaga', 'Pac-Man'],
    correctIndex: 2,
    info: {
      title: 'Pac-Man',
      year: '1980 • Namco',
      icon: '🟡',
      description: 'The dot-munching maze chase that broke arcades, mainstreamed gaming, and gave us a yellow circle more recognizable than most world leaders.',
      pros: ['Instantly readable design', 'Endlessly replayable single-screen loop', 'A genuine cultural icon beyond gaming'],
      cons: ['Infamous kill screen at level 256', 'Pattern memorization rewards rote play', 'Original lacks modern accessibility'],
    },
    impact: {
      positive: 'Boosts quick decision-making and pattern recognition.',
      negative: 'Repetitive gameplay may become addictive.',
    },
  },
  {
    id: 'sanandreas',
    difficulty: 'beginner',
    audioSrc: '/musics/san-andreas.mp3',
    options: ['GTA: Vice City', 'GTA: San Andreas', 'GTA IV'],
    correctIndex: 1,
    info: {
      title: 'Grand Theft Auto: San Andreas',
      year: '2004 • Rockstar Games',
      icon: '🚲',
      description: "CJ's return to Los Santos — the biggest, boldest PS2-era GTA, with three cities, gang wars, and yes, a jetpack.",
      pros: ['Massive open world for its era', '90s West Coast licensed soundtrack', 'Genuinely systemic RPG mechanics'],
      cons: ['Aging visuals and tank-like controls', '"Follow the damn train, CJ"', 'Some missions are infuriatingly fiddly'],
    },
    impact: {
      positive: 'Encourages exploration and strategy skills.',
      negative: 'Contains violence and mature content that can negatively influence younger players.',
    },
  },
  // ───── ROUND 2 — INTERMEDIATE ─────
  {
    id: 'gta4',
    difficulty: 'intermediate',
    audioSrc: '/musics/gta4.mp3',
    options: ['GTA IV', 'GTA: Vice City', 'GTA: San Andreas'],
    correctIndex: 0,
    info: {
      title: 'Grand Theft Auto IV',
      year: '2008 • Rockstar Games',
      icon: '🗽',
      description: "Niko Bellic chasing the American Dream through Liberty City — GTA's grittiest, most cinematic entry.",
      pros: ['Stellar physics and weighty driving', 'Genuinely complex protagonist', 'Bowling with cousin Roman (when it works)'],
      cons: ['PC port was infamously broken', "Roman won't stop calling", 'Driving feels heavier than fans expected'],
    },
    impact: {
      positive: 'Enhances mission planning and reaction speed.',
      negative: 'Excessive play may increase aggression or unhealthy gaming habits.',
    },
  },
  {
    id: 'nfs',
    difficulty: 'intermediate',
    audioSrc: '/musics/need-for-speed.mp3',
    options: ['Burnout', 'Need for Speed', 'Forza Horizon'],
    correctIndex: 1,
    info: {
      title: 'Need for Speed',
      year: '1994–present • EA',
      icon: '🏎️',
      description: 'Three decades of neon street racing, cop chases, and a soundtrack that taught millions of teenagers what drum & bass is.',
      pros: ['Arcade handling that just feels right', 'Iconic police pursuit tension', 'Customization that runs deep'],
      cons: ['Wildly inconsistent across entries', 'Story modes often cringe-inducing', 'Recent reboots have been rough'],
    },
    impact: {
      positive: 'Improves hand-eye coordination and reaction time.',
      negative: 'May encourage risky driving attitudes in some players.',
    },
  },
  {
    id: 'godofwar',
    difficulty: 'intermediate',
    audioSrc: '/musics/god-of-war.mp3',
    options: ['God of War', 'Devil May Cry', 'Bayonetta'],
    correctIndex: 0,
    info: {
      title: 'God of War',
      year: '2005 • Santa Monica Studio',
      icon: '🪓',
      description: "Kratos's rage-fueled rampage through Greek mythology — and later a quieter, fatherly turn through the Norse realms.",
      pros: ['Brutal, cinematic combat', 'Sweeping, choir-driven orchestral score', '2018 reboot redefined the entire series'],
      cons: ['Original trilogy violence is excessive', 'Puzzle pacing can drag', 'Kratos was kind of a jerk for years'],
    },
    impact: {
      positive: 'Builds problem-solving and combat strategy skills.',
      negative: 'Its intense violence may not be suitable for younger audiences.',
    },
  },
  // ───── ROUND 3 — HARD ─────
  {
    id: 'pokemon',
    difficulty: 'hard',
    audioSrc: '/musics/pokemon.mp3',
    options: ['Digimon', 'Pokémon', 'Yo-Kai Watch'],
    correctIndex: 1,
    info: {
      title: 'Pokémon Red & Blue',
      year: '1996 • Game Freak',
      icon: '⚡',
      description: "Gotta catch 'em all — the Game Boy RPG that turned one designer's bug-collecting hobby into a global phenomenon.",
      pros: ['Trade-based social design ahead of its time', 'Hundreds of memorable creature designs', 'Generation-defining chiptune soundtrack'],
      cons: ['Original code is famously buggy (hi, MissingNo.)', 'Grindy late-game leveling', 'Story is paper-thin in early entries'],
    },
    impact: {
      positive: 'Encourages strategic thinking and memory skills.',
      negative: 'Long grinding sessions can become time-consuming.',
    },
  },
  {
    id: 'vicecity',
    difficulty: 'hard',
    audioSrc: '/musics/vice-city.mp3',
    options: ['GTA: San Andreas', 'GTA IV', 'GTA: Vice City'],
    correctIndex: 2,
    info: {
      title: 'Grand Theft Auto: Vice City',
      year: '2002 • Rockstar Games',
      icon: '🌴',
      description: "Tommy Vercetti's neon-drenched rise through 1986 Vice City — GTA at its most stylish and most quotable.",
      pros: ['Unmatched 80s aesthetic and licensed soundtrack', 'Tight, focused story', 'Ray Liotta as Tommy Vercetti'],
      cons: ['Helicopter missions test marriages', 'Map smaller than San Andreas', 'Combat aging poorly'],
    },
    impact: {
      positive: 'Develops open-world navigation and creativity.',
      negative: 'Includes strong language and criminal themes.',
    },
  },
  {
    id: 'fifa14',
    difficulty: 'hard',
    audioSrc: '/musics/fifa-14.mp3',
    options: ['PES 2014', 'FIFA 14', 'Football Manager 2014'],
    correctIndex: 1,
    info: {
      title: 'FIFA 14',
      year: '2013 • EA Sports',
      icon: '⚽',
      description: "The football sim that nailed Pure Shot and Protect the Ball — with a menu soundtrack that became a generation's music discovery engine.",
      pros: ['Best-in-series career mode of its era', 'Tastemaker indie soundtrack', 'Smooth, weighty player movement'],
      cons: ['Ultimate Team monetization creeping in', 'AI defending is exploitable', 'Yearly release fatigue setting in'],
    },
    impact: {
      positive: 'Improves teamwork thinking and sports knowledge.',
      negative: 'Competitive matches can sometimes lead to frustration or anger.',
    },
  },
]

const ROUNDS = [
  { difficulty: 'beginner', name: 'Tutorial Mode', label: 'BEGINNER', tagline: 'Easy mode engaged. Just vibe.', color: 'cyan' },
  { difficulty: 'intermediate', name: 'Getting Serious', label: 'INTERMEDIATE', tagline: 'No more training wheels.', color: 'magenta' },
  { difficulty: 'hard', name: 'Boss Fight', label: 'LEGENDARY', tagline: 'Think you know games? Prove it.', color: 'gold' },
]

const QUESTIONS_BY_DIFFICULTY = {
  beginner: QUESTIONS.filter((q) => q.difficulty === 'beginner'),
  intermediate: QUESTIONS.filter((q) => q.difficulty === 'intermediate'),
  hard: QUESTIONS.filter((q) => q.difficulty === 'hard'),
}

// ============================================================================
// AUDIO ENGINE — plays mp3 tracks via HTMLAudio and synthesizes UI sound
// effects (correct/wrong/whoosh/fanfare/tick) via the Web Audio API.
// ============================================================================

const SFX_NOTES = {
  C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.51,
}

function useAudioEngine(muted) {
  const ctxRef = useRef(null)
  const masterRef = useRef(null)
  const activeNodesRef = useRef([])
  const trackRef = useRef(null)
  const mutedRef = useRef(muted)

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext
      const ctx = new AC()
      const master = ctx.createGain()
      master.gain.value = 0.35
      master.connect(ctx.destination)
      ctxRef.current = ctx
      masterRef.current = master
    }
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume()
    return ctxRef.current
  }, [])

  useEffect(() => {
    mutedRef.current = muted
    if (masterRef.current) {
      masterRef.current.gain.value = muted ? 0 : 0.35
    }
    if (trackRef.current) {
      trackRef.current.muted = muted
    }
  }, [muted])

  const stopAllNotes = useCallback(() => {
    if (trackRef.current) {
      try { trackRef.current.pause() } catch (e) { /* noop */ }
      try { trackRef.current.currentTime = 0 } catch (e) { /* noop */ }
    }
    activeNodesRef.current.forEach(({ osc, gain }) => {
      try {
        gain.gain.cancelScheduledValues(0)
        gain.gain.setValueAtTime(0, ctxRef.current?.currentTime ?? 0)
        osc.stop()
      } catch (e) { /* already stopped */ }
    })
    activeNodesRef.current = []
  }, [])

  const playNote = useCallback((ctx, freq, startTime, duration, waveType = 'square', gain = 0.18) => {
    if (freq === 0) return
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = waveType
    osc.frequency.setValueAtTime(freq, startTime)
    g.gain.setValueAtTime(0, startTime)
    g.gain.linearRampToValueAtTime(gain, startTime + 0.01)
    g.gain.linearRampToValueAtTime(gain * 0.7, startTime + duration * 0.6)
    g.gain.linearRampToValueAtTime(0, startTime + duration)
    osc.connect(g)
    g.connect(masterRef.current)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.02)
    activeNodesRef.current.push({ osc, gain: g })
  }, [])

  const playTrack = useCallback((src) => {
    stopAllNotes()
    if (!trackRef.current) {
      const el = new Audio()
      el.loop = true
      el.volume = 0.6
      el.preload = 'auto'
      el.muted = mutedRef.current
      trackRef.current = el
    }
    const el = trackRef.current
    const absoluteSrc = new URL(src, window.location.href).href
    if (el.src !== absoluteSrc) {
      el.src = src
    }
    try { el.currentTime = 0 } catch (e) { /* noop */ }
    const p = el.play()
    if (p && typeof p.catch === 'function') p.catch(() => { /* autoplay blocked; user gesture pending */ })
  }, [stopAllNotes])

  const playCorrect = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
      ;[SFX_NOTES.C5, SFX_NOTES.E5, SFX_NOTES.G5, SFX_NOTES.C6].forEach((f, i) => {
        playNote(ctx, f, t + i * 0.08, 0.2, 'triangle', 0.22)
      })
  }, [getCtx, playNote])

  const playWrong = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    playNote(ctx, 220, t, 0.18, 'sawtooth', 0.22)
    playNote(ctx, 180, t + 0.12, 0.18, 'sawtooth', 0.22)
    playNote(ctx, 140, t + 0.24, 0.28, 'sawtooth', 0.22)
  }, [getCtx, playNote])

  const playWhoosh = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(80, t)
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.5)
    g.gain.setValueAtTime(0.18, t)
    g.gain.linearRampToValueAtTime(0, t + 0.55)
    osc.connect(g); g.connect(masterRef.current)
    osc.start(t); osc.stop(t + 0.6)
    activeNodesRef.current.push({ osc, gain: g })
  }, [getCtx])

  const playFanfare = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const seq = [SFX_NOTES.C5, SFX_NOTES.E5, SFX_NOTES.G5, SFX_NOTES.C6, SFX_NOTES.E6, SFX_NOTES.G5, SFX_NOTES.C6, SFX_NOTES.E6]
    seq.forEach((f, i) => playNote(ctx, f, t + i * 0.12, 0.25, 'triangle', 0.22))
  }, [getCtx, playNote])

  const playTick = useCallback(() => {
    const ctx = getCtx()
    playNote(ctx, 880, ctx.currentTime, 0.08, 'square', 0.18)
  }, [getCtx, playNote])

  useEffect(() => () => stopAllNotes(), [stopAllNotes])

  return useMemo(
    () => ({ playTrack, stopAllNotes, playCorrect, playWrong, playWhoosh, playFanfare, playTick }),
    [playTrack, stopAllNotes, playCorrect, playWrong, playWhoosh, playFanfare, playTick],
  )
}

// ============================================================================
// SMALL VISUAL HELPERS
// ============================================================================

function Equalizer({ active }) {
  return (
    <div className={`equalizer ${active ? 'eq-on' : ''}`} aria-hidden="true">
      {Array.from({ length: 24 }).map((_, i) => (
        <span key={i} style={{ animationDelay: `${(i % 8) * 0.07}s` }} />
      ))}
    </div>
  )
}

function ParticleField() {
  const shapes = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        id: i,
        type: ['triangle', 'hex', 'dot'][i % 3],
        left: Math.random() * 100,
        size: 18 + Math.random() * 60,
        dur: 26 + Math.random() * 30,
        delay: -Math.random() * 30,
        opacity: 0.06 + Math.random() * 0.14,
      })),
    [],
  )
  return (
    <div className="particles" aria-hidden="true">
      {shapes.map((s) => (
        <span
          key={s.id}
          className={`shape shape-${s.type}`}
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
            opacity: s.opacity,
          }}
        />
      ))}
      <div className="scanlines" />
    </div>
  )
}

function ConfettiBurst({ show }) {
  if (!show) return null
  const pieces = Array.from({ length: 32 })
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((_, i) => {
        const angle = (i / pieces.length) * 360
        const distance = 180 + Math.random() * 120
        const colors = ['#5ef0ff', '#ff4dd2', '#a78bfa', '#fde047', '#34d399']
        const color = colors[i % colors.length]
        return (
          <span
            key={i}
            style={{
              '--angle': `${angle}deg`,
              '--dist': `${distance}px`,
              '--color': color,
              '--delay': `${Math.random() * 0.15}s`,
            }}
          />
        )
      })}
    </div>
  )
}

function CountUp({ to, duration = 900 }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(to * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, duration])
  return <>{val}</>
}

// ============================================================================
// MAIN APP
// ============================================================================

// Phases: intro → countdown → playing → reviewing → transition → results
function App() {
  const [phase, setPhase] = useState('intro')
  const [roundIdx, setRoundIdx] = useState(0)
  const [questionIdx, setQuestionIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [perRound, setPerRound] = useState([[], [], []]) // booleans
  const [muted, setMuted] = useState(false)
  const [countdownN, setCountdownN] = useState(3)
  const [floatScore, setFloatScore] = useState(null)
  const [screenFx, setScreenFx] = useState(null) // 'correct' | 'wrong' | null

  const audio = useAudioEngine(muted)

  const currentRound = ROUNDS[roundIdx]
  const roundQuestions = QUESTIONS_BY_DIFFICULTY[currentRound.difficulty]
  const currentQ = roundQuestions[questionIdx]
  const totalCorrect = perRound.flat().filter(Boolean).length

  // Start track when entering 'playing' phase
  useEffect(() => {
    if (phase === 'playing' && currentQ) {
      audio.playTrack(currentQ.audioSrc)
    }
    return () => audio.stopAllNotes()
  }, [phase, currentQ, audio])

  // Countdown handler
  useEffect(() => {
    if (phase !== 'countdown') return
    setCountdownN(3)
    audio.playTick()
    const seq = [
      setTimeout(() => { setCountdownN(2); audio.playTick() }, 800),
      setTimeout(() => { setCountdownN(1); audio.playTick() }, 1600),
      setTimeout(() => { setCountdownN('GO'); audio.playWhoosh() }, 2400),
      setTimeout(() => setPhase('playing'), 3000),
    ]
    return () => seq.forEach(clearTimeout)
  }, [phase, audio])

  // Transition timing
  useEffect(() => {
    if (phase !== 'transition') return
    audio.playWhoosh()
    const t = setTimeout(() => setPhase('countdown'), 2400)
    return () => clearTimeout(t)
  }, [phase, audio])

  // Final fanfare
  useEffect(() => {
    if (phase === 'results') audio.playFanfare()
  }, [phase, audio])

  const startGame = useCallback(() => {
    setRoundIdx(0)
    setQuestionIdx(0)
    setSelected(null)
    setPerRound([[], [], []])
    setPhase('transition')
  }, [])

  const handleAnswer = useCallback((idx) => {
    if (selected !== null) return
    setSelected(idx)
    audio.stopAllNotes()
    const correct = idx === currentQ.correctIndex
    if (correct) {
      audio.playCorrect()
      setFloatScore('+1')
      setScreenFx('correct')
      setTimeout(() => setFloatScore(null), 1400)
    } else {
      audio.playWrong()
      setScreenFx('wrong')
    }
    setPerRound((prev) => {
      const next = prev.map((r) => [...r])
      next[roundIdx] = [...next[roundIdx], correct]
      return next
    })
    setTimeout(() => setScreenFx(null), 700)
    setTimeout(() => setPhase('reviewing'), 1500)
  }, [selected, currentQ, audio, roundIdx])

  const handleNext = useCallback(() => {
    const nextQIdx = questionIdx + 1
    const isLastQInRound = nextQIdx >= roundQuestions.length
    setSelected(null)
    if (!isLastQInRound) {
      setQuestionIdx(nextQIdx)
      setPhase('playing')
      return
    }
    const nextRound = roundIdx + 1
    if (nextRound >= ROUNDS.length) {
      setPhase('results')
    } else {
      setRoundIdx(nextRound)
      setQuestionIdx(0)
      setPhase('transition')
    }
  }, [questionIdx, roundQuestions.length, roundIdx])

  return (
    <div className={`app theme-${currentRound.color} ${screenFx ? `fx-${screenFx}` : ''}`}>
      <ParticleField />

      <MuteButton muted={muted} onToggle={() => setMuted((m) => !m)} />

      {phase === 'intro' && <IntroScreen onStart={startGame} />}

      {phase === 'transition' && (
        <RoundTransition round={currentRound} roundIdx={roundIdx} />
      )}

      {phase === 'countdown' && (
        <div className="countdown-screen">
          <div key={countdownN} className="countdown-number">{countdownN}</div>
        </div>
      )}

      {(phase === 'playing' || phase === 'reviewing') && currentQ && (
        <main className="game-stage">
          <Hud
            round={currentRound}
            questionIdx={questionIdx}
            totalQ={roundQuestions.length}
            score={totalCorrect}
            floatScore={floatScore}
          />

          <section className="play-area">
            <p className="prompt">Identify the soundtrack</p>
            <Equalizer active={phase === 'playing'} />

            <div className="choices">
              {currentQ.options.map((label, i) => {
                const isSelected = selected === i
                const isCorrect = i === currentQ.correctIndex
                const reveal = phase === 'reviewing'
                let stateClass = ''
                if (reveal && isCorrect) stateClass = 'choice-correct'
                else if (reveal && isSelected && !isCorrect) stateClass = 'choice-wrong'
                else if (isSelected) stateClass = 'choice-selected'
                return (
                  <button
                    key={i}
                    className={`choice ${stateClass}`}
                    style={{ animationDelay: `${i * 0.12}s` }}
                    onClick={() => handleAnswer(i)}
                    disabled={selected !== null}
                  >
                    <span className="choice-icon">🎮</span>
                    <span className="choice-label">{label}</span>
                    {reveal && isCorrect && <span className="choice-mark">✓</span>}
                    {reveal && isSelected && !isCorrect && <span className="choice-mark">✕</span>}
                  </button>
                )
              })}
            </div>

            <ConfettiBurst show={screenFx === 'correct'} />
          </section>

          {phase === 'reviewing' && (
            <>
              <InfoCard info={currentQ.info} />
              <LevelImpactPanel
                round={currentRound}
                games={roundQuestions}
                currentIndex={questionIdx}
                onNext={handleNext}
              />
            </>
          )}
        </main>
      )}

      {phase === 'results' && (
        <ResultsScreen
          score={totalCorrect}
          perRound={perRound}
          onRestart={startGame}
        />
      )}
    </div>
  )
}

// ============================================================================
// SCREENS / SECTIONS
// ============================================================================

function MuteButton({ muted, onToggle }) {
  return (
    <button
      className={`mute-btn ${muted ? 'is-muted' : ''}`}
      onClick={onToggle}
      aria-label={muted ? 'Unmute audio' : 'Mute audio'}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {!muted && <path d="M16 7.5a5 5 0 0 1 0 9M19 4.5a9 9 0 0 1 0 15" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />}
        {muted && <path d="M17 9l5 6m0-6l-5 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />}
      </svg>
    </button>
  )
}

function IntroScreen({ onStart }) {
  return (
    <div className="intro-screen fade-in">
      <div className="intro-badge">QUIZ • SOUND EDITION</div>
      <h1 className="intro-title">
        <span className="grad-text">GUESS THE GAME</span>
        <small>BY SOUND</small>
      </h1>
      <p className="intro-sub">
        Nine tracks. Three rounds. One legendary score.<br />
        Can you name the game from its theme alone?
      </p>
      {/* <button className="cta-btn" onClick={onStart}>
        <span>▶</span> PRESS START
      </button> */}
      <button className="cta-btn" onClick={onStart}>
        <span className="play-icon"></span>
        PRESS START
      </button>
      <div className="intro-meta">
        <span>🎮 9 QUESTIONS</span>
        <span>•</span>
        <span>⚡ 3 ROUNDS</span>
        <span>•</span>
        <span>🏆 RANK YOURSELF</span>
      </div>
      <p className="intro-credit">
        Developed By <span>Oussama Roui</span> &amp; <span>Amine Ait Ahmad</span> • High Tech School
      </p>
    </div>
  )
}

function RoundTransition({ round, roundIdx }) {
  return (
    <div className="transition-screen">
      <div className="transition-shock" />
      <div className="transition-content">
        <div className="transition-num">ROUND {roundIdx + 1}</div>
        <div className="transition-difficulty">{round.label}</div>
        <div className="transition-name">{round.name}</div>
        <p className="transition-tagline">{round.tagline}</p>
      </div>
    </div>
  )
}

function Hud({ round, questionIdx, totalQ, score, floatScore }) {
  return (
    <header className="hud">
      <div className={`hud-badge hud-${round.color}`}>
        <span className="hud-badge-dot" />
        {round.label}
      </div>
      <div className="hud-progress">
        {Array.from({ length: totalQ }).map((_, i) => (
          <span
            key={i}
            className={`pip ${i < questionIdx ? 'pip-done' : ''} ${i === questionIdx ? 'pip-current' : ''}`}
          />
        ))}
        <span className="hud-progress-text">{Math.min(questionIdx + 1, totalQ)} / {totalQ}</span>
      </div>
      <div className="hud-score">
        <span className="score-icon">★</span>
        <span className="score-val">{score}</span>
        {floatScore && <span className="score-float">{floatScore}</span>}
      </div>
    </header>
  )
}

function InfoCard({ info }) {
  return (
    <aside className="info-card slide-up">
      <div className="info-sheen" />
      <div className="info-header">
        <span className="info-icon">{info.icon}</span>
        <div>
          <h2 className="info-title">{info.title}</h2>
          <p className="info-year">{info.year}</p>
        </div>
      </div>
      <p className="info-desc">{info.description}</p>
      <div className="info-grid">
        <div className="info-col">
          <h3 className="info-h3 info-h3-pro">Strengths</h3>
          <ul>
            {info.pros.map((p, i) => (
              <li key={i}><span className="bullet bullet-pro">✓</span>{p}</li>
            ))}
          </ul>
        </div>
        <div className="info-col">
          <h3 className="info-h3 info-h3-con">Weaknesses</h3>
          <ul>
            {info.cons.map((c, i) => (
              <li key={i}><span className="bullet bullet-con">✕</span>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}

function LevelImpactPanel({ round, games, currentIndex, onNext }) {
  return (
    <aside className="impact-panel slide-up">
      <div className="impact-header">
        <span className={`impact-eyebrow impact-${round.color}`}>{round.label}</span>
        <h2 className="impact-title">Impact on the Player</h2>
        <p className="impact-sub">How each game in this level can affect you — for better or worse.</p>
      </div>
      <ul className="impact-list">
        {games.map((g, i) => {
          const isCurrent = i === currentIndex
          const isLocked = i > currentIndex
          const classes = [
            'impact-item',
            isCurrent && 'impact-item-current',
            isLocked && 'impact-item-locked',
          ].filter(Boolean).join(' ')
          return (
            <li key={g.id} className={classes} aria-hidden={isLocked || undefined}>
              <div className="impact-game">
                <span className="impact-icon">{isLocked ? '🔒' : g.info.icon}</span>
                <div className="impact-game-meta">
                  <span className="impact-name">{isLocked ? '???' : g.info.title}</span>
                  {isCurrent && <span className="impact-chip">THIS ROUND</span>}
                  {isLocked && <span className="impact-chip impact-chip-locked">LOCKED</span>}
                </div>
              </div>
              <div className="impact-rows">
                <p className="impact-row impact-row-pos">
                  <span className="bullet bullet-pro">✓</span>
                  <span>{g.impact.positive}</span>
                </p>
                <p className="impact-row impact-row-neg">
                  <span className="bullet bullet-con">✕</span>
                  <span>{g.impact.negative}</span>
                </p>
              </div>
            </li>
          )
        })}
      </ul>
      <button className="next-btn" onClick={onNext}>
        CONTINUE <span>→</span>
      </button>
    </aside>
  )
}

function ResultsScreen({ score, perRound, onRestart }) {
  const rank = (() => {
    if (score === 9) return { title: 'Gaming Legend', icon: '🎮', tier: 'legend' }
    if (score >= 7) return { title: 'Sound Master', icon: '🎵', tier: 'master' }
    if (score >= 4) return { title: 'Casual Gamer', icon: '🕹️', tier: 'casual' }
    return { title: 'Sound Novice', icon: '🔇', tier: 'novice' }
  })()

  return (
    <div className="results-screen fade-in">
      <div className={`results-rank rank-${rank.tier}`}>
        <div className="rank-icon">{rank.icon}</div>
        <h1 className="rank-title">{rank.title}</h1>
        {rank.tier === 'novice' && <p className="rank-sub">Try Again!</p>}
      </div>

      <div className="big-score">
        <div className="big-score-num"><CountUp to={score} /></div>
        <div className="big-score-den">/ 9 CORRECT</div>
      </div>

      <div className="round-summary">
        {ROUNDS.map((r, i) => (
          <div key={i} className={`summary-row sum-${r.color}`}>
            <div className="summary-name">
              <span className="summary-label">R{i + 1}</span>
              {r.name}
            </div>
            <div className="summary-marks">
              {perRound[i].map((ok, j) => (
                <span key={j} className={ok ? 'mark-ok' : 'mark-no'}>
                  {ok ? '✓' : '✕'}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button className="cta-btn cta-restart" onClick={onRestart}>
        <span>↻</span> PLAY AGAIN
      </button>
    </div>
  )
}

export default App
