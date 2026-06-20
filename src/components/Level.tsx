import { RigidBody } from '@react-three/rapier';

export function Level() {
  return (
    <group>
      {/* Start Area */}
      <RigidBody type="fixed" position={[0, -0.5, 5]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[20, 1, 10]} />
          <meshStandardMaterial color="#e0e0e0" roughness={0.8} />
        </mesh>
      </RigidBody>
      
      {/* Path 1 */}
      <RigidBody type="fixed" position={[0, -0.5, -10]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[10, 1, 20]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* Basic Jump Obstacle */}
      <RigidBody type="fixed" position={[0, 0.5, -10]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[10, 1, 1]} />
          <meshStandardMaterial color="#ff4000" roughness={0.4} />
        </mesh>
      </RigidBody>

      {/* Gap 1 */}
      {/* Gap from Z=-20 to Z=-25 */}
      <RigidBody type="fixed" position={[0, -0.5, -35]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[10, 1, 20]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* Slide Under Obstacle */}
      <RigidBody type="fixed" position={[0, 2.0, -35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[10, 2.5, 2]} />
          <meshStandardMaterial color="#ff4000" roughness={0.4} />
        </mesh>
      </RigidBody>

      {/* Long Gap needing slide jump */}
      <RigidBody type="fixed" position={[0, -0.5, -60]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[10, 1, 10]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* Wall Run / Side Platforms */}
      <RigidBody type="fixed" position={[-4, -0.5, -75]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[2, 1, 20]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
        </mesh>
      </RigidBody>
      
      <RigidBody type="fixed" position={[4, 1.5, -95]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[2, 1, 20]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* Finish Area */}
      <RigidBody type="fixed" position={[0, -0.5, -120]} friction={2}>
        <mesh receiveShadow>
          <boxGeometry args={[20, 1, 20]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
        </mesh>
        {/* Checkered flag aesthetic */}
        <mesh position={[0, 0.51, 0]}>
           <planeGeometry args={[10, 10]} />
           <meshBasicMaterial color="#00ff40" transparent opacity={0.3} />
        </mesh>
      </RigidBody>

      {/* Scenery Pillars */}
      {Array.from({ length: 20 }).map((_, i) => (
        <RigidBody key={i} type="fixed" position={[Math.random() < 0.5 ? -15 : 15, 5, -i * 10]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2, 20, 2]} />
            <meshStandardMaterial color="#cccccc" />
          </mesh>
        </RigidBody>
      ))}

      {/* Pit / Death floor */}
      <RigidBody type="fixed" position={[0, -5, -60]}>
        <mesh receiveShadow>
          <boxGeometry args={[100, 1, 200]} />
          <meshStandardMaterial color="#111111" />
        </mesh>
      </RigidBody>
    </group>
  );
}
