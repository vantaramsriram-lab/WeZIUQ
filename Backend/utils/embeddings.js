import { configDotenv } from "dotenv"
import { GoogleGenAI } from "@google/genai"
configDotenv();
const ai = new GoogleGenAI({});
  export async function embedChunks(chunks, batchSize = 100) {
    if (!Array.isArray(chunks) || chunks.length === 0) return [];
    const allEmbeddings = []
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize)

      const response = await ai.models.embedContent(
        {
          model: "gemini-embedding-2",
          contents: batch.map(chunk => ({
            parts: [{ text: chunk.text }]
          })),
          config: { outputDimensionality: 768, }
        }
      )
      const vectors = response.embeddings.map(item => item.values)
      allEmbeddings.push(...vectors)
    }
    return allEmbeddings;
  }

  export async function embeddingQuery(queryText) {
    const response = await ai.models.embedContent(
      {
        model: "gemini-embedding-2",
        contents: queryText,
        config: { outputDimensionality: 768, }
      }
    )
    return response.embeddings?.[0].values
  }