import { useState, useEffect } from 'react'

const LINES = [
  'Дёргаем за ниточки',
  '> Щекочем подмышечки',
  '> Облизываем пальчики',
  '> Елизовета',
  '> только сегодня',
  '> специально для вас',
  '> найденный зашифрованный',
  '> файл !!!'
]

export default function LandingScreen({ onDecrypt }) {
  const [visibleLines, setVisibleLines] = useState([])
  const [showButton, setShowButton]     = useState(false)
  const [typedChars, setTypedChars]     = useState(0)
  const [lineIndex, setLineIndex]       = useState(0)

  useEffect(() => {
    if (lineIndex >= LINES.length) {
      const t = setTimeout(() => setShowButton(true), 400)
      return () => clearTimeout(t)
    }

    const line = LINES[lineIndex]
    let idx = 0
    const iv = setInterval(() => {
      idx++
      setTypedChars(idx)
      if (idx >= line.length) {
        clearInterval(iv)
        setVisibleLines(prev => [...prev, line])
        setTypedChars(0)
        const pause = setTimeout(() => setLineIndex(i => i + 1), 320)
        return () => clearTimeout(pause)
      }
    }, 26)

    return () => clearInterval(iv)
  }, [lineIndex])

  const currentTyping = lineIndex < LINES.length
    ? LINES[lineIndex].slice(0, typedChars)
    : null

  return (
    <div
      style={{
        width: '100%',
        height: '100dvh',
        background: '#090505',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 28px',
        gap: '32px',
      }}
      onClick={showButton ? onDecrypt : undefined}
    >
      {/* Terminal output */}
      <div style={{ width: '100%', maxWidth: 360 }}>
        {visibleLines.map((line, i) => (
          <p key={i} style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            color: '#ff4d6d',
            lineHeight: '1.85',
            opacity: 0.9,
          }}>
            {line}
          </p>
        ))}
        {currentTyping !== null && (
          <p className="terminal-cursor" style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            color: '#ff4d6d',
            lineHeight: '1.85',
          }}>
            {currentTyping}
          </p>
        )}
      </div>

      {/* CTA */}
      {showButton && (
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <button
            className="decrypt-btn"
            onClick={e => { e.stopPropagation(); onDecrypt() }}
          >
            🔒&nbsp;&nbsp;ПОКАЗАТЬ
          </button>
          <p style={{
            marginTop: 14,
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'rgba(255,255,255,0.3)',
            letterSpacing: '0.04em',
          }}>
            (Жми)
          </p>
        </div>
      )}
    </div>
  )
}
