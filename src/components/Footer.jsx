
import { ArrowUpRight } from "lucide-react";

import { publicPages } from "../publicPages";

export default function Footer() {
  return (
    <footer className="premium-footer">
      <div className="premium-container">
        <div className="footer-top">
          <div>
            <a href="/" className="footer-brand" aria-label="Guatemala Children's Project home">
              <img src="/gcp/logo-badge.png" alt="" width="52" height="52" />
              GCP<span>.</span>
            </a>
            <p>
              A little help.
              <br />
              A world of difference.
            </p>
            <address>
              170 N 400 E, Suite H
              <br />
              St. George, UT 84770
              <a href="tel:+14354149525">435.414.9525</a>
              <a href="mailto:supportgcp@guatemalachildrensproject.org">supportgcp@guatemalachildrensproject.org</a>
            </address>
          </div>

          <div className="footer-navigation">
            <span>EXPLORE</span>
            {publicPages.filter(({ href }) => !["/volunteer", "/donate"].includes(href)).map((link) => (
              <a href={link.href} key={link.href}>
                {link.label}
              </a>
            ))}
          </div>

          <div className="footer-navigation">
            <span>GET INVOLVED</span>
            <a href="/volunteer">
              Volunteer
              <ArrowUpRight size={15} />
            </a>
            <a href="/donate">Donate <ArrowUpRight size={15} /></a>
          </div>
        </div>

        <div className="footer-divider" />

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Guatemala Children's Project.
            All rights reserved.
          </span>
          <span>St. George, Utah · Serving rural Guatemala</span>
          <a href="https://www.mngmstudios.com/">Designed by MNGM Studios</a>
        </div>
      </div>
    </footer>
  );
}
