
  import { gql } from "@apollo/client";
  import { useMutation, useQuery } from "@apollo/client/react";
  import { useAuth } from "../context/AuthContext";
  import { useNavigate } from "react-router-dom";
  import React, { useMemo, useState } from "react";
  import logo from "../assets/logoBL.svg";
  import "../styles/landing.css"; // reuse variables and base styles

const ME_QUERY = gql`
  query Me {
    me {
      id
      nombre
      rol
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
          vehiculo { id marca modelo placa }
          mecanico { id nombre }
        }
      }
      ... on Administrador {
        citasPendientes {
          id
          fecha
          horaInicio
          horaFin
          estado
          vehiculo { id marca modelo placa }
          cliente { id nombre }
          mecanico { id nombre }
        }
      }
      ... on Mecanico {
        citasFuturas {
          id
          fecha
          horaInicio
          horaFin
          estado
          vehiculo { id marca modelo placa }
          cliente { id nombre }
          mecanico { id nombre }
        }
      }
    }
  }
`;

const CITAS_ACEPTADAS = gql`
  query CitasAceptadas($fechaInicio: String!, $fechaFin: String!) {
    citasAceptadas(fechaInicio: $fechaInicio, fechaFin: $fechaFin) {
      id
      fecha
      horaInicio
      horaFin
      estado
      vehiculo { id marca modelo placa }
      cliente { id nombre }
      mecanico { id nombre }
    }
  }
`;

const MECANICOS_QUERY = gql`
  query Mecanicos {
    mecanicos { id nombre }
  }
`;

const ACEPTAR_CITA_POR_ID = gql`
  mutation AceptarCitaPorId($citaId: ID!, $mecanicoId: ID!) {
    aceptarCitaPorId(citaId: $citaId, mecanicoId: $mecanicoId) {
      id
      estado
      mecanico { id nombre }
    }
  }
`;

  const CANCELAR_CITA = gql`
    mutation CancelarCita($citaId: ID!) {
      cancelarCita(citaId: $citaId) { id estado }
    }
  `;

  // Nueva mutación para modificar cita
  const MODIFICAR_CITA = gql`
    mutation ModificarCita($citaId: ID!, $fecha: String!, $horaInicio: String!, $horaFin: String!, $mecanicoId: ID!) {
      modificarCita(citaId: $citaId, fecha: $fecha, horaInicio: $horaInicio, horaFin: $horaFin, mecanicoId: $mecanicoId) {
        id
        fecha
        horaInicio
        horaFin
        estado
        mecanico { id nombre }
      }
    }
  `;

export default function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ marca: "", modelo: "", ano: "", placa: "" });
  const [showCitaModal, setShowCitaModal] = useState(false);
  const [citaVehiculoId, setCitaVehiculoId] = useState("");
  const [citaDescripcion, setCitaDescripcion] = useState("");
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedBlocks, setSelectedBlocks] = useState([]); // indices of hour blocks

  // Citas por completar: citas aceptadas del mecánico cuya fecha/hora ya pasó y no están completadas ni canceladas
  // Moved here so isMecanico and mecCitasFuturas are defined

  // Mutation for marking appointment as completed
  const COMPLETAR_CITA = gql`
    mutation CompletarCita($citaId: ID!) {
      completarCita(citaId: $citaId) { id estado }
    }
  `;

  const [completarCita, { loading: completing, error: completeError }] = useMutation(COMPLETAR_CITA, {
    refetchQueries: [{ query: ME_QUERY }],
    awaitRefetchQueries: true,
  });

  const { data, loading, error } = useQuery(ME_QUERY, {
    fetchPolicy: "cache-and-network",
    errorPolicy: "all",
  });

  const me = data?.me;
  const displayName = me?.nombre || user?.nombre || user?.name || user?.sub || "Usuario";
  const isCliente = me?.rol === "cliente";
  const isAdmin = me?.rol === "administrador";
  const isMecanico = me?.rol === "mecanico";
  const panelTitle = isAdmin
    ? "Panel de administrador"
    : isMecanico
    ? "Panel de mecánico"
    : "Panel de cliente";
  const vehiculos = isCliente ? me?.vehiculos ?? [] : [];
  const citasPendientes = isCliente
    ? (me?.citas ?? []).filter((c) => c.estado === "PENDIENTE_DE_ACEPTACION")
    : isAdmin
    ? me?.citasPendientes ?? []
    : [];
  const canAddVehiculo = isCliente;
  const canSolicitarCita = isCliente && vehiculos.length > 0;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const ADD_VEHICULO = useMemo(() => gql`
    mutation AddVehiculo($marca: String!, $modelo: String!, $ano: Int!, $placa: String!) {
      addVehiculo(marca: $marca, modelo: $modelo, ano: $ano, placa: $placa) {
        id
        marca
        modelo
        ano
        placa
      }
    }
  `, []);

  const [addVehiculo, { loading: adding, error: addError }] = useMutation(ADD_VEHICULO, {
    refetchQueries: [{ query: ME_QUERY }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setShowModal(false);
      setForm({ marca: "", modelo: "", ano: "", placa: "" });
    },
  });

  const submitVehiculo = (e) => {
    e.preventDefault();
    const anoInt = parseInt(form.ano, 10);
    if (!form.marca || !form.modelo || !form.placa || !anoInt) return;
    addVehiculo({ variables: { marca: form.marca, modelo: form.modelo, placa: form.placa, ano: anoInt } });
  };

  // -------------------- Solicitar Cita --------------------
  const SOLICITAR_CITA = useMemo(() => gql`
    mutation SolicitarCita($fecha: String!, $horaInicio: String!, $horaFin: String!, $descripcion: String!, $vehiculoId: ID!) {
      solicitarCita(
        fecha: $fecha,
        horaInicio: $horaInicio,
        horaFin: $horaFin,
        descripcion: $descripcion,
        vehiculoId: $vehiculoId
      ) {
        id
        estado
      }
    }
  `, []);

  const [solicitarCita, { loading: booking, error: bookingError }] = useMutation(SOLICITAR_CITA, {
    refetchQueries: [{ query: ME_QUERY }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setShowCitaModal(false);
      setCitaVehiculoId("");
      setCitaDescripcion("");
      setSelectedDayIndex(0);
      setSelectedBlocks([]);
    },
  });

  const today = useMemo(() => new Date(), []);
  const [weekOffset, setWeekOffset] = useState(0); // 0 = semana actual
  const days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i + weekOffset * 7);
      return d;
    });
  }, [today, weekOffset]);

  const pad2 = (n) => String(n).padStart(2, "0");
  const fmtDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const fmtHuman = (d) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;

  // Hour edges from 9 to 18 inclusive, creating 9 one-hour blocks
  const hourEdges = useMemo(() => Array.from({ length: 10 }, (_, i) => 9 + i), []); // [9..18]
  const blockLabels = useMemo(
    () => hourEdges.slice(0, -1).map((h, i) => `${pad2(h)}:00-${pad2(hourEdges[i + 1])}:00`),
    [hourEdges]
  );

  // Data for admin calendar: accepted appointments in the next 7 days
  const fechaInicio = useMemo(() => (days[0] ? fmtDate(days[0]) : undefined), [days]);
  const fechaFin = useMemo(() => (days[6] ? fmtDate(days[6]) : undefined), [days]);
  const {
    data: dataAceptadas,
    loading: loadingAceptadas,
    error: errorAceptadas,
  } = useQuery(CITAS_ACEPTADAS, {
    variables: { fechaInicio: fechaInicio || "", fechaFin: fechaFin || "" },
    skip: !isAdmin || !fechaInicio || !fechaFin,
    fetchPolicy: "cache-and-network",
    errorPolicy: "all",
  });
  const citasAceptadas = isAdmin ? dataAceptadas?.citasAceptadas ?? [] : [];
  const mecCitasFuturas = isMecanico ? me?.citasFuturas ?? [] : [];

  const now = new Date();
  const citasPorCompletar = isMecanico
    ? mecCitasFuturas.filter(c => {
        const citaDate = new Date(`${c.fecha}T${c.horaFin}`);
        return citaDate < now && c.estado !== "COMPLETADA" && c.estado !== "CANCELADA";
      })
    : [];

  // Admin: load mechanics
  const { data: dataMecs } = useQuery(MECANICOS_QUERY, { skip: !isAdmin });
  const mecanicos = isAdmin ? dataMecs?.mecanicos ?? [] : [];

  // Admin: selection map for mechanic per cita
  const [mecSel, setMecSel] = useState({});
  const [aceptarCita, { loading: accepting, error: acceptError }] = useMutation(ACEPTAR_CITA_POR_ID, {
    refetchQueries: [{ query: ME_QUERY }, { query: CITAS_ACEPTADAS, variables: { fechaInicio: fechaInicio || "", fechaFin: fechaFin || "" } }],
    awaitRefetchQueries: true,
  });
  const [cancelarCita, { loading: canceling, error: cancelError }] = useMutation(CANCELAR_CITA, {
    refetchQueries: [{ query: ME_QUERY }, { query: CITAS_ACEPTADAS, variables: { fechaInicio: fechaInicio || "", fechaFin: fechaFin || "" } }],
    awaitRefetchQueries: true,
  });
  const [modificarCita, { loading: modifying, error: modifyError }] = useMutation(MODIFICAR_CITA, {
    refetchQueries: [{ query: ME_QUERY }, { query: CITAS_ACEPTADAS, variables: { fechaInicio: fechaInicio || "", fechaFin: fechaFin || "" } }],
    awaitRefetchQueries: true,
  });
  // Modal para editar/cancelar cita aceptada
  const [editCitaModal, setEditCitaModal] = useState(false);
  const [editCita, setEditCita] = useState(null);
  const [editFecha, setEditFecha] = useState("");
  const [editHoraInicio, setEditHoraInicio] = useState("");
  const [editHoraFin, setEditHoraFin] = useState("");
  const [editMecanicoId, setEditMecanicoId] = useState("");

  const openEditCitaModal = (cita) => {
    setEditCita(cita);
    setEditFecha(cita.fecha);
    setEditHoraInicio(cita.horaInicio);
    setEditHoraFin(cita.horaFin);
    setEditMecanicoId(cita.mecanico?.id || "");
    setEditCitaModal(true);
  };

  const [editSuccess, setEditSuccess] = useState(false);
  const handleEditCita = (e) => {
    e.preventDefault();
    setEditSuccess(false);
    if (!editCita || !editMecanicoId) return;
    // Formatear fecha a YYYY-MM-DD si viene en otro formato
    let fechaFormatted = editFecha;
    if (editFecha.includes("/")) {
      // Si viene como DD/MM/YYYY, convertir
      const [dd, mm, yyyy] = editFecha.split("/");
      fechaFormatted = `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
    }
    modificarCita({
      variables: {
        citaId: editCita.id,
        fecha: fechaFormatted,
        horaInicio: editHoraInicio,
        horaFin: editHoraFin,
        mecanicoId: editMecanicoId,
      },
      onCompleted: () => {
        setEditSuccess(true);
        setTimeout(() => {
          setEditCitaModal(false);
          setEditSuccess(false);
        }, 1200);
      },
    });
  };

  const handleCancelCitaAceptada = () => {
    if (!editCita) return;
    cancelarCita({
      variables: { citaId: editCita.id },
      onCompleted: () => setEditCitaModal(false),
    });
  };

  // Helper: does an appointment occupy a given block on a given day?
  const blockOccupiedBy = (dayDate, blockIndex) => {
    const dateStr = fmtDate(dayDate);
    const hStart = hourEdges[blockIndex];
    const hEnd = hourEdges[blockIndex + 1];
    return citasAceptadas.filter((c) => {
      if (c.fecha !== dateStr) return false;
      const ci = parseInt(c.horaInicio.split(":")[0]);
      const cf = parseInt(c.horaFin.split(":")[0]);
      // Occupies this block if intervals overlap [ci, cf) with [hStart, hEnd)
      return ci < hEnd && cf > hStart;
    });
  };

  const blockOccupiedByPending = (dayDate, blockIndex) => {
    const dateStr = fmtDate(dayDate);
    const hStart = hourEdges[blockIndex];
    const hEnd = hourEdges[blockIndex + 1];
    return citasPendientes.filter((c) => {
      if (c.fecha !== dateStr) return false;
      const ci = parseInt(c.horaInicio.split(":")[0]);
      const cf = parseInt(c.horaFin.split(":")[0]);
      return ci < hEnd && cf > hStart;
    });
  };

  const blockOccupiedByMech = (dayDate, blockIndex) => {
    const dateStr = fmtDate(dayDate);
    const hStart = hourEdges[blockIndex];
    const hEnd = hourEdges[blockIndex + 1];
    return mecCitasFuturas.filter((c) => {
      if (c.fecha !== dateStr) return false;
      const ci = parseInt(c.horaInicio.split(":")[0]);
      const cf = parseInt(c.horaFin.split(":")[0]);
      return ci < hEnd && cf > hStart;
    });
  };

  const toggleBlock = (i) => {
    setSelectedBlocks((prev) => {
      if (prev.includes(i)) {
        return prev.filter((x) => x !== i).sort((a, b) => a - b);
      }
      if (prev.length === 0) return [i];
      if (prev.length === 1) {
        const a = prev[0];
        if (Math.abs(a - i) === 1) return [Math.min(a, i), Math.max(a, i)];
        return [i];
      }
      // If already two, only allow extend consecutively by one side
      const [a, b] = prev;
      if (a + 1 === b) {
        if (i === a - 1) return [i, a];
        if (i === b + 1) return [b, i];
      }
      return [i];
    });
  };

  const submitCita = (e) => {
    e.preventDefault();
    if (!citaVehiculoId || selectedBlocks.length === 0) return;
    const day = days[selectedDayIndex];
    const sorted = [...selectedBlocks].sort((a, b) => a - b);
    const startIdx = sorted[0];
    const endIdx = sorted[sorted.length - 1] + 1; // end edge index
    const horaInicio = `${pad2(hourEdges[startIdx])}:00`;
    const horaFin = `${pad2(hourEdges[endIdx])}:00`;
    solicitarCita({
      variables: {
        fecha: fmtDate(day),
        horaInicio,
        horaFin,
        descripcion: citaDescripcion || "",
        vehiculoId: citaVehiculoId,
      },
    });
  };

  return (
    <div className="app">
      {/* Header consistent with Landing */}
      <header className="header">
        <div className="container header-row">
          <div className="brand">
            <img src={logo} alt="BL Tyre shop" className="logo" />
            <span className="brand-name">BL Tyre shop</span>
          </div>
          <nav className="nav">
            <span className="nav-link">Hola, {displayName}</span>
            {isAdmin && (
              <button className="btn" style={{ marginLeft: 8 }} onClick={() => navigate("/usuarios")}>Usuarios</button>
            )}
            <button className="btn" onClick={handleLogout}>Cerrar sesión</button>
          </nav>
        </div>
      </header>

      <main className="container" style={{ padding: "24px 0" }}>
        <h1 style={{ margin: "0 0 12px", color: "var(--dark)" }}>{panelTitle}</h1>

      {loading && <p className="muted">Cargando datos...</p>}
      {error && (
        <p style={{ color: "#b91c1c" }}>
          Error cargando datos: {error.message}
        </p>
      )}

      {isCliente && (
        <section style={{ marginTop: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <h2 style={{ margin: 0, color: "var(--dark)" }}>Mis vehículos</h2>
            {canAddVehiculo && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>Añadir vehículo</button>
            )}
          </div>
          {vehiculos.length === 0 && !loading && !error && (
            <p className="muted">No tienes vehículos registrados.</p>
          )}
          <div className="grid">
            {vehiculos.map((v) => (
              <article key={v.id} className="card">
                <div className="card-body">
                  <div style={{ fontWeight: 700, color: "var(--dark)", marginBottom: 4 }}>{v.marca} {v.modelo}</div>
                  <div className="muted">
                    <div>Año: {v.ano}</div>
                    <div>Placa: {v.placa}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {isCliente && (
        <section style={{ marginTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <h2 style={{ margin: 0, color: "var(--dark)" }}>Citas pendientes</h2>
            {canSolicitarCita && (
              <button className="btn btn-primary" onClick={() => setShowCitaModal(true)}>Solicitar cita</button>
            )}
          </div>
          {citasPendientes.length === 0 && !loading && !error && (
            <p className="muted">No tienes citas pendientes.</p>
          )}
          <div style={{ overflowX: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: `120px repeat(${days.length}, 1fr)`, gap: 8 }}>
              <div />
              {days.map((d, idx) => (
                <div key={idx} style={{ textAlign: "center", fontWeight: 600 }}>
                  {d.toLocaleDateString(undefined, { weekday: "short" })} {fmtHuman(d)}
                </div>
              ))}
              {blockLabels.map((label, row) => (
                <React.Fragment key={`crow-${row}`}>
                  <div style={{ padding: 8, color: "#6b7280" }}>{label}</div>
                  {days.map((d, col) => {
                    const entries = blockOccupiedByPending(d, row);
                    const has = entries.length > 0;
                    return (
                      <div
                        key={`ccell-${row}-${col}`}
                        style={{
                          minHeight: 56,
                          border: "1px solid #e5e7eb",
                          borderRadius: 6,
                          background: has ? "#ecfeff" : "#fff",
                          padding: 6,
                        }}
                      >
                        {!has && <span style={{ color: "#9ca3af" }}>—</span>}
                        {has && (
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {entries.slice(0, 2).map((c) => (
                              <div key={c.id} style={{
                                background: "#fde7ea",
                                border: "1px solid var(--primary)",
                                borderRadius: 6,
                                padding: "2px 6px",
                                fontSize: 12,
                                color: "var(--dark)",
                              }}>
                                {(c.vehiculo?.placa || "Vehículo")} {c.vehiculo?.modelo ? `• ${c.vehiculo.modelo}` : ""} • Pendiente
                              </div>
                            ))}
                            {entries.length > 2 && (
                              <div style={{ fontSize: 12, color: "#6b7280" }}>+{entries.length - 2} más</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
      )}

      {isAdmin && (
        <section style={{ marginTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <h2 style={{ margin: 0, color: "var(--dark)" }}>Citas pendientes</h2>
          </div>
          {citasPendientes.length === 0 && !loading && !error && (
            <p className="muted">No hay citas pendientes.</p>
          )}
          <div className="grid">
            {citasPendientes.map((c) => (
              <article key={c.id} className="card">
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  {c.fecha} • {c.horaInicio} - {c.horaFin}
                </div>
                <div className="muted">
                  <div>Vehículo: {c.vehiculo?.marca} {c.vehiculo?.modelo} ({c.vehiculo?.placa})</div>
                  <div>Estado: {c.estado.replaceAll("_", " ")}</div>
                  {c.cliente?.nombre && <div>Cliente: {c.cliente.nombre}</div>}
                  <div>Mecánico: {c.mecanico?.nombre || "—"}</div>
                </div>
                {isAdmin && (
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
                    <select
                      value={mecSel[c.id] || ""}
                      onChange={(e) => setMecSel((s) => ({ ...s, [c.id]: e.target.value }))}
                      style={{ padding: 6 }}
                    >
                      <option value="">Asignar mecánico…</option>
                      {mecanicos.map((m) => (
                        <option key={m.id} value={m.id}>{m.nombre}</option>
                      ))}
                    </select>
                    <button
                      className="btn btn-primary"
                      disabled={accepting || !mecSel[c.id]}
                      onClick={() =>
                        aceptarCita({ variables: { citaId: c.id, mecanicoId: mecSel[c.id] } })
                      }
                    >
                      {accepting ? "Aceptando…" : "Aceptar"}
                    </button>
                    <button
                      className="btn"
                      disabled={canceling}
                      onClick={() => cancelarCita({ variables: { citaId: c.id } })}
                      style={{ color: "var(--primary)", border: "1px solid var(--primary)", background: "transparent" }}
                    >
                      {canceling ? "Cancelando…" : "Cancelar"}
                    </button>
                  </div>
                )}
                {(acceptError || cancelError) && (
                  <div style={{ color: "#b91c1c", marginTop: 8 }}>
                    {(acceptError || cancelError)?.message}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

  {isAdmin && (
        <section style={{ marginTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" onClick={() => setWeekOffset(weekOffset - 1)}>&lt;- semana pasada</button>
              {weekOffset < 1 && (
                <button className="btn" onClick={() => setWeekOffset(weekOffset + 1)}>siguiente semana -&gt;</button>
              )}
            </div>
            <h2 style={{ margin: 0 }}>Calendario de citas aceptadas</h2>
          </div>
          {errorAceptadas && (
            <p style={{ color: "#b91c1c" }}>Error cargando calendario: {errorAceptadas.message}</p>
          )}
          <div style={{ overflowX: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: `120px repeat(${days.length}, 1fr)`, gap: 8 }}>
              {/* Header row */}
              <div />
              {days.map((d, idx) => (
                <div key={idx} style={{ textAlign: "center", fontWeight: 600 }}>
                  {d.toLocaleDateString(undefined, { weekday: "short" })} {fmtHuman(d)}
                </div>
              ))}
              {/* Rows per hour block */}
              {blockLabels.map((label, row) => (
                <React.Fragment key={`row-${row}`}>
                  <div style={{ padding: 8, color: "#6b7280" }}>{label}</div>
                  {days.map((d, col) => {
                    const entries = blockOccupiedBy(d, row);
                    const has = entries.length > 0;
                    return (
                      <div
                        key={`cell-${row}-${col}`}
                        style={{
                          minHeight: 56,
                          border: "1px solid #e5e7eb",
                          borderRadius: 6,
                          background: has ? "#ecfeff" : "#fff",
                          padding: 6,
                          cursor: has ? "pointer" : "default",
                        }}
                        onClick={() => {
                          if (has && isAdmin) openEditCitaModal(entries[0]);
                        }}
                      >
                        {loadingAceptadas && !has && <span style={{ color: "#9ca3af" }}>—</span>}
                        {has && (
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {entries.slice(0, 2).map((c) => (
                              <div key={c.id} style={{
                                background: "#fde7ea",
                                border: "1px solid var(--primary)",
                                borderRadius: 6,
                                padding: "2px 6px",
                                fontSize: 12,
                                color: "var(--dark)",
                              }}>
                                {(c.vehiculo?.placa || "Vehículo")} {c.vehiculo?.modelo ? `• ${c.vehiculo.modelo}` : ""} • {(c.mecanico?.nombre || "Mecánico")}
                              </div>
                            ))}
                            {entries.length > 2 && (
                              <div style={{ fontSize: 12, color: "#6b7280" }}>+{entries.length - 2} más</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
      {/* Modal para editar/cancelar cita aceptada */}
      {editCitaModal && editCita && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "#fff", borderRadius: 8, padding: 20, width: 400, maxWidth: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Editar cita aceptada</h3>
              {modifying && <span style={{ color: '#2563eb', fontSize: 13 }}>Guardando...</span>}
              {editSuccess && <span style={{ color: '#059669', fontSize: 13 }}>¡Guardado!</span>}
              <button onClick={() => setEditCitaModal(false)} aria-label="Cerrar">✕</button>
            </div>
            <form onSubmit={handleEditCita}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Fecha</label>
                <input type="date" value={editFecha} onChange={e => setEditFecha(e.target.value)} style={{ width: "100%", padding: 8 }} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Hora inicio</label>
                <input type="time" value={editHoraInicio} onChange={e => setEditHoraInicio(e.target.value)} style={{ width: "100%", padding: 8 }} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Hora fin</label>
                <input type="time" value={editHoraFin} onChange={e => setEditHoraFin(e.target.value)} style={{ width: "100%", padding: 8 }} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Mecánico</label>
                <select value={editMecanicoId} onChange={e => setEditMecanicoId(e.target.value)} style={{ width: "100%", padding: 8 }}>
                  <option value="">Selecciona un mecánico</option>
                  {mecanicos.map((m) => (
                    <option key={m.id} value={m.id}>{m.nombre}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Cliente</label>
                <div style={{ padding: 8, background: "#f3f4f6", borderRadius: 6 }}>{editCita.cliente?.nombre || "—"}</div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Vehículo</label>
                <div style={{ padding: 8, background: "#f3f4f6", borderRadius: 6 }}>{editCita.vehiculo?.marca} {editCita.vehiculo?.modelo} ({editCita.vehiculo?.placa})</div>
              </div>
              {/* Mostrar errores de modificación y cancelación */}
              {(modifyError || cancelError) && (
                <div style={{ color: "#b91c1c", marginBottom: 8 }}>
                  {modifyError && <div>No se pudo modificar: {modifyError.message}</div>}
                  {cancelError && <div>No se pudo cancelar: {cancelError.message}</div>}
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
                <button className="btn" type="button" onClick={() => setEditCitaModal(false)}>Cerrar</button>
                <button className="btn btn-primary" type="submit" disabled={modifying || !editMecanicoId}>{modifying ? "Guardando..." : editSuccess ? "¡Guardado!" : "Guardar cambios"}</button>
                <button className="btn" type="button" style={{ color: "var(--primary)", border: "1px solid var(--primary)", background: "transparent" }} disabled={canceling} onClick={handleCancelCitaAceptada}>{canceling ? "Cancelando..." : "Cancelar cita"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
      )}

      {isMecanico && (
        <>
          {/* Citas por completar */}
          <section style={{ marginTop: 32 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ margin: 0, color: "var(--dark)" }}>Citas por completar</h2>
            </div>
            {citasPorCompletar.length === 0 && (
              <p className="muted">No tienes citas pendientes de completar.</p>
            )}
            <div className="grid">
              {citasPorCompletar.map(c => (
                <article key={c.id} className="card">
                  <div className="card-body">
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>
                      {c.fecha} • {c.horaInicio} - {c.horaFin}
                    </div>
                    <div className="muted" style={{ marginBottom: 6 }}>
                      <div>Cliente: {c.cliente?.nombre || "—"}</div>
                      <div>Vehículo: {c.vehiculo?.marca} {c.vehiculo?.modelo} ({c.vehiculo?.placa})</div>
                      <div>Estado: {c.estado.replaceAll("_", " ")}</div>
                    </div>
                    <button
                      className="btn btn-primary"
                      style={{ marginTop: 8 }}
                      disabled={completing}
                      onClick={() => completarCita({ variables: { citaId: c.id } })}
                    >
                      {completing ? "Completando..." : "Marcar como completada"}
                    </button>
                    {completeError && (
                      <div style={{ color: "#b91c1c", marginTop: 8 }}>
                        No se pudo completar: {completeError.message}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
          {/* Calendario */}
          <section style={{ marginTop: 32 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={() => setWeekOffset(weekOffset - 1)}>&lt;- semana pasada</button>
                {weekOffset < 1 && (
                  <button className="btn" onClick={() => setWeekOffset(weekOffset + 1)}>siguiente semana -&gt;</button>
                )}
              </div>
              <h2 style={{ margin: 0, color: "var(--dark)" }}>Calendario (citas confirmadas)</h2>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ display: "grid", gridTemplateColumns: `120px repeat(${days.length}, 1fr)`, gap: 8 }}>
                <div />
                {days.map((d, idx) => (
                  <div key={idx} style={{ textAlign: "center", fontWeight: 600 }}>
                    {d.toLocaleDateString(undefined, { weekday: "short" })} {fmtHuman(d)}
                  </div>
                ))}
                {blockLabels.map((label, row) => (
                  <React.Fragment key={`mrow-${row}`}>
                    <div style={{ padding: 8, color: "#6b7280" }}>{label}</div>
                    {days.map((d, col) => {
                      const entries = blockOccupiedByMech(d, row);
                      const has = entries.length > 0;
                      return (
                        <div
                          key={`mcell-${row}-${col}`}
                          style={{
                            minHeight: 56,
                            border: "1px solid #e5e7eb",
                            borderRadius: 6,
                            background: has ? "#fef2f2" : "#fff",
                            padding: 6,
                          }}
                        >
                          {!has && <span style={{ color: "#9ca3af" }}>—</span>}
                          {has && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              {entries.slice(0, 2).map((c) => (
                                <div key={c.id} style={{
                                  background: "#fde7ea",
                                  border: "1px solid var(--primary)",
                                  borderRadius: 6,
                                  padding: "2px 6px",
                                  fontSize: 12,
                                  color: "var(--dark)",
                                }}>
                                  {(c.vehiculo?.placa || "Vehículo")} {c.vehiculo?.modelo ? `• ${c.vehiculo.modelo}` : ""} • {(c.cliente?.nombre || "Cliente")}
                                </div>
                              ))}
                              {entries.length > 2 && (
                                <div style={{ fontSize: 12, color: "#6b7280" }}>+{entries.length - 2} más</div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {showCitaModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 8, padding: 16, width: 520, maxWidth: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Solicitar cita</h3>
              <button onClick={() => setShowCitaModal(false)} aria-label="Cerrar">✕</button>
            </div>
            <form onSubmit={submitCita}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Vehículo</label>
                <select value={citaVehiculoId} onChange={(e) => setCitaVehiculoId(e.target.value)} style={{ width: "100%", padding: 8 }}>
                  <option value="">Selecciona un vehículo</option>
                  {vehiculos.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.marca} {v.modelo} ({v.placa})
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", marginBottom: 6 }}>Selecciona fecha y hora</label>
                {/* Selector de días */}
                <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 8 }}>
                  {days.map((d, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDayIndex(idx)}
                      style={{
                        padding: "6px 10px",
                        border: idx === selectedDayIndex ? "2px solid var(--primary)" : "1px solid #e5e7eb",
                        borderRadius: 8,
                        background: idx === selectedDayIndex ? "#fde7ea" : "#fff",
                      }}
                    >
                      {d.toLocaleDateString(undefined, { weekday: "short" })} {fmtHuman(d)}
                    </button>
                  ))}
                </div>
                {/* Bloques de hora */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                  {blockLabels.map((label, i) => {
                    const selected = selectedBlocks.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleBlock(i)}
                        style={{
                          padding: 8,
                          border: selected ? "2px solid var(--primary)" : "1px solid #e5e7eb",
                          borderRadius: 8,
                          background: selected ? "#fde7ea" : "#fff",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <div style={{ color: "#6b7280", marginTop: 6 }}>Puedes seleccionar hasta 2 bloques consecutivos (cada bloque es 1 hora).</div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Descripción (opcional)</label>
                <textarea value={citaDescripcion} onChange={(e) => setCitaDescripcion(e.target.value)} rows={3} style={{ width: "100%", padding: 8 }} />
              </div>
              {bookingError && <div style={{ color: "#b91c1c", marginBottom: 8 }}>No se pudo solicitar la cita: {bookingError.message}</div>}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
                <button className="btn" type="button" onClick={() => setShowCitaModal(false)}>Cancelar</button>
                <button className="btn btn-primary" type="submit" disabled={booking || !citaVehiculoId || selectedBlocks.length === 0}>
                  {booking ? "Solicitando..." : "Solicitar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 8, padding: 16, width: 360, maxWidth: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Añadir vehículo</h3>
              <button onClick={() => setShowModal(false)} aria-label="Cerrar">✕</button>
            </div>
            <form onSubmit={submitVehiculo}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Marca</label>
                <input value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} style={{ width: "100%", padding: 8 }} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Modelo</label>
                <input value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} style={{ width: "100%", padding: 8 }} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Año</label>
                <input type="number" value={form.ano} onChange={(e) => setForm({ ...form, ano: e.target.value })} style={{ width: "100%", padding: 8 }} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: "block", marginBottom: 4 }}>Placa</label>
                <input value={form.placa} onChange={(e) => setForm({ ...form, placa: e.target.value })} style={{ width: "100%", padding: 8 }} />
              </div>
              {addError && <div style={{ color: "#b91c1c", marginBottom: 8 }}>No se pudo agregar: {addError.message}</div>}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
                <button className="btn" type="button" onClick={() => setShowModal(false)}>Cancelar</button>
                <button className="btn btn-primary" type="submit" disabled={adding}>{adding ? "Guardando..." : "Guardar"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}
