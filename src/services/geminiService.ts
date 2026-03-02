import { GoogleGenAI } from "@google/genai";
import { NPC } from "../types";

let ai: GoogleGenAI | null = null;

export const getAI = () => {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is missing");
      return null;
    }
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
};

// Store active chats to maintain history
const activeChats: Record<string, any> = {};

export const startChat = (npc: NPC) => {
  const aiInstance = getAI();
  if (!aiInstance) return null;

  const systemInstruction = `You are an NPC in a minimalistic dark pixel-art game.
Your name is ${npc.name}.
Your personality: ${npc.personality}.
You are currently talking to the player character (a silent wanderer).
Keep your responses relatively short (1-3 sentences), atmospheric, and in character.
Do not break character. Do not mention you are an AI.`;

  const chat = aiInstance.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction,
      temperature: 0.7,
    }
  });

  activeChats[npc.id] = chat;
  return chat;
};

export const sendMessageStream = async function* (npcId: string, message: string) {
  const chat = activeChats[npcId];
  if (!chat) {
    yield "Error: Chat session not found.";
    return;
  }

  try {
    const responseStream = await chat.sendMessageStream({ message });
    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    yield "... (The character seems lost in thought and doesn't respond)";
  }
};
