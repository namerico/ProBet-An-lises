
import { GoogleGenAI, Type } from "@google/genai";
import { MatchAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeMatchData = async (
  homeTeam: string,
  awayTeam: string,
  pdfText: string
): Promise<MatchAnalysis> => {
  const model = 'gemini-3-pro-preview';
  
  const prompt = `
    Analise os seguintes dados esportivos para uma partida entre ${homeTeam} (Casa) e ${awayTeam} (Visitante).
    O texto fornecido foi extraído de uma prévia de partida ou PDF estatístico.
    
    IMPORTANTE: Toda a sua resposta deve ser em PORTUGUÊS DO BRASIL.
    
    Dados:
    ${pdfText}
    
    Forneça uma análise detalhada de apostas, incluindo probabilidades de vitória, gols esperados (xG), insights táticos e recomendações de apostas fundamentadas.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.7,
      thinkingConfig: { thinkingBudget: 4000 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchSummary: { 
            type: Type.STRING,
            description: "Um resumo conciso do confronto em Português."
          },
          probabilities: {
            type: Type.OBJECT,
            properties: {
              homeWin: { type: Type.NUMBER },
              draw: { type: Type.NUMBER },
              awayWin: { type: Type.NUMBER }
            },
            required: ["homeWin", "draw", "awayWin"]
          },
          expectedGoals: {
            type: Type.OBJECT,
            properties: {
              home: { type: Type.NUMBER },
              away: { type: Type.NUMBER }
            },
            required: ["home", "away"]
          },
          tacticalInsights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Lista de pontos táticos relevantes em Português."
          },
          bettingTips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "Tipo da aposta (ex: Over 2.5, Ambas Marcam)." },
                description: { type: Type.STRING, description: "Justificativa da aposta em Português." },
                confidence: { type: Type.NUMBER, description: "Nível de confiança de 0 a 1." }
              },
              required: ["type", "description", "confidence"]
            }
          },
          keyStatistics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING, description: "Nome da estatística em Português (ex: Posse de Bola)." },
                homeValue: { type: Type.NUMBER },
                awayValue: { type: Type.NUMBER }
              },
              required: ["label", "homeValue", "awayValue"]
            }
          },
          historicalH2H: { 
            type: Type.STRING,
            description: "Contexto histórico dos confrontos diretos em Português."
          }
        },
        required: ["matchSummary", "probabilities", "expectedGoals", "tacticalInsights", "bettingTips", "keyStatistics", "historicalH2H"]
      }
    }
  });

  try {
    const text = response.text || '';
    return JSON.parse(text) as MatchAnalysis;
  } catch (error) {
    console.error("Falha ao analisar resposta do Gemini:", error);
    throw new Error("Formato de resposta inválido da IA");
  }
};
