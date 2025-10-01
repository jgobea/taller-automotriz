import React from "react";
import logo from "../assets/logoBL.svg";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-row">
        <div className="footer-brand">
          <img src={logo} alt="BL Tyre shop" className="logo small" />
          <span>BL Tyre shop</span>
        </div>
        <div className="footer-copy">© {new Date().getFullYear()} BL Tyre shop. Todos los derechos reservados.</div>
      </div>
    </footer>
  );
}
