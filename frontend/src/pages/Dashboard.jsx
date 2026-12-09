
import { useEffect, useState } from "react";
import {
  ClipboardCheck, Trophy, Target, BookOpen,
  ArrowUpRight, BrainCircuit
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";
import api from "../services/api";

const sample = [
  { week: "W1", score: 42 },
  { week: "W2", score: 55 },
  { week: "W3", score: 50 },
  { week: "W4", score: 68 },
  { week: "W5", score: 72 },
  { week: "W6", score: 82 },
];

export default function Dashboard() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/submissions/my-results")
      .then(r => setResults(r.data))
      .catch(() => setError("Could not load assessment history."));
  }, []);

  const average = results.length
    ? results.reduce((sum, r) => sum + Number(r.score), 0) / results.length
    : 0;

  const stats = [
    {
      title: "Assessments",
      value: results.length,
      icon: ClipboardCheck,
      color: "blue"
    },
    {
      title: "Average marks",
      value: `${average.toFixed(1)}`,
      icon: Trophy,
      color: "green"
    },
    {
      title: "Learning goals",
      value: "04",
      icon: Target,
      color: "purple"
    },
    {
      title: "AI learning tools",
      value: "06",
      icon: BrainCircuit,
      color: "orange"
    }
  ];

  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">YOUR LEARNING OVERVIEW</span>
          <h1>Good to see you again! 👋</h1>
          <p>Track your progress and keep moving forward.</p>
        </div>
        <div className="date-chip">Intelligent Learning Platform</div>
      </div>

      <div className="stat-grid">
        {stats.map(item => (
          <div className="stat-card" key={item.title}>
            <div className={`stat-icon ${item.color}`}>
              <item.icon size={21} />
            </div>
            <span>{item.title}</span>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Learning progress</h3>
              <p>Illustrative weekly learning trend</p>
            </div>
            <ArrowUpRight color="#269C78" />
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sample}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5676EC" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#5676EC" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#5676EC"
                  fill="url(#scoreFill)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h3>AI learning assistant</h3>
          <p>Let IntelliAssess help you discover what to learn next.</p>
          <div className="assistant-icon">
            <BrainCircuit size={34} />
          </div>
          <h4>Your personalized learning journey</h4>
          <p>Use your assessment history to find opportunities to improve.</p>
          <a href="/recommendations" className="panel-link">
            View learning plan →
          </a>
        </section>
      </div>

      <section className="panel">
        <h3>Recent assessments</h3>
        {error && <p className="error">{error}</p>}
        {results.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={32} />
            <h4>No assessments completed yet</h4>
            <p>Your completed assessments will appear here.</p>
          </div>
        ) : (
          <div className="result-list">
            {results.slice(0, 5).map(result => (
              <div className="result-row" key={result.id}>
                <span>Assessment #{result.assessment_id}</span>
                <strong>{result.score} marks</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
