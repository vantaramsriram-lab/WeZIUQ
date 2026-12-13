// Run during a maintenance window. Default is a read-only preview.
import "dotenv/config";
import mongoose from "mongoose";
import { Question } from "../models/question.models.js";
import { QuizAttempt } from "../models/quizAttempt.models.js";
import { optionLetter } from "../utils/optionLetters.js";

const apply = process.argv.includes("--apply");
let convertible = 0;
let skipped = 0;

async function convert(collection, doc, path, value, options, prefix = "") {
  const letter = optionLetter(options, value);
  if (!letter) {
    console.warn("Review", collection.name, String(doc._id), path);
    skipped++;
    return;
  }
  convertible++;
  if (!apply) return;
  const marker = prefix + "usesLetters";
  const result = await collection.updateOne(
    { _id: doc._id, [path]: value, [marker]: { $ne: true }, updatedAt: doc.updatedAt },
    { $set: { [path]: letter, [marker]: true } }
  );
  if (!result.matchedCount) throw new Error("Record changed. Recheck " + doc._id);
}

try {
  await mongoose.connect(process.env.DB_URI, { autoIndex: false, autoCreate: false });
  const options = new Map();
  for await (const q of Question.collection.find({})) {
    options.set(String(q._id), q.options);
    if (!q.usesLetters) await convert(Question.collection, q, "correctAnswer", q.correctAnswer, q.options);
  }
  for await (const attempt of QuizAttempt.collection.find({})) {
    for (const [i, answer] of (attempt.answers ?? []).entries()) {
      if (answer.usesLetters) continue;
      const prefix = `answers.${i}.`;
      await convert(QuizAttempt.collection, attempt, prefix + "selectedAnswer",
        answer.selectedAnswer, options.get(String(answer.questionId)), prefix);
    }
  }
  console.log({ apply, convertible, skipped });
} finally {
  await mongoose.disconnect();
}
