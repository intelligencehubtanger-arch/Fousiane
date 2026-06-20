import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, useRapier } from '@react-three/rapier';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { useKeyboard } from '../hooks/useKeyboard';
import { PointerLockControls } from '@react-three/drei';

const SPEED = 7;
const SLIDE_SPEED_MULTIPLIER = 1.8;
const JUMP_FORCE = 8;
const GRAVITY_MULTIPLIER = 1.5;

export function Player() {
  const { camera } = useThree();
  const rigidBodyRef = useRef<any>(null);
  const keys = useKeyboard();
  const { rapier, world } = useRapier();

  const [isSliding, setIsSliding] = useState(false);
  const slideTimer = useRef(0);
  const slideCooldown = useRef(0);
  const isGrounded = useRef(false);
  const currentSpeed = useRef(SPEED);

  const direction = new THREE.Vector3();
  const frontVector = new THREE.Vector3();
  const sideVector = new THREE.Vector3();
  
  // Custom camera bobbing
  const bobRef = useRef(0);

  useFrame((state, delta) => {
    if (!rigidBodyRef.current) return;

    const velocity = rigidBodyRef.current.linvel();
    const position = rigidBodyRef.current.translation();

    // Add extra gravity for a snappier jump
    rigidBodyRef.current.applyImpulse({ x: 0, y: -GRAVITY_MULTIPLIER * delta, z: 0 }, true);

    // Raycast down for accurate ground detection
    const rayOrigin = new THREE.Vector3(position.x, position.y - (isSliding ? 0.3 : 0.8), position.z);
    const rayDir = new THREE.Vector3(0, -1, 0);
    const ray = new rapier.Ray(rayOrigin, rayDir);
    const hit = world.castRay(ray, 0.2, true);
    isGrounded.current = hit !== null;

    if (slideCooldown.current > 0) slideCooldown.current -= delta;

    const shiftPressed = keys['ShiftLeft'] || keys['ShiftRight'];
    const wPressed = keys['KeyW'] || keys['ArrowUp'];

    // Slide logic
    if (shiftPressed && wPressed && isGrounded.current && slideCooldown.current <= 0 && !isSliding) {
      setIsSliding(true);
      slideTimer.current = 0.7; // slide duration
      
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      forward.y = 0;
      forward.normalize();
      
      const burstSpeed = SPEED * SLIDE_SPEED_MULTIPLIER;
      rigidBodyRef.current.setLinvel({
        x: forward.x * burstSpeed,
        y: velocity.y,
        z: forward.z * burstSpeed
      }, true);
    }

    if (isSliding) {
      slideTimer.current -= delta;
      
      // Stop sliding if duration ends, or we jump, or we release W and slow down
      if (slideTimer.current <= 0 || keys['Space']) {
        setIsSliding(false);
        slideCooldown.current = 0.5;
      }
    }

    // Camera Height Interpolation
    const targetY = isSliding ? -0.4 : 0.7;
    
    // Head bobbing when walking
    let bobOffset = 0;
    if (isGrounded.current && !isSliding && (keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'])) {
      bobRef.current += delta * 12;
      bobOffset = Math.sin(bobRef.current) * 0.05;
    } else {
      bobRef.current = 0;
    }

    camera.position.set(
      position.x,
      THREE.MathUtils.lerp(camera.position.y, position.y + targetY + bobOffset, 15 * delta),
      position.z
    );

    // Movement (only control if not sliding, to let momentum carry you)
    if (!isSliding) {
      frontVector.set(0, 0, (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0));
      sideVector.set((keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0), 0, 0);
      
      direction.subVectors(frontVector, sideVector).normalize().multiplyScalar(SPEED).applyEuler(camera.rotation);

      // Smooth velocity interpolation for ground movement
      const drag = 0.15;
      let targetVelX = direction.x;
      let targetVelZ = direction.z;
      
      rigidBodyRef.current.setLinvel({
        x: THREE.MathUtils.lerp(velocity.x, targetVelX, isGrounded.current ? drag : drag * 0.5),
        y: velocity.y,
        z: THREE.MathUtils.lerp(velocity.z, targetVelZ, isGrounded.current ? drag : drag * 0.5)
      }, true);
    } else {
      // Maintain momentum but allow slight steering
      frontVector.set(0, 0, -1);
      sideVector.set((keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0), 0, 0);
      const steerDirection = sideVector.normalize().multiplyScalar(SPEED * 0.5).applyEuler(camera.rotation);
      
      rigidBodyRef.current.setLinvel({
        x: velocity.x + steerDirection.x * delta,
        y: velocity.y,
        z: velocity.z + steerDirection.z * delta
      }, true);
    }

    // Jump logic
    if (keys['Space'] && isGrounded.current) {
      // Small vertical boost, maintain horizontal velocity
      rigidBodyRef.current.setLinvel({ 
        x: velocity.x, 
        y: isSliding ? JUMP_FORCE * 0.8 : JUMP_FORCE, 
        z: velocity.z 
      }, true);
      // Consume the jump input
      keys['Space'] = false; 
    }
    
    // Fall off bounds recovery
    if (position.y < -20) {
      rigidBodyRef.current.setTranslation({ x: 0, y: 5, z: 0 }, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  });

  return (
    <>
      <PointerLockControls />
      <RigidBody
        ref={rigidBodyRef}
        colliders={false}
        mass={1}
        type="dynamic"
        position={[0, 5, 0]}
        enabledRotations={[false, false, false]}
        friction={0}
      >
        {isSliding ? (
          <CapsuleCollider args={[0.2, 0.4]} position={[0, -0.4, 0]} />
        ) : (
          <CapsuleCollider args={[0.6, 0.4]} />
        )}
      </RigidBody>
    </>
  );
}
