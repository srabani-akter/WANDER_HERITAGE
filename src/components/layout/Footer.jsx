// Footer — contact info, social links, legal pages.
import React from 'react';
import { Link } from '../../router.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ color: '#fff', marginBottom: 12 }}>
              <span className="logo-mark" aria-hidden="true">W</span> Wander &amp; Heritage
            </div>
            <p style={{ color: '#D9C9BE', maxWidth: 320 }}>
              A community guide to the heritage sites of Bangladesh. <span className="bn">বাংলাদেশের ঐতিহ্য ঘুরে দেখুন।</span>
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link to="/sites">Heritage Sites</Link></li>
              <li><Link to="/planner">Tour Planner</Link></li>
              <li><Link to="/map">Map</Link></li>
              <li><Link to="/community">Community</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            {/* Placeholder contact details — replace before launch */}
            <ul>
              <li><a href="mailto:hello@wanderheritage.example">hello@wanderheritage.example</a></li>
              <li>Dhaka, Bangladesh</li>
              <li><Link to="/about">About us</Link></li>
            </ul>
          </div>
          <div>
            <h4>Follow</h4>
            <ul>
              <li><a href="#" aria-label="Facebook (link coming soon)">Facebook</a></li>
              <li><a href="#" aria-label="Instagram (link coming soon)">Instagram</a></li>
              <li><a href="#" aria-label="YouTube (link coming soon)">YouTube</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Wander &amp; Heritage. Map data © OpenStreetMap contributors.</span>
          <span className="row" style={{ gap: 18 }}>
            <Link to="/legal/privacy">Privacy</Link>
            <Link to="/legal/terms">Terms</Link>
            <Link to="/legal/guidelines">Community Guidelines</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
