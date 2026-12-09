
import { useEffect, useState } from "react";
import { Target, BookOpen } from "lucide-react";
import api from "../services/api";

export default function Recommendations() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/learning/recommendations")
      .then(r => setItems(r.data))
      .catch(() => setError("Unable to load learning recommendations."));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">PERSONALIZED LEARNING</span>
        <h1>My Learning Plan</h1>
        <p>Improve your skills with recommendations based on your results.</p>
      </div>

      {error && <div className="error">{error}</div>}

      {items.map((item, index) => (
        <div className="panel recommendation" key={item.topic}>
          <div className="recommendation-icon">
            {item.priority === "high" ? <Target /> : <BookOpen />}
          </div>
          <div>
            <span className="eyebrow">
              PRIORITY: {item.priority.toUpperCase()}
            </span>
            <h3>{index + 1}. {item.topic}</h3>
            <p>Current mastery: {item.score}%</p>
            <p>{item.action}</p>
          </div>
        </div>
      ))}

      {!items.length && !error && (
        <div className="panel">
          Complete assessments to unlock personalized recommendations.
        </div>
      )}
    </div>
  );
}
