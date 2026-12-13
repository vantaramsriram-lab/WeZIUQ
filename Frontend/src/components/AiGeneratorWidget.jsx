import { useState } from "react";
import api from "../../services/api.js"
// import axios from "axios";
import {
  FiCpu,
  FiX,
  FiFileText,
  FiUploadCloud,
  FiSend,
  FiCheckCircle,
  FiLoader,
} from "react-icons/fi";

export default function AiGeneratorWidget({
  quizId,
  ingestEndpoint, // e.g., `/api/quizzes/${quizId}/ingest-pdf`
  generateEndpoint, // e.g., `/api/quizzes/${quizId}/generate-questions`
  onQuestionsAdded,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [includePdf, setIncludePdf] = useState(false);

  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");

  // PDF ingestion states
  const [pdfFile, setPdfFile] = useState(null);
  const [ingesting, setIngesting] = useState(false);
  const [isIngested, setIsIngested] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const handleTogglePdf = () => {
    setIncludePdf((prev) => {
      if (prev) {
        setPdfFile(null);
        setIsIngested(false);
      }
      return !prev;
    });
    setError("");
  };

  // Step 1: Runs immediately when user picks a PDF file
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      return;
    }

    setError("");
    setPdfFile(file);
    setIsIngested(false);
    setIngesting(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file); // Matches uploadPdf.single("pdf")

      await api.post(ingestEndpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      setIsIngested(true);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to process PDF.");
      setPdfFile(null);
    } finally {
      setIngesting(false);
    }
  };

  // Step 2: Runs when user clicks "Generate Questions"
  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");

    if (!includePdf && !topic.trim()) {
      setError("Topic is required when no PDF is attached.");
      return;
    }
    if (includePdf && !isIngested) {
      setError("Please upload and wait for the PDF to finish processing.");
      return;
    }

    setGenerating(true);
    try {
      await api.post(
        generateEndpoint,
        {
          topic: topic.trim() || undefined,
          count: Number(count),
          difficulty,
          usePdf: includePdf && isIngested, // Signals backend to use stored chunks
        },
        { withCredentials: true }
      );

      // Reset PDF state since backend deletes chunks after generation
      setPdfFile(null);
      setIsIngested(false);
      if (onQuestionsAdded) onQuestionsAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate questions.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-600" />
              <h3 className="text-sm font-semibold text-gray-800">
                AI Question Generator
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePdf}
                disabled={ingesting || generating}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                  includePdf
                    ? "bg-purple-600 text-white border-purple-600"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <FiFileText size={13} />
                <span>PDF</span>
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <FiX size={16} />
              </button>
            </div>
          </div>

          {/* Body */}
          <form onSubmit={handleGenerate} className="p-4 space-y-3.5">
            {includePdf && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Reference PDF
                </label>
                <label
                  className={`flex items-center justify-center gap-2 w-full px-3 py-2.5 border border-dashed rounded-xl text-xs font-medium transition ${
                    isIngested
                      ? "border-green-400 bg-green-50 text-green-700"
                      : "border-purple-300 bg-purple-50/50 hover:bg-purple-50 text-purple-700 cursor-pointer"
                  }`}
                >
                  {ingesting ? (
                    <>
                      <FiLoader className="animate-spin" size={16} />
                      <span>Chunking & embedding PDF...</span>
                    </>
                  ) : isIngested ? (
                    <>
                      <FiCheckCircle size={16} />
                      <span className="truncate">{pdfFile?.name} (Ready)</span>
                    </>
                  ) : (
                    <>
                      <FiUploadCloud size={16} />
                      <span>Choose a PDF file...</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    disabled={ingesting || generating}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* Topic */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Topic {includePdf && <span className="text-gray-400">(Optional)</span>}
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={generating}
                placeholder={
                  includePdf
                    ? "e.g., Focus on Chapter 3..."
                    : "e.g., Normalization in DBMS"
                }
                className="w-full text-sm px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Count & Difficulty */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  disabled={generating}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  disabled={generating}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-purple-500"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={ingesting || generating || (includePdf && !isIngested)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium shadow-sm disabled:opacity-50 transition"
            >
              <FiSend size={14} />
              <span>{generating ? "Generating..." : "Generate Questions"}</span>
            </button>
          </form>
        </div>
      )}

      {/* Floating Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title="Generate Questions with AI"
        className="w-12 h-12 rounded-full bg-purple-600 hover:bg-purple-700 text-white shadow-lg flex items-center justify-center transition transform hover:scale-105"
      >
        {isOpen ? <FiX size={20} /> : <FiCpu size={20} />}
      </button>
    </div>
  );
}