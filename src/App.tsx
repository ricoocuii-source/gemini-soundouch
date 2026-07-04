/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MusicNode, ViewDimension } from './types';
import { MUSIC_NODES, MUSIC_LINKS } from './data';
import GraphCanvas from './components/GraphCanvas';
import MusicPlayer from './components/MusicPlayer';
import InsightPanel from './components/InsightPanel';
import InteractiveTutorial from './components/InteractiveTutorial';
import { 
  Compass, HelpCircle, Search, RotateCcw 
} from 'lucide-react';

export default function App() {
  // Main reactive states
  const [viewDimension, setViewDimension] = useState<ViewDimension>('all');
  const [selectedNode, setSelectedNode] = useState<MusicNode | null>(null);
  const [selectedNodeB, setSelectedNodeB] = useState<MusicNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Auto-open tutorial on the very first visit
  useEffect(() => {
    const hasVisited = localStorage.getItem('echo_orbit_visited');
    if (!hasVisited) {
      setIsTutorialOpen(true);
      localStorage.setItem('echo_orbit_visited', 'true');
    }
  }, []);

  const handleSelectNode = (node: MusicNode) => {
    // If selecting an artist node, set it as Node A and trigger synthesiser player
    if (node.type === 'artist' || node.type === 'song') {
      setSelectedNode(node);
      setIsPlaying(true);
    } else {
      setSelectedNode(node);
    }
    // Clear any active second node comparison on new primary click
    setSelectedNodeB(null);
  };

  const handleCompareNodes = (nodeA: MusicNode, nodeB: MusicNode) => {
    setSelectedNode(nodeA);
    setSelectedNodeB(nodeB);
  };

  const handleClearComparison = () => {
    setSelectedNodeB(null);
  };

  const handleResetGraph = () => {
    setViewDimension('all');
    setSelectedNode(null);
    setSelectedNodeB(null);
    setIsPlaying(false);
    setSearchQuery('');
  };

  // Switch dimension view controller
  const handleDimensionChange = (dim: ViewDimension) => {
    setViewDimension(dim);
    // Keep selection if it makes sense, but clear comparison to avoid confusion
    setSelectedNodeB(null);
  };

  // Determine active song node for bottom synthesiser play state
  const activeSong = selectedNode?.type === 'song' || selectedNode?.type === 'artist'
    ? selectedNode 
    : (selectedNodeB?.type === 'song' || selectedNodeB?.type === 'artist' ? selectedNodeB : null);

  return (
    <div className="relative w-screen h-screen flex flex-col justify-between overflow-hidden bg-[#02050f] font-sans">
      
      {/* 1. TOP NAVIGATION & INTERACTIVE CONTROLLERS */}
      <header className="absolute top-0 left-0 right-0 z-30 px-4 py-3 md:px-8 md:py-4 bg-[#050814] border-b border-slate-900/80 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
        
        {/* Brand Logo & Slogan */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Compass className="w-6 h-6 text-white animate-spin" style={{ animationDuration: '40s' }} />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-white tracking-tight leading-none flex items-center gap-2">
              <span>EchoOrbit</span>
              <span className="text-[10px] font-mono text-violet-400 border border-violet-500/20 px-1.5 py-0.5 rounded uppercase tracking-widest bg-violet-500/5">
                v1.1
              </span>
            </h1>
            <p className="text-[10.5px] text-slate-400 font-mono mt-0.5">Cosmic Music DNA Association Graph</p>
          </div>
        </div>



        {/* Search, Help, and Reset triggers */}
        <div className="flex items-center gap-2">
          {/* Quick Filter Input bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search star systems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-36 md:w-44 pl-9 pr-4 py-1.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-violet-500/80 transition-all font-sans"
            />
          </div>

          {/* Reset button */}
          <button
            onClick={handleResetGraph}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-all"
            title="Reset Spectrograph"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Tutorial Trigger */}
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-all flex items-center gap-1.5 px-3 font-sans text-xs"
            title="Open Tutorial"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden md:inline">Manifest</span>
          </button>
        </div>

      </header>

      {/* 2. CENTER PIECE: THE COSMIC GRAPH SIMULATOR */}
      <main className="flex-1 w-full h-full relative z-10">
        <GraphCanvas
          viewDimension={viewDimension}
          selectedNode={selectedNode}
          selectedNodeB={selectedNodeB}
          onSelectNode={handleSelectNode}
          onCompareNodes={handleCompareNodes}
          onClearComparison={handleClearComparison}
          searchQuery={searchQuery}
        />

        {/* Left corner interactive stats indicator */}
        <div className="absolute bottom-24 left-6 z-20 hidden md:block bg-[#050814] border border-slate-900/80 px-3 py-2 rounded-xl text-[10px] font-mono text-slate-400 space-y-1 select-none pointer-events-none">
          <div className="flex justify-between gap-6"><span>CONSTELLATIONS:</span> <span className="text-violet-400 font-bold">{MUSIC_NODES.length} ACTIVE</span></div>
          <div className="flex justify-between gap-6"><span>RESONANCE MATCHES:</span> <span className="text-amber-400 font-bold">{MUSIC_LINKS.length} LINKED</span></div>
          <div className="flex justify-between gap-6"><span>SYNTH CHANNELS:</span> <span className="text-emerald-400 font-bold">REAL-TIME ON</span></div>
        </div>

        {/* Floating Side Insight Spectrogram Drawer */}
        {selectedNode && (
          <InsightPanel
            nodeA={selectedNode}
            nodeB={selectedNodeB}
            onClose={() => {
              setSelectedNode(null);
              setSelectedNodeB(null);
            }}
            onClearComparison={handleClearComparison}
            onSelectNode={handleSelectNode}
          />
        )}
      </main>

      {/* 3. BOTTOM PANEL: THE SOUND GENERATIVE PLAYER */}
      <footer className="w-full relative z-40">
        <MusicPlayer
          activeSong={activeSong}
          isPlaying={isPlaying}
          onPlayToggle={(playing) => setIsPlaying(playing)}
        />
      </footer>

      {/* 4. OVERLAYS: FULL SCREEN TUTORIAL walkthrough */}
      <InteractiveTutorial
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

    </div>
  );
}
