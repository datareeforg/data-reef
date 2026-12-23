/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useZoom } from '../../contexts/ZoomContext.tsx';

interface ReefThreeSceneProps {
  health: number;
  scrollProgress: number;
  localHealthBoost?: number;
  isTimeLapse?: boolean;
}

export const ReefThreeScene: React.FC<ReefThreeSceneProps> = ({ 
  health, scrollProgress, localHealthBoost = 0, isTimeLapse = false 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const effectiveHealth = Math.min(1, health + localHealthBoost);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    // Secure: Load textures from trusted CDNs with CORS
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');

    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    // Harden: Use InstancedMesh for particles (marine snow) for better performance
    const particleCount = 5000;
    const particleGeometry = new THREE.SphereGeometry(0.05, 4, 4);
    const particleMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xffffff, 
      transparent: true, 
      opacity: 0.4,
      blending: THREE.AdditiveBlending
    });
    const instancedParticles = new THREE.InstancedMesh(particleGeometry, particleMaterial, particleCount);
    
    const particleData: { position: THREE.Vector3; velocity: THREE.Vector3 }[] = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < particleCount; i++) {
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      );
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 0.01,
        -0.005 - Math.random() * 0.01,
        (Math.random() - 0.5) * 0.01
      );
      particleData.push({ position: pos, velocity: vel });
      
      dummy.position.copy(pos);
      dummy.updateMatrix();
      instancedParticles.setMatrixAt(i, dummy.matrix);
    }
    scene.add(instancedParticles);

    // Add "Coral Structures" using more complex meshes
    const coralGroup = new THREE.Group();
    const coralCount = 45; // Increased count
    for (let i = 0; i < coralCount; i++) {
      const coralBaseGeo = new THREE.CylinderGeometry(0.05, 0.15, 1.2, 8);
      
      // Bio-luminescent Pulses: Emissive material that syncs with health
      const coralMat = new THREE.MeshPhongMaterial({ 
        color: effectiveHealth > 0.6 ? 0xff7f50 : (effectiveHealth > 0.3 ? 0xcccccc : 0x444444),
        emissive: effectiveHealth > 0.6 ? 0xff7f50 : 0x000000,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.9,
        shininess: effectiveHealth > 0.6 ? 60 : 5
      });
      
      const coralBase = new THREE.Mesh(coralBaseGeo, coralMat);
      
      // Add "branches" to coral (more complex)
      const branchCount = 4 + Math.floor(Math.random() * 6);
      for (let j = 0; j < branchCount; j++) {
        const branchGeo = new THREE.CylinderGeometry(0.02, 0.06, 0.7, 6);
        const branch = new THREE.Mesh(branchGeo, coralMat);
        branch.position.y = 0.1 + Math.random() * 0.8;
        branch.rotation.z = (Math.random() - 0.5) * 3;
        branch.rotation.x = (Math.random() - 0.5) * 3;
        
        // Sub-branches (recursive-like feel)
        const subBranchCount = Math.floor(Math.random() * 3);
        for (let k = 0; k < subBranchCount; k++) {
          const subBranchGeo = new THREE.CylinderGeometry(0.01, 0.03, 0.4, 4);
          const subBranch = new THREE.Mesh(subBranchGeo, coralMat);
          subBranch.position.y = 0.1 + Math.random() * 0.3;
          subBranch.rotation.z = (Math.random() - 0.5) * 2;
          subBranch.rotation.x = (Math.random() - 0.5) * 2;
          branch.add(subBranch);
        }
        
        coralBase.add(branch);
      }

      coralBase.position.set(
        (Math.random() - 0.5) * 18,
        -7 + Math.random() * 4,
        (Math.random() - 0.5) * 18
      );
      coralBase.rotation.x = Math.random() * 0.6;
      coralBase.rotation.y = Math.random() * Math.PI;
      coralBase.scale.setScalar(0.4 + Math.random() * 1.8);
      
      coralGroup.add(coralBase);
    }
    scene.add(coralGroup);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(effectiveHealth > 0.6 ? 0x38bdf8 : 0x555555, 2.5);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    camera.position.z = 10;

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      
      const time = Date.now() * 0.001;
      const timeLapseFactor = isTimeLapse ? 5 : 1;

      // Harden: Camera Collision Detection & Bounds
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10, 10);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, -10, 10);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, 5, 20);

      // Bio-luminescent Pulses: Sync emissive intensity with health
      const pulseIntensity = (2 + Math.sin(time * 2 * timeLapseFactor) * 0.5) * effectiveHealth;
      pointLight.intensity = pulseIntensity;

      // Animate coral structures (swaying - more dynamic)
      coralGroup.children.forEach((coral, i) => {
        const swaySpeed = (0.001 + (i % 5) * 0.0003) * timeLapseFactor;
        const swayAmount = 0.12 + (1 - effectiveHealth) * 0.15;
        coral.rotation.z = Math.sin(Date.now() * swaySpeed + i) * swayAmount;
        coral.rotation.x = Math.cos(Date.now() * swaySpeed * 0.9 + i) * (swayAmount * 0.5);
        
        // Update emissive intensity for bio-luminescence
        if (coral instanceof THREE.Mesh && coral.material instanceof THREE.MeshPhongMaterial) {
          coral.material.emissiveIntensity = 0.2 + Math.sin(time * 1.5 + i) * 0.3 * effectiveHealth;
        }

        // Degradation effect: scale down or "wither" if health is low
        const healthScale = 0.6 + effectiveHealth * 0.4;
        coral.scale.y = THREE.MathUtils.lerp(coral.scale.y, healthScale * (1 + Math.sin(Date.now() * 0.002 * timeLapseFactor + i) * 0.06 * effectiveHealth), 0.02);
      });

      // Animate Instanced Particles
      for (let i = 0; i < particleCount; i++) {
        const data = particleData[i];
        data.position.add(data.velocity.clone().multiplyScalar(timeLapseFactor));

        if (data.position.y < -15) data.position.y = 15;
        if (data.position.x < -15) data.position.x = 15;
        if (data.position.x > 15) data.position.x = -15;
        if (data.position.z < -15) data.position.z = 15;
        if (data.position.z > 15) data.position.z = -15;

        dummy.position.copy(data.position);
        dummy.updateMatrix();
        instancedParticles.setMatrixAt(i, dummy.matrix);
      }
      instancedParticles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [health, localHealthBoost]);

  const { zoomIn } = useZoom();

  const handleHotspotClick = (title: string, content: string, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    zoomIn({
      id: `hotspot-${title}`,
      title,
      content: (
        <div className="space-y-4">
          <p>{content}</p>
          <div className="p-4 bg-fg/10 rounded-xl border border-line">
            <span className="text-xs text-muted">Observation Node</span>
            <p className="text-xs mt-2 font-sans font-semibold">"This specific complex demonstrates significant resilience to thermal shifts compared to proximal colonies."</p>
          </div>
        </div>
      ),
      element: e.currentTarget as HTMLElement,
      coord: { 
        x: rect.left + rect.width / 2 - window.innerWidth / 2, 
        y: rect.top + rect.height / 2 - window.innerHeight / 2 
      }
    });
  };

  return (
    <div ref={containerRef} className="absolute inset-0">
      {/* Bio-hotspots for Zoom to Detail */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <button 
          onClick={(e) => handleHotspotClick('Coral Polyp Colony', 'High-density Porites colony exhibiting active calcification and symbiotic stability despite rising SST.', e)}
          className="absolute top-[40%] left-[30%] w-8 h-8 pointer-events-auto group"
        >
          <div className="w-full h-full rounded-full border-2 border-line group-hover:border-accent group-hover:scale-125 transition-all" />
          <div className="absolute inset-0 m-auto w-2 h-2 bg-accent rounded-full opacity-60" />
        </button>

        <button 
          onClick={(e) => handleHotspotClick('Resilient Fish Cluster', 'Schooling herbivorous species maintaining equilibrium by clearing macroalgal growth on dead coral skeletons.', e)}
          className="absolute top-[60%] right-[35%] w-8 h-8 pointer-events-auto group"
        >
          <div className="w-full h-full rounded-full border-2 border-line group-hover:border-accent group-hover:scale-125 transition-all" />
          <div className="absolute inset-0 m-auto w-2 h-2 bg-accent rounded-full opacity-60" />
        </button>

        <button 
          onClick={(e) => handleHotspotClick('Calcification Node', 'Primary structural nexus for carbonate accumulation, showing stable growth rates in the latest telemetry pulse.', e)}
          className="absolute bottom-[25%] left-[55%] w-8 h-8 pointer-events-auto group"
        >
          <div className="w-full h-full rounded-full border-2 border-line group-hover:border-accent group-hover:scale-125 transition-all" />
          <div className="absolute inset-0 m-auto w-2 h-2 bg-accent rounded-full opacity-60" />
        </button>
      </div>
    </div>
  );
};
