export interface Position {
  x: number;
  y: number;
}

export interface NPC {
  id: string;
  name: string;
  pos: Position;
  headColor: string;
  bodyColor: string;
  item?: 'staff' | 'torch';
  personality: string;
  greeting: string;
}

export interface Player {
  pos: Position;
  speed: number;
}

export interface ChatMessage {
  role: 'user' | 'npc';
  text: string;
}
