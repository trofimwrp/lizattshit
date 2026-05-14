import { useState } from 'react'
import LandingScreen from './components/LandingScreen'
import HeartScene from './components/HeartScene'

export default function App() {
  const [scene, setScene] = useState('landing')

  return (
    <>
      <div className="scanline" />
      {scene === 'landing'
        ? <LandingScreen onDecrypt={() => setScene('heart')} />
        : <HeartScene />
      }
    </>
  )
}
