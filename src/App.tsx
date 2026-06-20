import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense, useState } from 'react';
import { Player } from './components/Player';
import { Level } from './components/Level';

export default function App() {
  const [started, setStarted] = useState(false);

  return (
    <div className="w-full h-screen bg-black relative select-none">
      {/* UI Overlay */}
      {!started && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 text-white font-sans">
          <h1 className="text-6xl font-bold tracking-tighter mb-4 text-orange-500">VECTOR 3D</h1>
          <p className="text-xl mb-8 opacity-80 text-center max-w-md">
            Z, Q, S, D pour se déplacer<br/>
            Espace pour Sauter<br/>
            Maj pendant la course pour Glisser<br/><br/>
            Atteignez la fin du parcours. Ne tombez pas.
          </p>
          <button 
            className="px-8 py-3 bg-white text-black font-medium text-lg uppercase tracking-wider hover:bg-orange-500 hover:text-white transition-colors"
            onClick={() => setStarted(true)}
          >
            Cliquez pour Commencer
          </button>
        </div>
      )}

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white/50 rounded-full -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none mix-blend-difference" />

      {/* 3D Scene */}
      {started && (
        <Canvas shadows camera={{ fov: 75 }}>
          <color attach="background" args={['#d0e0e3']} />
          <fog attach="fog" args={['#d0e0e3', 20, 150]} />
          <Suspense fallback={null}>
            <ambientLight intensity={0.6} />
            <directionalLight
              castShadow
              position={[20, 40, 20]}
              intensity={2}
              shadow-mapSize={[2048, 2048]}
              shadow-camera-near={1}
              shadow-camera-far={100}
              shadow-camera-top={40}
              shadow-camera-right={40}
              shadow-camera-bottom={-40}
              shadow-camera-left={-40}
              shadow-bias={-0.0001}
            />
            
            <Physics gravity={[0, -15, 0]}>
              <Player />
              <Level />
            </Physics>
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
