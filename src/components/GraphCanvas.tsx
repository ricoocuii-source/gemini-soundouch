/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * EchoOrbit Music DNA Galaxy Visualization Component
 * Integrates a gorgeous 2D Force Atlas Map and an immersive 3D WebGL Galaxy using Three.js.
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { MusicNode, MusicLink, ViewDimension } from '../types';
import { MUSIC_NODES, MUSIC_LINKS } from '../data';
import { Sparkles, Maximize2, ZoomIn, ZoomOut, Compass, Layers } from 'lucide-react';
import musicSynth from '../synth';

interface GraphCanvasProps {
  viewDimension: ViewDimension;
  selectedNode: MusicNode | null;
  selectedNodeB: MusicNode | null;
  onSelectNode: (node: MusicNode) => void;
  onCompareNodes: (nodeA: MusicNode, nodeB: MusicNode) => void;
  onClearComparison: () => void;
  searchQuery: string;
}

// Particle class for background cosmic dust in 2D
class CosmicParticle {
  x: number = 0;
  y: number = 0;
  size: number = 0;
  alpha: number = 0;
  speed: number = 0;
  color: string = '';

  constructor(canvasWidth: number, canvasHeight: number) {
    this.reset(canvasWidth, canvasHeight);
    this.alpha = Math.random() * 0.5 + 0.1;
  }

  reset(w: number, h: number) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.size = Math.random() * 1.8 + 0.5;
    this.alpha = 0.05;
    this.speed = Math.random() * 0.06 + 0.02;

    const r = Math.random();
    if (r < 0.45) {
      this.color = 'rgba(0, 229, 255, '; // cyan/teal
    } else if (r < 0.75) {
      this.color = 'rgba(6, 182, 212, ';  // bright sky
    } else if (r < 0.90) {
      this.color = 'rgba(37, 99, 235, ';  // deep blue
    } else {
      this.color = 'rgba(255, 255, 255, '; // pure white stardust
    }
  }

  update(w: number, h: number) {
    this.x -= this.speed;
    if (this.x < 0) {
      this.reset(w, h);
      this.x = w;
    }
  }
}

export default function GraphCanvas({
  viewDimension,
  selectedNode,
  selectedNodeB,
  onSelectNode,
  onCompareNodes,
  onClearComparison,
  searchQuery,
}: GraphCanvasProps) {
  // Toggle between 2D Atlas mode and 3D Galaxy mode
  const is3D = true;

  // References for mounting canvas nodes
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvas3DRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelsContainerRef = useRef<HTMLDivElement | null>(null);

  // Unified Physics simulation states
  const nodesRef = useRef<MusicNode[]>([]);
  const linksRef = useRef<MusicLink[]>([]);

  // 2D Viewport navigation states
  const transformRef = useRef({ x: 0, y: 0, zoom: 0.9 });
  const [zoomLevel, setZoomLevel] = useState(90);

  // 3D Navigation states
  const thetaRef = useRef<number>(0.5); // horizontal orbit angle
  const phiRef = useRef<number>(1.2);   // vertical orbit angle
  const radiusRef = useRef<number>(750); // distance from core
  const targetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  // 3D Dragging reference
  const dragDistanceRef = useRef<number>(0);
  const mouseDownScreenPos = useRef({ x: 0, y: 0 });

  // Interactive tracking
  const dragNodeRef = useRef<MusicNode | null>(null);
  const hoverNodeRef = useRef<MusicNode | null>(null);
  const hoveringHtmlNodeIdRef = useRef<string | null>(null);
  const isPanningRef = useRef(false);
  const startPanRef = useRef({ x: 0, y: 0 });
  const mousePosRef = useRef({ x: 0, y: 0 });

  // Synchronized state refs for 3D render thread to avoid rebuilding Three.js scene
  const selectedNodeRef = useRef<MusicNode | null>(null);
  const selectedNodeBRef = useRef<MusicNode | null>(null);
  const searchQueryRef = useRef<string>('');
  const threeCameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // 2D Cosmic background dust particles
  const particlesRef = useRef<CosmicParticle[]>([]);

  // Smoothed real-time visualizer values to prevent rapid jittering
  const smoothedVisRef = useRef({
    intensity: 0.05,
    bass: 0.05,
    mids: 0.05,
    highs: 0.05,
  });

  // References for keeping track of flight animations and the last camera states
  const lastCamPosRef = useRef<THREE.Vector3 | null>(null);
  const flightRef = useRef({
    active: false,
    progress: 0,
    duration: 105, // Smooth multi-phase flight animation (around 1.75 seconds at 60 FPS)
    startPos: new THREE.Vector3(),
    controlPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    targetNodeId: '',
    pullDir: new THREE.Vector3(0, 0, 1),
    pullMaxDist: 0,
  });

  // Simulation temperature decay reference to allow the graph to fully settle and stop moving
  const alphaRef = useRef(1.0);
  const reheatSimulation = () => {
    alphaRef.current = 1.0;
  };

  // Static centers for orbital view styles
  const orbitCenters = useMemo(() => {
    return {
      region_cn: { name: 'Mainland China', x: -280, y: -120, z: -100, targetX: -280, targetY: -120, color: '#FF4A4A' },
      region_kr: { name: 'South Korea', x: 280, y: -120, z: 100, targetX: 280, targetY: -120, color: '#3B82F6' },
      region_us_eu: { name: 'Europe & US', x: 0, y: 220, z: 0, targetX: 0, targetY: 220, color: '#A855F7' },
      center: { name: 'Echo Core', x: 0, y: 0, z: 0, targetX: 0, targetY: 0, color: '#8B5CF6' },
    };
  }, []);

  // Filter and load node deep-copies with physics coordinates
  useEffect(() => {
    const initialNodes = MUSIC_NODES.map((n, i) => {
      const angle = (i / MUSIC_NODES.length) * Math.PI * 2;
      const radius = 100 + Math.random() * 150;
      return {
        ...n,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: (Math.random() - 0.5) * 80,
        vx: 0,
        vy: 0,
        vz: 0,
        orbitAngle: angle,
      };
    });

    nodesRef.current = initialNodes;
    linksRef.current = MUSIC_LINKS;
  }, []);

  // Soft transition perturbations when viewDimension changes
  useEffect(() => {
    nodesRef.current.forEach((node) => {
      node.vx = (Math.random() - 0.5) * 0.4;
      node.vy = (Math.random() - 0.5) * 0.4;
      node.vz = (Math.random() - 0.5) * 0.15;
      node.orbitAngle = undefined; // recalculate dynamically relative to new hub
    });
    reheatSimulation();
  }, [viewDimension]);

  // Reheat simulation when node selection, search query, or comparison changes
  useEffect(() => {
    reheatSimulation();
  }, [selectedNode, selectedNodeB, searchQuery]);

  // Sync state to refs for the 3D render thread to avoid rebuilding Three.js scene
  useEffect(() => {
    selectedNodeRef.current = selectedNode;
  }, [selectedNode]);

  useEffect(() => {
    selectedNodeBRef.current = selectedNodeB;
  }, [selectedNodeB]);

  useEffect(() => {
    searchQueryRef.current = searchQuery;
  }, [searchQuery]);

  // Dedicated flight effect to steer camera smoothly on node selection changes
  const prevSelectedNodeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!is3D) {
      prevSelectedNodeIdRef.current = null;
      return;
    }
    const camera = threeCameraRef.current;
    if (!camera) return;

    if (selectedNode) {
      if (selectedNode.id !== prevSelectedNodeIdRef.current) {
        prevSelectedNodeIdRef.current = selectedNode.id;

        const targetNode = nodesRef.current.find(n => n.id === selectedNode.id);
        if (targetNode) {
          // Continuous warp transition starting from the camera's CURRENT live position
          const startPos = camera.position.clone();
          const endTarget = new THREE.Vector3(targetNode.x!, targetNode.y!, targetNode.z || 0);

          // Calculate direction vector from node to camera to position camera directly in front
          const dirToCam = new THREE.Vector3().subVectors(startPos, endTarget).normalize();
          if (dirToCam.lengthSq() === 0) dirToCam.set(0, 0, 1);

          // Position camera in front of the selected node
          const targetDistance = 230;
          const endPos = new THREE.Vector3().addVectors(endTarget, dirToCam.multiplyScalar(targetDistance));

          // Calculate quadratic Bezier control point to simulate a cinematic spaceship banking curved entry
          const midPoint = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
          const lineVec = new THREE.Vector3().subVectors(endPos, startPos);
          const perpVec = new THREE.Vector3(-lineVec.z, lineVec.y + 120, lineVec.x).normalize().multiplyScalar(lineVec.length() * 0.45);
          const controlPos = new THREE.Vector3().addVectors(midPoint, perpVec);

          // Calculate pull-back properties: direction and maximum distance
          const pullDir = startPos.clone().sub(targetRef.current).normalize();
          if (pullDir.lengthSq() === 0) pullDir.set(0, 0, 1);
          const pathDistance = startPos.distanceTo(endPos);
          const pullMaxDist = Math.max(50, Math.min(220, pathDistance * 0.28));

          flightRef.current = {
            active: true,
            progress: 0,
            duration: 105, // Beautiful, highly-polished 1.75 second animation at 60 FPS
            startPos,
            controlPos,
            endPos,
            startTarget: targetRef.current.clone(),
            endTarget,
            targetNodeId: selectedNode.id,
            pullDir,
            pullMaxDist,
          };
        }
      }
    } else {
      prevSelectedNodeIdRef.current = null;
    }
  }, [selectedNode, is3D]);

  // Dynamic Real-time Audio Spectrum & Organic Noise Generator
  const getLiveVisualizerValues = () => {
    let targetIntensity = 0.05;
    let targetBass = 0.05;
    let targetMids = 0.05;
    let targetHighs = 0.05;
    let isReal = false;
    let rawSpectrum: Uint8Array | null = null;

    if (musicSynth && musicSynth.analyser) {
      try {
        const bufferLength = musicSynth.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        musicSynth.analyser.getByteFrequencyData(dataArray);

        // Calculate average volume
        let sum = 0;
        let activeCount = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
          if (dataArray[i] > 5) activeCount++;
        }
        
        const avg = sum / (bufferLength || 1);
        
        // If we have actual signal playing
        if (avg > 1.5 && activeCount > 2) {
          // Bass range (bins 1 to 10)
          let bassSum = 0;
          const bassEnd = Math.min(10, bufferLength);
          for (let i = 1; i < bassEnd; i++) {
            bassSum += dataArray[i];
          }
          const bass = (bassSum / (bassEnd - 1)) / 255;

          // Mids range (bins 11 to 45)
          let midSum = 0;
          const midEnd = Math.min(45, bufferLength);
          for (let i = 11; i < midEnd; i++) {
            midSum += dataArray[i];
          }
          const mids = (midSum / (midEnd - 11)) / 255;

          // Highs range (bins 46 to 100)
          let highSum = 0;
          const highsEnd = Math.min(100, bufferLength);
          for (let i = 46; i < highsEnd; i++) {
            highSum += dataArray[i];
          }
          const highs = (highSum / (highsEnd - 46)) / 255;

          targetIntensity = avg / 255;
          targetBass = bass;
          targetMids = mids;
          targetHighs = highs;
          isReal = true;
          rawSpectrum = dataArray;
        }
      } catch (e) {
        console.warn("Error reading Web Audio API analyser spectrum:", e);
      }
    }

    if (!isReal) {
      // High-fidelity Multi-Octave Procedural Organic Noise Generator
      // This creates incredibly elegant, slow, non-repeating flows to emulate a living rhythm
      const time = Date.now() * 0.0006; // Much slower for an even softer and gentler ambient experience
      
      // Superposition of waves with prime frequency ratios
      const f1 = Math.sin(time * 1.5) * 0.5 + 0.5;
      const f2 = Math.cos(time * 2.8 + 0.5) * 0.3 + 0.5;
      const f3 = Math.sin(time * 0.6 - 1.2) * 0.2 + 0.5;
      
      targetIntensity = (f1 * 0.5 + f2 * 0.35 + f3 * 0.15) * 0.25 + 0.04; // compact, elegant [0.04, 0.29]
      
      const b1 = Math.sin(time * 2.1) * 0.6 + 0.5;
      const b2 = Math.cos(time * 0.9 + 1.1) * 0.4 + 0.5;
      targetBass = (b1 * 0.6 + b2 * 0.4) * 0.25 + 0.06;

      const m1 = Math.sin(time * 3.3 + 0.8) * 0.5 + 0.5;
      const m2 = Math.cos(time * 1.4 - 0.4) * 0.5 + 0.5;
      targetMids = (m1 * 0.5 + m2 * 0.5) * 0.20 + 0.04;

      targetHighs = (Math.sin(time * 4.7) * 0.4 + Math.cos(time * 2.5) * 0.6) * 0.15 + 0.03;
    }

    // Apply linear interpolation (lerp) to smooth the changes and prevent jittering
    // A factor of 0.05 makes the transitions very soft, elegant, and organic
    const lerpFactor = 0.05;
    const current = smoothedVisRef.current;
    
    current.intensity += (targetIntensity - current.intensity) * lerpFactor;
    current.bass += (targetBass - current.bass) * lerpFactor;
    current.mids += (targetMids - current.mids) * lerpFactor;
    current.highs += (targetHighs - current.highs) * lerpFactor;

    return {
      intensity: current.intensity,
      bass: current.bass,
      mids: current.mids,
      highs: current.highs,
      isReal,
      rawSpectrum
    };
  };

  // Helper to determine the dynamic color of a node to reduce rainbow clutter (resting nodes are a unified starlight silver/ice-blue)
  const getNodeDisplayColor = (node: MusicNode) => {
    const isNodeHovered = hoverNodeRef.current && hoverNodeRef.current.id === node.id;
    const isNodeSelected = selectedNode && selectedNode.id === node.id;
    const isNodeSelectedB = selectedNodeB && selectedNodeB.id === node.id;
    const isSearched = searchQuery 
      ? node.name.toLowerCase().includes(searchQuery.toLowerCase()) || (node.chineseName && node.chineseName.includes(searchQuery))
      : false;

    if (isNodeSelected || isNodeSelectedB) {
      return '#F59E0B'; // Glowing amber for selection / alignment focus
    }
    if (isSearched) {
      return '#C084FC'; // Glowing Amethyst purple for searched matching nodes
    }
    if (isNodeHovered) {
      return '#FFFFFF'; // Clean pure white glow on hover
    }

    // Elegant muted color coding for major system hub nodes
    if (node.type === 'region' || node.type === 'genre') {
      return '#0284C7'; // Deep sapphire sky-blue for central gravity anchors
    }

    // Default premium unified cyan-teal starlight for resting stars (matching the galaxy image)
    return '#00E5FF';
  };

  // Texture helper functions for Three.js glowing nodes and nebulas
  const textureCache = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const getGlowTexture = (colorStr: string) => {
    if (textureCache.current.has(colorStr)) {
      return textureCache.current.get(colorStr)!;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    // Elegant glowing symmetrical star texture with soft gaseous aura
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.12, '#ffffff');
    grad.addColorStop(0.25, colorStr);
    grad.addColorStop(0.65, colorStr + '22'); // extremely soft outer haze
    grad.addColorStop(1.0, '#00000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    textureCache.current.set(colorStr, texture);
    return texture;
  };

  const rippleTextureCache = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const getRippleTexture = (colorStr: string) => {
    if (rippleTextureCache.current.has(colorStr)) {
      return rippleTextureCache.current.get(colorStr)!;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    // Outer thin glowing ring
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle neon inner aura glow
    ctx.save();
    ctx.shadowColor = colorStr;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    rippleTextureCache.current.set(colorStr, texture);
    return texture;
  };

  // 1. Premium Energy Wave Shockwave Texture (radial gradient with custom rings)
  const energyTextureCache = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const getEnergyRingTexture = (colorStr: string) => {
    if (energyTextureCache.current.has(colorStr)) {
      return energyTextureCache.current.get(colorStr)!;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const cx = 128, cy = 128, r = 100;
    
    const grad = ctx.createRadialGradient(cx, cy, r - 30, cx, cy, r + 20);
    grad.addColorStop(0, '#00000000');
    grad.addColorStop(0.3, colorStr + '0d'); 
    grad.addColorStop(0.6, colorStr + 'bb'); // Highly intense neon core
    grad.addColorStop(0.8, colorStr + '44'); 
    grad.addColorStop(1.0, '#00000000');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = colorStr;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    energyTextureCache.current.set(colorStr, texture);
    return texture;
  };

  // 2. Holographic Dash Orbit gauge Texture
  const hologramTextureCache = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const getHologramRingTexture = (colorStr: string) => {
    if (hologramTextureCache.current.has(colorStr)) {
      return hologramTextureCache.current.get(colorStr)!;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const cx = 128, cy = 128, r = 110;

    ctx.shadowColor = colorStr;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 14]); 
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.setLineDash([]); 
    ctx.shadowBlur = 0; 
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.0;
    
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
      const xStart = cx + Math.cos(angle) * (r - 12);
      const yStart = cy + Math.sin(angle) * (r - 12);
      const xEnd = cx + Math.cos(angle) * (r - 4);
      const yEnd = cy + Math.sin(angle) * (r - 4);
      ctx.beginPath();
      ctx.moveTo(xStart, yStart);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    hologramTextureCache.current.set(colorStr, texture);
    return texture;
  };

  // 3. Starlight Target Bracket Crosshair Texture
  const crosshairTextureCache = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const getCrosshairTexture = (colorStr: string) => {
    if (crosshairTextureCache.current.has(colorStr)) {
      return crosshairTextureCache.current.get(colorStr)!;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const cx = 128, cy = 128;

    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.8;
    ctx.shadowColor = colorStr;
    ctx.shadowBlur = 8;

    ctx.beginPath(); ctx.moveTo(cx, cy - 35); ctx.lineTo(cx, cy - 110); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + 35); ctx.lineTo(cx, cy + 110); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 35, cy); ctx.lineTo(cx + 110, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 35, cy); ctx.lineTo(cx - 110, cy); ctx.stroke();

    const bLen = 15;
    const bDist = 85;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.9;
    ctx.shadowBlur = 4;

    ctx.beginPath();
    ctx.moveTo(cx - bDist + bLen, cy - bDist);
    ctx.lineTo(cx - bDist, cy - bDist);
    ctx.lineTo(cx - bDist, cy - bDist + bLen);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + bDist - bLen, cy - bDist);
    ctx.lineTo(cx + bDist, cy - bDist);
    ctx.lineTo(cx + bDist, cy - bDist + bLen);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - bDist + bLen, cy + bDist);
    ctx.lineTo(cx - bDist, cy + bDist);
    ctx.lineTo(cx - bDist, cy + bDist - bLen);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + bDist - bLen, cy + bDist);
    ctx.lineTo(cx + bDist, cy + bDist);
    ctx.lineTo(cx + bDist, cy + bDist - bLen);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.0;
    ctx.globalAlpha = 0.7;
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 12;

    for (let angle = Math.PI / 4; angle < Math.PI * 2; angle += Math.PI / 2) {
      const xEnd = cx + Math.cos(angle) * 28;
      const yEnd = cy + Math.sin(angle) * 28;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    crosshairTextureCache.current.set(colorStr, texture);
    return texture;
  };

  const createNebulaTexture = (colorStr: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, colorStr + '2c');
    grad.addColorStop(0.4, colorStr + '12');
    grad.addColorStop(1, '#00000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  };

  // --- 2D CANVAS LIFECYCLE & RENDER ---
  useEffect(() => {
    if (is3D) return; // Ignore if in 3D Mode

    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Star background particles setup (Dense, cyan/blue theme to match the starmap galaxy)
    particlesRef.current = Array.from({ length: 180 }, () => new CosmicParticle(canvas.width || window.innerWidth, canvas.height || window.innerHeight));

    const runSimulation2D = () => {
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const t = transformRef.current;
      const width = canvas.width;
      const height = canvas.height;

      // Smoothly pan and zoom towards the selected node in 2D
      if (selectedNode) {
        const targetNode = nodes.find(n => n.id === selectedNode.id);
        if (targetNode) {
          const targetZoom = 1.35;
          const targetX = width / 2 - targetNode.x! * targetZoom;
          const targetY = height / 2 - targetNode.y! * targetZoom;

          t.x += (targetX - t.x) * 0.08;
          t.y += (targetY - t.y) * 0.08;
          t.zoom += (targetZoom - t.zoom) * 0.08;
        }
      }

      // O(1) map lookup cache for rendering 500 nodes
      const drawNodeMap = new Map<string, MusicNode>();
      nodes.forEach(n => drawNodeMap.set(n.id, n));

      // Update background stars
      particlesRef.current.forEach(p => p.update(width, height));

      // 1. Unified Physics calculation block
      runPhysicsStep();

      // 2. Rendering layout
      ctx.clearRect(0, 0, width, height);

      // Background stars drawing
      particlesRef.current.forEach(p => {
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.scale(t.zoom, t.zoom);

      // Orbital Rings drawing
      if (viewDimension === 'region') {
        const hubs = [
          { ...orbitCenters.region_cn, chineseName: '中国大陆' },
          { ...orbitCenters.region_kr, chineseName: '韩国' },
          { ...orbitCenters.region_us_eu, chineseName: '欧美' }
        ];
        hubs.forEach(h => {
          ctx.strokeStyle = `${h.color}15`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 100, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(h.x, h.y, 170, 0, Math.PI * 2);
          ctx.stroke();

          // Draw beautiful background central hub labels for regional solar systems
          ctx.save();
          ctx.font = 'bold 11px "Outfit", sans-serif';
          ctx.fillStyle = `${h.color}88`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${h.name.toUpperCase()} (${h.chineseName})`, h.x, h.y);
          ctx.restore();
        });
      } else if (viewDimension === 'genre') {
        const ringRadii = [80, 155, 230, 305, 380];
        const ringColors = ['#F43F5E', '#EC4899', '#10B981', '#D97706', '#06B6D4'];
        const ringNames = [
          { name: 'Pop / Dance', cn: '流行' },
          { name: 'R&B / Soul', cn: '节奏蓝调' },
          { name: 'Hip Hop / Rap', cn: '嘻哈' },
          { name: 'Jazz / Bossa', cn: '爵士' },
          { name: 'Electronic', cn: '电子' }
        ];
        ringRadii.forEach((r, idx) => {
          ctx.strokeStyle = `${ringColors[idx]}10`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.setLineDash([5, 5]);
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Draw beautifully styled genre name on each orbit track
          ctx.save();
          ctx.font = 'bold 9px "Outfit", sans-serif';
          ctx.fillStyle = `${ringColors[idx]}66`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${ringNames[idx].name.toUpperCase()} (${ringNames[idx].cn})`, r + 10, 0);
          ctx.restore();
        });
      }

      // Draw links
      links.forEach((link) => {
        const sourceNode = drawNodeMap.get(link.source);
        const targetNode = drawNodeMap.get(link.target);
        if (!sourceNode || !targetNode) return;

        const isASelected = selectedNode && (sourceNode.id === selectedNode.id || targetNode.id === selectedNode.id);
        const isBSelected = selectedNodeB && (sourceNode.id === selectedNodeB.id || targetNode.id === selectedNodeB.id);
        const isComparisonLink = selectedNode && selectedNodeB && (
          (sourceNode.id === selectedNode.id && targetNode.id === selectedNodeB.id) ||
          (sourceNode.id === selectedNodeB.id && targetNode.id === selectedNode.id)
        );

        let opacity = '0a';
        let lineWidth = 1;

        if (isComparisonLink) {
          opacity = 'ff';
          lineWidth = 3;
        } else if (selectedNode && selectedNodeB) {
          opacity = '03';
        } else if (isASelected || isBSelected) {
          opacity = 'bf';
          lineWidth = 1.8;
        } else if (!selectedNode) {
          opacity = '22';
        }

        if (link.type === 'stylistically_linked') {
          ctx.setLineDash([3, 4]);
        } else {
          ctx.setLineDash([]);
        }

        const srcColor = getNodeDisplayColor(sourceNode);
        ctx.strokeStyle = isComparisonLink ? '#F59E0B' : `${srcColor}${opacity}`;
        ctx.lineWidth = lineWidth;
        
        // Dynamic faint glow behind active links to create atmosphere
        if (isComparisonLink || isASelected || isBSelected) {
          ctx.save();
          ctx.strokeStyle = isComparisonLink ? 'rgba(245, 158, 11, 0.18)' : `${srcColor}25`;
          ctx.lineWidth = lineWidth * 3.5;
          ctx.beginPath();
          ctx.moveTo(sourceNode.x!, sourceNode.y!);
          ctx.lineTo(targetNode.x!, targetNode.y!);
          ctx.stroke();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.moveTo(sourceNode.x!, sourceNode.y!);
        ctx.lineTo(targetNode.x!, targetNode.y!);
        ctx.stroke();
        ctx.setLineDash([]);

        // Flowing data-stream photons on selected/aligned constellation links
        if (isComparisonLink || isASelected || isBSelected) {
          const speed = isComparisonLink ? 0.0006 : 0.0004;
          const hashVal = (sourceNode.name.charCodeAt(0) + targetNode.name.charCodeAt(0)) * 120;
          const t = ((Date.now() + hashVal) * speed) % 1.0;
          
          const px = sourceNode.x! + (targetNode.x! - sourceNode.x!) * t;
          const py = sourceNode.y! + (targetNode.y! - sourceNode.y!) * t;

          ctx.save();
          ctx.shadowBlur = 10;
          ctx.shadowColor = isComparisonLink ? '#F59E0B' : srcColor;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Draw nodes
      nodes.forEach((node) => {
        const isNodeHovered = hoverNodeRef.current && hoverNodeRef.current.id === node.id;
        const isNodeSelected = selectedNode && selectedNode.id === node.id;
        const isNodeSelectedB = selectedNodeB && selectedNodeB.id === node.id;
        const isAnyNodeSelected = !!selectedNode;
        const isConnectedToSelected = selectedNode && links.some(l => 
          (l.source === node.id && l.target === selectedNode.id) || 
          (l.target === node.id && l.source === selectedNode.id)
        );
        const isConnectedToSelectedB = selectedNodeB && links.some(l => 
          (l.source === node.id && l.target === selectedNodeB.id) || 
          (l.target === node.id && l.source === selectedNodeB.id)
        );

        const displayColor = getNodeDisplayColor(node);

        // Fetch real-time spectrum and procedural noise values
        const vis = getLiveVisualizerValues();

        let displayRadius = node.radius;
        let fillOpacity = 'dd';
        let strokeOpacity = 'ff';

        if (isNodeHovered || isNodeSelected || isNodeSelectedB) {
          displayRadius = node.radius * 1.25;
          if (isNodeSelected) {
            // Star physically vibrates to the audio bass frequencies
            displayRadius = displayRadius * (1.0 + vis.bass * 0.12);
          }
        } else if (isAnyNodeSelected && !isConnectedToSelected && !isConnectedToSelectedB) {
          fillOpacity = '33';
          strokeOpacity = '55';
        }

        const isSearched = searchQuery 
          ? node.name.toLowerCase().includes(searchQuery.toLowerCase()) || (node.chineseName && node.chineseName.includes(searchQuery))
          : false;

        if (isSearched) {
          displayRadius = node.radius * 1.4;
          fillOpacity = 'ff';
        }

        // Subtle elegant glows for active, hovered, and searched stars
        if (isNodeSelected || isNodeSelectedB || isSearched) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = displayColor;
        } else if (isNodeHovered || isConnectedToSelected || isConnectedToSelectedB) {
          ctx.shadowBlur = 6;
          ctx.shadowColor = displayColor;
        } else {
          ctx.shadowBlur = 0;
          ctx.shadowColor = 'transparent';
        }

        // Shiny spherical gradient to render nodes as elegant volumetric star systems
        const radialGrad = ctx.createRadialGradient(
          node.x! - displayRadius * 0.22, 
          node.y! - displayRadius * 0.22, 
          displayRadius * 0.05, 
          node.x!, 
          node.y!, 
          displayRadius
        );
        
        const isDimmed = isAnyNodeSelected && !isNodeSelected && !isNodeSelectedB && !isConnectedToSelected && !isConnectedToSelectedB && !isSearched;
        radialGrad.addColorStop(0, '#ffffff'); // bright core
        radialGrad.addColorStop(0.25, isDimmed ? `${displayColor}60` : displayColor);
        radialGrad.addColorStop(0.9, isDimmed ? `${displayColor}25` : `${displayColor}cc`);
        radialGrad.addColorStop(1.0, isDimmed ? `${displayColor}10` : `${displayColor}88`);

        ctx.fillStyle = radialGrad;
        ctx.strokeStyle = isNodeSelected || isNodeSelectedB ? '#ffffff' : `${displayColor}${strokeOpacity}`;
        ctx.lineWidth = isNodeSelected || isNodeSelectedB ? 3 : 1.5;

        if (isNodeSelected || isNodeSelectedB) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, displayRadius + 15, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(node.x!, node.y!, displayRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dynamic star system playing visualizer effects
        if (isNodeSelected) {
          ctx.save();
          // Draw subtle, compact expanding cosmic wave ring matching node's color
          const t = (Date.now() * 0.0014) % 1.0;
          const r1 = displayRadius + t * (8 + vis.intensity * 15); // compact and responsive
          const alpha1 = Math.max(0, (1 - t) * (0.35 + vis.intensity * 0.45));
          ctx.strokeStyle = displayColor;
          ctx.lineWidth = 1.0;
          ctx.globalAlpha = alpha1;
          ctx.shadowBlur = 4; // Touch of soft glow
          ctx.shadowColor = displayColor;
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r1, 0, Math.PI * 2);
          ctx.stroke();

          const t2 = (t + 0.5) % 1.0;
          const r2 = displayRadius + t2 * (8 + vis.intensity * 15);
          const alpha2 = Math.max(0, (1 - t2) * (0.2 + vis.intensity * 0.3));
          ctx.globalAlpha = alpha2;
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r2, 0, Math.PI * 2);
          ctx.stroke();
          
          // Restore globalAlpha for the bars
          ctx.globalAlpha = 1.0;

          // Draw an incredibly compact, premium, responsive radial soundwave corona
          const barCount = 24; // dense, highly-fluid circle of bars
          ctx.strokeStyle = displayColor;
          ctx.lineWidth = 1.2;
          ctx.lineCap = 'round';
          ctx.shadowBlur = 3; // Touch of soft glow
          ctx.shadowColor = displayColor;
          
          const time = Date.now() * 0.001;
          
          for (let i = 0; i < barCount; i++) {
            // Very slow, majestic cosmic rotation of the bars
            const angle = (i * Math.PI * 2) / barCount + (time * 0.08); 
            
            let amp = 1.2;
            if (vis.isReal && vis.rawSpectrum) {
              // Real spectrum arpeggiated frequencies
              const spectrumIndex = Math.min(vis.rawSpectrum.length - 1, Math.floor(i * (60 / barCount)) + 1);
              const freqVal = vis.rawSpectrum[spectrumIndex] / 255;
              amp = 1.0 + freqVal * 12.0; // highly sensitive fluttering up to 13px
            } else {
              // Smooth, gorgeous multi-frequency simulated waves (non-rigid)
              const wave = Math.sin(time * 5.0 + i * 0.8) * 0.35 + Math.cos(time * 2.3 - i * 1.5) * 0.15 + 0.5;
              amp = 1.0 + wave * (4.0 + vis.mids * 5.0);
            }
            
            const startDist = displayRadius + 2.0;
            const endDist = startDist + amp;
            
            const x1 = node.x! + Math.cos(angle) * startDist;
            const y1 = node.y! + Math.sin(angle) * startDist;
            const x2 = node.x! + Math.cos(angle) * endDist;
            const y2 = node.y! + Math.sin(angle) * endDist;
            
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Nodes Text Label
        ctx.shadowBlur = 0;
        let labelColor = '#ffffff';
        let fontSize = 11;
        let labelWeight = '500';

        if (isAnyNodeSelected && !isNodeSelected && !isNodeSelectedB && !isConnectedToSelected && !isConnectedToSelectedB && !isSearched) {
          labelColor = 'rgba(255, 255, 255, 0.15)';
        } else {
          labelColor = 'rgba(255, 255, 255, 0.95)';
        }

        ctx.fillStyle = labelColor;
        ctx.font = `${labelWeight} ${fontSize}px "Outfit", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const displayName = node.chineseName
          ? `${node.name} (${node.chineseName})`
          : node.name;

        const textYOffset = displayRadius + 14;
        ctx.fillText(displayName, node.x!, node.y! + textYOffset);

        // mini labels in hub
        if (node.type === 'region') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText('HUB', node.x!, node.y!);
        } else if (node.type === 'genre') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.font = 'bold 8px "JetBrains Mono", monospace';
          ctx.fillText(node.name.slice(0, 3).toUpperCase(), node.x!, node.y!);
        } else if (node.type === 'song' && node.bpm) {
          if (t.zoom > 1.1) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '7px "JetBrains Mono", monospace';
            ctx.fillText(`${node.bpm}B`, node.x!, node.y!);
          }
        }
      });

      // DNA Comparison alignment ribbon
      if (selectedNode && selectedNodeB) {
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#F59E0B';

        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.moveTo(selectedNode.x!, selectedNode.y!);
        ctx.lineTo(selectedNodeB.x!, selectedNodeB.y!);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;

        const midX = (selectedNode.x! + selectedNodeB.x!) / 2;
        const midY = (selectedNode.y! + selectedNodeB.y!) / 2;

        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(midX - 50, midY - 11, 100, 22, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F59E0B';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ALIGNING DNA', midX, midY + 1);
      }

      ctx.restore();
      animationId = requestAnimationFrame(runSimulation2D);
    };

    runSimulation2D();
    return () => cancelAnimationFrame(animationId);
  }, [is3D, viewDimension, selectedNode, selectedNodeB, searchQuery, orbitCenters]);


  // --- 3D THREE.JS CANVAS LIFECYCLE & RENDER ---
  useEffect(() => {
    if (!is3D) return; // Ignore if in 2D Mode

    const canvas = canvas3DRef.current;
    if (!canvas) return;

    // Cache of HTML 3D labels to achieve blazing fast frame rates with 500 nodes
    const labelElementsCache = new Map<string, HTMLElement>();

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    // 1. Scene, Camera & WebGL Renderer setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 2500);
    if (lastCamPosRef.current) {
      camera.position.copy(lastCamPosRef.current);
    } else {
      camera.position.set(0, 150, radiusRef.current);
    }
    threeCameraRef.current = camera;
    prevSelectedNodeIdRef.current = selectedNode ? selectedNode.id : null;

    // Set up spaceship flight if a new node is selected
    if (selectedNode) {
      const targetNode = nodesRef.current.find(n => n.id === selectedNode.id);
      if (targetNode) {
        const startPos = camera.position.clone();
        const endTarget = new THREE.Vector3(targetNode.x!, targetNode.y!, targetNode.z || 0);

        // Calculate direction vector from node to camera to position camera directly in front
        const dirToCam = new THREE.Vector3().subVectors(startPos, endTarget).normalize();
        if (dirToCam.lengthSq() === 0) dirToCam.set(0, 0, 1);

        // Position camera in front of the selected node
        const targetDistance = 230;
        const endPos = new THREE.Vector3().addVectors(endTarget, dirToCam.multiplyScalar(targetDistance));

        // Calculate quadratic Bezier control point to simulate a cinematic spaceship banking curved entry
        const midPoint = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
        const lineVec = new THREE.Vector3().subVectors(endPos, startPos);
        const perpVec = new THREE.Vector3(-lineVec.z, lineVec.y + 120, lineVec.x).normalize().multiplyScalar(lineVec.length() * 0.45);
        const controlPos = new THREE.Vector3().addVectors(midPoint, perpVec);

        // Calculate pull-back properties: direction and maximum distance
        const pullDir = startPos.clone().sub(targetRef.current).normalize();
        if (pullDir.lengthSq() === 0) pullDir.set(0, 0, 1);
        const pathDistance = startPos.distanceTo(endPos);
        const pullMaxDist = Math.max(50, Math.min(220, pathDistance * 0.28));

        flightRef.current = {
          active: true,
          progress: 0,
          duration: 105, // Beautiful, highly-polished 1.75 second animation at 60 FPS
          startPos,
          controlPos,
          endPos,
          startTarget: targetRef.current.clone(),
          endTarget,
          targetNodeId: selectedNode.id,
          pullDir,
          pullMaxDist,
        };
      }
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true, // transparent background for CSS nebulae to shine through
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Ambient lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // 2. Stars Particle Field (Dense, immersive stardust galaxy matching the user's cyan-blue reference image)
    const createStarTexture = (colorStr: string) => {
      const starCanvas = document.createElement('canvas');
      starCanvas.width = 16;
      starCanvas.height = 16;
      const starCtx = starCanvas.getContext('2d')!;
      const grad = starCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.25, '#ffffff');
      grad.addColorStop(0.65, colorStr);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      starCtx.fillStyle = grad;
      starCtx.fillRect(0, 0, 16, 16);
      return new THREE.CanvasTexture(starCanvas);
    };

    const cyanStarTex = createStarTexture('rgba(0, 229, 255, 0.9)');
    const blueStarTex = createStarTexture('rgba(37, 99, 235, 0.85)');
    const whiteStarTex = createStarTexture('rgba(255, 255, 255, 0.95)');

    // Star Field 1: Dense Cyan/Teal Galactic Belt (concentrated horizontally)
    const starsCount1 = 8000;
    const starsGeom1 = new THREE.BufferGeometry();
    const starsPositions1 = new Float32Array(starsCount1 * 3);
    for (let i = 0; i < starsCount1 * 3; i += 3) {
      const theta = Math.random() * Math.PI * 2;
      const r = 80 + Math.random() * 820;
      starsPositions1[i] = r * Math.cos(theta);
      // Create a dense horizontal stardust lane/belt by clamping Y range tightly
      starsPositions1[i + 1] = (Math.random() - 0.5) * 110 + (Math.sin(r * 0.01) * 35);
      starsPositions1[i + 2] = r * Math.sin(theta);
    }
    starsGeom1.setAttribute('position', new THREE.BufferAttribute(starsPositions1, 3));
    const starsMat1 = new THREE.PointsMaterial({
      map: cyanStarTex,
      size: 1.3,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField1 = new THREE.Points(starsGeom1, starsMat1);
    scene.add(starField1);

    // Star Field 2: Broad deep blue twinkling nebula stars
    const starsCount2 = 6000;
    const starsGeom2 = new THREE.BufferGeometry();
    const starsPositions2 = new Float32Array(starsCount2 * 3);
    for (let i = 0; i < starsCount2 * 3; i += 3) {
      const theta = Math.random() * Math.PI * 2;
      const r = 40 + Math.random() * 860;
      starsPositions2[i] = r * Math.cos(theta) + (Math.random() - 0.5) * 60;
      starsPositions2[i + 1] = (Math.random() - 0.5) * 240;
      starsPositions2[i + 2] = r * Math.sin(theta) + (Math.random() - 0.5) * 60;
    }
    starsGeom2.setAttribute('position', new THREE.BufferAttribute(starsPositions2, 3));
    const starsMat2 = new THREE.PointsMaterial({
      map: blueStarTex,
      size: 1.5,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField2 = new THREE.Points(starsGeom2, starsMat2);
    scene.add(starField2);

    // Star Field 3: Scattered bright white/pale blue background stars
    const starsCount3 = 2500;
    const starsGeom3 = new THREE.BufferGeometry();
    const starsPositions3 = new Float32Array(starsCount3 * 3);
    for (let i = 0; i < starsCount3 * 3; i += 3) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 250 + Math.random() * 950;
      starsPositions3[i] = r * Math.sin(phi) * Math.sin(theta);
      starsPositions3[i + 1] = r * Math.cos(phi) * 0.65; // squashed sphere
      starsPositions3[i + 2] = r * Math.sin(phi) * Math.cos(theta);
    }
    starsGeom3.setAttribute('position', new THREE.BufferAttribute(starsPositions3, 3));
    const starsMat3 = new THREE.PointsMaterial({
      map: whiteStarTex,
      size: 1.0,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField3 = new THREE.Points(starsGeom3, starsMat3);
    scene.add(starField3);

    // 3. Nebula Gaseous Clouds (Cyan/blue space nebulae matching the image)
    const nebulaClouds: THREE.Mesh[] = [];
    const nebulaColors = ['#00e5ff', '#0284c7', '#0284c7', '#0ea5e9'];
    const nebulaGeom = new THREE.PlaneGeometry(450, 450);

    nebulaColors.forEach((colorStr, idx) => {
      const texture = createNebulaTexture(colorStr);
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      for (let k = 0; k < 2; k++) {
        const mesh = new THREE.Mesh(nebulaGeom, material);
        mesh.position.set(
          (Math.random() - 0.5) * 600,
          (Math.random() - 0.5) * 150,
          (Math.random() - 0.5) * 600
        );
        mesh.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        scene.add(mesh);
        nebulaClouds.push(mesh);
      }
    });

    // 4. Music Node Sprite Mesh representation
    const nodeSpriteMap = new Map<string, THREE.Sprite>();
    const spriteToNode = new Map<THREE.Sprite, MusicNode>();
    const spritesGroup = new THREE.Group();
    scene.add(spritesGroup);

    // Pre-create ripple sprites for the glowing green soundwave ripple effect
    const rippleSprites: THREE.Sprite[] = [];
    const rippleCount = 5; // Multi-layered visualizer parts (Core bloom, 2x shockwave, 1x hologram, 1x crosshair)
    for (let i = 0; i < rippleCount; i++) {
      const rippleMat = new THREE.SpriteMaterial({
        map: getRippleTexture('#10B981'), // Temporary fallback texture map
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0,
      });
      // Clone the material so each index can independently adjust map, rotation and opacity
      const s = new THREE.Sprite(rippleMat.clone());
      s.visible = false;
      spritesGroup.add(s);
      rippleSprites.push(s);
    }

    const updateSprites = () => {
      const nodes = nodesRef.current;
      const vis = getLiveVisualizerValues();

      nodes.forEach((node) => {
        const displayColor = getNodeDisplayColor(node);
        let sprite = nodeSpriteMap.get(node.id);
        if (!sprite) {
          const material = new THREE.SpriteMaterial({
            map: getGlowTexture(displayColor),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          sprite = new THREE.Sprite(material);
          nodeSpriteMap.set(node.id, sprite);
          spriteToNode.set(sprite, node);
          spritesGroup.add(sprite);
        } else {
          // Dynamic update of texture based on current interactive state color
          sprite.material.map = getGlowTexture(displayColor);
        }

        // Apply 3D coordinate
        sprite.position.set(node.x!, node.y!, node.z!);

        // Determine highlighted states
        const isHovered = hoverNodeRef.current && hoverNodeRef.current.id === node.id;
        const isSelected = selectedNodeRef.current && selectedNodeRef.current.id === node.id;
        const isSelectedB = selectedNodeBRef.current && selectedNodeBRef.current.id === node.id;
        const isAnySelected = !!selectedNodeRef.current;
        const isConnected = selectedNodeRef.current && MUSIC_LINKS.some(l => 
          (l.source === node.id && l.target === selectedNodeRef.current!.id) || 
          (l.target === node.id && l.source === selectedNodeRef.current!.id)
        );
        const isConnectedB = selectedNodeBRef.current && MUSIC_LINKS.some(l => 
          (l.source === node.id && l.target === selectedNodeBRef.current!.id) || 
          (l.target === node.id && l.source === selectedNodeBRef.current!.id)
        );

        const isSearched = searchQueryRef.current 
          ? node.name.toLowerCase().includes(searchQueryRef.current.toLowerCase()) || (node.chineseName && node.chineseName.includes(searchQueryRef.current))
          : false;

        // Custom Scaling - refined to make nodes delicate and less giant/clunky
        let scaleFactor = node.radius * 1.1;
        if (isSelected || isSelectedB || isSearched) {
          scaleFactor = node.radius * 1.6;
          if (isSelected) {
            // Elegant, tight live-beat pulse tied directly to bass
            const pulse = 1.0 + vis.bass * 0.15;
            scaleFactor = scaleFactor * pulse;
          }
        } else if (isHovered) {
          scaleFactor = node.radius * 1.4;
        } else if (isAnySelected && !isConnected && !isConnectedB) {
          scaleFactor = node.radius * 0.65;
        }
        sprite.scale.set(scaleFactor, scaleFactor, 1);

        // Opacity checks
        let opacityVal = 0.9;
        if (isAnySelected && !isSelected && !isSelectedB && !isConnected && !isConnectedB && !isSearched) {
          opacityVal = 0.15;
        } else if (isSearched) {
          opacityVal = 1.0;
        }
        sprite.material.opacity = opacityVal;
      });
    };

    // 5. Constellation Filament Links Geometry representation
    const lineGeom = new THREE.BufferGeometry();
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lineSegments = new THREE.LineSegments(lineGeom, lineMat);
    scene.add(lineSegments);

    const updateLines = () => {
      const nodes = nodesRef.current;
      const links = linksRef.current;

      const positions: number[] = [];
      const colors: number[] = [];

      links.forEach((link) => {
        const sourceNode = nodes.find(n => n.id === link.source);
        const targetNode = nodes.find(n => n.id === link.target);
        if (!sourceNode || !targetNode) return;

        // Compute 3D segment coordinates
        positions.push(sourceNode.x!, sourceNode.y!, sourceNode.z!);
        positions.push(targetNode.x!, targetNode.y!, targetNode.z!);

        const isASelected = selectedNodeRef.current && (sourceNode.id === selectedNodeRef.current.id || targetNode.id === selectedNodeRef.current.id);
        const isBSelected = selectedNodeBRef.current && (sourceNode.id === selectedNodeBRef.current.id || targetNode.id === selectedNodeBRef.current.id);
        const isComparisonLink = selectedNodeRef.current && selectedNodeBRef.current && (
          (sourceNode.id === selectedNodeRef.current.id && targetNode.id === selectedNodeBRef.current.id) ||
          (sourceNode.id === selectedNodeBRef.current.id && targetNode.id === selectedNodeRef.current.id)
        );

        let colorA = new THREE.Color(getNodeDisplayColor(sourceNode));
        let colorB = new THREE.Color(getNodeDisplayColor(targetNode));

        if (isComparisonLink) {
          colorA.setHex(0xf59e0b); // golden DNA thread
          colorB.setHex(0xf59e0b);
        } else if (selectedNodeRef.current && selectedNodeBRef.current) {
          // Dim completely on comparison focus
          colorA.multiplyScalar(0.02);
          colorB.multiplyScalar(0.02);
        } else if (selectedNodeRef.current) {
          if (isASelected || isBSelected) {
            colorA.multiplyScalar(0.95);
            colorB.multiplyScalar(0.95);
          } else {
            colorA.multiplyScalar(0.06);
            colorB.multiplyScalar(0.06);
          }
        } else {
          colorA.multiplyScalar(0.25);
          colorB.multiplyScalar(0.25);
        }

        colors.push(colorA.r, colorA.g, colorA.b);
        colors.push(colorB.r, colorB.g, colorB.b);
      });

      lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      lineGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      lineGeom.attributes.position.needsUpdate = true;
      lineGeom.attributes.color.needsUpdate = true;
    };

    // 6. Dynamic 3D Orbit paths / Celestial Rings drawing helper
    const orbitRingsGroup = new THREE.Group();
    scene.add(orbitRingsGroup);

    const rebuildOrbitRings = () => {
      // Clear current rings
      while(orbitRingsGroup.children.length > 0) {
        const obj = orbitRingsGroup.children[0];
        orbitRingsGroup.remove(obj);
      }

      if (viewDimension === 'region') {
        const hubs = [orbitCenters.region_cn, orbitCenters.region_kr, orbitCenters.region_us_eu];
        hubs.forEach(h => {
          const colorHex = new THREE.Color(h.color).getHex();
          // Inner Ring (radius 100) and Outer Ring (radius 170)
          [100, 170].forEach(r => {
            const pts = [];
            const tilt = h.x > 0 ? 0.25 : -0.15;
            for (let i = 0; i <= 64; i++) {
              const ang = (i / 64) * Math.PI * 2;
              pts.push(new THREE.Vector3(
                h.x + Math.cos(ang) * r,
                h.y + Math.sin(ang) * Math.cos(tilt) * r,
                h.z + Math.sin(ang) * Math.sin(tilt) * r
              ));
            }
            const ringGeom = new THREE.BufferGeometry().setFromPoints(pts);
            const ringMat = new THREE.LineBasicMaterial({
              color: colorHex,
              transparent: true,
              opacity: 0.08,
            });
            const line = new THREE.Line(ringGeom, ringMat);
            orbitRingsGroup.add(line);
          });
        });
      } else if (viewDimension === 'genre') {
        const ringRadii = [80, 155, 230, 305, 380];
        const ringColors = ['#F43F5E', '#EC4899', '#10B981', '#D97706', '#06B6D4'];
        ringRadii.forEach((r, idx) => {
          const pts = [];
          const tilt = 0.3;
          for (let i = 0; i <= 64; i++) {
            const ang = (i / 64) * Math.PI * 2;
            pts.push(new THREE.Vector3(
              Math.cos(ang) * r,
              Math.sin(ang) * Math.cos(tilt) * r,
              Math.sin(ang) * Math.sin(tilt) * r
            ));
          }
          const ringGeom = new THREE.BufferGeometry().setFromPoints(pts);
          const ringMat = new THREE.LineBasicMaterial({
            color: new THREE.Color(ringColors[idx]).getHex(),
            transparent: true,
            opacity: 0.08,
          });
          const line = new THREE.Line(ringGeom, ringMat);
          orbitRingsGroup.add(line);
        });
      }
    };

    rebuildOrbitRings();

    // 7. Raycaster for clicking / hovering
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    const checkHoverIn3D = () => {
      // Prioritise pixel-perfect DOM hover events from labels to prevent fighting and flickering
      if (hoveringHtmlNodeIdRef.current !== null) {
        return;
      }

      let closestNode: MusicNode | null = null;
      let minDistance = 35; // Generous 35px hover threshold
      
      const tempV = new THREE.Vector3();
      const halfW = width / 2;
      const halfH = height / 2;
      const camPos = camera.position;

      nodesRef.current.forEach(node => {
        tempV.set(node.x!, node.y!, node.z || 0);
        
        // Skip if behind camera
        const distToCam = camPos.distanceTo(tempV);
        tempV.project(camera);
        if (tempV.z > 1) return;

        const screenX = (tempV.x * halfW) + halfW;
        const screenY = -(tempV.y * halfH) + halfH;

        const dx = mousePosRef.current.x - screenX;
        const dy = mousePosRef.current.y - screenY;
        const screenDist = Math.sqrt(dx * dx + dy * dy);

        // Adjust base hover radius: larger stars have a larger hotzone
        const scaleFactor = 450 / Math.max(1, distToCam);
        const baseHoverRadius = Math.max(node.radius * scaleFactor, 22);
        const finalHoverThreshold = Math.max(baseHoverRadius, 28);
        
        if (screenDist < finalHoverThreshold && screenDist < minDistance) {
          closestNode = node;
          minDistance = screenDist;
        }
      });

      hoverNodeRef.current = closestNode;
    };

    // 8. Projection helper for crisp HTML text labels overlay
    const projectHTMLTextLabels = () => {
      const container = labelsContainerRef.current;
      if (!container) return;

      const nodes = nodesRef.current;
      const halfW = width / 2;
      const halfH = height / 2;
      const projectedVec = new THREE.Vector3();

      const camPos = camera.position;
      const nodePos = new THREE.Vector3();

      nodes.forEach((node) => {
        let el = labelElementsCache.get(node.id);
        if (!el) {
          el = document.getElementById(`label-3d-${node.id}`) || undefined;
          if (el) labelElementsCache.set(node.id, el);
        }
        if (!el) return;

        nodePos.set(node.x!, node.y!, node.z!);
        const dist = camPos.distanceTo(nodePos);

        // Apply interactive focus opacity and sizing
        const isHovered = hoverNodeRef.current && hoverNodeRef.current.id === node.id;
        const isSelected = selectedNodeRef.current && selectedNodeRef.current.id === node.id;
        const isSelectedB = selectedNodeBRef.current && selectedNodeBRef.current.id === node.id;
        const isAnySelected = !!selectedNodeRef.current;
        const isConnected = selectedNodeRef.current && MUSIC_LINKS.some(l => 
          (l.source === node.id && l.target === selectedNodeRef.current!.id) || 
          (l.target === node.id && l.source === selectedNodeRef.current!.id)
        );
        const isConnectedB = selectedNodeBRef.current && MUSIC_LINKS.some(l => 
          (l.source === node.id && l.target === selectedNodeBRef.current!.id) || 
          (l.target === node.id && l.source === selectedNodeBRef.current!.id)
        );

        const isSearched = searchQueryRef.current 
          ? node.name.toLowerCase().includes(searchQueryRef.current.toLowerCase()) || (node.chineseName && node.chineseName.includes(searchQueryRef.current))
          : false;

        // Visual density filtering: only show normal song labels if within close distance, or if hovered/searched/selected/connected
        const isImportant = node.radius > 7 || isSelected || isSelectedB || isHovered || isSearched || isConnected || isConnectedB;
        if (!isImportant && dist > 380) {
          el.style.display = 'none';
          return;
        }

        const perspectiveScale = 450 / Math.max(1, dist);

        projectedVec.copy(nodePos);
        projectedVec.project(camera);

        // Hide if behind the starmap lens
        if (projectedVec.z > 1) {
          el.style.display = 'none';
          return;
        }

        let op = 0.85;
        let scale = 1.0;

        if (isSelected || isSelectedB || isHovered || isSearched) {
          op = 1.0;
          scale = 1.18;
        } else if (isConnected || isConnectedB) {
          op = 0.92;
          scale = 1.05;
        } else if (isAnySelected && !isConnected && !isConnectedB) {
          op = 0.45;
          scale = 0.88;
        } else if (node.type === 'song') {
          op = 0.55; // fade normal song labels slightly to prevent text clashing
        }

        const screenX = (projectedVec.x * halfW) + halfW;
        const screenY = -(projectedVec.y * halfH) + halfH;

        // Position crisp overlay centered directly below the node star, scaling the offset with 3D perspective
        const displayRadius = node.radius;
        const apparentRadius = displayRadius * perspectiveScale * 0.95;
        const offsetHeight = apparentRadius + 8;
        el.style.transform = `translate3d(${screenX}px, ${screenY + offsetHeight}px, 0) translate(-50%, -50%) scale(${scale})`;
        el.style.display = 'block';
        el.style.opacity = String(op);
      });
    };

    // 9. ANIMATION RUN LOOP
    let animationId: number;
    let idleRotationTimer = 0;

    const tick3D = () => {
      // Apply Force Simulation Updates
      runPhysicsStep();

      // Slow idle ambient galaxy rotation when not rotating actively
      if (!isPanningRef.current && dragNodeRef.current === null) {
        idleRotationTimer += 0.00015;
        thetaRef.current += 0.00012; // extremely slow ambient orbit twist
      }

      // Update camera positioning using spherical orbits or Bezier spaceship flight transition
      if (flightRef.current.active) {
        // Spacecraft flight transition via quadratic Bézier curve
        flightRef.current.progress += 1 / flightRef.current.duration;
        if (flightRef.current.progress >= 1.0) {
          flightRef.current.progress = 1.0;
        }

        const t = flightRef.current.progress;

        // Custom multi-phase non-linear progress curve:
        // Phase 1 (0 to 0.3): Pull back slowly (progresses forward very slowly, up to 6%)
        // Phase 2 (0.3 to 1.0): Fast, high-acceleration fly-in with a smooth deceleration at the very end
        let u = 0;
        let currentPullDist = 0;

        if (t < 0.3) {
          const normT = t / 0.3; // 0 to 1
          // u climbs slowly up to 0.06
          u = 0.06 * Math.sin(normT * Math.PI / 2);
          // Pullback distance rises smoothly to pullMaxDist
          currentPullDist = flightRef.current.pullMaxDist * Math.sin(normT * Math.PI / 2);
        } else {
          const normT = (t - 0.3) / 0.7; // 0 to 1
          // Rapid non-linear fly-in. We use cubic ease-out to start extremely fast and decelerate gracefully.
          const easeOut = 1 - Math.pow(1 - normT, 3);
          u = 0.06 + (1.0 - 0.06) * easeOut;
          // Pullback distance decays rapidly to 0 using a smooth cubic decay
          currentPullDist = flightRef.current.pullMaxDist * Math.pow(1 - normT, 3);
        }

        const p0 = flightRef.current.startPos;
        const p1 = flightRef.current.controlPos;

        let currentEndTarget = flightRef.current.endTarget;
        let currentEndPos = flightRef.current.endPos;

        const targetNode = nodesRef.current.find(n => n.id === flightRef.current.targetNodeId);
        if (targetNode) {
          currentEndTarget = new THREE.Vector3(targetNode.x!, targetNode.y!, targetNode.z || 0);
          const offsetVec = flightRef.current.endPos.clone().sub(flightRef.current.endTarget);
          currentEndPos = currentEndTarget.clone().add(offsetVec);
        }

        // Quadratic Bezier interpolation for the base curved path
        const basePathX = (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * p1.x + u * u * currentEndPos.x;
        const basePathY = (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * p1.y + u * u * currentEndPos.y;
        const basePathZ = (1 - u) * (1 - u) * p0.z + 2 * (1 - u) * u * p1.z + u * u * currentEndPos.z;

        // Apply pullback offset along the pullback direction vector
        const x = basePathX + flightRef.current.pullDir.x * currentPullDist;
        const y = basePathY + flightRef.current.pullDir.y * currentPullDist;
        const z = basePathZ + flightRef.current.pullDir.z * currentPullDist;
        camera.position.set(x, y, z);

        // Interpolate lookAt target smoothly to keep star locked in screen center
        const t0 = flightRef.current.startTarget;
        targetRef.current.set(
          t0.x + (currentEndTarget.x - t0.x) * u,
          t0.y + (currentEndTarget.y - t0.y) * u,
          t0.z + (currentEndTarget.z - t0.z) * u
        );
        camera.lookAt(targetRef.current);

        if (flightRef.current.progress >= 1.0) {
          flightRef.current.active = false;
          
          // Re-synchronize camera angles for future mouse orbit controls
          const dx = camera.position.x - targetRef.current.x;
          const dy = camera.position.y - targetRef.current.y;
          const dz = camera.position.z - targetRef.current.z;
          const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
          radiusRef.current = r;
          phiRef.current = Math.acos(Math.max(-0.99, Math.min(0.99, dy / r)));
          thetaRef.current = Math.atan2(dx, dz);
        }
      } else {
        // If there is a selected node, keep targetRef locked on its live moving position
        if (selectedNodeRef.current) {
          const targetNode = nodesRef.current.find(n => n.id === selectedNodeRef.current!.id);
          if (targetNode) {
            targetRef.current.set(targetNode.x!, targetNode.y!, targetNode.z || 0);
          }
        }

        // Update camera positioning using spherical orbits with inertia damping
        const phiClamped = Math.max(0.1, Math.min(Math.PI - 0.1, phiRef.current));
        const targetCamX = targetRef.current.x + radiusRef.current * Math.sin(phiClamped) * Math.sin(thetaRef.current);
        const targetCamY = targetRef.current.y + radiusRef.current * Math.cos(phiClamped);
        const targetCamZ = targetRef.current.z + radiusRef.current * Math.sin(phiClamped) * Math.cos(thetaRef.current);

        // Interpolate for buttery-smooth damping glide
        camera.position.x += (targetCamX - camera.position.x) * 0.1;
        camera.position.y += (targetCamY - camera.position.y) * 0.1;
        camera.position.z += (targetCamZ - camera.position.z) * 0.1;
        camera.lookAt(targetRef.current);
      }
      camera.updateMatrixWorld();

      // Track last position to avoid camera reset jumps when selectedNode re-runs useEffect
      lastCamPosRef.current = camera.position.clone();

      // Update custom-colored wave ripple sprites in 3D
      if (selectedNodeRef.current) {
        const targetNode = nodesRef.current.find(n => n.id === selectedNodeRef.current!.id);
        if (targetNode) {
          const vis = getLiveVisualizerValues();
          const t = (Date.now() * 0.0014) % 1.0; 
          const displayColor = getNodeDisplayColor(targetNode);
          const baseScale = targetNode.radius * 2.0;

          rippleSprites.forEach((s, idx) => {
            s.position.set(targetNode.x!, targetNode.y!, targetNode.z || 0);
            const mat = s.material as THREE.SpriteMaterial;

            if (idx === 0) {
              // 1. Core Pulsating Light Flare Aura (Core bloom) - Soft ambient glow restored
              mat.map = getGlowTexture(displayColor);
              const targetScale = baseScale * (1.15 + vis.intensity * 0.3);
              s.scale.set(targetScale, targetScale, 1);
              mat.opacity = 0.25 + vis.intensity * 0.35;
              mat.rotation = Date.now() * 0.0008;
            } 
            else if (idx === 1) {
              // 2. First Cosmic Shockwave (Expanding energy halo) - compact expansion
              const progress = t;
              mat.map = getEnergyRingTexture(displayColor);
              const targetScale = baseScale + progress * (12 + vis.bass * 24);
              s.scale.set(targetScale, targetScale, 1);
              mat.opacity = (1.0 - progress) * (0.4 + vis.bass * 0.4);
              mat.rotation = progress * 0.6;
            } 
            else if (idx === 2) {
              // 3. Second Cosmic Shockwave (Interleaved Phase) - compact expansion
              const progress = (t + 0.5) % 1.0;
              mat.map = getEnergyRingTexture(displayColor);
              const targetScale = baseScale + progress * (12 + vis.bass * 24);
              s.scale.set(targetScale, targetScale, 1);
              mat.opacity = (1.0 - progress) * (0.4 + vis.bass * 0.4);
              mat.rotation = -progress * 0.6;
            } 
            else if (idx === 3) {
              // 4. Holographic Segmented Ring (Rotating orbit gauge) - elegant close-fitting orbit
              mat.map = getHologramRingTexture(displayColor);
              const targetScale = baseScale * (1.35 + Math.sin(Date.now() * 0.003) * 0.05) * (1.0 + vis.highs * 0.15);
              s.scale.set(targetScale, targetScale, 1);
              mat.opacity = 0.45 + vis.highs * 0.35;
              mat.rotation = Date.now() * -0.0016;
            } 
            else if (idx === 4) {
              // 5. Star Flare / Targeting Bracket Crosshair - subtle outer bounding brackets
              mat.map = getCrosshairTexture(displayColor);
              const targetScale = baseScale * (1.65 + vis.intensity * 0.15);
              s.scale.set(targetScale, targetScale, 1);
              mat.opacity = 0.4 + vis.intensity * 0.35;
              mat.rotation = Date.now() * 0.0005;
            }

            s.visible = true;
          });
        } else {
          rippleSprites.forEach(s => { s.visible = false; });
        }
      } else {
        rippleSprites.forEach(s => { s.visible = false; });
      }

      // Rotate background nebulae and starfields slowly with counter-rotational depth
      starField1.rotation.y += 0.00016;
      starField2.rotation.y -= 0.00012;
      starField3.rotation.y += 0.00008;
      
      // Ambient atmospheric breathing of interstellar gases
      const breatheScale = 1.0 + Math.sin(Date.now() * 0.0003) * 0.06;
      nebulaClouds.forEach((neb, idx) => {
        neb.rotation.z += 0.00012 * (idx % 2 === 0 ? 1 : -1);
        neb.scale.set(breatheScale, breatheScale, 1.0);
      });

      // Update 3D nodes and link lines
      updateSprites();
      updateLines();

      // Check hovering raycast
      checkHoverIn3D();

      // Project starmap labels onto screen
      projectHTMLTextLabels();

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(tick3D);
    };

    tick3D();

    // 10. CLEANUP ON DISMOUNT
    return () => {
      cancelAnimationFrame(animationId);
      renderer.dispose();
      threeCameraRef.current = null;
    };
  }, [is3D, viewDimension]);


  // --- PRIMARY UNIFIED PHYSICS SOLVER BLOCK ---
  const runPhysicsStep = () => {
    // Keep simulation active if a node is being dragged by the user
    if (dragNodeRef.current !== null) {
      alphaRef.current = 1.0;
    }

    if (alphaRef.current <= 0.005) {
      // Keep a very tiny slow ambient drift even when cooled down, so nodes float gently without any jittering
      const time = Date.now() * 0.0004;
      nodesRef.current.forEach(node => {
        if (node === dragNodeRef.current) return; // ignore grabbed node
        const seed = (Math.sin(node.id.charCodeAt(0) || 0) * 1000) % 20;
        node.vx = Math.sin(time + seed) * 0.04;
        node.vy = Math.cos(time * 0.85 + seed * 1.5) * 0.04;
        node.vz = Math.sin(time * 0.6 + seed * 2.3) * 0.02;
        node.x! += node.vx;
        node.y! += node.vy;
        node.z = (node.z || 0) + node.vz;
      });
      return;
    }

    const nodes = nodesRef.current;
    const links = linksRef.current;

    // Create O(1) lookup map for massive speedup with 500 nodes
    const nodeMap = new Map<string, MusicNode>();
    nodes.forEach(n => nodeMap.set(n.id, n));

    // Core physics parameters
    const gravity = 0.004;
    const friction = 0.76;
    const charge = -80;
    const spring = 0.012;

    nodes.forEach((node) => {
      if (node === dragNodeRef.current) return; // ignore grabbed node

      let fx = 0;
      let fy = 0;
      let fz = 0;

      // Force A: Coulomb Repulsion Force (3D electrostatic charge) with aggressive early-exit optimizations
      nodes.forEach((other) => {
        if (node.id === other.id) return;
        const dx = node.x! - other.x!;
        if (dx > 160 || dx < -160) return; // early box-exit for performance
        const dy = node.y! - other.y!;
        if (dy > 160 || dy < -160) return; // early box-exit for performance
        const dz = (node.z || 0) - (other.z || 0);
        if (dz > 160 || dz < -160) return; // early box-exit for performance

        const distSq = dx * dx + dy * dy + dz * dz + 400; // soft damp
        const dist = Math.sqrt(distSq);

        if (dist < 320) {
          const force = (-charge * (node.radius + other.radius)) / distSq;
          fx += (dx / dist) * force;
          fy += (dy / dist) * force;
          fz += (dz / dist) * force;
        }
      });

      // Force B: Orbital Gravity Fields
      if (viewDimension === 'region') {
        let targetHub = orbitCenters.center;
        let orbitRadius = 140;

        const regHub = (orbitCenters as any)[node.region || ''];
        if (regHub) {
          targetHub = regHub;

          if (node.orbitAngle === undefined) {
            const dx = node.x! - targetHub.x;
            const dy = node.y! - targetHub.y;
            node.orbitAngle = Math.atan2(dy, dx);
          }

          // Inclined celestial orbit planes
          const incl = 0.25;

          const targetX = targetHub.x + Math.cos(node.orbitAngle) * orbitRadius;
          const targetY = targetHub.y + Math.sin(node.orbitAngle) * Math.cos(incl) * orbitRadius;
          const targetZ = (targetHub.z || 0) + Math.sin(node.orbitAngle) * Math.sin(incl) * orbitRadius;

          fx += (targetX - node.x!) * 0.015;
          fy += (targetY - node.y!) * 0.015;
          fz += (targetZ - node.z!) * 0.015;
        }
      } else if (viewDimension === 'genre') {
        const genreList = ['genre_pop', 'genre_rnb', 'genre_hiphop', 'genre_jazz', 'genre_electronic'];
        const ringIndex = genreList.indexOf(node.genre || '');

        if (ringIndex !== -1) {
          const ringRadius = 80 + ringIndex * 75;

          if (node.orbitAngle === undefined) {
            node.orbitAngle = Math.atan2(node.y!, node.x!) || Math.random() * Math.PI * 2;
          }

          // Saturn orbital ring tilt
          const tilt = 0.3;
          const targetX = Math.cos(node.orbitAngle) * ringRadius;
          const targetY = Math.sin(node.orbitAngle) * Math.cos(tilt) * ringRadius;
          const targetZ = Math.sin(node.orbitAngle) * Math.sin(tilt) * ringRadius;

          fx += (targetX - node.x!) * 0.015;
          fy += (targetY - node.y!) * 0.015;
          fz += (targetZ - node.z!) * 0.015;
        } else {
          fx += (orbitCenters.center.x - node.x!) * gravity;
          fy += (orbitCenters.center.y - node.y!) * gravity;
          fz += (0 - node.z!) * gravity;
        }
      } else {
        // Majestic Spiral Galaxy layout on "All Orbits" view
        if (node.orbitAngle === undefined) {
          node.orbitAngle = Math.atan2(node.y!, node.x!) || Math.random() * Math.PI * 2;
        }

        const baseDist = Math.sqrt(node.x! * node.x! + node.y! * node.y!) || 50;
        const armAngle = node.orbitAngle + (baseDist / 180);
        const targetX = Math.cos(armAngle) * baseDist;
        const targetY = Math.sin(armAngle) * baseDist;
        const targetZ = Math.sin(armAngle * 2) * (30 + baseDist * 0.05);

        fx += (targetX - node.x!) * 0.012 + (0 - node.x!) * gravity;
        fy += (targetY - node.y!) * 0.012 + (0 - node.y!) * gravity;
        fz += (targetZ - node.z!) * 0.012 + (0 - node.z!) * gravity;
      }

      // Force D: Ambient slow floating drift
      const ambientTime = Date.now() * 0.0004;
      const seed = (Math.sin(node.id.charCodeAt(0) || 0) * 1000) % 20;
      fx += Math.sin(ambientTime + seed) * 0.05;
      fy += Math.cos(ambientTime * 0.85 + seed * 1.5) * 0.05;
      fz += Math.sin(ambientTime * 0.6 + seed * 2.3) * 0.03;

      // Apply velocities scaled by simulation temperature and damp with friction
      node.vx = (node.vx! + fx * alphaRef.current) * friction;
      node.vy = (node.vy! + fy * alphaRef.current) * friction;
      node.vz = ((node.vz || 0) + fz * alphaRef.current) * friction;

      // SPEED LIMIT: Dynamic speed limit based on current simulation energy (alpha)
      // Caps the movement speed during active transitions to prevent any sudden jumps/bounces
      const maxSpeed = 0.15 + 1.25 * alphaRef.current;
      const speedSq = node.vx * node.vx + node.vy * node.vy + node.vz * node.vz;
      if (speedSq > maxSpeed * maxSpeed) {
        const speed = Math.sqrt(speedSq);
        node.vx = (node.vx / speed) * maxSpeed;
        node.vy = (node.vy / speed) * maxSpeed;
        node.vz = (node.vz / speed) * maxSpeed;
      }

      if (Math.abs(node.vx) < 0.05) node.vx = 0;
      if (Math.abs(node.vy) < 0.05) node.vy = 0;
      if (Math.abs(node.vz) < 0.05) node.vz = 0;

      node.x! += node.vx!;
      node.y! += node.vy!;
      node.z = (node.z || 0) + node.vz;
    });

    // Force C: Constellation link springs attraction (using O(1) nodeMap lookups)
    links.forEach((link) => {
      const sourceNode = nodeMap.get(link.source);
      const targetNode = nodeMap.get(link.target);
      if (!sourceNode || !targetNode) return;

      const dx = targetNode.x! - sourceNode.x!;
      const dy = targetNode.y! - sourceNode.y!;
      const dz = (targetNode.z || 0) - (sourceNode.z || 0);
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.1;

      let desiredLen = 140;
      if (link.type === 'stylistically_linked') desiredLen = 220;
      if (viewDimension !== 'all') desiredLen = 100;

      const k = (dist - desiredLen) * spring * (link.strength || 0.5);

      const fX = (dx / dist) * k;
      const fY = (dy / dist) * k;
      const fZ = (dz / dist) * k;

      if (sourceNode !== dragNodeRef.current) {
        sourceNode.vx! += fX * alphaRef.current;
        sourceNode.vy! += fY * alphaRef.current;
        sourceNode.vz! += fZ * alphaRef.current;
      }
      if (targetNode !== dragNodeRef.current) {
        targetNode.vx! -= fX * alphaRef.current;
        targetNode.vy! -= fY * alphaRef.current;
        targetNode.vz! -= fZ * alphaRef.current;
      }
    });

    // Decay simulation temperature (alpha) on each frame
    alphaRef.current *= 0.985;
  };


  // --- INTERACTION & EVENT HANDLERS ---

  // Resize handler for resizing 2D and 3D scenes
  useEffect(() => {
    const handleResize = () => {
      const container = containerRef.current;
      if (!container) return;

      if (canvasRef.current) {
        canvasRef.current.width = container.clientWidth;
        canvasRef.current.height = container.clientHeight;
        if (transformRef.current.x === 0 && transformRef.current.y === 0) {
          transformRef.current.x = container.clientWidth / 2;
          transformRef.current.y = container.clientHeight / 2;
        }
      }
    };

    const observer = new ResizeObserver(() => handleResize());
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    handleResize();

    return () => observer.disconnect();
  }, []);

  // 2D Mouse Handlers
  const handleMouseDown2D = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const t = transformRef.current;
    const worldX = (mouseX - t.x) / t.zoom;
    const worldY = (mouseY - t.y) / t.zoom;

    let clickedNode: MusicNode | null = null;
    let minDist = Infinity;

    nodesRef.current.forEach(node => {
      const dx = worldX - node.x!;
      const dy = worldY - node.y!;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const clickRadius = Math.max(node.radius, 20);
      if (dist < clickRadius && dist < minDist) {
        clickedNode = node;
        minDist = dist;
      }
    });

    if (clickedNode) {
      dragNodeRef.current = clickedNode;
      clickedNode.vx = 0;
      clickedNode.vy = 0;
    } else {
      isPanningRef.current = true;
      startPanRef.current = { x: mouseX - t.x, y: mouseY - t.y };
    }
  };

  const handleMouseMove2D = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    mousePosRef.current = { x: mouseX, y: mouseY };

    const t = transformRef.current;
    const worldX = (mouseX - t.x) / t.zoom;
    const worldY = (mouseY - t.y) / t.zoom;

    if (dragNodeRef.current) {
      dragNodeRef.current.x = worldX;
      dragNodeRef.current.y = worldY;
      dragNodeRef.current.vx = 0;
      dragNodeRef.current.vy = 0;
    } else if (isPanningRef.current) {
      t.x = mouseX - startPanRef.current.x;
      t.y = mouseY - startPanRef.current.y;
    } else {
      let foundHover: MusicNode | null = null;
      let minDist = Infinity;

      nodesRef.current.forEach(node => {
        const dx = worldX - node.x!;
        const dy = worldY - node.y!;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const hoverRadius = Math.max(node.radius, 18);
        if (dist < hoverRadius && dist < minDist) {
          foundHover = node;
          minDist = dist;
        }
      });
      hoverNodeRef.current = foundHover;
    }
  };

  const handleMouseUp2D = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragNodeRef.current) {
      const node = dragNodeRef.current;
      if (e.shiftKey && selectedNode && selectedNode.id !== node.id) {
        onCompareNodes(selectedNode, node);
      } else {
        onSelectNode(node);
      }
      dragNodeRef.current = null;
    }
    isPanningRef.current = false;
  };

  // 3D WebGL Canvas Mouse Handlers
  const handleMouseDown3D = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvas3DRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Record down position to distinguish clicks from drags
    mouseDownScreenPos.current = { x: e.clientX, y: e.clientY };

    // If there is already a hovered node (from our high-performance screen-space proximity), prioritize it for a generous click/drag hot-zone!
    if (hoverNodeRef.current) {
      const matchedNode = hoverNodeRef.current;
      dragNodeRef.current = matchedNode;
      
      const camera = new THREE.PerspectiveCamera(60, rect.width / rect.height, 1, 2500);
      const phiClamped = Math.max(0.1, Math.min(Math.PI - 0.1, phiRef.current));
      camera.position.set(
        targetRef.current.x + radiusRef.current * Math.sin(phiClamped) * Math.sin(thetaRef.current),
        targetRef.current.y + radiusRef.current * Math.cos(phiClamped),
        targetRef.current.z + radiusRef.current * Math.sin(phiClamped) * Math.cos(thetaRef.current)
      );
      
      const nodePos = new THREE.Vector3(matchedNode.x!, matchedNode.y!, matchedNode.z || 0);
      dragDistanceRef.current = nodePos.distanceTo(camera.position);
      matchedNode.vx = 0;
      matchedNode.vy = 0;
      matchedNode.vz = 0;
      return;
    }

    // Convert mouse coordinates to NDC [-1, 1]
    const mouseX_NDC = (mouseX / rect.width) * 2 - 1;
    const mouseY_NDC = -(mouseY / rect.height) * 2 + 1;

    // Build raycaster with standard Three camera setup
    const raycaster = new THREE.Raycaster();
    const camera = new THREE.PerspectiveCamera(60, rect.width / rect.height, 1, 2500);
    const phiClamped = Math.max(0.1, Math.min(Math.PI - 0.1, phiRef.current));
    camera.position.set(
      targetRef.current.x + radiusRef.current * Math.sin(phiClamped) * Math.sin(thetaRef.current),
      targetRef.current.y + radiusRef.current * Math.cos(phiClamped),
      targetRef.current.z + radiusRef.current * Math.sin(phiClamped) * Math.cos(thetaRef.current)
    );
    camera.lookAt(targetRef.current);

    raycaster.setFromCamera(new THREE.Vector2(mouseX_NDC, mouseY_NDC), camera);

    // Filter intersected node sprites
    const spritesGroup = sceneHasNodeSpritesGroup(sceneHasSpritesGroupRef.current);
    if (spritesGroup) {
      const intersects = raycaster.intersectObjects(spritesGroup.children);
      if (intersects.length > 0) {
        const clickedSprite = intersects[0].object as THREE.Sprite;
        // Search matching MusicNode
        const matchedNode = nodesRef.current.find(n => n.id === clickedSprite.name || getSpriteNodeID(clickedSprite, spritesGroup));
        if (matchedNode) {
          dragNodeRef.current = matchedNode;
          dragDistanceRef.current = clickedSprite.position.distanceTo(camera.position);
          matchedNode.vx = 0;
          matchedNode.vy = 0;
          matchedNode.vz = 0;
          return;
        }
      }
    }

    // Start Orbit Rotation Panning
    isPanningRef.current = true;
    startPanRef.current = { x: e.clientX, y: e.clientY };
  };

  // Helper refs to keep track of WebGL reference targets
  const sceneHasSpritesGroupRef = useRef<THREE.Group | null>(null);
  const getSpriteNodeID = (sprite: THREE.Sprite, group: THREE.Group): string => {
    // Traverse cached maps
    return sprite.name || '';
  };
  const sceneHasNodeSpritesGroup = (group: THREE.Group | null) => {
    if (canvas3DRef.current) {
      // Find Group containing children
      return group;
    }
    return null;
  };

  const handleMouseMove3D = (e: React.MouseEvent) => {
    const canvas = canvas3DRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    mousePosRef.current = { x: mouseX, y: mouseY };

    if (dragNodeRef.current) {
      // Direct drag manipulation projected on screen plane
      const mouseX_NDC = (mouseX / rect.width) * 2 - 1;
      const mouseY_NDC = -(mouseY / rect.height) * 2 + 1;

      // Reconstruct temporary camera
      const camera = new THREE.PerspectiveCamera(60, rect.width / rect.height, 1, 2500);
      const phiClamped = Math.max(0.1, Math.min(Math.PI - 0.1, phiRef.current));
      camera.position.set(
        targetRef.current.x + radiusRef.current * Math.sin(phiClamped) * Math.sin(thetaRef.current),
        targetRef.current.y + radiusRef.current * Math.cos(phiClamped),
        targetRef.current.z + radiusRef.current * Math.sin(phiClamped) * Math.cos(thetaRef.current)
      );
      camera.lookAt(targetRef.current);

      const mouseVector = new THREE.Vector3(mouseX_NDC, mouseY_NDC, 0.5).unproject(camera);
      const dir = mouseVector.sub(camera.position).normalize();
      const draggedPosition = camera.position.clone().add(dir.multiplyScalar(dragDistanceRef.current));

      dragNodeRef.current.x = draggedPosition.x;
      dragNodeRef.current.y = draggedPosition.y;
      dragNodeRef.current.z = draggedPosition.z;
      dragNodeRef.current.vx = 0;
      dragNodeRef.current.vy = 0;
      dragNodeRef.current.vz = 0;
    } else if (isPanningRef.current) {
      const deltaX = e.clientX - startPanRef.current.x;
      const deltaY = e.clientY - startPanRef.current.y;

      thetaRef.current -= deltaX * 0.005;
      phiRef.current = Math.max(0.1, Math.min(Math.PI - 0.1, phiRef.current - deltaY * 0.005));

      startPanRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseUp3D = (e: React.MouseEvent) => {
    isPanningRef.current = false;

    if (dragNodeRef.current) {
      const node = dragNodeRef.current;
      dragNodeRef.current = null;

      // Click evaluation check
      const deltaMove = Math.sqrt(
        Math.pow(e.clientX - mouseDownScreenPos.current.x, 2) +
        Math.pow(e.clientY - mouseDownScreenPos.current.y, 2)
      );

      if (deltaMove < 5) {
        if (e.shiftKey && selectedNode && selectedNode.id !== node.id) {
          onCompareNodes(selectedNode, node);
        } else {
          onSelectNode(node);
        }
      }
    }
  };

  const handleLabelClick = (node: MusicNode, e: React.MouseEvent) => {
    e.stopPropagation();
    if (e.shiftKey && selectedNode && selectedNode.id !== node.id) {
      onCompareNodes(selectedNode, node);
    } else {
      onSelectNode(node);
    }
  };

  // Zoom control logic
  const handleZoom = (direction: 'in' | 'out' | 'reset') => {
    if (is3D) {
      const zoomFactor = 1.2;
      if (direction === 'in') {
        radiusRef.current = Math.max(150, radiusRef.current / zoomFactor);
      } else if (direction === 'out') {
        radiusRef.current = Math.min(1200, radiusRef.current * zoomFactor);
      } else {
        radiusRef.current = 750;
        thetaRef.current = 0.5;
        phiRef.current = 1.2;
        targetRef.current.set(0, 0, 0);
      }
      setZoomLevel(Math.round((750 / radiusRef.current) * 100));
    } else {
      const t = transformRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      const zoomFactor = 1.25;
      let oldZoom = t.zoom;
      let newZoom = t.zoom;

      if (direction === 'in') {
        newZoom = Math.min(t.zoom * zoomFactor, 3.0);
      } else if (direction === 'out') {
        newZoom = Math.max(t.zoom / zoomFactor, 0.35);
      } else {
        newZoom = 0.9;
        t.x = canvas.width / 2;
        t.y = canvas.height / 2;
      }

      t.zoom = newZoom;
      t.x = centerX - (centerX - t.x) * (newZoom / oldZoom);
      t.y = centerY - (centerY - t.y) * (newZoom / oldZoom);

      setZoomLevel(Math.round(newZoom * 100));
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (is3D) {
      const zoomFactor = e.deltaY < 0 ? 0.92 : 1.08;
      radiusRef.current = Math.max(150, Math.min(1200, radiusRef.current * zoomFactor));
      setZoomLevel(Math.round((750 / radiusRef.current) * 100));
    } else {
      const t = transformRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = 1.08;
      const oldZoom = t.zoom;
      let newZoom = t.zoom;

      if (e.deltaY < 0) {
        newZoom = Math.min(t.zoom * zoomFactor, 3.0);
      } else {
        newZoom = Math.max(t.zoom / zoomFactor, 0.35);
      }

      t.zoom = newZoom;
      t.x = mouseX - (mouseX - t.x) * (newZoom / oldZoom);
      t.y = mouseY - (mouseY - t.y) * (newZoom / oldZoom);

      setZoomLevel(Math.round(newZoom * 100));
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full bg-[#02050f] overflow-hidden select-none"
      onMouseMove={handleMouseMove3D}
      onMouseUp={handleMouseUp3D}
    >
      
      {/* Background Starry Dust Layer */}
      <div className="absolute inset-0 nebula-glow z-0 pointer-events-none" />
      <div className="absolute inset-0 star-dust opacity-30 z-0 bg-repeat pointer-events-none" />

      {/* 3D WebGL Galaxy Canvas rendering */}
      <canvas
        ref={canvas3DRef}
        onMouseDown={handleMouseDown3D}
        onWheel={handleWheel}
        className="block w-full h-full cursor-grab active:cursor-grabbing relative z-10"
      />

      {/* Crisp HTML Text Label Overlays for 3D View */}
      <div ref={labelsContainerRef} className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {MUSIC_NODES.map((node) => {
          const isSearched = searchQuery 
            ? node.name.toLowerCase().includes(searchQuery.toLowerCase()) || (node.chineseName && node.chineseName.includes(searchQuery))
            : false;
          const isSelected = selectedNode && selectedNode.id === node.id;
          const isSelectedB = selectedNodeB && selectedNodeB.id === node.id;
          const isConnected = selectedNode && MUSIC_LINKS.some(l => 
            (l.source === node.id && l.target === selectedNode.id) || 
            (l.target === node.id && l.source === selectedNode.id)
          );
          const isConnectedB = selectedNodeB && MUSIC_LINKS.some(l => 
            (l.source === node.id && l.target === selectedNodeB.id) || 
            (l.target === node.id && l.source === selectedNodeB.id)
          );
          const isAnySelected = !!selectedNode;

          return (
            <div
              key={node.id}
              id={`label-3d-${node.id}`}
              onClick={(e) => handleLabelClick(node, e)}
              onMouseEnter={() => {
                hoveringHtmlNodeIdRef.current = node.id;
                hoverNodeRef.current = node;
              }}
              onMouseLeave={() => {
                if (hoveringHtmlNodeIdRef.current === node.id) {
                  hoveringHtmlNodeIdRef.current = null;
                  hoverNodeRef.current = null;
                }
              }}
              className={`absolute left-0 top-0 select-none pointer-events-auto cursor-pointer transition-[color,background-color,border-color,opacity,box-shadow,text-shadow] duration-150 px-2 py-1 rounded-md text-[10px] tracking-wide font-medium flex items-center gap-1.5 border shadow-lg shadow-black/50 opacity-0 ${
                isSelected || isSelectedB
                  ? 'text-white font-semibold bg-indigo-650 border-indigo-400/50 shadow-[0_0_12px_rgba(99,102,241,0.35)]'
                  : isConnected || isConnectedB
                  ? 'text-slate-100 font-semibold bg-slate-800 border-slate-600/50'
                  : isSearched
                  ? 'text-violet-200 font-semibold bg-violet-950 border-violet-500/50'
                  : isAnySelected
                  ? 'text-slate-400 bg-slate-950/80 border-slate-900/30'
                  : 'text-slate-300 hover:text-white bg-slate-950 border-slate-900/60 hover:bg-slate-900 hover:border-slate-800/80'
              }`}
              style={{
                transition: 'color 150ms, background-color 150ms, border-color 150ms, opacity 150ms, box-shadow 150ms, text-shadow 150ms',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0 shadow-inner" style={{ backgroundColor: getNodeDisplayColor(node), boxShadow: `0 0 6px ${getNodeDisplayColor(node)}` }} />
              <span>{node.chineseName && node.type !== 'song' ? `${node.name} (${node.chineseName})` : node.name}</span>
            </div>
          );
        })}
      </div>

      {/* Interactive Helper Overlay Info Card */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 pointer-events-none max-w-sm">
        <div className="bg-slate-950/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-900 flex items-center gap-2.5 shadow-xl">
          <Compass className="w-4 h-4 text-violet-400 animate-spin" style={{ animationDuration: '24s' }} />
          <span className="text-[11px] font-mono font-medium tracking-wide text-slate-300 uppercase">
            {viewDimension === 'all' && 'ALL ORBITS: Organised spirals'}
            {viewDimension === 'region' && 'REGIONAL ORBITS: Solar systems'}
            {viewDimension === 'genre' && 'GENRE TRACKS: Inclined orbital rings'}
          </span>
        </div>
        
        <div className="bg-slate-950/50 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-900/30 text-[10px] text-slate-400 font-mono flex items-center gap-1.5 shadow">
          <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          <span>Click on star / label to focus. Hold <b>Shift + Click</b> to Align DNA.</span>
        </div>
      </div>

      {/* Universal Navigation Control Pod (Works on 2D and 3D) */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1 bg-slate-950/90 backdrop-blur-md px-2.5 py-2 rounded-xl border border-slate-900 shadow-2xl">
        <button
          onClick={() => handleZoom('out')}
          className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-[10px] font-mono text-slate-300 w-11 text-center select-none font-semibold">
          {zoomLevel}%
        </span>
        <button
          onClick={() => handleZoom('in')}
          className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="w-[1px] h-4 bg-slate-800 mx-1.5" />
        <button
          onClick={() => handleZoom('reset')}
          className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
          title="Recenter Lens"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
