import express from "express"
import { authenticateQuizUser } from "../middlewares/quizAttemptAuth.js";
import { startQuiz, saveAnswer, submitQuiz } from "../controllers/quizAttempt.controllers.js";
const router = express.Router();
router.post("/start/:quizId", authenticateQuizUser, startQuiz)
router.put("/:attemptId/answer", authenticateQuizUser, saveAnswer)
router.post("/:attemptId/submit", authenticateQuizUser, submitQuiz)
export default router
