/**
 * AI Service - Google Generative AI (Gemini)
 * Handles task simplification and Nepali translation using Gemini
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import Constants from "expo-constants";

const GEMINI_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_GENERATIVE_AI_KEY ||
  Constants.expoConfig?.extra?.geminiApiKey;

/** Prefer env override; try newer models first for current API compatibility */
const GEMINI_MODEL =
  process.env.EXPO_PUBLIC_GEMINI_MODEL ||
  Constants.expoConfig?.extra?.geminiModel ||
  "gemini-2.0-flash";

const GEMINI_MODEL_FALLBACKS = ["gemini-2.0-flash", "gemini-1.5-flash"];

let genAI = null;

try {
  if (GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  }
} catch (error) {
  console.warn("Gemini AI not initialized:", error);
}

function modelCandidates() {
  const primary = GEMINI_MODEL;
  const rest = GEMINI_MODEL_FALLBACKS.filter((m) => m !== primary);
  return [primary, ...rest];
}

async function generateWithModelVariants(executor) {
  if (!genAI) return null;
  let lastError;
  for (const modelName of modelCandidates()) {
    try {
      return await executor(modelName);
    } catch (err) {
      lastError = err;
    }
  }
  if (lastError) {
    console.warn("All Gemini model attempts failed:", lastError?.message);
  }
  return null;
}

export const AIService = {
  /**
   * Check if AI service is available
   */
  isAvailable() {
    return !!genAI;
  },

  /**
   * Simplify English task to basic Nepali
   * @param {string} task - English task description
   * @returns {string} Simplified Nepali text
   */
  async simplifyTaskToNepali(task) {
    try {
      if (!genAI) {
        console.warn("Gemini API not configured");
        return `Task: ${task}`; // Fallback
      }

      const systemInstruction = `You are a helpful assistant that translates complex work instructions into very simple, 
spoken Nepali suitable for staff with basic literacy. 
Output ONLY the Nepali text, nothing else. 
Keep it to one sentence maximum.
Use common, everyday Nepali words.
Make it sound natural when spoken aloud.`;

      const prompt = `Simplify this work instruction into one sentence of very basic, conversational Nepali:
"${task}"

Remember:
- Use simple, common words
- One sentence only
- Make it sound like natural speech
- For a 7th-grade literacy level`;

      const result = await generateWithModelVariants(async (modelName) => {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction,
        });
        return model.generateContent(prompt);
      });

      const responseText =
        result?.response?.text()?.trim() || "काम गर्नु होस्";

      console.log("Nepali translation:", responseText);
      return responseText;
    } catch (error) {
      console.error("AI simplification error:", error);
      return "काम पूरा गर्नु होस्"; // Default fallback
    }
  },

  /**
   * Generate task summary
   * @param {string} task - Task description
   * @returns {string} Summary
   */
  async generateTaskSummary(task) {
    try {
      if (!genAI) {
        return task;
      }

      const prompt = `Summarize this task in 2-3 words for display on a mobile app with low-literacy users:
"${task}"

Output ONLY the 2-3 word summary, nothing else.`;

      const result = await generateWithModelVariants(async (modelName) => {
        const model = genAI.getGenerativeModel({ model: modelName });
        return model.generateContent(prompt);
      });
      return result?.response?.text()?.trim() || task;
    } catch (error) {
      console.error("Generate summary error:", error);
      return "Task";
    }
  },

  /**
   * Generate audit report summary
   * @param {array} logs - Array of verification logs
   * @returns {object} Audit summary
   */
  async generateAuditReport(logs) {
    try {
      if (!genAI || logs.length === 0) {
        return {
          totalRecords: logs.length,
          period: "Current Month",
          summary: "No data available",
        };
      }

      const logsSummary = logs
        .map(
          (log) =>
            `${log.name || "Unknown"} - ${log.status} at ${log.timestamp}`
        )
        .join("\n");

      const prompt = `Generate a one-paragraph executive summary of these staff verification logs:
${logsSummary}

Focus on: attendance patterns, verification success rate, any concerns.`;

      const result = await generateWithModelVariants(async (modelName) => {
        const model = genAI.getGenerativeModel({ model: modelName });
        return model.generateContent(prompt);
      });

      return {
        totalRecords: logs.length,
        period: "Current Month",
        summary: result?.response?.text()?.trim() || "Summary unavailable",
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Generate audit error:", error);
      return {
        totalRecords: logs.length,
        summary: "Audit report generation failed",
      };
    }
  },

  /**
   * Validate task description
   * @param {string} task - Task to validate
   * @returns {boolean} Whether task is appropriate
   */
  async validateTask(task) {
    try {
      if (!genAI) {
        return true;
      }

      const prompt = `Is this an appropriate work task for institutional staff?
"${task}"

Respond with ONLY "yes" or "no".`;

      const result = await generateWithModelVariants(async (modelName) => {
        const model = genAI.getGenerativeModel({ model: modelName });
        return model.generateContent(prompt);
      });
      const raw = (result?.response?.text() || "").trim().toLowerCase();
      if (!raw) return true;

      return raw.includes("yes");
    } catch (error) {
      console.error("Validate task error:", error);
      return true; // Default to accepting task
    }
  },
};

export default AIService;
