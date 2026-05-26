import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Route for Gemini analysis
  app.post("/api/analyze", async (req, res) => {
    try {
      const {
        fileData,
      } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res
          .status(500)
          .json({ error: "Gemini API key is not configured across the environment." });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `You are a sophisticated cyber security & HR insider threat analysis engine.
Based on the attached bulk data, you need to calculate an insider threat risk score out of 10 for ALL identified employees and provide a detailed structured breakdown for each.

${fileData ? `Attached Bulk Data:\n${fileData}` : "No bulk data attached."}

Analyze the information systematically based on established insider threat behavioral and technical indicators. Return ONLY valid JSON respecting the required schema. Ensure the reasons are clear, professional, and actionable. Maximize processing speed while retaining accuracy. Extract all unique subjects found in the file.`;

      let response;
      let retries = 3;
      let delayMs = 1500;

      while (retries > 0) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  trustScore: {
                    type: Type.INTEGER,
                    description: "The overall organizational trust score based on the aggregate threat landscape, between 0 and 100."
                  },
                  results: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        employeeName: { type: Type.STRING },
                        role: { type: Type.STRING },
                        department: { type: Type.STRING },
                        classification: {
                          type: Type.STRING,
                          enum: ["Low Risk", "Medium Risk", "High Risk"]
                        },
                        riskScore: {
                          type: Type.INTEGER,
                          description: "The risk probability score between 1 and 10."
                        },
                        reasons: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        }
                      },
                      required: ["employeeName", "role", "department", "classification", "riskScore", "reasons"]
                    }
                  }
                },
                required: ["trustScore", "results"]
              }
            }
          });
          break; // Success, exit retry loop
        } catch (apiError: any) {
          console.warn(`API Error encountered (Retries left: ${retries - 1}):`, apiError?.message || apiError);
          retries--;
          if (retries === 0) {
            throw apiError;
          }
          await new Promise(resolve => setTimeout(resolve, delayMs));
          delayMs *= 2; // Exponential backoff
        }
      }

      if (!response.text) throw new Error("No response generated from AI.");
      
      const resultObj = JSON.parse(response.text);
      res.json(resultObj);
    } catch (error: any) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: error?.message || "Failed to analyze risk data" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
