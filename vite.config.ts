import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

function geminiDevApiPlugin(): Plugin {
  return {
    name: 'gemini-dev-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/api/analyze' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const { workouts, exercises, language = 'ar' } = JSON.parse(body || '{}');
              const apiKey = process.env.GEMINI_API_KEY;
              if (!apiKey) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'GEMINI_API_KEY not found in environment' }));
                return;
              }

              const ai = new GoogleGenAI({ apiKey });
              const prompt = `
You are the elite head coach of RepTrack gym application.
Analyze the user's logged workouts, progressive overload, strength gains, and identify any plateaus (ثبات في الأوزان).

User's Workouts Data (Recent to Oldest):
${JSON.stringify(workouts, null, 2)}

User's Exercises Catalog:
${JSON.stringify(exercises, null, 2)}

User Preferred Language: ${language}

Provide a comprehensive, professional, science-backed Progressive Overload & Weight Progression analysis.
You MUST respond with a valid, clean JSON object matching this exact schema (DO NOT wrap in markdown, just pure JSON):

{
  "overloadStatus": "optimal" | "moderate" | "plateau" | "fatigue_warning",
  "overloadScore": number (0-100 score),
  "keyStrengths": [
    {
      "ar": "Arabic description of a strong lift or muscle progression",
      "en": "English description of strength gain"
    }
  ],
  "plateauWarnings": [
    {
      "exerciseName": "Exercise Name",
      "ar": "Arabic description of stagnation",
      "en": "English description of stagnation",
      "actionTipAr": "Arabic tip to break plateau",
      "actionTipEn": "English tip to break plateau"
    }
  ],
  "progressiveTargets": [
    {
      "exerciseName": "Exercise Name",
      "muscleGroup": "chest" | "back" | "legs" | "shoulders" | "biceps" | "triceps" | "forearms" | "core" | "traps_cardio",
      "currentMaxWeight": number,
      "previousMaxWeight": number,
      "weightGainPercentage": number,
      "trend": "increasing" | "stalled" | "decreasing" | "new",
      "recommendedTargetWeight": number,
      "recommendedReps": number,
      "coachAdviceAr": "نصيحة الكابتن بالعربي للتمرين القادم",
      "coachAdviceEn": "English coach advice for next session"
    }
  ],
  "coachSummaryAr": "ملخص كامل من الكابتن بلهجة رياضية تشجيعية واحترافية حول تطور أوزانه وما يجب فعله في التمارين القادمة",
  "coachSummaryEn": "Full motivational professional coach review of the user's weight progress and action plan",
  "recoveryAdviceAr": "نصائح الاستشفاء والراحة والنوم للوصول لأفضل أوزان",
  "recoveryAdviceEn": "Recovery, sleep and nutrition advice to maximize strength"
}
`;

              const response = await ai.models.generateContent({
                model: 'gemini-3.7-flash',
                contents: prompt,
                config: {
                  responseMimeType: 'application/json',
                  temperature: 0.2
                }
              });

              const responseText = response.text || '';
              let parsedData;
              try {
                parsedData = JSON.parse(responseText);
              } catch {
                const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
                parsedData = JSON.parse(cleaned);
              }

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, data: parsedData }));
            } catch (err: any) {
              console.error('Dev Server Gemini Error:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Analysis generation failed' }));
            }
          });
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), geminiDevApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
