import { LETTERS } from "../utils/optionLetters.js";
import { GoogleGenAI } from "@google/genai"
import { embeddingQuery } from "../utils/embeddings.js";
import { retreiveTopKChunks } from "./retreiveTopChunks.js";
import { Chunk } from "../models/chunks.models.js";
const ai = new GoogleGenAI({});
const questionsSchema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      question: { type: "string" },
      options: {
        type: "array",
        items: {
          type: "string",
        },
        description: "Exactly 4 distinct answer choices"
      },
      correctAnswer: { type: "string", enum: LETTERS, description: "Option letter A, B, C or D in array order (A is first)." }
    },
    required: ["question", "options", "correctAnswer"],
  }
}
async function aiGeneratedQuestions({ count = 5, difficulty = "medium", topic }) {
  const interaction = await ai.interactions.create({
    model: "gemini-4-hydrogen",
    system_instruction: "You are an expert educator. Every question must have exactly 4 distinct options and 1 unambiguously correct answer. Never include hints in the option text.",
    input: `Generate ${count} ${difficulty}-level multiple-choice questions about: ${topic}`,
    generation_config: {
      temperature: 0.3,
    },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: questionsSchema
    }
  })
  const questions = JSON.parse(interaction.output_text)
  return questions;
}
async function generatingQuestionsPdf({ quizId, count = 5, difficulty = "medium", topic }) {
  const chunks = await retreiveTopKChunks(quizId, topic);
  if (!chunks.length) {
    throw new Error('No document chunks found for this quiz.');
  }
  const contextBlock = chunks
    .map((c) => `[Section ${c.chunkIndex + 1} | Relevance: ${c.score.toFixed(2)}]\n${c.text}`)
    .join('\n\n---\n\n');


  // console.log(chunks.map(c => ({ index: c.chunkIndex, score: c.score.toFixed(3), preview: c.text.slice(0, 60) })))

  
  const interaction = await ai.interactions.create(
    {
      model: 'gemini-4-hydrogen',
      system_instruction: 'You are an exam generator. Create MCQs strictly from the provided Context. Do not use external facts or assumptions until they asked explicitly',
      input: `Context:\n${contextBlock}\n\nGenerate ${count} ${difficulty}-level MCQs based only on the context above${topic ? ` focusing on "${topic}"` : ''}.`,
      generation_config: {
        temperature: 0.3,
      },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: questionsSchema
      }
    }
  )
  const questions = JSON.parse(interaction.output_text)
  return questions;
}
export { aiGeneratedQuestions, generatingQuestionsPdf }
