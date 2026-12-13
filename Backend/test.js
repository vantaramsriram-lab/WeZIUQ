import "dotenv/config";
import { embedChunks, embedQuery } from "./utils/embeddings.js";

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function run() {
  const sampleChunks = [
     "A binary search tree is a hierarchical data structure where the left subtree contains smaller values and the right subtree contains larger values than the root.",

  "Binary search is an efficient searching algorithm that repeatedly divides a sorted array into two halves. Its time complexity is O(log n).",

  "Database normalization organizes data into tables to reduce redundancy and prevent insertion, deletion, and update anomalies.",

  "A database transaction is a sequence of operations that follows ACID properties: Atomicity, Consistency, Isolation, and Durability.",

  "An operating system manages computer hardware, memory, processes, and provides an interface between users and hardware.",

  "Deadlock occurs when multiple processes wait indefinitely for resources held by one another.",

  "Retrieval Augmented Generation enhances large language models by retrieving relevant external information before generating a response.",

  "Vector databases store numerical embeddings and perform similarity searches to retrieve semantically relevant information.",

  "TCP is a connection-oriented protocol that ensures reliable and ordered delivery of data between network devices.",

  "HTTP is an application-layer protocol used for communication between web clients and servers."
  ];

  const chunkVectors = await embedChunks(sampleChunks);
  const queryVector = await embedQuery("who is the president of india");

  console.log("Vector dimensions:", chunkVectors[0].length);

  sampleChunks.forEach((text, i) => {
    const score = cosineSimilarity(queryVector, chunkVectors[i]);
    console.log(`Score: ${score.toFixed(4)} | ${text.slice(0, 45)}...`);
  });
}

run();