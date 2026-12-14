import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Hud from './HudOverlay.jsx'
import { TOAST_LINES, nowHours } from './portfolioData.js'

const RoomCanvas = lazy(() => import('./RoomCanvas.jsx'))

export default function App() {
  const timeRef = useRef(nowHours()) // read every frame by the scene, so scrubbing never re-renders React
  const [playing, setPlaying] = useState(false)
  const [modal, setModal] = useState(null)
  const [pets, setPets] = useState(0)
  const [toast, setToast] = useState(null)
  const [sceneReady, setSceneReady] = useState(false)
  const [splashVisible, setSplashVisible] = useState(true)
  const petCount = useRef(0)
  const timer = useRef()

  const onOpen = useCallback((id) => setModal(id), [])
  useEffect(() => {
    document.body.dataset.appMounted = 'true'
    return () => { delete document.body.dataset.appMounted }
  }, [])
  useEffect(() => {
    if (!sceneReady) return undefined
    const id = setTimeout(() => setSplashVisible(false), 450)
    return () => clearTimeout(id)
  }, [sceneReady])
  const onPet = useCallback(() => {
    const count = ++petCount.current
    setPets(count)
    setToast({ id: Date.now(), msg: count === 10 ? 'Best Friend unlocked! ♡' : count === 5 ? 'Five pats! Happy 360° spin!' : TOAST_LINES[Math.floor(Math.random() * TOAST_LINES.length)] })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2200)
  }, [])

  return (
    <div className="app">
      <Suspense fallback={null}>
        <RoomCanvas timeRef={timeRef} onOpen={onOpen} onPet={onPet} onReady={() => setSceneReady(true)} />
      </Suspense>
      {splashVisible && <div className={'loading-splash' + (sceneReady ? ' loading-splash-out' : '')} role="status" aria-live="polite" aria-hidden={sceneReady}>
        <span className="loading-sparkle" aria-hidden="true">✿</span>
        <strong>Samriddhi Chandra</strong>
        <span>Preparing your cozy room…</span>
      </div>}
      <Hud timeRef={timeRef} playing={playing} setPlaying={setPlaying} modal={modal} setModal={setModal} toast={toast} pets={pets} />
    </div>
  )
}
