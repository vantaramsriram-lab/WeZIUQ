import test from "node:test";
import assert from "node:assert/strict";
import { Question } from "../models/question.models.js";
import { QuizAttempt } from "../models/quizAttempt.models.js";
import { saveAnswer, submitQuiz } from "../controllers/quizAttempt.controllers.js";
import { optionLetter } from "../utils/optionLetters.js";

const options = ["B", "Delhi", "Mumbai", "Pune"];
const question = new Question({ question: "Capital?", options, correctAnswer: "B", usesLetters: true });
const quizId = new Question()._id;
const questionId = String(question._id);
const req = { params: { attemptId: questionId }, user: { _id: quizId }, body: { questionId, selectedAnswer: "B" } };
const res = { status(code) { return { json: () => code }; } };

test("letters and legacy option text are distinct", () => {
  assert.equal(optionLetter(options, "B"), "A");
  assert.equal(optionLetter(options, "B", true), "B");
  assert.equal(optionLetter(options, "Delhi"), "B");
  assert.equal(optionLetter(["x", "x", "y", "z"], "x"), null);
  assert.equal(optionLetter(options, "missing"), null);
});

test("save rejects text and unrelated questions, then updates or appends letters", async t => {
  assert.equal(await saveAnswer({ ...req, body: { questionId, selectedAnswer: "Delhi" } }, res), 400);
  const query = value => ({ select: () => ({ lean: () => value }) });
  const attempt = { quizId, status: "in-progress", startedAt: new Date(), duration: 10 };
  t.mock.method(QuizAttempt, "findOne", () => query(attempt));
  const q = { quizId: "another" };
  t.mock.method(Question, "findById", () => query(q));
  assert.equal(await saveAnswer(req, res), 400);
  q.quizId = quizId;
  const writes = [];
  t.mock.method(QuizAttempt, "updateOne", async (_, update) => {
    writes.push(update);
    return { matchedCount: writes.length === 1 ? 0 : 1 };
  });
  assert.equal(await saveAnswer(req, res), 200);
  assert.deepEqual(writes[1].$push.answers, { ...req.body, usesLetters: true });
  assert.equal(await saveAnswer(req, res), 200);
  assert.equal(writes[2].$set["answers.$.selectedAnswer"], "B");
  assert.equal(writes[2].$set["answers.$.usesLetters"], true);
});

test("submission scores mixed legacy and new records", async t => {
  let attempt;
  let key;
  t.mock.method(Question, "find", () => ({ select: () => [key] }));
  t.mock.method(QuizAttempt, "findOne", async () => attempt);
  for (const [selectedAnswer, usesLetters, expected] of [["Delhi", false, 1], ["B", false, 0], ["B", true, 1], ["D", true, 0], ["unknown", false, 0]]) {
    key = usesLetters ? { _id: questionId, options, correctAnswer: "Delhi" } : question;
    attempt = QuizAttempt.hydrate({ quizId, startedAt: new Date(), answers: [{ questionId, selectedAnswer, usesLetters }] });
    attempt.save = opts => attempt.validate(opts);
    assert.equal(await submitQuiz(req, res), 201);
    assert.equal(attempt.score, expected);
  }
});

test("manual creation and editing store letters and preserve option order", async t => {
  process.env.GEMINI_API_KEY = "test";
  const { addQuestion, updateQuestion } = await import("../controllers/questions.contollers.js");
  const input = { params: { quizId, questionId }, body: { question: "Capital?", options, correctAnswer: "Delhi" } };
  assert.equal(await addQuestion(input, res), 400);
  assert.equal(await updateQuestion(input, res), 400);
  input.body.correctAnswer = "B";
  const create = t.mock.method(Question, "create", async data => new Question(data).validate());
  const response = { status(code) { this.code = code; return this; }, json() {} };
  await addQuestion(input, response);
  assert.equal(response.code, 201);
  assert.equal(create.mock.calls[0].arguments[0].usesLetters, true);
  t.mock.method(Question, "findOne", () => ({ select: () => ({ lean: () => ({ options }) }) }));
  const edit = t.mock.method(Question, "findOneAndUpdate", async () => question);
  await updateQuestion(input, response);
  assert.equal(response.code, 200);
  assert.equal(edit.mock.calls[0].arguments[1].usesLetters, true);
  t.mock.method(QuizAttempt, "exists", async () => true);
  input.body.options = [...options].reverse();
  assert.equal(await updateQuestion(input, res), 409);
});

