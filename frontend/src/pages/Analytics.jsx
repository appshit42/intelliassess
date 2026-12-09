
import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import api from "../services/api";

export default function Analytics() {
  const [report, setReport] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/learning/analytics")
      .then(r => setReport(r.data.analytics || {}))
      .catch(() => setError("Analytics unavailable."));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">PERFORMANCE INTELLIGENCE</span>
        <h1>My Analytics</h1>
        <p>Understand your academic strengths and improvement areas.</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="panel">
        <h3><BarChart3 size={20} /> Topic performance</h3>
        {Object.entries(report).map(([topic, data]) => (
          <div className="analytics-row" key={topic}>
            <div className="panel-heading">
              <strong>{topic}</strong>
              <strong>{data.average}%</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${data.average}%` }}
              />
            </div>
            <small>{data.status} · {data.attempts} attempts</small>
          </div>
        ))}
        {!Object.keys(report).length && !error && (
          <p>Complete assessments to generate your analytics.</p>
        )}
      </div>
    </div>
  );
}
