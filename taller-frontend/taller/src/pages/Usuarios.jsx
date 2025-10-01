import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logoBL.svg";
import "../styles/landing.css";

const ALL_USERS = gql`
  query AllUsers {
    allUsers {
      id
      nombre
      rol
      telefono
      ... on Cliente {
        vehiculos {
          id
          marca
          modelo
          ano
          placa
        }
        citas {
          id
          fecha
          horaInicio
          horaFin
          estado
          vehiculo {
            marca
            modelo
            ano
            placa
          }
          mecanico {
            nombre
          }
        }
      }
      ... on Mecanico {
        citasFuturas {
          id
          fecha
          horaInicio
          horaFin
          estado
          vehiculo {
            marca
            modelo
            ano
            placa
          }
          mecanico {
            nombre
          }
          cliente {
            nombre
          }
        }
      }
      ... on Administrador {
        citasPendientes {
          id
          fecha
          horaInicio
          horaFin
          estado
          vehiculo {
            marca
            modelo
            ano
            placa
          }
          mecanico {
            nombre
          }
          cliente {
            nombre
          }
        }
      }
    }
  }
`;

export default function Usuarios() {
  // ...existing code...
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!window.confirm(`¿Estás seguro de que quieres crear el usuario "${createForm.nombre}" con el rol "${createForm.rol}"?`)) {
      return;
    }
    setCreateLoading(true);
    setCreateError("");
    try {
  const res = await fetch("http://localhost:4001/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `mutation CreateUser($nombre: String!, $rol: Role!, $telefono: String, $password: String!) {\n  createUser(nombre: $nombre, rol: $rol, telefono: $telefono, password: $password) {\n    id\n    nombre\n    rol\n    telefono\n  }\n}`,
          variables: createForm,
        }),
      });
      const json = await res.json();
      if (json.errors) throw new Error(json.errors[0].message);
      setShowCreateModal(false);
      setCreateForm({ nombre: "", rol: "cliente", telefono: "", password: "" });
      window.location.reload(); // Refresca usuarios
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreateLoading(false);
    }
  };
  const { data, loading, error } = useQuery(ALL_USERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ nombre: "", rol: "cliente", telefono: "", password: "" });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const navigate = useNavigate();
  const { logout } = useAuth();

  const usuarios = data?.allUsers || [];
  const filtered = usuarios.filter(u => {
    const matchNombre = u.nombre.toLowerCase().includes(search.toLowerCase());
    const matchRol = filter ? u.rol === filter : true;
    return matchNombre && matchRol;
  });

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container header-row">
          <div className="brand">
            <img src={logo} alt="BL Tyre shop" className="logo" />
            <span className="brand-name">BL Tyre shop</span>
          </div>
          <nav className="nav">
            <span className="nav-link">Usuarios</span>
            <button className="btn" style={{ marginLeft: 8 }} onClick={() => navigate("/app")}>Panel de administrador</button>
            <button className="btn" style={{ marginLeft: 8 }} onClick={handleLogout}>Cerrar sesión</button>
          </nav>
        </div>
      </header>
      <main className="container" style={{ padding: "24px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <h1 style={{ margin: 0, color: "var(--dark)" }}>Usuarios</h1>
          <button
            className="btn btn-primary"
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 17, padding: "7px 16px" }}
            onClick={() => setShowCreateModal(true)}
          >
            <span style={{ fontSize: 22, fontWeight: 700 }}>+</span> Crear usuario
          </button>
        </div>
        <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: 8, flex: 1, minWidth: 200 }}
          />
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding: 8 }}>
            <option value="">Todos</option>
            <option value="cliente">Clientes</option>
            <option value="administrador">Administradores</option>
            <option value="mecanico">Mecánicos</option>
          </select>
        </div>
        {loading && <p className="muted">Cargando usuarios...</p>}
        {error && <p style={{ color: "#b91c1c" }}>Error: {error.message}</p>}
        <div className="grid" style={{ marginTop: 8 }}>
          {filtered.map(u => (
            <article key={u.id} className="card" style={{ cursor: "pointer" }} onClick={() => setSelectedUser(u)}>
              <div className="card-body">
                <div style={{ fontWeight: 700, color: "var(--dark)", marginBottom: 4 }}>{u.nombre}</div>
                <div className="muted">Rol: {u.rol}</div>
                {u.telefono && <div className="muted">Teléfono: {u.telefono}</div>}
              </div>
            </article>
          ))}
          {filtered.length === 0 && !loading && <p className="muted">No se encontraron usuarios.</p>}
        </div>

        {/* Modal de información de usuario */}
        {selectedUser && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
            <div style={{ background: "#fff", borderRadius: 8, padding: 24, width: 700, maxWidth: "95vw" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ margin: 0 }}>Información de usuario</h3>
                <button onClick={() => setSelectedUser(null)} aria-label="Cerrar">✕</button>
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Nombre:</strong> {selectedUser.nombre}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Rol:</strong> {selectedUser.rol}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Teléfono:</strong> {selectedUser.telefono || "—"}
              </div>
              {/* Vehículos solo para clientes */}
              {selectedUser.vehiculos && selectedUser.vehiculos.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <strong>Vehículos:</strong>
                  <ul style={{ margin: "8px 0 0 0", paddingLeft: 18 }}>
                    {selectedUser.vehiculos.map(v => (
                      <li key={v.id}>
                        {v.marca} {v.modelo} ({v.ano}) - Placa: {v.placa}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Tabla de citas para cualquier tipo */}
              {(selectedUser.citas && selectedUser.citas.length > 0) ||
                (selectedUser.citasFuturas && selectedUser.citasFuturas.length > 0) ||
                (selectedUser.citasPendientes && selectedUser.citasPendientes.length > 0) ? (
                <div style={{ marginBottom: 8 }}>
                  <strong>Citas:</strong>
                  <div style={{ overflowX: "auto", marginTop: 8 }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
                      <thead>
                        <tr style={{ background: "#f3f4f6" }}>
                          <th style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>Fecha</th>
                          <th style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>Hora inicio</th>
                          <th style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>Hora fin</th>
                          <th style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>Vehículo</th>
                          <th style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                            {selectedUser.rol === "mecanico" ? "Cliente" : "Mecánico"}
                          </th>
                          <th style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* Citas de cliente */}
                        {selectedUser.citas && selectedUser.citas.map(c => (
                          <tr key={c.id}>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.fecha}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.horaInicio}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.horaFin}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                              {c.vehiculo ? `${c.vehiculo.marca} ${c.vehiculo.modelo} (${c.vehiculo.ano}) - ${c.vehiculo.placa}` : "—"}
                            </td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                              {c.mecanico ? c.mecanico.nombre : "—"}
                            </td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.estado}</td>
                          </tr>
                        ))}
                        {/* Citas futuras de mecánico */}
                        {selectedUser.citasFuturas && selectedUser.citasFuturas.map(c => (
                          <tr key={c.id}>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.fecha}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.horaInicio}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.horaFin}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                              {c.vehiculo ? `${c.vehiculo.marca} ${c.vehiculo.modelo} (${c.vehiculo.ano}) - ${c.vehiculo.placa}` : "—"}
                            </td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                              {c.cliente && c.cliente.nombre ? c.cliente.nombre : "—"}
                            </td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.estado}</td>
                          </tr>
                        ))}
                        {/* Citas pendientes de administrador */}
                        {selectedUser.citasPendientes && selectedUser.citasPendientes.map(c => (
                          <tr key={c.id}>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.fecha}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.horaInicio}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.horaFin}</td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                              {c.vehiculo ? `${c.vehiculo.marca} ${c.vehiculo.modelo} (${c.vehiculo.ano}) - ${c.vehiculo.placa}` : "—"}
                            </td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>
                              {c.mecanico ? c.mecanico.nombre : "—"}
                            </td>
                            <td style={{ padding: "6px 8px", border: "1px solid #e5e7eb" }}>{c.estado}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      {/* Modal de crear usuario */}
      {showCreateModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 101 }}>
          <form
            onSubmit={handleCreateUser}
            style={{ background: "#fff", borderRadius: 8, padding: 24, width: 400, maxWidth: "95vw", boxShadow: "0 2px 16px #0002" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Crear usuario</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} aria-label="Cerrar">✕</button>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label><strong>Nombre:</strong></label><br />
              <input required value={createForm.nombre} onChange={e => setCreateForm(f => ({ ...f, nombre: e.target.value }))} style={{ width: "100%", padding: 8 }} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label><strong>Rol:</strong></label><br />
              <select required value={createForm.rol} onChange={e => setCreateForm(f => ({ ...f, rol: e.target.value }))} style={{ width: "100%", padding: 8 }}>
                <option value="cliente">Cliente</option>
                <option value="mecanico">Mecánico</option>
                <option value="administrador">Administrador</option>
              </select>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label><strong>Teléfono:</strong></label><br />
              <input value={createForm.telefono} onChange={e => setCreateForm(f => ({ ...f, telefono: e.target.value }))} style={{ width: "100%", padding: 8 }} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label><strong>Contraseña:</strong></label><br />
              <input required type="password" value={createForm.password} onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))} style={{ width: "100%", padding: 8 }} />
            </div>
            {createError && <div style={{ color: "#b91c1c", marginBottom: 8 }}>{createError}</div>}
            <button className="btn btn-primary" type="submit" disabled={createLoading} style={{ width: "100%", padding: "10px 0", fontSize: 16 }}>
              {createLoading ? "Creando..." : "Crear usuario"}
            </button>
          </form>
        </div>
      )}
    </main>
  </div>
  );
}
