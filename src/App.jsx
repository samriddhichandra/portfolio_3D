import { Suspense, useCallback, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import RoomScene from './RoomScene.jsx'
import Hud from './HudOverlay.jsx'
import { TOAST_LINES, nowHours } from './portfolioData.js'

export default function App() {
  const timeRef = useRef(nowHours()) // read every frame by the scene, so scrubbing never re-renders React
  const [playing, setPlaying] = useState(false)
  const [modal, setModal] = useState(null)
  const [pets, setPets] = useState(0)
  const [toast, setToast] = useState(null)
  const petCount = useRef(0)
  const timer = useRef()

  const onOpen = useCallback((id) => setModal(id), [])
  const onPet = useCallback(() => {
    const count = ++petCount.current
    setPets(count)
    setToast({ id: Date.now(), msg: count === 10 ? 'Best Friend unlocked! ♡' : count === 5 ? 'Five pats! Happy 360° spin!' : TOAST_LINES[Math.floor(Math.random() * TOAST_LINES.length)] })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2200)
  }, [])

  return (
    <div className="app">
      <Canvas flat shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <RoomScene timeRef={timeRef} onOpen={onOpen} onPet={onPet} />
        </Suspense>
      </Canvas>
      <Hud timeRef={timeRef} playing={playing} setPlaying={setPlaying} modal={modal} setModal={setModal} toast={toast} pets={pets} />
    </div>
  )
}
