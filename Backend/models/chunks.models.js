import mongoose from "mongoose"
import { Quiz } from "./quiz.models.js"
const chunkSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
      index: true
    },
    chunkIndex: { type: Number, required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true } // 768 floats for text-embedding-004
  }
)
export const Chunk = mongoose.model("Chunk", chunkSchema)
