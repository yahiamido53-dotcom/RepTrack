import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Gemini AI Progression Analysis Endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const { workouts, exercises, language = 'ar' } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server' });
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
You MUST respond with a valid, clean JSON object matching this exact schema (DO NOT wrap in markdown \`\`\`json codeblock, just return pure JSON):

{
  "overloadStatus": "optimal" | "moderate" | "plateau" | "fatigue_warning",
  "overloadScore": number (0-100 representing how well they are progressing their weights and volume),
  "keyStrengths": [
    {
      "ar": "Arabic description of a strong lift or muscle progression (e.g. زيادة 5 كجم في البنش بريس)",
      "en": "English description of strength gain"
    }
  ],
  "plateauWarnings": [
    {
      "exerciseName": "Exercise Name",
      "ar": "Arabic description of stagnation",
      "en": "English description of stagnation",
      "actionTipAr": "Arabic tip to break plateau (e.g. جرب تزيد التكرار أو غير زاوية الكابل)",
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
      "recommendedTargetWeight": number (e.g. +2.5kg or same with +2 reps),
      "recommendedReps": number (e.g. 8-10),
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
      // Clean possible markdown code fences
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(cleaned);
    }

    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error in /api/analyze:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI analysis' });
  }
});

// Serve static assets in production
const distPath = path.resolve(process.cwd(), 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`RepTrack Server listening on port ${PORT}`);
});
