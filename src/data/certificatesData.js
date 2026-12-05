/**
 * Certificates Data
 * -------------------------------------------------------------------
 * Ordered by fixed software engineering relevance priority.
 * Place preview images in /public/certificates/previews/ and original PDFs
 * in /public/certificates/pdfs/.
 */

export const certificatesData = [
  {
    id: "hackerrank-software-engineer-intern",
    title: "Software Engineer Intern",
    issuer: "HackerRank",
    category: "Software Engineering",
    featured: true,
    description:
      "Role certification assessing core software engineering problem-solving, algorithms, data structures, and SQL fundamentals.",
    issueDate: "26 Nov, 2026",
    credentialId: "476974E5B6D4",
    verifyUrl: null,
    image: "/certificates/previews/hackerrank-software-engineer-intern.webp",
    pdfUrl: "/certificates/pdfs/hackerrank-software-engineer-intern.pdf",
    pdfFileName: "Pawara_HackerRank_Software_Engineer_Intern.pdf",
  },
  {
    id: "hackerrank-sql-advanced",
    title: "SQL (Advanced)",
    issuer: "HackerRank",
    category: "Database & SQL",
    featured: true,
    description:
      "Skill assessment certification covering advanced SQL query optimization, window functions, CTEs, pivoting, and complex relational modeling.",
    issueDate: "26 Nov, 2026",
    credentialId: "814E5D99852C",
    verifyUrl: null,
    image: "/certificates/previews/hackerrank-sql-advanced.webp",
    pdfUrl: "/certificates/pdfs/hackerrank-sql-advanced.pdf",
    pdfFileName: "Pawara_HackerRank_SQL_Advanced.pdf",
  },
  {
    id: "hackerrank-rest-api-intermediate",
    title: "REST API (Intermediate)",
    issuer: "HackerRank",
    category: "Backend & APIs",
    featured: true,
    description:
      "Skill assessment certification covering consuming and designing RESTful APIs, HTTP methods, pagination, and JSON data processing.",
    issueDate: "16 Feb, 2026",
    credentialId: "4DA04BC580B8",
    verifyUrl: null,
    image: "/certificates/previews/hackerrank-rest-api-intermediate.webp",
    pdfUrl: "/certificates/pdfs/hackerrank-rest-api-intermediate.pdf",
    pdfFileName: "Pawara_HackerRank_REST_API_Intermediate.pdf",
  },
  {
    id: "uom-frontend-web-development",
    title: "Front-End Web Development",
    issuer: "CODL, University of Moratuwa",
    category: "Web Development",
    featured: false,
    description:
      "Online learning programme in Front-End Web Development conducted by the Department of Information Technology, Faculty of Information Technology.",
    issueDate: null,
    credentialId: "ogu4ibRDw9",
    verifyUrl: "https://open.uom.lk/verify",
    image: "/certificates/previews/uom-frontend-web-development.webp",
    pdfUrl: "/certificates/pdfs/uom-frontend-web-development.pdf",
    pdfFileName: "Pawara_UoM_Front_End_Web_Development.pdf",
  },
  {
    id: "uom-python-programming",
    title: "Python Programming",
    issuer: "CODL, University of Moratuwa",
    category: "Programming",
    featured: false,
    description:
      "Online learning programme in Python Programming conducted by the Department of Computer Science & Engineering, Faculty of Engineering.",
    issueDate: null,
    credentialId: "V8zTk3JlqN",
    verifyUrl: "https://open.uom.lk/verify",
    image: "/certificates/previews/uom-python-programming.webp",
    pdfUrl: "/certificates/pdfs/uom-python-programming.pdf",
    pdfFileName: "Pawara_UoM_Python_Programming.pdf",
  },
  {
    id: "hackerrank-sql-intermediate",
    title: "SQL (Intermediate)",
    issuer: "HackerRank",
    category: "Database & SQL",
    featured: false,
    description:
      "Skill assessment certification covering intermediate SQL queries, joins, aggregations, and relational database problem solving.",
    issueDate: "06 Aug, 2024",
    credentialId: "377450162487",
    verifyUrl: null,
    image: "/certificates/previews/hackerrank-sql-intermediate.webp",
    pdfUrl: "/certificates/pdfs/hackerrank-sql-intermediate.pdf",
    pdfFileName: "Pawara_HackerRank_SQL_Intermediate.pdf",
  },
  {
    id: "uom-web-design-for-beginners",
    title: "Web Design for Beginners",
    issuer: "CODL, University of Moratuwa",
    category: "Web Development",
    featured: false,
    description:
      "Online learning programme in Web Design for Beginners conducted by the Department of Information Technology, Faculty of Information Technology.",
    issueDate: null,
    credentialId: "4oggFTSgEz",
    verifyUrl: "https://open.uom.lk/verify",
    image: "/certificates/previews/uom-web-design-for-beginners.webp",
    pdfUrl: "/certificates/pdfs/uom-web-design-for-beginners.pdf",
    pdfFileName: "Pawara_UoM_Web_Design_for_Beginners.pdf",
  },
  {
    id: "uom-python-for-beginners",
    title: "Python for Beginners",
    issuer: "CODL, University of Moratuwa",
    category: "Programming",
    featured: false,
    description:
      "Online learning programme in Python for Beginners conducted by the Department of Computer Science & Engineering, Faculty of Engineering.",
    issueDate: "March 18, 2023",
    credentialId: "7qZYehZGY3",
    verifyUrl: "https://open.uom.lk/verify",
    image: "/certificates/previews/uom-python-for-beginners.webp",
    pdfUrl: "/certificates/pdfs/uom-python-for-beginners.pdf",
    pdfFileName: "Pawara_UoM_Python_for_Beginners.pdf",
  },
  {
    id: "hackerrank-sql-basic",
    title: "SQL (Basic)",
    issuer: "HackerRank",
    category: "Database & SQL",
    featured: false,
    description:
      "Skill assessment certification covering foundational SQL queries, filtering, sorting, and basic relational table operations.",
    issueDate: "06 Aug, 2024",
    credentialId: "513B9869D230",
    verifyUrl: null,
    image: "/certificates/previews/hackerrank-sql-basic.webp",
    pdfUrl: "/certificates/pdfs/hackerrank-sql-basic.pdf",
    pdfFileName: "Pawara_HackerRank_SQL_Basic.pdf",
  },
];

export const certificateCategories = [
  "All",
  ...Array.from(new Set(certificatesData.map((cert) => cert.category))),
];
