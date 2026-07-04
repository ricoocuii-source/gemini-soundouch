/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { MusicNode } from '../types';
import musicSynth from '../synth';
import { Play, Pause, Volume2, Music, RefreshCw, Disc } from 'lucide-react';

interface MusicPlayerProps {
  activeSong: MusicNode | null;
  isPlaying: boolean;
  onPlayToggle: (playing: boolean) => void;
}

export default function MusicPlayer({ activeSong, isPlaying, onPlayToggle }: MusicPlayerProps) {
  const visualizerRef = useRef<HTMLCanvasElement | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [fakeProgress, setFakeProgress] = useState(0);
  const progressIntervalRef = useRef<any>(null);

  // Synchronize synth state with props
  useEffect(() => {
    if (activeSong && activeSong.synthConfig) {
      if (isPlaying) {
        musicSynth.play(activeSong.synthConfig);
        startFakeProgress();
      } else {
        musicSynth.pause();
        stopFakeProgress();
      }
    } else {
      musicSynth.pause();
      stopFakeProgress();
      setFakeProgress(0);
    }

    return () => {
      stopFakeProgress();
    };
  }, [activeSong, isPlaying]);

  // Handle fake tracking progress bar to simulate real listening
  const startFakeProgress = () => {
    stopFakeProgress();
    setFakeProgress(0);
    progressIntervalRef.current = setInterval(() => {
      setFakeProgress((prev) => {
        if (prev >= 100) {
          return 0; // Loop song
        }
        return prev + 1;
      });
    }, 450); // Increment smooth
  };

  const stopFakeProgress = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  // Synchronize volume setting
  useEffect(() => {
    musicSynth.setVolume(volume);
  }, [volume]);

  // Real-time Canvas Wave Visualizer loop
  useEffect(() => {
    let animationId: number;
    const canvas = visualizerRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high-DPI scaling
    canvas.width = canvas.clientWidth * window.devicePixelRatio;
    canvas.height = canvas.clientHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const bufferLength = musicSynth.analyser ? musicSynth.analyser.frequencyBinCount : 128;
    const dataArray = new Uint8Array(bufferLength);

    const renderWave = () => {
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      ctx.clearRect(0, 0, width, height);

      if (isPlaying && musicSynth.analyser) {
        // Fetch waveform byte data
        musicSynth.analyser.getByteTimeDomainData(dataArray);

        ctx.lineWidth = 2.5;
        ctx.strokeStyle = activeSong ? `${activeSong.color}aa` : '#8B5CF6aa';
        ctx.shadowBlur = 8;
        ctx.shadowColor = activeSong ? activeSong.color : '#8B5CF6';

        // Draw elegant waving thread (Cosmic string style)
        ctx.beginPath();
        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0; // Normalized -1.0 to 1.0
          const y = (v * height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }

          x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw glowing particle rings radiating outwards from center
        const averageFreq = dataArray.reduce((acc, val) => acc + Math.abs(val - 128), 0) / bufferLength;
        const flexRadius = 15 + averageFreq * 2.2;
        
        ctx.strokeStyle = activeSong ? `${activeSong.color}20` : '#8B5CF620';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, flexRadius, 0, Math.PI * 2);
        ctx.arc(width / 2, height / 2, flexRadius * 1.6, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Draw standard flatline glowing static stardust line
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
      }

      animationId = requestAnimationFrame(renderWave);
    };

    renderWave();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, activeSong]);

  const handlePlayClick = () => {
    if (!activeSong) return;
    onPlayToggle(!isPlaying);
  };

  const formatFakeTime = (percent: number) => {
    const totalSeconds = 180; // Hardcode 3m fake song
    const currentSeconds = Math.floor((percent / 100) * totalSeconds);
    const m = Math.floor(currentSeconds / 60);
    const s = currentSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full bg-[#050814] border-t border-slate-800/80 px-4 py-4 md:px-8 md:py-5 flex flex-col md:flex-row items-center justify-between gap-4 relative z-40 shadow-[0_-15px_30px_rgba(2,5,15,0.7)]">
      
      {/* Visualized Wave Background embedded inside player */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none overflow-hidden">
        <canvas ref={visualizerRef} className="w-full h-full" />
      </div>

      {/* Song Details (Rotating Vinyl and Title info) */}
      <div className="flex items-center gap-4 w-full md:w-1/3 z-10">
        <div className="relative flex-shrink-0">
          <div className={`w-14 h-14 rounded-full bg-slate-900 border-2 border-slate-700/80 flex items-center justify-center overflow-hidden shadow-lg ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}>
            {activeSong ? (
              <div 
                className="w-full h-full flex items-center justify-center text-xs font-bold rounded-full"
                style={{ 
                  background: `radial-gradient(circle, #1e293b 20%, ${activeSong.color}33 100%)`,
                  color: activeSong.color 
                }}
              >
                <Disc className="w-7 h-7" />
              </div>
            ) : (
              <Music className="w-6 h-6 text-slate-500" />
            )}
          </div>
          {/* Glowing planetary orbit indicator dot on Vinyl rim */}
          {isPlaying && (
            <div 
              className="absolute w-2 h-2 rounded-full border border-white animate-ping"
              style={{ 
                backgroundColor: activeSong?.color || '#8B5CF6',
                top: '2px', 
                right: '2px' 
              }} 
            />
          )}
        </div>

        <div className="flex flex-col min-w-0">
          {activeSong ? (
            <>
              <h3 className="font-sans font-semibold text-sm md:text-base text-white truncate flex items-center gap-2">
                <span>{activeSong.name}</span>
                {activeSong.chineseName && (
                  <span className="text-xs text-slate-400 font-normal">({activeSong.chineseName})</span>
                )}
              </h3>
              <p className="text-xs text-slate-400 font-mono truncate">Artist: {activeSong.artist || 'Stellar Sound'}</p>
              
              {/* Star Spec Meta Badge */}
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[9px] font-mono bg-slate-900 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded uppercase">
                  {activeSong.key || 'C Maj'}
                </span>
                <span className="text-[9px] font-mono bg-slate-900 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded uppercase">
                  {activeSong.bpm} BPM
                </span>
                <span 
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold"
                  style={{ backgroundColor: `${activeSong.color}20`, color: activeSong.color }}
                >
                  {activeSong.mood || 'Chill'}
                </span>
              </div>
            </>
          ) : (
            <>
              <h3 className="font-sans font-medium text-sm text-slate-400 flex items-center gap-2">
                <span>EchoOrbit DNA Synthesizer</span>
              </h3>
              <p className="text-xs text-slate-500 font-mono">Select a Song Star in the graph to begin listening</p>
            </>
          )}
        </div>
      </div>

      {/* Main Console Playback Controllers */}
      <div className="flex flex-col items-center gap-1.5 w-full md:w-1/3 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={handlePlayClick}
            disabled={!activeSong}
            className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              activeSong 
                ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white shadow-md active:scale-95' 
                : 'bg-slate-950/20 text-slate-600 border-slate-900 cursor-not-allowed'
            }`}
            style={activeSong && isPlaying ? { borderColor: activeSong.color, boxShadow: `0 0 12px ${activeSong.color}22` } : {}}
            title={isPlaying ? 'Pause Synthesis' : 'Play DNA Synthesis'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 text-amber-400 fill-amber-400" />
            ) : (
              <Play className="w-5 h-5 ml-0.5 fill-white" />
            )}
          </button>
        </div>

        {/* Progress Timeline slider */}
        <div className="w-full flex items-center gap-2 text-[10px] font-mono text-slate-400">
          <span className="w-8 text-right">{formatFakeTime(fakeProgress)}</span>
          <div className="flex-1 h-1 bg-slate-900 rounded-full overflow-hidden relative cursor-pointer group">
            <div 
              className="h-full transition-all duration-300" 
              style={{ 
                width: `${fakeProgress}%`,
                backgroundColor: activeSong?.color || '#8B5CF6'
              }} 
            />
          </div>
          <span className="w-8 text-left">3:00</span>
        </div>
      </div>

      {/* Auxiliary Settings: Volume / Tone modifiers */}
      <div className="flex items-center justify-end gap-3 w-full md:w-1/3 z-10">
        <Volume2 className="w-4 h-4 text-slate-400" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-24 md:w-28 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
          title="Synthesizer Master Output"
        />
        
        <div className="w-[1px] h-6 bg-slate-800/80 mx-1" />
        
        {/* Generative Info Label */}
        <div className="text-right hidden sm:block">
          <span className="text-[9px] font-mono text-emerald-400 border border-emerald-500/20 bg-emerald-500/5 px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            WEB AUDIO GENERATIVE SYNTH
          </span>
        </div>
      </div>
    </div>
  );
}
