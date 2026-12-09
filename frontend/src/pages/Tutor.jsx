
import { useState } from "react";
import { Bot, Send } from "lucide-react";
import api from "../services/api";

export default function Tutor() {
  const [question, setQuestion] = useState("");
  const [topic, setTopic] = useState("Computer Science");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm your IntelliAssess AI Tutor. What would you like to learn today?"
    }
  ]);
  const [loading, setLoading] = useState(false);

  async function send(e) {
    e.preventDefault();
    if (!question.trim() || loading) return;

    const current = question;
    setQuestion("");
    setMessages(old => [...old, {
      role: "user", content: current
    }]);
    setLoading(true);

    try {
      const r = await api.post("/learning/tutor", {
        question: current,
        topic,
        student_level: "beginner"
      });

      setMessages(old => [...old, {
        role: "assistant",
        content: r.data.answer
      }]);
    } catch {
      setMessages(old => [...old, {
        role: "assistant",
        content: "I could not reach the tutor service. Please try again."
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">AI LEARNING COMPANION</span>
        <h1>IntelliAssess AI Tutor</h1>
        <p>Ask questions and get personalized explanations.</p>
      </div>

      <section className="panel tutor-panel">
        <div className="tutor-header">
          <Bot size={24} />
          <div>
            <strong>AI Tutor</strong>
            <small>Educational assistant</small>
          </div>
        </div>

        <label>Learning topic
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
          />
        </label>

        <div className="chat-messages">
          {messages.map((m, i) => (
            <div className={`chat-message ${m.role}`} key={i}>
              {m.content}
            </div>
          ))}
          {loading && <div className="chat-message assistant">Thinking...</div>}
        </div>

        <form className="chat-form" onSubmit={send}>
          <input
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Ask your learning question..."
          />
          <button className="primary-button" disabled={loading}>
            <Send size={18} />
          </button>
        </form>
      </section>
    </div>
  );
}
