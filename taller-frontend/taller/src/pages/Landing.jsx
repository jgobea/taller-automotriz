import React from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import Carousel from "../components/Carousel";
import Footer from "../components/Footer";
import logo from "../assets/logoBL.svg";
// Local images
import aceites from "../assets/aceites.jpg";
import caucho2 from "../assets/caucho2.jpg";
import caucho3 from "../assets/caucho3.jpg";
import herramientas from "../assets/herramientas.jpg";
import oficina from "../assets/oficina.jpg";
import servicio from "../assets/servicio.jpg";
import servicio2 from "../assets/servicio2.jpg";
import bateria from "../assets/bateria.png";
import aceite from "../assets/aceite.png";
import "./../styles/landing.css";

export default function Landing() {
  const navigate = useNavigate();
  const slides = [
    { src: caucho2, alt: "Cauchos industriales" },
    { src: servicio2, alt: "Servicio pesado en taller" },
    { src: herramientas, alt: "Montaje de neumáticos" },
  ];

  const services = [
    { title: "Cambio de aceite", desc: "Mantenimiento preventivo con insumos de primera.", img: aceites },
    { title: "Neumáticos", desc: "Venta e instalación de llantas a medida.", img: caucho3 },
    { title: "Servicio industrial", desc: "Atención a maquinaria pesada.", img: servicio2 },
    { title: "Montaje y desmonte", desc: "Equipos y técnicos especializados.", img: herramientas },
    { title: "Alineación y balanceo", desc: "Precisión para mayor seguridad y confort.", img: servicio },
    { title: "Frenos y suspensión", desc: "Diagnóstico y reparación por especialistas.", img: oficina },
  ];

  // Productos section
  const productos = [
    { title: "Baterías", desc: "Baterías de alto rendimiento para todo tipo de vehículos.", img: bateria },
    { title: "Cauchos", desc: "Cauchos de las mejores marcas y variedad de medidas.", img: caucho2 },
    { title: "Aceites", desc: "Aceites sintéticos y minerales para motor y transmisión.", img: aceite },
  ];

  // Socials (edit these values as needed)
  const whatsappNumber = "+58 412 000 0000"; // número en formato internacional
  const instagramUser = "bltyreshop";
  const sanitizePhone = (s) => (s || "").replace(/[^0-9]/g, "");
  const waLink = `https://wa.me/${sanitizePhone(whatsappNumber)}?text=${encodeURIComponent(
    "Hola, deseo información"
  )}`;
  const igLink = `https://instagram.com/${instagramUser}`;

  return (
    <div className="landing">
      <header className="header">
        <div className="container header-row">
          <div className="brand">
            <img src={logo} alt="BL Tyre shop" className="logo" />
            <span className="brand-name">BL Tyre shop</span>
          </div>
          <nav className="nav">
            <a href="#inicio" className="nav-link">Inicio</a>
            <a href="#servicios" className="nav-link">Servicios</a>
            <a href="#contacto" className="nav-link">Contacto</a>
            <Link to="/login" className="btn btn-primary">Login</Link>
          </nav>
        </div>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div className="container">
            <div className="hero-content">
              <h1>Tu auto en manos expertas</h1>
              <p>Mantenimiento y servicio profesional con calidad garantizada.</p>
              <Link to="/login" className="btn btn-primary">Agendar cita</Link>
            </div>
          </div>
          <Carousel slides={slides} />
        </section>

        <section id="servicios" className="services">
          <div className="container">
            <h2>Servicios</h2>
            <p className="muted">Soluciones integrales para mantener tu vehículo al día.</p>
            <div className="grid">
              {services.map((s, i) => (
                <article className="card" key={i}>
                  <div className="card-media">
                    <img src={s.img} alt={s.title} />
                  </div>
                  <div className="card-body">
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Productos section */}
        <section id="productos" className="products">
          <div className="container">
            <h2>Productos</h2>
            <p className="muted">Encuentra los mejores productos para tu vehículo.</p>
            <div className="grid">
              {productos.map((p, i) => (
                <article className="card" key={i}>
                  <div className="card-media">
                    <img src={p.img} alt={p.title} />
                  </div>
                  <div className="card-body">
                    <h3>{p.title}</h3>
                    <p>{p.desc}</p>
                  </div>
                </article>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
              <button
                className="btn btn-catalogo"
                type="button"
                onClick={() => navigate("/catalogo")}
              >
                Ver catálogo <span style={{ fontWeight: 700, marginLeft: 8, fontSize: 18, letterSpacing: 2 }}>&gt;&gt;</span>
              </button>
            </div>
          </div>
        </section>

        <section id="contacto" className="contact">
          <div className="container contact-grid">
            <div>
              <h2>Contáctanos</h2>
              <p className="muted">Estamos para ayudarte.</p>
              <ul className="contact-list">
                <li><strong>Teléfono:</strong> (01) 555-1234</li>
                <li><strong>Email:</strong> contacto@bltyreshop.com</li>
                <li><strong>Horario:</strong> Lun a Sáb, 9:00 – 18:00</li>
              </ul>
              <div className="socials" style={{ marginTop: 12 }}>
                <a className="social-btn whatsapp" href={waLink} target="_blank" rel="noreferrer">
                  <span className="icon" aria-hidden>💬</span>
                  <span>WhatsApp</span>
                </a>
                <a className="social-btn instagram" href={igLink} target="_blank" rel="noreferrer">
                  <span className="icon" aria-hidden>📷</span>
                  <span>Instagram</span>
                </a>
              </div>
            </div>
            <div>
              <h2>Ubicación</h2>
              <p className="muted">62M2+JJF C.C Monte Triona, Av. Salvador Feo La Cruz Nte. Sur, Naguanagua 2005, Carabobo</p>
              <div className="map-placeholder" style={{ padding: 0, borderStyle: "solid" }}>
                <iframe
                  title="Ubicación BL Tyre shop"
                  width="100%"
                  height="200"
                  style={{ border: 0, borderRadius: 12 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={
                    "https://www.google.com/maps?q=" +
                    encodeURIComponent("62M2+JJF C.C Monte Triona, Av. Salvador Feo La Cruz Nte. Sur, Naguanagua 2005, Carabobo") +
                    "&output=embed"
                  }
                />
              </div>
              <div style={{ marginTop: 8 }}>
                <a
                  className="nav-link"
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent("62M2+JJF C.C Monte Triona, Av. Salvador Feo La Cruz Nte. Sur, Naguanagua 2005, Carabobo")
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir en Google Maps
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
