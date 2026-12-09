
import { useEffect, useState } from "react";
import {
  FileText, Upload, Send, MessageSquare,
  LoaderCircle, BookOpen
} from "lucide-react";

import api from "../services/api";
import QuizGenerator from "../components/QuizGenerator";

export default function StudyChat() {
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function loadDocuments() {
    try {
      const response = await api.get("/documents/");
      setDocuments(response.data);
    } catch {
      setError("Could not load documents.");
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function uploadDocument(e) {
    e.preventDefault();

    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await api.post(
        "/documents/upload",
        form
      );

      await loadDocuments();
      setSelected({
        id: response.data.document_id,
        filename: response.data.filename
      });
      setMessages([]);
      setFile(null);
    } catch (err) {
      setError(
        err.response?.data?.detail || "PDF upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();

    if (!question.trim() || !selected || loading) return;

    const currentQuestion = question.trim();

    setMessages(previous => [
      ...previous,
      { role: "user", text: currentQuestion }
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await api.post(
        `/documents/${selected.id}/chat`,
        { question: currentQuestion }
      );

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          text: response.data.answer,
          sources: response.data.sources || []
        }
      ]);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Chat request failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const styles = {
    panel: {
      background: "white",
      border: "1px solid #e5e7eb",
      borderRadius: 14,
      padding: 20
    },
    muted: { color: "#64748b", fontSize: 13 },
    button: {
      background: "#2563eb",
      color: "white",
      border: 0,
      borderRadius: 8,
      padding: "10px 16px",
      cursor: "pointer"
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1>PDF Study Chat</h1>
        <p style={styles.muted}>
          Upload your study materials and ask questions
          using information from your documents.
        </p>
      </div>

      {error && (
        <div style={{
          background: "#fee2e2",
          color: "#991b1b",
          padding: 12,
          borderRadius: 8,
          marginBottom: 16
        }}>
          {error}
        </div>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "minmax(220px, 0.8fr) 2fr",
        gap: 20
      }}>
        <section style={styles.panel}>
          <h3>
            <Upload size={18} /> Upload PDF
          </h3>

          <form onSubmit={uploadDocument}>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={e => setFile(e.target.files?.[0] || null)}
              style={{ width: "100%", margin: "15px 0" }}
            />

            <button
              type="submit"
              disabled={!file || uploading}
              style={styles.button}
            >
              {uploading ? "Processing..." : "Upload document"}
            </button>
          </form>

          <hr style={{ margin: "22px 0", borderColor: "#eee" }} />

          <h3>My documents</h3>

          {documents.map(doc => (
            <button
              key={doc.id}
              onClick={() => {
                setSelected(doc);
                setMessages([]);
              }}
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                width: "100%",
                textAlign: "left",
                padding: 12,
                marginBottom: 8,
                borderRadius: 8,
                border: selected?.id === doc.id
                  ? "1px solid #2563eb"
                  : "1px solid #e5e7eb",
                background: selected?.id === doc.id
                  ? "#eff6ff"
                  : "white",
                cursor: "pointer"
              }}
            >
              <FileText size={18} />
              <span style={{
                overflowWrap: "anywhere",
                fontSize: 13
              }}>
                {doc.filename}
              </span>
            </button>
          ))}
        </section>

        <section style={{
          ...styles.panel,
          display: "flex",
          flexDirection: "column",
          minHeight: 520
        }}>
          <h3>
            <MessageSquare size={18} /> Study Assistant
          </h3>

          {!selected ? (
            <div style={{
              flex: 1,
              display: "grid",
              placeContent: "center",
              textAlign: "center",
              color: "#64748b"
            }}>
              <BookOpen size={42} />
              <p>Upload or select a PDF to begin.</p>
            </div>
          ) : (
            <>
              <p style={styles.muted}>
                Studying: {selected.filename}
              </p>

              <div style={{
                flex: 1,
                overflowY: "auto",
                maxHeight: 400,
                padding: "12px 0"
              }}>
                {messages.map((message, index) => (
                  <div key={index} style={{
                    marginBottom: 16,
                    padding: 13,
                    borderRadius: 10,
                    background: message.role === "user"
                      ? "#eff6ff"
                      : "#f8fafc"
                  }}>
                    <strong>
                      {message.role === "user"
                        ? "You"
                        : "Study Assistant"}
                    </strong>

                    <p style={{
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.6
                    }}>
                      {message.text}
                    </p>

                    {message.sources?.map((source, i) => (
                      <div key={i} style={{
                        borderTop: "1px solid #e5e7eb",
                        paddingTop: 8,
                        marginTop: 8,
                        fontSize: 12,
                        color: "#475569"
                      }}>
                        <strong>
                          Source: {source.filename},
                          {" "}Page {source.page}
                        </strong>
                        <p>{source.excerpt}</p>
                      </div>
                    ))}
                  </div>
                ))}

                {loading && (
                  <p style={styles.muted}>
                    <LoaderCircle size={16} />
                    Searching your PDF...
                  </p>
                )}
              </div>

              <form
                onSubmit={sendMessage}
                style={{ display: "flex", gap: 8 }}
              >
                <input
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  placeholder="Ask something about your PDF..."
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: 12,
                    border: "1px solid #ddd",
                    borderRadius: 8
                  }}
                />

                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  style={styles.button}
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
