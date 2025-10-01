
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoBL.svg";
import "../styles/landing.css";

export default function Catalogo() {
  const navigate = useNavigate();
  const categorias = [
    { key: "aceites", label: "Aceites" },
    { key: "baterias", label: "Baterías" },
    { key: "cauchos", label: "Cauchos" },
  ];
  const [selected, setSelected] = useState("baterias");
    // Aceites data
const aceites = [
  { nombre: "1 Litro Valvoline", precio: 10 },
  { nombre: "1 Litro Mexlub", precio: 10 },
  { nombre: "1 Litro ACDelco", precio: 10 },
  { nombre: "1 Litro Wolf", precio: 10 },
];
  // Subcategory for cauchos
  const cauchosSubcats = [
    { key: "pasajero", label: "Pasajero radial" },
    { key: "camioneta", label: "Camioneta radial" },
    { key: "carga", label: "Carga" },
    { key: "moto", label: "Moto" },
    { key: "agricola", label: "Agrícolas" },
    { key: "alix", label: "Alix" },
  ];
  // Cauchos Alix
  const cauchosAlix = [
    { nombre: "165/70R13 ALIX VEZETTA", precio: 53 },
    { nombre: "175/70R13 ALIX VEZZETA", precio: 59 },
    { nombre: "175/65R14 ALIX VEZZETA", precio: 62 },
    { nombre: "185/65R14 ALIX VEZZETA", precio: 67 },
    { nombre: "195/60R15 ALIX VEZZETA", precio: 88 },
    { nombre: "205/55R16 ALIX VELOCE", precio: 92 },
    { nombre: "235/60R16 ALIX IMPACT HT PLUS", precio: 120 },
    { nombre: "255/70R16 ALIX IMPACT HT PLUS", precio: 174 },
  ];
  // Cauchos agrícolas
  const cauchosAgricolas = [
    { nombre: "7.50-16 FIRESTONE CHAMPION GUIDE F2", precio: 191 },
    { nombre: "11.00-16 FIRESTONE F2", precio: 343 },
    { nombre: "14.9-24 FIRESTONE CHAMPION SPADE R2 8PR", precio: 830 },
    { nombre: "18.4-30 FIRESTONE CHAMPION SPADE R2 8PR", precio: 1197 },
    { nombre: "18.4-34 FIRESTONE CHAMPION SPADE R2 8PR", precio: 1360 },
    { nombre: "23.1-26 R2 12PR FIRESTONE", precio: 1797 },
    { nombre: "23.1-30 R2 10PR FIRESTONE", precio: 1890 },
    { nombre: "23.1-34 R2 8PR FIRESTONE", precio: 2200 },
    { nombre: "14.9-28 FIRESTONE R-2 8PR CHAMPION", precio: 965 },
  ];
  // Cauchos moto
  const cauchosMoto = [
    { nombre: "90/90-18 M/C", precio: 36 },
    { nombre: "2.75-18 M/C", precio: 28 },
    { nombre: "110/90-16 M ALIX", precio: 46 },
  ];
  const [cauchosSubcat, setCauchosSubcat] = useState("pasajero");
  // Cauchos carga
  const cauchosCarga = [
    { nombre: "205R16C DESTINATION V H/T", precio: 157 },
    { nombre: "7.50-16 SHOGUN", precio: 248 },
    { nombre: "7.50-16 ALL TRACTION", precio: 260 },
    { nombre: "7.50R16 FIRESTONE FIREHAWK RMT", precio: 240 },
    { nombre: "7.50R16 FIRESTONE V TP 12L", precio: 210 },
  ];

  // Battery data
  // Cauchos data
  const cauchosPasajeroRadial = [
    { nombre: "165/65R13 MULTIHAWK", precio: 64 },
    { nombre: "165/70R13 MULTIHAWK", precio: 67 },
    { nombre: "175/70R13 MULTIHAWK", precio: 73 },
    { nombre: "195/60R13 FIREHAWK 900", precio: 91 },
    { nombre: "175/65R14 MULTIHAWK", precio: 80 },
    { nombre: "185/60R14 FIREHAWK 900", precio: 92 },
    { nombre: "185/60R14 FIREHAWK 950", precio: 105 },
    { nombre: "185/65R14 FIREHAWK 950", precio: 108 },
    { nombre: "185/65R14 MULTIHAWK", precio: 87 },
    { nombre: "195/60R14 FIREHAWK V900", precio: 106 },
    { nombre: "195/75R14 SEIBERLING", precio: 86 },
    { nombre: "195/75R14 AFFINITY", precio: 125 },
    { nombre: "235/60R14 FIREHAWK V900", precio: 128 },
    { nombre: "195/60R15 FIREHAWK 900", precio: 104 },
    { nombre: "195/60R15 FIREHAWK 950", precio: 118 },
    { nombre: "195/65R15 FIREHAWK 900", precio: 105 },
    { nombre: "195/65R15 FIREHAWK 950", precio: 119 },
    { nombre: "205/70R15 DESTINATION H/T", precio: 126 },
    { nombre: "215/75R15 DESTINATION V A/T", precio: 161 },
    { nombre: "235/70R15 AFFINITY", precio: 162 },
    { nombre: "235/75R15 DESTINATION A/T", precio: 187 },
    { nombre: "235/75R15 DESTINATION LE", precio: 167 },
    { nombre: "31X10.50R15 ATX 23º", precio: 235 },
    { nombre: "31X10.50R15 DEST AT", precio: 228 },
    { nombre: "215/85D15 ALL TRACTION", precio: 214 },
    { nombre: "205/55R16 FIREHAWK V970", precio: 128 },
  ];

  const cauchosCamionetaRadial = [
    { nombre: "215/65R16 DESTINATION H/T", precio: 158 },
    { nombre: "235/60R16 DESTINATION H/T", precio: 166 },
    { nombre: "245/75R16 DESTINATION A/T", precio: 227 },
    { nombre: "255/70R16 DESTINATION H/T", precio: 215 },
    { nombre: "255/70R16 DESTINATION A/T", precio: 227 },
    { nombre: "265/70R16 DESTINATION LE", precio: 191 },
    { nombre: "265/70R16 DESTINATION H/T", precio: 228 },
    { nombre: "265/75R16 DESTINATION A/T", precio: 250 },
    { nombre: "265/75R16 DESTINATION V A/T", precio: 250 },
    { nombre: "215/60R17 FIREHAWK V 970", precio: 149 },
    { nombre: "245/65R17 DESTINATION LE", precio: 196 },
    { nombre: "245/65R17 DESTINATION V A/T", precio: 230 },
    { nombre: "245/70R17 DESTINATION V A/T", precio: 207 },
    { nombre: "265/65R17 DESTINATION H/T", precio: 233 },
    { nombre: "265/70R17 DESTINATION V A/T", precio: 262 },
    { nombre: "265/70R17 DESTINATION H/T", precio: 214 },
    { nombre: "285/70R17 DESTINATION V A/T", precio: 287 },
    { nombre: "265/60R18 DESTINATION V A/T", precio: undefined },
  ];
  const baterias = [
    // DUNCAN
    { nombre: "NS40R-670", precio: 102.19, marca: "duncan" },
    { nombre: "N40R-700", precio: 97.08, marca: "duncan" },
    { nombre: "45-750", precio: 96.75, marca: "duncan" },
    { nombre: "45R-750", precio: 96.75, marca: "duncan" },
    { nombre: "45-850", precio: 104.79, marca: "duncan" },
    { nombre: "45R-850", precio: 110.40, marca: "duncan" },
    { nombre: "36R-750", precio: 83.06, marca: "duncan" },
    { nombre: "42-850", precio: 109.13, marca: "duncan" },
    { nombre: "42R-850", precio: 109.13, marca: "duncan" },
    { nombre: "22-850", precio: 102.34, marca: "duncan" },
    { nombre: "22R-850", precio: 102.34, marca: "duncan" },
    { nombre: "24-900", precio: 118.55, marca: "duncan" },
    { nombre: "24R-900", precio: 118.55, marca: "duncan" },
    { nombre: "24-1150", precio: 147.52, marca: "duncan" },
    { nombre: "24R-1150", precio: 147.52, marca: "duncan" },
    { nombre: "24-1200", precio: 147.52, marca: "duncan" },
    { nombre: "24R-1200", precio: 147.52, marca: "duncan" },
    { nombre: "27R-1100", precio: 146.20, marca: "duncan" },
    { nombre: "34-1000", precio: 119.21, marca: "duncan" },
    { nombre: "34R-1000", precio: 119.21, marca: "duncan" },
    { nombre: "43-800", precio: 108.67, marca: "duncan" },
    { nombre: "43R-800", precio: 108.67, marca: "duncan" },
    { nombre: "43-950", precio: 124.18, marca: "duncan" },
    { nombre: "43R-950", precio: 124.18, marca: "duncan" },
    { nombre: "48R-1200", precio: 146.20, marca: "duncan" },
    { nombre: "78-850", precio: 133.04, marca: "duncan" },
    { nombre: "59-850", precio: 130.66, marca: "duncan" },
    { nombre: "65-1100", precio: 160.41, marca: "duncan" },
    { nombre: "24-NAV 1150", precio: 221.28, marca: "duncan" },
    { nombre: "24Q-1150", precio: 231.91, marca: "duncan" },
    { nombre: "27Q-1200", precio: 245.55, marca: "duncan" },
    { nombre: "30H-1250", precio: 184.39, marca: "duncan" },
    { nombre: "31-1250", precio: 188.51, marca: "duncan" },
    { nombre: "49R-1300", precio: 177.80, marca: "duncan" },
    { nombre: "4D-1500", precio: 261.31, marca: "duncan" },
    { nombre: "4DLT-1450", precio: 247.08, marca: "duncan" },
    { nombre: "8D-1700", precio: 333.76, marca: "duncan" },
    // TITAN
    { nombre: "45R-650 Titan", precio: 91.15, marca: "titan" },
    { nombre: "36R-650 Titan", precio: 77.46, marca: "titan" },
    { nombre: "22-750 Titan", precio: 96.73, marca: "titan" },
    { nombre: "22R-750 Titan", precio: 96.73, marca: "titan" },
    { nombre: "24R-800 Titan", precio: 112.94, marca: "titan" },
    { nombre: "34-900 Titan", precio: 113.62, marca: "titan" },
    { nombre: "34R-900 Titan", precio: 113.62, marca: "titan" },
    { nombre: "43-750 Titan", precio: 103.06, marca: "titan" },
    { nombre: "43R-750 Titan", precio: 103.06, marca: "titan" },
    { nombre: "65-1000 Titan", precio: 154.81, marca: "titan" },
  ];

  // Filter state for baterias
  const [bateriaFiltro, setBateriaFiltro] = useState("todos");
  const bateriaFiltros = [
    { key: "todos", label: "Todos" },
    { key: "duncan", label: "Duncan" },
    { key: "titan", label: "Titan" },
  ];

  // Filtered list
  const bateriasFiltradas = bateriaFiltro === "todos"
    ? baterias
    : baterias.filter(b => b.marca === bateriaFiltro);

  return (
    <div className="landing" style={{ background: "#EDEDED", minHeight: "100vh" }}>
      <header className="header">
        <div className="container header-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className="brand">
            <img src={logo} alt="BL Tyre shop" className="logo" />
            <span className="brand-name">BL Tyre shop</span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/")}
            style={{
              background: "#C11421",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "10px 22px",
              fontWeight: 700,
              fontSize: 16,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
              transition: "background 0.2s"
            }}
          >
            Salir del catálogo
          </button>
        </div>
      </header>
      <main>
        <div className="container" style={{ padding: "48px 0" }}>
          <div style={{ display: "flex", gap: 32, marginTop: 15 }}>
            {/* Left navigation */}
            <nav style={{ minWidth: 180 }}>
              <h3 style={{ color: "var(--dark)", marginBottom: 16 }}>Categorías</h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {categorias.map(cat => (
                  <li key={cat.key}>
                    <button
                      type="button"
                      style={{
                        width: "100%",
                        textAlign: "left",
                        background: "none",
                        border: "none",
                        color: selected === cat.key ? "#222" : "#888",
                        fontWeight: selected === cat.key ? 700 : 500,
                        fontSize: "16px",
                        padding: "8px 2px",
                        cursor: "pointer",
                        transition: "color 0.2s"
                      }}
                      onClick={() => setSelected(cat.key)}
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
              {/* Battery filter only for baterias */}
              {selected === "baterias" && (
                <div style={{ marginTop: 32 }}>
                  <h4 style={{ color: "var(--dark)", marginBottom: 10, fontSize: 16 }}>Filtrar por marca</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {bateriaFiltros.map(f => (
                      <button
                        key={f.key}
                        type="button"
                        style={{
                          width: "100%",
                          textAlign: "left",
                          background: "none",
                          border: "none",
                          color: bateriaFiltro === f.key ? "#222" : "#888",
                          fontWeight: bateriaFiltro === f.key ? 700 : 500,
                          fontSize: "15px",
                          padding: "6px 2px",
                          cursor: "pointer",
                          transition: "color 0.2s"
                        }}
                        onClick={() => setBateriaFiltro(f.key)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {/* Cauchos subcategory menu */}
              {selected === "cauchos" && (
                <div style={{ marginTop: 32 }}>
                  <h4 style={{ color: "var(--dark)", marginBottom: 10, fontSize: 16 }}>Tipo de caucho</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {cauchosSubcats.map(sub => (
                      <button
                        key={sub.key}
                        type="button"
                        style={{
                          width: "100%",
                          textAlign: "left",
                          background: "none",
                          border: "none",
                          color: cauchosSubcat === sub.key ? "#222" : "#888",
                          fontWeight: cauchosSubcat === sub.key ? 700 : 500,
                          fontSize: "15px",
                          padding: "6px 2px",
                          cursor: "pointer",
                          transition: "color 0.2s"
                        }}
                        onClick={() => setCauchosSubcat(sub.key)}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </nav>
            {/* Main content */}
            <div style={{ flex: 1 }}>
              {selected === "aceites" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                  {aceites.map((a, i) => (
                    <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                      <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{a.nombre}</div>
                      <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>US$10.00</div>
                    </div>
                  ))}
                </div>
              ) : selected === "baterias" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                  {bateriasFiltradas.map((b, i) => (
                    <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                      <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{b.nombre}</div>
                      <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>US${b.precio.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              ) : selected === "cauchos" ? (
                <>
                  {cauchosSubcat === "pasajero" && (
                    <>
                      <h2 style={{ color: "var(--dark)", fontSize: 22, marginBottom: 16 }}>Pasajero radial</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                        {cauchosPasajeroRadial.map((c, i) => (
                          <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{c.nombre}</div>
                            <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>US${c.precio.toFixed(2)}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {cauchosSubcat === "camioneta" && (
                    <>
                      <h2 style={{ color: "var(--dark)", fontSize: 22, marginBottom: 16 }}>Camioneta radial</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                        {cauchosCamionetaRadial.map((c, i) => (
                          <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{c.nombre}</div>
                            <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>
                              {c.precio !== undefined ? `US$${c.precio.toFixed(2)}` : <span style={{ color: '#888', fontWeight: 400 }}>Consultar</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {cauchosSubcat === "carga" && (
                    <>
                      <h2 style={{ color: "var(--dark)", fontSize: 22, marginBottom: 16 }}>Carga</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                        {cauchosCarga.map((c, i) => (
                          <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{c.nombre}</div>
                            <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>
                              {c.precio !== undefined ? `US$${c.precio.toFixed(2)}` : <span style={{ color: '#888', fontWeight: 400 }}>Consultar</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {cauchosSubcat === "moto" && (
                    <>
                      <h2 style={{ color: "var(--dark)", fontSize: 22, marginBottom: 16 }}>Moto</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                        {cauchosMoto.map((c, i) => (
                          <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{c.nombre}</div>
                            <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>
                              {c.precio !== undefined ? `US$${c.precio.toFixed(2)}` : <span style={{ color: '#888', fontWeight: 400 }}>Consultar</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {cauchosSubcat === "agricola" && (
                    <>
                      <h2 style={{ color: "var(--dark)", fontSize: 22, marginBottom: 16 }}>Agrícolas</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                        {cauchosAgricolas.map((c, i) => (
                          <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{c.nombre}</div>
                            <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>
                              {c.precio !== undefined ? `US$${c.precio.toFixed(2)}` : <span style={{ color: '#888', fontWeight: 400 }}>Consultar</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {cauchosSubcat === "alix" && (
                    <>
                      <h2 style={{ color: "var(--dark)", fontSize: 22, marginBottom: 16 }}>Alix</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                        {cauchosAlix.map((c, i) => (
                          <div key={i} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid #e5e7eb", padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--dark)", marginBottom: 4 }}>{c.nombre}</div>
                            <div style={{ fontWeight: 600, fontSize: 16, color: "#C11421", marginTop: 2 }}>
                              {c.precio !== undefined ? `US$${c.precio.toFixed(2)}` : <span style={{ color: '#888', fontWeight: 400 }}>Consultar</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div style={{ color: "var(--muted)", fontSize: 18 }}>
                  Selecciona una categoría para ver productos.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
