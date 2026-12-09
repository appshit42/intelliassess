
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, BrainCircuit } from "lucide-react";
import api from "../services/api";

export default function Login() {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (register) {
        await api.post("/auth/register", {
          name, email, password
        });
      }

      const response = await api.post("/auth/login", {
        email, password
      });

      localStorage.setItem(
        "intelli_token", response.data.access_token
      );
      localStorage.setItem(
        "intelli_user", JSON.stringify(response.data.user)
      );

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-brand">
        <div className="brand-icon"><GraduationCap /></div>
        <h1>IntelliAssess</h1>
        <p>Intelligent learning starts here.</p>
        <BrainCircuit size={100} strokeWidth={1} />
        <h2>Learn. Practice. Improve.</h2>
        <p>AI-powered academic and programming assessment.</p>
      </div>

      <form className="login-card" onSubmit={submit}>
        <span className="eyebrow">WELCOME TO INTELLIASSESS</span>
        <h2>{register ? "Create your account" : "Welcome back"}</h2>
        <p>Access your personalized learning workspace.</p>

        {register && (
          <label>
            Full name
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
              placeholder="Your name"
            />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="student@example.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={10}
            placeholder="At least 10 characters"
          />
        </label>

        {error && <div className="error">{error}</div>}

        <button className="primary-button" disabled={loading}>
          {loading ? "Please wait..." : register ? "Create account" : "Sign in"}
        </button>

        <button
          type="button"
          className="text-button"
          onClick={() => setRegister(!register)}
        >
          {register
            ? "Already registered? Sign in"
            : "New student? Create an account"}
        </button>
      </form>
    </div>
  );
}
