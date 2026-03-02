/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import DialogueUI from './components/DialogueUI';
import { NPC } from './types';
import { AnimatePresence } from 'motion/react';

const INITIAL_NPCS: NPC[] = [
  {
    id: 'npc1',
    name: 'The Wanderer',
    pos: { x: 300, y: 250 },
    headColor: '#d4d4d4', // Light gray
    bodyColor: '#2d2d2d', // Dark gray
    item: 'staff',
    personality: 'You are a mysterious wanderer who speaks in cryptic riddles and metaphors about the dark forest. You are calm, slow to speak, and slightly ominous.',
    greeting: 'Ah... another soul braving the gloom. The shadows whisper of your arrival.'
  },
  {
    id: 'npc2',
    name: 'Ignis',
    pos: { x: 500, y: 280 },
    headColor: '#8b0000', // Dark red
    bodyColor: '#b22222', // Firebrick red
    item: 'torch',
    personality: 'You are a warm, welcoming guide who holds a torch. You are slightly anxious about the darkness but try to stay positive and helpful. You speak quickly and eagerly.',
    greeting: 'Oh! Hello there! Stay close to the light, it\'s awfully dark out here. Are you lost?'
  },
  {
    id: 'npc3',
    name: 'Barnaby',
    pos: { x: 800, y: 250 },
    headColor: '#ff00ff', // Magenta
    bodyColor: '#00ffcc', // Cyan
    personality: 'You are an incredibly eccentric and overly enthusiastic merchant who sells nothing but invisible trinkets. You speak very fast, use big words incorrectly, and are easily distracted by shiny things.',
    greeting: 'Greetings, magnificent traveler! Care to peruse my exquisite collection of absolutely imperceptible wonders? No? A pity!'
  },
  {
    id: 'npc4',
    name: 'Grimm',
    pos: { x: 250, y: 480 },
    headColor: '#666666', // Lighter gray to be visible against the dark background
    bodyColor: '#8a0000', // Brighter crimson so he stands out
    personality: 'You are a terrifying, ancient monster of the dark forest, but surprisingly polite, articulate, and deeply concerned about the player\'s well-being. You have a dark, booming presence but offer grandmotherly advice about wearing a sweater in the cold gloom.',
    greeting: 'MORTAL... you look dreadfully thin. Have you eaten? The shadows here will devour you if you don\'t keep your strength up.'
  }
];

export default function App() {
  const [activeNPC, setActiveNPC] = useState<NPC | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveNPC(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  return (
    <div className="min-h-screen bg-[#111] flex flex-col items-center justify-center font-sans relative overflow-hidden">
      
      {/* Title / Instructions */}
      <div className="absolute top-8 left-8 z-10">
        <h1 className="text-2xl font-mono font-bold text-white tracking-widest uppercase mb-2">Gloomwood</h1>
        <div className="space-y-1 text-sm text-gray-400 font-mono">
          <p><span className="text-white">W A S D</span> to move</p>
          <p><span className="text-white">E</span> to interact</p>
          <p><span className="text-white">ESC</span> to leave</p>
        </div>
      </div>

      {/* Game Container */}
      <div className="relative w-full h-screen flex items-center justify-center">
        <GameCanvas 
          initialPlayerPos={{ x: 400, y: 350 }}
          npcs={INITIAL_NPCS} 
          onInteract={setActiveNPC}
          isDialogueActive={!!activeNPC}
        />

        {/* Dialogue Overlay */}
        <AnimatePresence>
          {activeNPC && (
            <DialogueUI 
              npc={activeNPC} 
              onClose={() => setActiveNPC(null)} 
            />
          )}
        </AnimatePresence>
      </div>

      {/* Vignette effect */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]" />
    </div>
  );
}
