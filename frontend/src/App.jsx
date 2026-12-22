
import { useState } from "react";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState(null);

  const register = async () => {
    const res = await fetch("https://mern-authentication-oi5c.onrender.com/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setMessage(data.message || data.error || "Registration completed");
  };

  const login = async () => {
    const res = await fetch("https://mern-authentication-oi5c.onrender.com/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (data.token) {
      setToken(data.token);
      setMessage("Login successful!");
    } else {
      setMessage(data.error || "Login failed");
    }
  };

  const getProfile = async () => {
    const res = await fetch("https://mern-authentication-oi5c.onrender.com/api/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setProfile(data);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "60px" }}>
      <h1>MERN Authentication</h1>

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br /><br />

      <button onClick={register}>Register</button>{" "}
      <button onClick={login}>Login</button>{" "}
      <button onClick={getProfile} disabled={!token}>Get Profile</button>

      <h3>{message}</h3>
      {profile && <pre>{JSON.stringify(profile, null, 2)}</pre>}
    </div>
  );
}

export default App;
