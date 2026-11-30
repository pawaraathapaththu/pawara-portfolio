/**
 * Portfolio Data Configuration (Single Source of Truth)
 * -------------------------------------------------------------------
 * Update `DISPLAY_FIRST_NAME` and `DISPLAY_LAST_NAME` below to change
 * your name consistently across the entire website.
 */

import { certificatesData, certificateCategories } from "./certificatesData";
import { projectsData, projectCategories } from "./projectsData";

const DISPLAY_FIRST_NAME = "Pawara";
const DISPLAY_LAST_NAME = "Athapaththu";
export const START_YEAR = 2023;

export const personalInfo = {
  brandMark: "PA",
  firstName: DISPLAY_FIRST_NAME,
  lastName: DISPLAY_LAST_NAME,
  fullName: `${DISPLAY_FIRST_NAME} ${DISPLAY_LAST_NAME}`,
  title: "Software Engineer | Full-Stack Developer",
  animatedRoles: [
    "Software Engineer",
    "Full-Stack Developer",
    "React Developer",
    "Problem Solver",
  ],
  location: "Sri Lanka",
  showAvailabilityBadge: true,
  availability: {
    active: true,
    label: "Open to new opportunities",
  },
  profileImage: "/profile.jpg",
  heroSummary:
    "Software engineer who builds clean, scalable full-stack web applications and real-time user experiences.",
  // Place your CV file at /public/cv.pdf for the Download CV button to download directly
  cvUrl: "/cv.pdf",
  cvFileName: `${DISPLAY_FIRST_NAME}_${DISPLAY_LAST_NAME}_CV.pdf`,
  social: {
    github: "https://github.com/pawaraathapaththu",
    // Add your LinkedIn profile URL below; the LinkedIn button hides automatically when empty
    linkedin: "",
    // Add your email address below (e.g., "pawara@example.com")
    email: "",
  },
  // Optional free form endpoint (e.g., Formspree / Web3Forms URL) for live contact form delivery
  contactFormEndpoint: null,
};

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

export const aboutData = {
  eyebrow: "About Me",
  heading: "Building practical software with curiosity and discipline",
  paragraphs: [
    "I hold a Bachelor of Information Technology (BIT) from the University of Moratuwa, with a solid foundation in software engineering principles, database design, and web application architecture.",
    "Through hands-on academic and personal projects, I have gained practical experience developing full-stack applications—from responsive React interfaces and RESTful APIs to relational MySQL databases and real-time communication with Node.js and Socket.IO.",
    "As a Software Engineer, I am focused on contributing to collaborative engineering teams, applying industry best practices, writing maintainable code, and solving meaningful real-world problems.",
  ],
  highlights: [
    {
      label: "Degree",
      value: "BIT, University of Moratuwa",
    },
    {
      label: "Academic Status",
      value: "BIT, University of Moratuwa",
    },
    {
      label: "Location",
      value: "Sri Lanka",
    },
    {
      label: "Focus",
      value: "Full-Stack Web Development",
    },
  ],
};

export const educationData = [
  {
    id: "uom-bit",
    institution: "University of Moratuwa",
    degree: "Bachelor of Information Technology (BIT)",
    period: "2023 – Present",
    status: "BIT, University of Moratuwa",
    location: "Sri Lanka",
    description:
      "Comprehensive degree program focused on software engineering, web technologies, database management systems, data structures, and system design.",
    focusAreas: [
      "Full-Stack Web Development",
      "Database Design & SQL",
      "Software Engineering Principles",
      "RESTful API Architecture",
    ],
  },
];

export const skillCategories = [
  {
    id: "frontend",
    title: "Frontend Development",
    description: "Responsive, accessible, and interactive user interfaces.",
    skills: [
      { name: "React.js", iconKey: "react" },
      { name: "JavaScript", iconKey: "javascript" },
      { name: "HTML5", iconKey: "html" },
      { name: "CSS3", iconKey: "css" },
    ],
  },
  {
    id: "backend",
    title: "Backend & APIs",
    description: "Server-side logic, RESTful services, and real-time events.",
    skills: [
      { name: "Node.js", iconKey: "nodejs" },
      { name: "PHP", iconKey: "php" },
      { name: "REST APIs", iconKey: "api" },
      { name: "Socket.IO", iconKey: "socketio" },
    ],
  },
  {
    id: "database",
    title: "Database Management",
    description: "Structured relational schemas, queries, and data integrity.",
    skills: [
      { name: "MySQL", iconKey: "mysql" },
      { name: "SQL", iconKey: "sql" },
    ],
  },
  {
    id: "tools",
    title: "Development Tools",
    description: "Version control, API testing, and daily engineering workflow.",
    skills: [
      { name: "Git", iconKey: "git" },
      { name: "GitHub", iconKey: "github" },
      { name: "VS Code", iconKey: "vscode" },
      { name: "Postman", iconKey: "postman" },
    ],
  },
];

export const currentlyLearning = [
  "TypeScript",
  "Tailwind CSS",
  "Express.js",
  "MongoDB",
];

export const professionalSkills = [
  { name: "Teamwork", iconKey: "teamwork" },
  { name: "Creativity", iconKey: "creativity" },
  { name: "Project Management", iconKey: "management" },
  { name: "Communication", iconKey: "communication" },
];

export { certificatesData, certificateCategories, projectsData, projectCategories };
