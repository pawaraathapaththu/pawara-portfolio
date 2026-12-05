/**
 * Projects Data
 * -------------------------------------------------------------------
 * Ordered in fixed showcase priority:
 * 1. Aqua Glow Solutions (Featured flagship)
 * 2. K.M.P Online Fashion Store
 * 3. WordQuest Android Game
 * 4. Pharmacy Inventory Management System
 * Cover images live in /public/images/projects/<project>/cover.webp (16:10).
 * Actual application screenshots & animations are shown in the Gallery modal.
 */

export const projectsData = [
  {
    id: "aqua-glow-solutions",
    title: "Aqua Glow Solutions",
    category: "Full-Stack",
    featured: true,
    summary:
      "A full-stack e-commerce and real-time auction web application combining storefront purchasing with live interactive bidding workflows.",
    highlights: [
      "Combines e-commerce storefront browsing and order workflows with live auction bidding.",
      "Real-time bid updates and event synchronization powered by Node.js and Socket.IO.",
      "Structured relational data storage with MySQL and server-side integration using PHP.",
    ],
    technologies: ["React.js", "PHP", "MySQL", "Node.js", "Socket.IO"],
    githubUrl: "https://github.com/pawaraathapaththu/aqua-glow-solutions",
    liveUrl: "https://aqua-glow-frontend.vercel.app/",
    image: "/images/projects/aquaglow/cover.webp",
    screenshots: [
      { src: "/images/projects/aquaglow/home.webp", label: "Home Page" },
      { src: "/images/projects/aquaglow/products.webp", label: "Product Catalog" },
      { src: "/images/projects/aquaglow/auctions.webp", label: "Live Auctions" },
    ],
  },
  {
    id: "kmp-online-fashion-store",
    title: "K.M.P Online Fashion Store",
    category: "Full-Stack",
    featured: false,
    summary:
      "A fashion e-commerce web application with product browsing, shopping cart, user authentication, and an admin dashboard.",
    highlights: [
      "Customer storefront with product browsing, filtering, and shopping cart workflows.",
      "User authentication and session-based account management built with PHP and MySQL.",
      "Admin dashboard for managing products, inventory, and customer orders.",
    ],
    technologies: ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
    githubUrl: "https://github.com/pawaraathapaththu/K_M_P-ONLINE-FASHION-STORE",
    liveUrl: null,
    image: "/images/projects/kmp/cover.webp",
    screenshots: [
      { src: "/images/projects/kmp/home-page.webp", label: "Home Page" },
      { src: "/images/projects/kmp/login.webp", label: "Login" },
      { src: "/images/projects/kmp/user-form.webp", label: "User Form" },
      { src: "/images/projects/kmp/admin-dashboard.webp", label: "Admin Dashboard" },
      { src: "/images/projects/kmp/product-management.webp", label: "Product Management" },
      {
        type: "video",
        src: "/images/projects/kmp/kmp-preview.mp4",
        poster: "/images/projects/kmp/home-page.webp",
        label: "Interactive Walkthrough",
      },
    ],
  },
  {
    id: "wordquest-android-game",
    title: "WordQuest Android Game",
    category: "Mobile",
    featured: false,
    summary:
      "An interactive Android word guessing game built with Kotlin and XML, featuring score tracking, a hint system, and a leaderboard.",
    highlights: [
      "Interactive word guessing gameplay with a countdown timer and limited guessing attempts.",
      "Built-in hint system, score tracking, and a dedicated leaderboard feature.",
      "Modern native Android interface built with Kotlin, XML layouts, and Android SDK.",
    ],
    technologies: ["Kotlin", "XML", "Android SDK", "Gradle", "Android Studio"],
    githubUrl: "https://github.com/pawaraathapaththu/WordQuest-Android",
    liveUrl: null,
    image: "/images/projects/wordquest/cover.webp",
    screenshots: [
      { src: "/images/projects/wordquest/home.webp", label: "Home", isMobile: true },
      { src: "/images/projects/wordquest/gameplay.webp", label: "Gameplay", isMobile: true },
      { src: "/images/projects/wordquest/welcome.webp", label: "Welcome", isMobile: true },
      { src: "/images/projects/wordquest/app-icon.webp", label: "App Preview", isMobile: true },
      {
        src: "/images/projects/wordquest/wordquest-preview.webp",
        label: "App Preview Animation",
        isMobile: true,
      },
    ],
  },
  {
    id: "pharmacy-inventory-management",
    title: "Pharmacy Inventory Management System",
    category: "Desktop",
    featured: false,
    summary:
      "A C# Windows Forms and MySQL desktop application for managing pharmacy inventory, customer orders, staff accounts, and reports.",
    highlights: [
      "Role-based login screen and centralized dashboard for daily pharmacy operations.",
      "Product, category, customer, order, and staff management backed by MySQL.",
      "Dedicated product and staff reporting views with PDF export support.",
    ],
    technologies: ["C#", "Windows Forms", ".NET Framework", "MySQL", "Visual Studio"],
    githubUrl: "https://github.com/pawaraathapaththu/Pharmacy-Inventory-Management-System",
    liveUrl: null,
    image: "/images/projects/pharmacy/cover.webp",
    screenshots: [
      { src: "/images/projects/pharmacy/home.webp", label: "Dashboard" },
      { src: "/images/projects/pharmacy/login.webp", label: "Login" },
      { src: "/images/projects/pharmacy/product-management.webp", label: "Product Management" },
      { src: "/images/projects/pharmacy/orders.webp", label: "Order Management" },
      { src: "/images/projects/pharmacy/staff.webp", label: "Staff Management" },
      { src: "/images/projects/pharmacy/product-report.webp", label: "Product Report" },
      { src: "/images/projects/pharmacy/staff-report.webp", label: "Staff Report" },
      { src: "/images/projects/pharmacy/splash-screen.webp", label: "Splash Screen" },
      {
        src: "/images/projects/pharmacy/pharmacy-preview.webp",
        label: "Application Preview Animation",
      },
    ],
  },
];

export const projectCategories = ["All", "Full-Stack", "Mobile", "Desktop"];
