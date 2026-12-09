
import { useEffect, useState } from "react";
import {
  BrainCircuit,
  LoaderCircle,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

export default function QuizGenerator({ selectedDocument }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setError("");
  }, [selectedDocument?.id]);

  async function generateQuiz() {
    if (!selectedDocument) return;

    setLoading(true);
    setError("");
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);

    try {
      const response = await api.post(
        `/documents/${selectedDocument.id}/generate-quiz`
      );

      setQuestions(response.data.questions || []);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not generate quiz. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(questionIndex, option) {
    if (submitted) return;

    setAnswers(previous => ({
      ...previous,
      [questionIndex]: option
    }));
  }

  const score = questions.reduce(
    (total, question, index) =>
      total + (
        answers[index] === question.correct_answer ? 1 : 0
      ),
    0
  );

  const allAnswered =
    questions.length > 0 &&
    questions.every((_, index) => answers[index]);

  const styles = {
    panel: {
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: 18,
      marginTop: 20,
      background: "#fff"
    },
    button: {
      background: "#2563eb",
      color: "white",
      border: 0,
      borderRadius: 8,
      padding: "11px 16px",
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      gap: 8
    },
    option: {
      display: "flex",
      alignItems: "flex-start",
      gap: 10,
      padding: 12,
      marginTop: 8,
      border: "1px solid #e5e7eb",
      borderRadius: 8,
      cursor: "pointer"
    }
  };

  if (!selectedDocument) return null;

  return (
    <section style={styles.panel}>
      <h3 style={{
        display: "flex",
        alignItems: "center",
        gap: 8
      }}>
        <BrainCircuit color="#7c3aed" />
        AI Quiz Generator
      </h3>

      <p style={{ color: "#64748b", fontSize: 13 }}>
        Generate 10 multiple-choice questions from{" "}
        <strong>{selectedDocument.filename}</strong>.
      </p>

      <button
        onClick={generateQuiz}
        disabled={loading}
        style={styles.button}
      >
        {loading ? (
          <>
            <LoaderCircle size={17} />
            Generating quiz...
          </>
        ) : (
          <>
            <BrainCircuit size={17} />
            Generate 10 MCQs
          </>
        )}
      </button>

      {error && (
        <p style={{ color: "#dc2626", marginTop: 12 }}>
          {error}
        </p>
      )}

      {questions.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3>Document Quiz</h3>

          <p style={{ color: "#64748b", fontSize: 13 }}>
            Answer all 10 questions and submit to see your results.
          </p>

          {questions.map((question, index) => (
            <div
              key={index}
              style={{
                padding: 14,
                marginBottom: 16,
                borderRadius: 10,
                background: "#f8fafc"
              }}
            >
              <strong>
                {index + 1}. {question.question}
              </strong>

              <div style={{ marginTop: 12 }}>
                {Object.entries(question.options).map(
                  ([key, value]) => {
                    const isSelected = answers[index] === key;
                    const isCorrect =
                      question.correct_answer === key;

                    let background = "white";
                    let border = "1px solid #e5e7eb";

                    if (submitted && isCorrect) {
                      background = "#dcfce7";
                      border = "1px solid #16a34a";
                    } else if (
                      submitted &&
                      isSelected &&
                      !isCorrect
                    ) {
                      background = "#fee2e2";
                      border = "1px solid #dc2626";
                    } else if (isSelected) {
                      background = "#eff6ff";
                      border = "1px solid #2563eb";
                    }

                    return (
                      <label
                        key={key}
                        style={{
                          ...styles.option,
                          background,
                          border
                        }}
                      >
                        <input
                          type="radio"
                          name={`question-${index}`}
                          checked={isSelected}
                          disabled={submitted}
                          onChange={() =>
                            selectAnswer(index, key)
                          }
                        />

                        <span>
                          <strong>{key}.</strong> {value}
                        </span>

                        {submitted && isCorrect && (
                          <CheckCircle
                            size={17}
                            color="#16a34a"
                          />
                        )}

                        {submitted &&
                          isSelected &&
                          !isCorrect && (
                            <XCircle
                              size={17}
                              color="#dc2626"
                            />
                          )}
                      </label>
                    );
                  }
                )}
              </div>

              {submitted && (
                <div style={{
                  marginTop: 12,
                  padding: 12,
                  background: "#eff6ff",
                  borderRadius: 8
                }}>
                  <strong>Explanation:</strong>
                  <p>{question.explanation}</p>
                  <small style={{ color: "#64748b" }}>
                    Source: Page {question.source_page}
                  </small>
                </div>
              )}
            </div>
          ))}

          {!submitted ? (
            <button
              onClick={() => setSubmitted(true)}
              disabled={!allAnswered}
              style={{
                ...styles.button,
                opacity: allAnswered ? 1 : 0.5
              }}
            >
              Submit Quiz
            </button>
          ) : (
            <div style={{
              padding: 18,
              borderRadius: 10,
              background: "#eff6ff",
              marginTop: 15
            }}>
              <h2 style={{ color: "#1d4ed8" }}>
                Your Score: {score}/{questions.length}
              </h2>

              <p>
                Percentage:{" "}
                {Math.round(
                  (score / questions.length) * 100
                )}%
              </p>

              <button
                onClick={generateQuiz}
                disabled={loading}
                style={styles.button}
              >
                <RefreshCw size={16} />
                Generate New Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
