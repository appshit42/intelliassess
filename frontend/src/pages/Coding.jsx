
import { useState } from "react";
import { Code2, Play, ShieldCheck } from "lucide-react";
import api from "../services/api";

export default function Coding() {
  const [code, setCode] = useState(
    "def two_sum(nums, target):\n    # Write your solution here\n    pass"
  );
  const [language, setLanguage] = useState("python");
  const [result, setResult] = useState(null);

  async function evaluate() {
    try {
      const response = await api.post("/submissions/code", {
        source_code: code,
        language,
        test_cases: []
      });
      setResult(response.data);
    } catch (e) {
      setResult({
        status: "error",
        message: e.response?.data?.detail || "Evaluation unavailable"
      });
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">PROGRAMMING ASSESSMENT</span>
        <h1>Coding Lab</h1>
        <p>Practice programming and submit solutions for evaluation.</p>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3><Code2 size={20} /> Code editor</h3>
          <select value={language} onChange={e => setLanguage(e.target.value)}>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
        </div>
        <textarea
          className="code-editor"
          spellCheck="false"
          value={code}
          onChange={e => setCode(e.target.value)}
        />
        <button className="primary-button" onClick={evaluate}>
          <Play size={16} /> Submit code
        </button>
      </div>

      <div className="panel">
        <h3><ShieldCheck size={20} /> Execution status</h3>
        {result ? (
          <pre className="output">
            {JSON.stringify(result, null, 2)}
          </pre>
        ) : (
          <p>The isolated execution service must be configured before code can run.</p>
        )}
      </div>
    </div>
  );
}
