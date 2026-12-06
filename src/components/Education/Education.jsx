import { motion, useReducedMotion } from "framer-motion";
import { GraduationCap, Calendar, MapPin, CheckCircle2, CodeXml, BookOpen, Clock } from "lucide-react";
import { educationData } from "../../data/portfolioData";
import "./Education.css";

function Education() {
  const reduced = useReducedMotion();
  return (
    <section className="section" id="education">
      <div className="container">
        <motion.div className="section-header" initial={{ opacity: 0, y: reduced ? 0 : 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduced ? 0 : 0.45 }}>
          <span className="section-eyebrow">My Academic Journey</span>
          <h2 className="section-title section-title-decorated">
            <span>Education &amp; Academics</span>
            <motion.span className="section-title-underline" initial={{ scaleX: reduced ? 1 : 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: reduced ? 0 : 0.5 }} aria-hidden="true" />
          </h2>
          <p className="section-subtitle">Building a strong foundation in technology and software engineering.</p>
        </motion.div>
        <div className="education-stack">
          {educationData.map((edu, index) => (
            <motion.article key={edu.id} className={`education-card ${index === 0 ? "education-card-featured" : ""}`} initial={{ opacity: 0, y: reduced ? 0 : 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : index * 0.06 }}>
              <div className="education-card-top">
                <div className="education-identity">
                  <div className="education-icon" aria-hidden="true">
                    {edu.id === "uom-bit" ? <GraduationCap size={24} /> : edu.id === "uom-fullstack" ? <CodeXml size={24} /> : <BookOpen size={24} />}
                  </div>
                  <div>
                    <p className="education-institution">{edu.institution}</p>
                    <p className="education-category">{edu.category}</p>
                  </div>
                </div>
                <span className={`education-card-status ${edu.status === "Completed" ? "is-completed" : ""}`}>
                  {edu.status === "Completed" ? <CheckCircle2 size={14} /> : <Clock size={14} />}{edu.status}
                </span>
              </div>
              <h3 className="education-degree">{edu.degree}</h3>
              <div className="education-meta">
                <span>{edu.id === "uom-fullstack" ? <BookOpen size={15} /> : <Calendar size={15} />}{edu.period}</span>
                <span><MapPin size={15} />{edu.location}</span>
              </div>
              {edu.description && <p className="education-description">{edu.description}</p>}
              {edu.focusAreas?.length > 0 && <div className="education-tags">{edu.focusAreas.map((area) => <span key={area}>{area}</span>)}</div>}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
export default Education;
