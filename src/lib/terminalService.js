import { getAboutSettings } from "./aboutService";
import { getPublishedSkills } from "./skillsService";
import { getPublishedEducation } from "./educationService";
import { getPublishedProjects, getPublishedCertificates } from "./portfolioService";
import { getContactSettings, getVisibleContact } from "./contactService";
import { getHeroSettings } from "./heroService";
import { downloadPublicCV } from "./usePublicContact";

const join = (items) => items.filter(Boolean).join(" · ");
const contact = async () => getVisibleContact(await getContactSettings());
export const commands = ["help", "whoami", "about", "skills", "projects", "education", "certificates", "contact", "social", "cv", "clear"];
export async function runTerminal(command) {
  let lines;
  switch (command) {
    case "help": return ["Explore the portfolio using these commands:", commands.join("  /  ")];
    case "whoami": { const h = await getHeroSettings(); lines = [join([h.first_name + " " + h.last_name, h.education_label]), join(h.animated_roles), h.description]; break; }
    case "about": { const a = await getAboutSettings(); lines = [a.heading, ...a.paragraphs]; break; }
    case "skills": { const s = await getPublishedSkills(); lines = [...s.categories.filter(c => c.skills.length).map(c => c.title + ": " + join(c.skills.map(x => x.name))), s.professional_skills.length ? "Professional: " + join(s.professional_skills.map(x => x.name)) : "", s.currently_learning.length ? "Learning: " + join(s.currently_learning) : ""]; break; }
    case "projects": lines = (await getPublishedProjects()).map(p => join([p.title, p.category, join(p.technologies)]) + (p.summary ? "\n" + p.summary : "")); break;
    case "education": lines = (await getPublishedEducation()).map(e => join([e.degree, e.institution, e.period, e.status])); break;
    case "certificates": lines = (await getPublishedCertificates()).map(c => join([c.title, c.issuer, c.issueDate])); break;
    case "contact": { const c = await contact(); lines = [c.email && "Email: " + c.email, c.phone && "Phone: " + c.phone, c.whatsapp && "WhatsApp: " + c.whatsapp, c.location && "Location: " + c.location]; break; }
    case "social": { const c = await contact(); lines = Object.entries(c.social).filter(([,v]) => v).map(([k,v]) => k + ": " + v); break; }
    case "cv": { const c = await contact(); if (!c.cvUrl) return ["CV download is not currently available."]; await downloadPublicCV(c); return ["CV download requested."]; }
    default: return ["Unknown command. Type help to explore."];
  }
  return lines.filter(Boolean).length ? lines.filter(Boolean) : ["No public information available."];
}
