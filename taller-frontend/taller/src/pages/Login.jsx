import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logoBL.svg";
import "../styles/landing.css";
import Footer from "../components/Footer";
import ReCAPTCHA from "react-google-recaptcha";

// Adjust field names if your schema differs
const LOGIN_MUTATION = gql`
  mutation Login($nombre: String!, $password: String!) {
    login(nombre: $nombre, password: $password) {
      value
    }
  }
`;

export default function Login() {
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [captcha, setCaptcha] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const [doLogin, { loading }] = useMutation(LOGIN_MUTATION, {
    onError: (err) => {
      const msg = err?.graphQLErrors?.[0]?.message || err.message || "Error al iniciar sesión";
      setErrorMsg(msg);
    },
    onCompleted: (data) => {
      const token = data?.login?.value;
      if (token) {
        login(token);
        navigate("/app", { replace: true });
      } else {
        setErrorMsg("Respuesta inválida del servidor");
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!nombre || !password) {
      setErrorMsg("Completa todos los campos");
      return;
    }
    if (!captcha) {
      setErrorMsg("Por favor completa el captcha");
      return;
    }
    doLogin({ variables: { nombre, password } });
  };

  return (
    <div className="app">
      {/* Header consistent with Landing/Home */}
      <header className="header">
        <div className="container header-row">
          <div className="brand">
            <img src={logo} alt="BL Tyre shop" className="logo" />
            <span className="brand-name">BL Tyre shop</span>
          </div>
          <nav className="nav">
            <Link to="/" className="btn">Ir al inicio</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ padding: "32px 0" }}>
        <div style={{ maxWidth: 420, margin: "40px auto" }}>
          <article className="card">
            <div className="card-body">
              <h1 style={{ margin: "0 0 12px", color: "var(--dark)" }}>Iniciar sesión</h1>
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 12 }}>
                  <label htmlFor="nombre" style={{ display: "block", marginBottom: 4 }}>Nombre de usuario</label>
                  <input
                    id="nombre"
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Tu usuario"
                    style={{ width: "100%", padding: 10, border: "1px solid #e5e7eb", borderRadius: 8 }}
                    autoComplete="username"
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label htmlFor="password" style={{ display: "block", marginBottom: 4 }}>Contraseña</label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{ width: "100%", padding: 10, border: "1px solid #e5e7eb", borderRadius: 8 }}
                    autoComplete="current-password"
                  />
                </div>
                <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
                  <ReCAPTCHA
                    sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" // Demo key, reemplaza por tu key real en producción
                    onChange={setCaptcha}
                  />
                </div>
                {errorMsg && <div style={{ color: "#b91c1c", marginBottom: 12 }}>{errorMsg}</div>}
                <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%" }}>
                  {loading ? "Ingresando..." : "Ingresar"}
                </button>
              </form>
              {/* Contactanos para solicitar tu usuario */}
              <div style={{ color: '#6b7280', marginTop: 18, textAlign: 'center', fontSize: 15 }}>
                Contáctanos para solicitar tu usuario
              </div>
            </div>
          </article>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
            <Link to="/" className="nav-link">Ir al inicio</Link>
          </div>
        </div>
      </main>
      {/* Footer agregado */}
      <Footer />
    </div>
  );
}
