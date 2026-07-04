/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of Gemini client to prevent crash on startup if key is missing
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not defined. Please add it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // === API ROUTES ===

  // Connection analysis endpoint
  app.post('/api/gemini/analyze-connection', async (req, res) => {
    try {
      const { nodeA, nodeB } = req.body;

      if (!nodeA || !nodeB) {
        return res.status(400).json({ error: 'nodeA and nodeB are required parameters.' });
      }

      // Format clean prompts explaining the connection
      const prompt = `Analyze the musical, cultural, stylistic, or conceptual connection between two music entities:
Entity A: "${nodeA.name}" (${nodeA.type}${nodeA.genre ? `, Genre: ${nodeA.genre}` : ''}${nodeA.region ? `, Region: ${nodeA.region}` : ''}${nodeA.label ? `, Label/Agency: ${nodeA.label}` : ''})
Entity B: "${nodeB.name}" (${nodeB.type}${nodeB.genre ? `, Genre: ${nodeB.genre}` : ''}${nodeB.region ? `, Region: ${nodeB.region}` : ''}${nodeB.label ? `, Label/Agency: ${nodeB.label}` : ''})

Provide:
1. "explanation": A highly poetic and professional 2-3 sentence analysis of their connection, structural similarities, contrast, or cultural dialogue. Draw connections between regions (e.g. how K-pop references Western R&B, or Mandopop fuses classical melodies with modern grooves).
2. "sharedDNA": An array of 3 core aesthetic keywords or tags that represent their shared music DNA (e.g. ["Syncopated Beats", "Melancholic Harmony", "Glitch Aesthetics"]).
3. "similarityScore": An integer from 10 to 100 representing how closely they are linked in the cosmic music ecosystem.

Respond strictly in JSON format matching the schema.`;

      try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                explanation: { type: Type.STRING },
                sharedDNA: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                similarityScore: { type: Type.INTEGER },
              },
              required: ['explanation', 'sharedDNA', 'similarityScore'],
            },
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error('Empty response from Gemini API.');
        }

        const data = JSON.parse(text.trim());
        return res.json(data);

      } catch (geminiError: any) {
        console.warn('Gemini API call failed, falling back to local heuristic rules:', geminiError.message);
        
        // Dynamic offline fallback matching their types to provide high-quality experience even without key
        const score = Math.floor(Math.random() * 40) + 40;
        let explanation = `The cosmic alignment between ${nodeA.name} and ${nodeB.name} bridges unique musical wavelengths, showcasing structural harmonies and rhythmic connections.`;
        let sharedDNA = ['Stellar Frequency', 'Acoustic Orbit', 'Cosmic Vibe'];

        if (nodeA.type === 'song' && nodeB.type === 'song') {
          explanation = `Both tracks echo shared harmonic blueprints. "${nodeA.name}" and "${nodeB.name}" create an evocative bridge between genres, utilizing balanced syncopation and ambient textures to capture listeners.`;
          sharedDNA = [nodeA.mood || 'Vibrant', nodeB.mood || 'Dynamic', 'Vocal Layering'];
        } else if (nodeA.type === 'artist' || nodeB.type === 'artist') {
          explanation = `${nodeA.name} and ${nodeB.name} occupy distinct orbits in the musical galaxy, but are connected through their innovative production choices and distinct artistic voices.`;
          sharedDNA = ['Creative Vision', 'Boundary Pushing', 'Signature Style'];
        }

        return res.json({
          explanation,
          sharedDNA,
          similarityScore: score,
          offline: true,
          errorMessage: geminiError.message.includes('GEMINI_API_KEY') ? 'Configuration key missing in Settings > Secrets. Using simulated galactic analysis.' : undefined
        });
      }

    } catch (err: any) {
      console.error('Server connection analysis error:', err);
      res.status(500).json({ error: 'Internal server error during music analysis.' });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // === VITE / STATIC ROUTING ===
  if (process.env.NODE_ENV !== 'production') {
    console.log('Running in DEVELOPMENT mode, mounting Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Running in PRODUCTION mode, serving static files...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EchoOrbit server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EchoOrbit server:', err);
  process.exit(1);
});
