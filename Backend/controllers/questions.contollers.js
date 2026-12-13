import { LETTERS, optionLetter } from "../utils/optionLetters.js";
import { QuizAttempt } from "../models/quizAttempt.models.js";
import { Question } from "../models/question.models.js";
import { Chunk } from "../models/chunks.models.js";
import { aiGeneratedQuestions, generatingQuestionsPdf } from "../services/aiQuizGenerator.js";
const getQuestions = async (req, res) => {
  try {
    const { quizId } = req.params;
    const questions = await Question.find({ quizId }).lean();
    for (const q of questions) {
      q.correctAnswer = optionLetter(q.options, q.correctAnswer, q.usesLetters);
      delete q.usesLetters;
    }
    if (questions.length === 0) {
      return res.status(404).json({
        message: "Questions Not Found. Add Questions"
      })
    }
    res.status(200).json(questions)
  } catch (err) {
    res.status(500).json({
      message: 'Server error', error: err.message
    })
  }
}

const addQuestion = async (req, res) => {
  try {
    const { question, options, correctAnswer } = req.body;
    const { quizId } = req.params

    if (!question || !options || !correctAnswer) {
      return res.status(400).json({ message: "All fields are required!" });
    }
    if (!Array.isArray(options)) {
      return res.status(400).json({ message: "Options must be an array" });
    }
    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({ message: 'Exactly 4 options are required' });
    }

    if (!LETTERS.includes(correctAnswer)) {
      return res.status(400).json({ message: 'Correct answer must be A, B, C or D' });
    }
    const newQuestion = await Question.create(
      {
        quizId,
        question,
        options,
        usesLetters: true,
        correctAnswer
      }
    )
    res.status(201).json({
      message: "Question created Successfully",
      newQuestion,
    })
  } catch (err) {
    res.status(500).json({
      message: 'Server error', error: err.message
    })
  }
}

const updateQuestion = async (req, res) => {
  try {
    const { question, options, correctAnswer } = req.body;
    const { quizId } = req.params
    if (!question || !options || !correctAnswer) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({ message: 'Exactly 4 options are required' });
    }

    if (!LETTERS.includes(correctAnswer)) {
      return res.status(400).json({ message: 'Correct answer must be A, B, C or D' });
    }
    const questionId = req.params.questionId
    const previous = await Question.findOne({ quizId, _id: questionId }).select("options").lean();
    if (previous && previous.options.some((text, i) => text !== options[i]) &&
        await QuizAttempt.exists({ quizId })) {
      return res.status(409).json({ message: "Options cannot change after attempts have started" });
    }
    let updatedQuestion = await Question.findOneAndUpdate({ quizId, _id: questionId }, {
      question, options, correctAnswer, usesLetters: true
    }, { new: true, runValidators: true });
    if (!updatedQuestion) {
      return res.status(404).json({
        message: "Question Not Found with provided id"
      })
    }
    res.status(200).json({
      message: "Question Updated",
      updatedQuestion
    })
  } catch (err) {
    res.status(500).json({
      message: 'Server error in update section', error: err.message
    })
  }
}


const deleteQuestion = async (req, res) => {
  try {
    const { quizId, questionId } = req.params
    const deletedQuestion = await Question.findOneAndDelete({ quizId, _id: questionId });
    if (!deletedQuestion) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json({ message: 'Question deleted successfully' });
  }
  catch (err) {
    res.status(500).json({
      message: 'Server error in delete section', error: err.message
    })
  }
}

const generateQuestions = async (req, res) => {
  const { quizId } = req.params;
  try {
    const { count, difficulty, topic, usePdf } = req.body || {};
    if (!topic && !req.file) {
      return res.status(400).json({ message: 'Topic is not given' })
    }
    let generatedQuestions;
    if (!usePdf) {
      generatedQuestions = await aiGeneratedQuestions({ count, difficulty, topic });
    } else {
      generatedQuestions = await generatingQuestionsPdf({ quizId, count, difficulty, topic })
    }
    const questionDocs = generatedQuestions.map((q) => ({
      quizId,
      question: q.question,
      options: q.options,
      usesLetters: true,
      correctAnswer: q.correctAnswer
    })
    )
    await Question.insertMany(questionDocs)
    await Chunk.deleteMany({ quizId })
    return res.status(200).json({
      message: "Questions Added Successfully"
    })
  } catch (err) {
    await Chunk.deleteMany({ quizId })
    console.log(err.message)
    return res.status(400).json({ message: `Failed in generating questions` })
  }
}


export { addQuestion, getQuestions, updateQuestion, deleteQuestion, generateQuestions }