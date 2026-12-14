import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import RoomScene from './RoomScene.jsx'

export default function RoomCanvas({ timeRef, onOpen, onPet, onReady }) {
  const dpr = typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : [1, 1.5]
  return (
    <Canvas
      flat
      shadows
      dpr={dpr}
      gl={{ powerPreference: 'high-performance', antialias: true }}
      onCreated={onReady}
      aria-label="Interactive 3D portfolio room"
    >
      <Suspense fallback={null}>
        <RoomScene timeRef={timeRef} onOpen={onOpen} onPet={onPet} />
      </Suspense>
    </Canvas>
  )
}
