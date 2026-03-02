import React, { useEffect, useRef, useState } from 'react';
import { NPC, Position } from '../types';

interface GameCanvasProps {
  initialPlayerPos: Position;
  npcs: NPC[];
  onInteract: (npc: NPC) => void;
  isDialogueActive: boolean;
}

const PIXEL_SIZE = 4;

const drawCharacter = (ctx: CanvasRenderingContext2D, x: number, y: number, headColor: string, bodyColor: string, item?: 'staff' | 'torch', isPlayer: boolean = false) => {
    const p = PIXEL_SIZE;
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y + 10*p, 8*p, 3*p, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#111';
    ctx.fillRect(x - 3*p, y + 6*p, 2*p, 4*p);
    ctx.fillRect(x + 1*p, y + 6*p, 2*p, 4*p);

    // Body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 4*p, y - 2*p, 8*p, 8*p);

    // Head
    ctx.fillStyle = headColor;
    ctx.fillRect(x - 4*p, y - 10*p, 8*p, 8*p);
    
    // Face/Eye hole
    ctx.fillStyle = '#111';
    if (isPlayer) {
        ctx.fillRect(x - 1.5*p, y - 7*p, 3*p, 3*p);
    } else {
        ctx.fillRect(x - 2*p, y - 7*p, 4*p, 3*p);
    }

    if (item === 'staff') {
        ctx.fillStyle = '#3a2a20';
        ctx.fillRect(x + 5*p, y - 4*p, 1.5*p, 14*p);
    } else if (item === 'torch') {
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(x - 7*p, y + 0*p, 4*p, 1.5*p); // arm
        ctx.fillRect(x - 8*p, y - 4*p, 1.5*p, 6*p); // torch handle
        // flame
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(x - 9*p, y - 8*p, 3*p, 4*p);
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(x - 8.5*p, y - 7*p, 2*p, 2*p);
        
        // Glow effect
        const gradient = ctx.createRadialGradient(x - 8*p, y - 6*p, 0, x - 8*p, y - 6*p, 50*p);
        gradient.addColorStop(0, 'rgba(255, 170, 0, 0.15)');
        gradient.addColorStop(1, 'rgba(255, 170, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x - 8*p, y - 6*p, 50*p, 0, Math.PI * 2);
        ctx.fill();
    }
};

const drawTree = (ctx: CanvasRenderingContext2D, x: number, y: number, hasEyes: boolean = false) => {
    const p = PIXEL_SIZE;
    ctx.fillStyle = '#151515';
    ctx.fillRect(x - 2*p, y - 20*p, 4*p, 20*p);
    ctx.fillStyle = '#111';
    ctx.fillRect(x - 10*p, y - 40*p, 20*p, 25*p);
    ctx.fillRect(x - 14*p, y - 35*p, 28*p, 15*p);
    ctx.fillRect(x - 6*p, y - 45*p, 12*p, 10*p);

    if (hasEyes) {
        const time = Date.now();
        // Blink every 5 seconds, blink duration 300ms
        // Offset by x coordinate so they don't blink in sync
        const blinkCycle = (time + x * 10) % 5000;
        let eyeHeight = 1.5 * p;
        if (blinkCycle < 300) {
            const progress = blinkCycle / 300;
            const openRatio = Math.abs(progress - 0.5) * 2; // 1 -> 0 -> 1
            eyeHeight = Math.max(0, 1.5 * p * openRatio);
        }

        if (eyeHeight > 0) {
            ctx.fillStyle = '#ff3333'; // glowing red
            // Left eye
            ctx.fillRect(x - 5*p, y - 32*p + (1.5*p - eyeHeight)/2, 2*p, eyeHeight);
            // Right eye
            ctx.fillRect(x + 3*p, y - 32*p + (1.5*p - eyeHeight)/2, 2*p, eyeHeight);

            // Subtle glow
            ctx.fillStyle = 'rgba(255, 50, 50, 0.15)';
            ctx.fillRect(x - 6*p, y - 33*p, 4*p, 4*p);
            ctx.fillRect(x + 2*p, y - 33*p, 4*p, 4*p);
        }
    }
};

export default function GameCanvas({ initialPlayerPos, npcs, onInteract, isDialogueActive }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef<{ [key: string]: boolean }>({});
  const playerPosRef = useRef(initialPlayerPos);
  const requestRef = useRef<number | null>(null);
  const playerSpeed = 3;
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  // Trees background
  const trees = useRef<{x: number, y: number, hasEyes?: boolean}[]>([
      {x: 100, y: 150}, {x: 250, y: 120}, {x: 400, y: 180, hasEyes: true},
      {x: 600, y: 140}, {x: 750, y: 160}, {x: 50, y: 300},
      {x: 700, y: 350}, {x: 350, y: 100}, {x: 500, y: 130},
      {x: 850, y: 200}, {x: 950, y: 400}, {x: 1100, y: 150, hasEyes: true},
      {x: 1200, y: 300}, {x: 150, y: 500}, {x: 300, y: 600},
      {x: 600, y: 550}, {x: 800, y: 650}, {x: 1000, y: 500}
  ]);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
      if (e.key.toLowerCase() === 'e' && !isDialogueActive) {
        // Check interaction
        const pPos = playerPosRef.current;
        for (const npc of npcs) {
          const dist = Math.hypot(pPos.x - npc.pos.x, pPos.y - npc.pos.y);
          if (dist < 60) {
            onInteract(npc);
            keys.current['e'] = false; // consume key
            break;
          }
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [npcs, onInteract, isDialogueActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const update = () => {
      if (!isDialogueActive) {
        let dx = 0;
        let dy = 0;
        if (keys.current['w'] || keys.current['arrowup']) dy -= playerSpeed;
        if (keys.current['s'] || keys.current['arrowdown']) dy += playerSpeed;
        if (keys.current['a'] || keys.current['arrowleft']) dx -= playerSpeed;
        if (keys.current['d'] || keys.current['arrowright']) dx += playerSpeed;

        if (dx !== 0 && dy !== 0) {
          const length = Math.hypot(dx, dy);
          dx = (dx / length) * playerSpeed;
          dy = (dy / length) * playerSpeed;
        }

        playerPosRef.current.x += dx;
        playerPosRef.current.y += dy;

        // Bounds
        playerPosRef.current.x = Math.max(20, Math.min(canvas.width - 20, playerPosRef.current.x));
        playerPosRef.current.y = Math.max(20, Math.min(canvas.height - 20, playerPosRef.current.y));
      }

      // Draw
      ctx.fillStyle = '#2a2a2a'; // Dark background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw trees (sort by Y for depth)
      const allEntities = [
          ...trees.current.map(t => ({ ...t, type: 'tree' })),
          ...npcs.map(n => ({ ...n.pos, type: 'npc', data: n })),
          { ...playerPosRef.current, type: 'player' }
      ].sort((a, b) => a.y - b.y);

      for (const ent of allEntities) {
          if (ent.type === 'tree') {
              drawTree(ctx, ent.x, ent.y, (ent as any).hasEyes);
          } else if (ent.type === 'npc') {
              const npc = ent.data as NPC;
              drawCharacter(ctx, npc.pos.x, npc.pos.y, npc.headColor, npc.bodyColor, npc.item);
          } else if (ent.type === 'player') {
              drawCharacter(ctx, ent.x, ent.y, '#e0e0e0', '#8b5a2b', undefined, true);
          }
      }

      // Draw interaction prompt
      if (!isDialogueActive) {
          let closeNpc = null;
          for (const npc of npcs) {
              const dist = Math.hypot(playerPosRef.current.x - npc.pos.x, playerPosRef.current.y - npc.pos.y);
              if (dist < 60) {
                  closeNpc = npc;
                  break;
              }
          }
          if (closeNpc) {
              // Draw speech bubble
              const bx = closeNpc.pos.x;
              const by = closeNpc.pos.y - 60;
              ctx.fillStyle = 'white';
              ctx.beginPath();
              ctx.roundRect(bx - 20, by - 15, 40, 20, 4);
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(bx - 5, by + 5);
              ctx.lineTo(bx + 5, by + 5);
              ctx.lineTo(bx, by + 10);
              ctx.fill();

              ctx.fillStyle = 'black';
              ctx.font = 'bold 16px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('...', bx, by + 1);

              ctx.fillStyle = 'white';
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText('Press E', playerPosRef.current.x, playerPosRef.current.y - 40);
          }
      }

      requestRef.current = requestAnimationFrame(update);
    };

    requestRef.current = requestAnimationFrame(update);
    return () => {
        if (requestRef.current) {
            cancelAnimationFrame(requestRef.current);
        }
    };
  }, [npcs, isDialogueActive, dimensions]);

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className="w-full h-full object-cover bg-[#2a2a2a]"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
