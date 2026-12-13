import mongoose from "mongoose";
import { Chunk } from "../models/chunks.models.js";
import { embeddingQuery } from "../utils/embeddings.js";
async function retreiveTopKChunks(quizId, queryText, topK = 5) {
  const searchQuery = queryText?.trim() || 'Core concepts, definitions, formulas, and key facts';
  const queryVector = await embeddingQuery(searchQuery);
  const results = await Chunk.aggregate(
    [
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector,
          numCandidates: topK * 10,
          limit: topK,
          filter: {
            quizId: new mongoose.Types.ObjectId(quizId)
          }
        }
      },
      {
        $project: {
          _id: 0,
          chunkIndex: 1,
          text: 1,
          score: { $meta: 'vectorSearchScore' }
        }
      },
      {
        $sort: {
          chunkIndex: 1
        }
      }
    ]
  )
  return results;
}
export { retreiveTopKChunks }