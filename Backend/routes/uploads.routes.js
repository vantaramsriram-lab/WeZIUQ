import { Router } from "express";
import { uploadPdf } from "../middlewares/uploads.js";
import { extractCleanText, chunkText } from "../utils/pdfChunker.js";
import { embedChunks } from "../utils/embeddings.js";
import { authenticateUser } from "../middlewares/auth.middlewares.js";
import { authoriseQuizAdmin } from "../middlewares/admin.middlewares.js";
import { Chunk } from "../models/chunks.models.js";
const router = Router();
router.post("/:quizId/ingest-pdf", authenticateUser, authoriseQuizAdmin, uploadPdf.single("pdf"), async (req, res) => {
  const { quizId } = req.params;
  try {
    if (!req.file) return res.status(400).json({ error: "File not found" })
    const cleanText = await extractCleanText(req.file.buffer)
    const chunks = chunkText(cleanText, 300, 150);
    const vectors = await embedChunks(chunks)
    if (vectors.length !== chunks.length) {
      throw new Error('Embedding count mismatch with chunk count');
    }
    const chunkDocs = chunks.map((chunk) => (
      {
        quizId,
        chunkIndex: chunk.index,
        text: chunk.text,
        embedding: vectors[chunk.index]
      }
    ))
    await Chunk.insertMany(chunkDocs);
    return res.status(200).json({
      message: "chunks inserted successfully",
      // filename: req.file.originalname,
      // totalCharacters: cleanText.length,
      // totalChunks: chunks.length,
      // chunks
    });
  } catch (err) {
    await Chunk.deleteMany({ quizId })
    console.log(err.message)
    return res.status(422).json({ error: "Failed in Chunking and Embedding" })
  }
})
export default router