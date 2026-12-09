
import { useEffect, useState } from "react";
import { Sparkles, ClipboardList } from "lucide-react";
import api from "../services/api";

export default function Assessments() {
  const [items, setItems] = useState([]);
  const [subject, setSubject] = useState("Computer Science");
  const [topic, setTopic] = useState("Python");
  const [difficulty, setDifficulty] = useState("medium");
  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [message, setMessage] = useState("");

  async function load() {
    const r = await api.get("/assessments/");
    setItems(r.data);
  }

  useEffect(() => {
    load().catch(() => setMessage("Unable to load assessments."));
  }, []);

  async function generate() {
    try {
      const r = await api.post("/assessments/generate", {
        subject, topic, difficulty, count: 5
      });
      setAssessment(r.data);
      setAnswers({});
      setMessage("Assessment generated successfully.");
      load();
    } catch (e) {
      setMessage(e.response?.data?.detail || "Generation failed.");
    }
  }

  async function openAssessment(id) {
    try {
      const r = await api.get(`/assessments/${id}`);
      setAssessment(r.data);
      setAnswers({});
      setMessage("");
    } catch {
      setMessage("Could not open assessment.");
    }
  }

  async function submit() {
    try {
      const r = await api.post("/submissions/", {
        assessment_id: assessment.id,
        answers
      });
      setMessage(`Submission complete. Score: ${r.data.score}`);
      setAssessment(null);
      load();
    } catch (e) {
      setMessage(e.response?.data?.detail || "Submission failed.");
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">AI ASSESSMENT CENTER</span>
        <h1>Assessments</h1>
        <p>Practice your knowledge with intelligent assessments.</p>
      </div>

      <section className="panel">
        <h3><Sparkles size={19} /> Generate an AI assessment</h3>
        <div className="form-grid">
          <label>Subject
            <input value={subject} onChange={e => setSubject(e.target.value)} />
          </label>
          <label>Topic
            <input value={topic} onChange={e => setTopic(e.target.value)} />
          </label>
          <label>Difficulty
            <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>
        <button className="primary-button" onClick={generate}>
          Generate assessment
        </button>
      </section>

      {message && <div className="notice">{message}</div>}

      {assessment ? (
        <section className="panel">
          <h2>{assessment.title}</h2>
          {assessment.questions.map((q, i) => (
            <div className="question" key={i}>
              <h4>{i + 1}. {q.question}</h4>
              {(q.options || []).map(option => (
                <label className="option" key={option}>
                  <input
                    type="radio"
                    name={`q${i}`}
                    checked={answers[String(i)] === option}
                    onChange={() => setAnswers({
                      ...answers, [String(i)]: option
                    })}
                  />
                  {option}
                </label>
              ))}
            </div>
          ))}
          <button className="primary-button" onClick={submit}>
            Submit answers
          </button>
          <button className="text-button" onClick={() => setAssessment(null)}>
            Back to assessments
          </button>
        </section>
      ) : (
        <section className="panel">
          <h3><ClipboardList size={19} /> Available assessments</h3>
          {items.map(item => (
            <div className="result-row" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <small>{item.subject} · {item.difficulty}</small>
              </div>
              <button className="small-button" onClick={() => openAssessment(item.id)}>
                Start
              </button>
            </div>
          ))}
          {!items.length && <p>No assessments available yet.</p>}
        </section>
      )}
    </div>
  );
}
