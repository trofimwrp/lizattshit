import { useState, useEffect } from 'react'

const PHRASES = [
  'я люблю тебя лиза',
  'люблю тебя',
  'я люблю тебя',
  'лиза ♥',
  'я люблю тебя лиза',
  'я люблю тебя',
  'люблю',
]

// Depth colors — bright center, dim edges
const BRIGHT = ['#ff4d6d', '#ff6b81', '#ff8fa3']
const DIM    = ['#a4133c', '#800020', '#6b0018']

// Heart: (x²+y²−1)³ − x²y³ ≤ 0
// x in [-1.15, 1.15], y in [-1.06, 1.22]
const SCALE  = 130
const X_HALF = 1.15
const Y_BOT  = -1.06
const Y_TOP  = 1.22
const CW = Math.ceil(X_HALF * 2 * SCALE)          // ~299px
const CH = Math.ceil((Y_TOP - Y_BOT) * SCALE)     // ~295px

function inside(x, y) {
  return Math.pow(x * x + y * y - 1, 3) - x * x * Math.pow(y, 3) <= 0.004
}

// Deterministic seeded random
function rng32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildItems() {
  const COLS = 36
  const ROWS = 32
  const rand = rng32(42)
  const items = []

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const xBase = -X_HALF + (c / (COLS - 1)) * X_HALF * 2
      const yBase = Y_BOT  + (r / (ROWS - 1)) * (Y_TOP - Y_BOT)
      // small jitter so it doesn't look like a rigid grid
      const jx = (rand() - 0.5) * (X_HALF * 2 / COLS) * 0.38
      const jy = (rand() - 0.5) * ((Y_TOP - Y_BOT) / ROWS) * 0.38
      const x = xBase + jx
      const y = yBase + jy

      if (!inside(x, y)) continue

      // map to container pixels: y flipped (screen y goes down)
      const sx = CW / 2 + x * SCALE
      const sy = (Y_TOP - y) * SCALE

      const delay    = rand() * 4400
      const phrase   = PHRASES[Math.floor(rand() * PHRASES.length)]
      const dist     = Math.sqrt(x * x + y * y)
      const colors   = (dist < 0.65 || rand() > 0.45) ? BRIGHT : DIM
      const color    = colors[Math.floor(rand() * colors.length)]
      const fontSize = 8 + rand() * 3.5
      const rotate   = (rand() - 0.5) * 22

      items.push({ sx, sy, delay, phrase, color, fontSize, rotate })
    }
  }
  return items
}

const ITEMS = buildItems()
const TOTAL = ITEMS.length

export default function HeartScene() {
  const [count, setCount]           = useState(0)
  const [pulsing, setPulsing]       = useState(false)
  const [showMessage, setShowMessage] = useState(false)

  useEffect(() => {
    const timers = ITEMS.map(({ delay }) =>
      setTimeout(() => setCount(c => c + 1), delay + 80)
    )
    const t1 = setTimeout(() => setPulsing(true),    4600)
    const t2 = setTimeout(() => setShowMessage(true), 5300)
    return () => { timers.forEach(clearTimeout); clearTimeout(t1); clearTimeout(t2) }
  }, [])

  return (
    <div style={{
      width: '100%',
      height: '100dvh',
      background: '#090505',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Warm radial glow behind the heart */}
      <div style={{
        position: 'absolute',
        width: CW,
        height: CH,
        background: 'radial-gradient(ellipse 72% 68% at 50% 46%, rgba(100,12,12,0.6) 0%, rgba(50,5,5,0.3) 55%, transparent 100%)',
        pointerEvents: 'none',
        borderRadius: '50%',
      }} />

      {/* Heart container — fixed pixel size, centered */}
      <div
        className={pulsing ? 'heartbeat' : ''}
        style={{ position: 'relative', width: CW, height: CH, flexShrink: 0 }}
      >
        {ITEMS.map(({ sx, sy, delay, phrase, color, fontSize, rotate }, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: sx,
              top: sy,
              transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
              fontFamily: 'var(--font-mono)',
              fontSize,
              color,
              textShadow: `0 0 7px ${color}99, 0 0 14px ${color}44`,
              opacity: 0,
              whiteSpace: 'nowrap',
              userSelect: 'none',
              pointerEvents: 'none',
              animation: 'fade-in 0.55s ease forwards',
              animationDelay: `${delay}ms`,
            }}
          >
            {phrase}
          </span>
        ))}

        {/* Centre message */}
        {showMessage && (
          <div className="fade-in" style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
          }}>
            <p style={{
              fontFamily: 'var(--font-display)',
              fontSize: 24,
              fontWeight: 700,
              color: 'white',
              textShadow: '0 0 28px rgba(255,255,255,0.45)',
              letterSpacing: '-0.02em',
              textAlign: 'center',
            }}>
              огромный пенис
            </p>
          </div>
        )}
      </div>

      {/* Decryption counter */}
      <div style={{
        marginTop: 20,
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        color: '#ff4d6d',
        opacity: 0.65,
        letterSpacing: '0.07em',
      }}>
        {count < TOTAL
          ? `> Расшифровано: ${count}/${TOTAL}`
          : '> Передача завершена ♥'}
      </div>
    </div>
  )
}
