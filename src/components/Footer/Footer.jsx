import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Mail } from "lucide-react";
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaHackerrank,
  FaLinkedin,
} from "react-icons/fa";
import BrandLogo from "../BrandLogo/BrandLogo";
import PrivacyConsent from "../Privacy/PrivacyConsent";
import { navLinks, personalInfo } from "../../data/portfolioData";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();
  const [showBackToTop, setShowBackToTop] = useState(false);

  const social = personalInfo.social || {};

  const facebookUrl =
    social.facebook ||
    "https://www.facebook.com/share/19sK5cDu4A/?mibextid=wwXIfr";

  const githubUrl =
    social.github ||
    "https://github.com/pawaraathapaththu";

  const instagramUrl =
    social.instagram ||
    "https://www.instagram.com/pawaramadushanka/";

  const hackerRankUrl =
    social.hackerrank ||
    social.hackerRank ||
    "https://www.hackerrank.com/profile/pawaramadushank1";

  const emailAddress =
    social.email || "pawaramadushanka@gmail.com";

  const hasLinkedIn = Boolean(
    social.linkedin && social.linkedin.trim() !== ""
  );

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 360);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <a
              href="#home"
              className="logo-link"
              aria-label={`${personalInfo.fullName} Home`}
            >
              <BrandLogo size={32} />
            </a>

            <p className="footer-tagline">
              {personalInfo.fullName} &mdash; {personalInfo.title}
            </p>
          </div>

          <nav
            className="footer-nav"
            aria-label="Footer Navigation"
          >
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="footer-nav-link"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="container footer-bottom">
          <div
            className="footer-socials"
            aria-label="Social media links"
          >
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn footer-facebook"
              aria-label="Facebook"
              title="Facebook"
            >
              <FaFacebookF size={18} />
            </a>

            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn footer-github"
              aria-label="GitHub"
              title="GitHub"
            >
              <FaGithub size={20} />
            </a>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn footer-instagram"
              aria-label="Instagram"
              title="Instagram"
            >
              <FaInstagram size={20} />
            </a>

            <a
              href={hackerRankUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn footer-hackerrank"
              aria-label="HackerRank"
              title="HackerRank"
            >
              <FaHackerrank size={20} />
            </a>

            {hasLinkedIn && (
              <a
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn footer-linkedin"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <FaLinkedin size={19} />
              </a>
            )}

            <a
              href={`mailto:${emailAddress}`}
              className="footer-social-btn footer-email"
              aria-label="Email"
              title="Email"
            >
              <Mail size={19} />
            </a>
          </div>

          <p className="footer-copyright">
            &copy; {currentYear} {personalInfo.fullName}.
            Crafted with React &amp; Framer Motion.
          </p>

          <PrivacyConsent />
        </div>
      </footer>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            className="floating-back-to-top"
            onClick={scrollToTop}
            aria-label="Back to top"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.22 }}
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

export default Footer;