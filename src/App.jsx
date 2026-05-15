import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

// ============================================================================
// GAME DATA — 9 questions across 3 rounds. Melodies are simple 8-bit
// approximations played via Web Audio. Each note is [frequency, durationSec].
// A frequency of 0 = rest.
// ============================================================================

const N = {
  // Octave 4
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23,
  Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
  // Octave 5
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46,
  Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
  // Octave 6
  C6: 1046.50, D6: 1174.66, E6: 1318.51,
  // Low
  A3: 220.00, B3: 246.94, G3: 196.00, E3: 164.81, D3: 146.83, C3: 130.81,
  REST: 0,
}

const Q = (s) => 0.18 * s // beat helper

const QUESTIONS = [
  // ───── ROUND 1 — BEGINNER ─────
  {
    id: 'mario',
    difficulty: 'beginner',
    waveType: 'square',
    melody: [
      [N.E5, Q(1)], [N.E5, Q(1)], [N.REST, Q(1)], [N.E5, Q(1)],
      [N.REST, Q(1)], [N.C5, Q(1)], [N.E5, Q(1)], [N.REST, Q(1)],
      [N.G5, Q(2)], [N.REST, Q(2)], [N.G4, Q(2)], [N.REST, Q(2)],
      [N.C5, Q(2)], [N.REST, Q(1)], [N.G4, Q(2)], [N.REST, Q(1)],
      [N.E4, Q(2)], [N.REST, Q(1)], [N.A4, Q(1)], [N.B4, Q(1)],
      [N.As4, Q(1)], [N.A4, Q(2)],
    ],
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
  },
  {
    id: 'tetris',
    difficulty: 'beginner',
    waveType: 'square',
    melody: [
      [N.E5, Q(2)], [N.B4, Q(1)], [N.C5, Q(1)], [N.D5, Q(2)],
      [N.C5, Q(1)], [N.B4, Q(1)], [N.A4, Q(2)], [N.A4, Q(1)],
      [N.C5, Q(1)], [N.E5, Q(2)], [N.D5, Q(1)], [N.C5, Q(1)],
      [N.B4, Q(3)], [N.C5, Q(1)], [N.D5, Q(2)], [N.E5, Q(2)],
      [N.C5, Q(2)], [N.A4, Q(2)], [N.A4, Q(2)], [N.REST, Q(2)],
    ],
    options: ['Pac-Man', 'Tetris', 'Donkey Kong'],
    correctIndex: 1,
    info: {
      title: 'Tetris',
      year: '1984 • Alexey Pajitnov',
      icon: '🟦',
      description: 'A puzzle of falling tetrominoes from Soviet computer scientist Alexey Pajitnov — pure, perfect game design.',
      pros: ['Instantly learnable, infinitely deep', 'Hypnotic Korobeiniki theme', 'Works on literally any platform'],
      cons: ['Eventually mathematically unwinnable', 'Can induce the "Tetris effect"', 'Story? What story.'],
    },
  },
  {
    id: 'zelda',
    difficulty: 'beginner',
    waveType: 'triangle',
    melody: [
      [N.A4, Q(3)], [N.D5, Q(1)], [N.A4, Q(3)], [N.D5, Q(1)],
      [N.A4, Q(1)], [N.D5, Q(1)], [N.E5, Q(1)], [N.F5, Q(1)],
      [N.G5, Q(3)], [N.A5, Q(1)], [N.G5, Q(2)], [N.E5, Q(1)],
      [N.D5, Q(1)], [N.E5, Q(2)], [N.D5, Q(2)],
    ],
    options: ['The Legend of Zelda', 'Final Fantasy', 'Castlevania'],
    correctIndex: 0,
    info: {
      title: 'The Legend of Zelda',
      year: '1986 • Nintendo',
      icon: '⚔️',
      description: "Link's first adventure across Hyrule established open-world exploration in console gaming and gave us one of music's most enduring fanfares.",
      pros: ['Pioneered the action-adventure genre', 'Soaring, heroic main theme', 'Real sense of discovery'],
      cons: ['Dungeons can be cryptic without a guide', 'Combat feels stiff today', 'Sparse narrative'],
    },
  },
  // ───── ROUND 2 — INTERMEDIATE ─────
  {
    id: 'undertale',
    difficulty: 'intermediate',
    waveType: 'sawtooth',
    melody: [
      [N.D4, Q(1)], [N.D4, Q(1)], [N.D5, Q(2)], [N.A4, Q(2)],
      [N.REST, Q(1)], [N.Gs4, Q(2)], [N.REST, Q(1)], [N.G4, Q(2)],
      [N.F4, Q(2)], [N.D4, Q(1)], [N.F4, Q(1)], [N.G4, Q(1)],
      [N.C4, Q(1)], [N.C4, Q(1)], [N.D5, Q(2)], [N.A4, Q(2)],
      [N.REST, Q(1)], [N.Gs4, Q(2)], [N.G4, Q(2)], [N.F4, Q(2)],
      [N.D4, Q(1)], [N.F4, Q(1)], [N.G4, Q(1)],
    ],
    options: ['Hollow Knight', 'Undertale', 'Cuphead'],
    correctIndex: 1,
    info: {
      title: 'Undertale',
      year: '2015 • Toby Fox',
      icon: '❤️',
      description: 'A subversive RPG where you can befriend every monster instead of killing them — and the game remembers.',
      pros: ['Genre-bending bullet-hell combat', 'Iconic, meme-defining soundtrack', 'Multiple endings with real weight'],
      cons: ['Pixel art may put some off', 'Pacifist run requires patience', 'Massive fandom can spoil discovery'],
    },
  },
  {
    id: 'hollowknight',
    difficulty: 'intermediate',
    waveType: 'triangle',
    melody: [
      [N.A4, Q(3)], [N.C5, Q(1)], [N.E5, Q(2)], [N.A5, Q(2)],
      [N.G5, Q(2)], [N.E5, Q(2)], [N.C5, Q(2)], [N.A4, Q(2)],
      [N.D5, Q(3)], [N.F5, Q(1)], [N.A5, Q(2)], [N.G5, Q(2)],
      [N.E5, Q(2)], [N.D5, Q(2)], [N.C5, Q(4)],
    ],
    options: ['Stardew Valley', 'Ori and the Blind Forest', 'Hollow Knight'],
    correctIndex: 2,
    info: {
      title: 'Hollow Knight',
      year: '2017 • Team Cherry',
      icon: '🦋',
      description: 'A hauntingly beautiful 2D metroidvania set in the ruins of the bug kingdom of Hallownest.',
      pros: ['Gorgeous hand-drawn art', 'Tight, punishing combat', 'Vast interconnected world'],
      cons: ['Sparse map and signposting', 'Difficulty spikes hard at endgame', 'Silksong wait has been... long'],
    },
  },
  {
    id: 'celeste',
    difficulty: 'intermediate',
    waveType: 'sine',
    melody: [
      [N.E5, Q(1)], [N.G5, Q(1)], [N.B5, Q(2)], [N.A5, Q(1)],
      [N.G5, Q(1)], [N.E5, Q(2)], [N.D5, Q(1)], [N.E5, Q(1)],
      [N.G5, Q(2)], [N.B5, Q(2)], [N.C6, Q(1)], [N.B5, Q(1)],
      [N.G5, Q(2)], [N.A5, Q(2)], [N.E5, Q(3)],
    ],
    options: ['Celeste', 'Spiritfarer', 'Gris'],
    correctIndex: 0,
    info: {
      title: 'Celeste',
      year: '2018 • Maddy Makes Games',
      icon: '🏔️',
      description: 'A precision platformer about climbing a mountain — and confronting your own anxiety along the way.',
      pros: ['Razor-tight controls', 'Genuinely moving narrative', 'Best-in-class assist mode'],
      cons: ['Brutally difficult B-sides', 'Story can feel heavy-handed', 'Short main campaign'],
    },
  },
  // ───── ROUND 3 — HARD ─────
  {
    id: 'hades',
    difficulty: 'hard',
    waveType: 'sawtooth',
    melody: [
      [N.D4, Q(1)], [N.A4, Q(1)], [N.F5, Q(2)], [N.E5, Q(1)],
      [N.D5, Q(1)], [N.A4, Q(2)], [N.F4, Q(1)], [N.A4, Q(1)],
      [N.D5, Q(2)], [N.C5, Q(1)], [N.As4, Q(1)], [N.A4, Q(2)],
      [N.G4, Q(2)], [N.F4, Q(2)], [N.E4, Q(2)], [N.D4, Q(4)],
    ],
    options: ['Hades', 'Dead Cells', 'Returnal'],
    correctIndex: 0,
    info: {
      title: 'Hades',
      year: '2020 • Supergiant Games',
      icon: '🔥',
      description: "Zagreus's roguelike rebellion against his father — every death advances the story. Greek myth has never sounded this good.",
      pros: ['Story progresses through failure', 'Stunning art direction', 'Voice acting and music are S-tier'],
      cons: ['Combat loop can wear thin', 'Story locks behind many runs', 'Late-game grind for true ending'],
    },
  },
  {
    id: 'outerwilds',
    difficulty: 'hard',
    waveType: 'sine',
    melody: [
      [N.C4, Q(2)], [N.E4, Q(2)], [N.G4, Q(2)], [N.C5, Q(2)],
      [N.B4, Q(2)], [N.G4, Q(2)], [N.E4, Q(2)], [N.C4, Q(2)],
      [N.D4, Q(2)], [N.F4, Q(2)], [N.A4, Q(2)], [N.D5, Q(2)],
      [N.C5, Q(3)], [N.A4, Q(1)], [N.G4, Q(4)],
    ],
    options: ['No Man\'s Sky', 'Outer Wilds', 'Subnautica'],
    correctIndex: 1,
    info: {
      title: 'Outer Wilds',
      year: '2019 • Mobius Digital',
      icon: '🪐',
      description: 'A 22-minute solar system stuck in a time loop, and a banjo. One of the most singular games ever made.',
      pros: ['Knowledge is the only progression', 'Wistful campfire-folk soundtrack', 'Unforgettable ending'],
      cons: ['You can only experience it fresh once', 'Pilots may suffer motion sickness', 'Hands-off design loses some players'],
    },
  },
  {
    id: 'journey',
    difficulty: 'hard',
    waveType: 'sine',
    melody: [
      [N.A4, Q(3)], [N.C5, Q(1)], [N.E5, Q(2)], [N.A5, Q(2)],
      [N.G5, Q(2)], [N.E5, Q(2)], [N.D5, Q(2)], [N.C5, Q(2)],
      [N.B4, Q(2)], [N.A4, Q(4)], [N.G4, Q(2)], [N.A4, Q(4)],
    ],
    options: ['Abzû', 'Journey', 'Sky: Children of the Light'],
    correctIndex: 1,
    info: {
      title: 'Journey',
      year: '2012 • thatgamecompany',
      icon: '🏜️',
      description: 'A wordless pilgrimage through sun-baked dunes to a distant mountain, with a single anonymous companion.',
      pros: ['Austin Wintory\'s Grammy-nominated score', 'Two-hour emotional masterpiece', 'Anonymous co-op done right'],
      cons: ['Very short for the price', 'No replayability beyond mood', 'Limited interactivity by design'],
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
// AUDIO ENGINE — synthesizes melodies and sound effects via Web Audio API.
// ============================================================================

function useAudioEngine(muted) {
  const ctxRef = useRef(null)
  const masterRef = useRef(null)
  const activeNodesRef = useRef([])
  const loopTimerRef = useRef(null)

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
    if (masterRef.current) {
      masterRef.current.gain.value = muted ? 0 : 0.35
    }
  }, [muted])

  const stopAllNotes = useCallback(() => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current)
      loopTimerRef.current = null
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

  const playMelody = useCallback((melody, waveType = 'square') => {
    stopAllNotes()
    const ctx = getCtx()
    const playOnce = () => {
      let t = ctx.currentTime + 0.05
      melody.forEach(([freq, dur]) => {
        playNote(ctx, freq, t, dur, waveType, 0.16)
        t += dur
      })
      const total = melody.reduce((s, [, d]) => s + d, 0)
      loopTimerRef.current = setTimeout(playOnce, total * 1000 + 200)
    }
    playOnce()
  }, [getCtx, playNote, stopAllNotes])

  const playCorrect = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
      ;[N.C5, N.E5, N.G5, N.C6].forEach((f, i) => {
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
    const seq = [N.C5, N.E5, N.G5, N.C6, N.E6, N.G5, N.C6, N.E6]
    seq.forEach((f, i) => playNote(ctx, f, t + i * 0.12, 0.25, 'triangle', 0.22))
  }, [getCtx, playNote])

  const playTick = useCallback(() => {
    const ctx = getCtx()
    playNote(ctx, 880, ctx.currentTime, 0.08, 'square', 0.18)
  }, [getCtx, playNote])

  useEffect(() => () => stopAllNotes(), [stopAllNotes])

  return useMemo(
    () => ({ playMelody, stopAllNotes, playCorrect, playWrong, playWhoosh, playFanfare, playTick }),
    [playMelody, stopAllNotes, playCorrect, playWrong, playWhoosh, playFanfare, playTick],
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

  // Start melody when entering 'playing' phase
  useEffect(() => {
    if (phase === 'playing' && currentQ) {
      audio.playMelody(currentQ.melody, currentQ.waveType)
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
            <InfoCard info={currentQ.info} onNext={handleNext} />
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

function InfoCard({ info, onNext }) {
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
