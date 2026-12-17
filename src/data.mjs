// All copy comes from the live site (diego-orozco.com), so every prototype shows real content.
export const person = {
    name: "Diego Orozco",
    first: "Diego",
    last: "Orozco",
    role: "Cybersecurity Student at Brigham Young University",
    intro: "I'm a Cybersecurity student at Brigham Young University with hands-on experience in security operations, threat research, software development, and network engineering.",
    work: "Day to day, I'm a Computing Specialist at BYU, where I investigate CrowdStrike Falcon alerts and remediate vulnerabilities across 1,000+ systems. As a research assistant, I investigate cryptocurrency scams and build a machine-learning pipeline that flags scam websites, and I contributed to a paper on messaging-app fraud accepted at IEEE CARS 2026. I'm also a teaching assistant for BYU's Intro to Cybersecurity course, which I helped my professor build.",
    tagline: ["I keep campus computers secure, ", "research how scams work", ", and build tools that ", "catch attacks", "."],
    roles: ["Computing Specialist", "Research Assistant", "Teaching Assistant", "BYU Cybersecurity, Class of 2028"],
    resume: "/resume/Diego-Orozco-Resume.pdf",
    linkedin: "https://www.linkedin.com/in/diego-r-orozco/",
    github: "https://github.com/DiegoRodc",
    photo: "/images/work/photo.jpg",
};

export const stats = [
    { value: 1000, suffix: "+", label: "Systems I monitor and remediate with CrowdStrike Falcon" },
    { value: 4, suffix: "", label: "Projects with live, public demos" },
    { value: 2026, suffix: "", label: "Research paper accepted and presented at IEEE CARS", plain: true },
    { value: 3, suffix: "", label: "Roles I hold at BYU: computing specialist, research assistant and teaching assistant" },
];

export const focus = ["Security Operations", "Threat Research", "Detection Engineering", "Network Design", "Full-Stack Development", "Machine Learning"];

export const skills = ["Python", "FastAPI", "PostgreSQL", "Detection Engineering", "Log Analysis", "Vue.js", "Node.js", "MongoDB", "Linux", "VLANs", "Subnetting", "VRRP", "LightGBM", "Google OAuth", "Nginx", "Tailscale", "WebAssembly", "Network Security"];

export const projects = [
    {
        slug: "soc",
        title: "Security Operations Center Dashboard",
        short: "SOC Dashboard",
        category: "Security Operations",
        filter: "security",
        year: "2026",
        image: "/images/work/soc.jpg", w: 1600, h: 1202,
        alt: "Four views of the SOC Dashboard demo: the security overview, the detection pipeline trace, the alerts table and an alert detail window",
        hook: "Watch an attack get parsed, normalized and detected in real time.",
        paragraphs: [
            "Built a team-developed Security Operations Center across a four-VM lab network connected through Tailscale. The system collects logs from an Nginx web server, a TechStore e-commerce application, and a PostgreSQL database, then detects attacks and displays live events, alerts, and host status on a web dashboard.",
            "I developed the FastAPI and PostgreSQL backend, including the log parser and normalizer that convert different log formats into a single event schema. I also built the detection engine, with time-windowed rules for brute-force logins, SQL injection and directory traversal attempts, and database authentication failures, along with a heartbeat-based host monitoring system.",
            "A public interactive demo ports the detection pipeline to the browser: visitors brute-force a login, send injection payloads, or guess database passwords, and watch each log get parsed, normalized, and matched against the detection rules in real time.",
        ],
        tags: ["Python", "FastAPI", "PostgreSQL", "Log Analysis", "Threat Detection", "SIEM Concepts", "Nginx", "Linux", "Tailscale", "Vue.js", "Detection Engineering"],
        live: { label: "Try the live demo", href: "https://soc.diego-orozco.com/" },
        code: "https://github.com/DiegoRodc/SOC-Dashboard",
    },
    {
        slug: "tasks",
        title: "Full-Stack Task Manager",
        short: "Task Manager",
        category: "Software Development",
        filter: "software",
        year: "2025",
        image: "/images/work/tasks.jpg", w: 1600, h: 690,
        alt: "Four views of the Task Manager: the Google sign-in page, the task list, the account chooser and the stored tasks in MongoDB Atlas",
        hook: "Google sign-in, per-user data and a self-deleting demo account.",
        paragraphs: [
            "Developed a full-stack task management application that allows users to organize, track, and manage their daily tasks through a responsive web interface. The application includes Google OAuth authentication, user-specific task storage, and persistent database operations.",
            "Built using a client-server architecture, the application connects a Vue.js frontend to a Node.js and Express backend through RESTful API endpoints. MongoDB Atlas handles persistent storage, while Progressive Web App functionality supports access across web and mobile devices.",
            "The app is live on Cloudflare and Render, hardened for public use with rate limiting, CSRF-resistant session cookies, and per-user authorization. A no-sign-in demo mode gives each visitor a private, temporary account that deletes itself after 24 hours.",
        ],
        tags: ["Vue.js", "JavaScript", "Node.js", "Express.js", "MongoDB", "REST APIs", "Google OAuth", "Application Security", "Cloud Deployment"],
        live: { label: "Try the live demo", href: "https://tasks.diego-orozco.com/" },
        code: "https://github.com/DiegoRodc/TaskManager-FullStack-Portfolio",
    },
    {
        slug: "network",
        title: "Enterprise Network Design & Security",
        short: "Network Design",
        category: "Networking",
        filter: "networking",
        year: "2025",
        image: "/images/projects/network-design.jpg", w: 1400, h: 1460,
        alt: "Floor plans of the laboratory and office buildings showing Wi-Fi coverage, room assignments and network drops",
        hook: "Trace any flow through the ACLs, then knock a router offline.",
        paragraphs: [
            "Designed a secure network infrastructure for a fictional pharmaceutical company operating across multiple buildings. The project involved planning network connectivity for office spaces, laboratories, employees, and external guests while accounting for different operational and security requirements.",
            "Developed an IP addressing plan, network topology, bill of materials, and security documentation. The design uses network segmentation to separate internal resources, guest access, and isolated laboratory equipment, helping limit unnecessary communication between network environments.",
            "The interactive version lets you trace any flow through the ACLs, see why it is allowed or blocked, and knock devices offline to watch VRRP and dual-ISP failover.",
        ],
        tags: ["Network Design", "IP Addressing", "Subnetting", "VLANs", "Network Segmentation", "Network Security", "High Availability"],
        live: { label: "Try the live demo", href: "/network/" },
        code: "https://github.com/DiegoRodc/Enterprise-Network-Design-Security-Project",
    },
    {
        slug: "cosmo",
        title: "Flappy Cosmo",
        short: "Flappy Cosmo",
        category: "Game Development",
        filter: "games",
        year: "2024",
        image: "/images/projects/flappy-cosmo.jpg", w: 1332, h: 900,
        alt: "Flappy Cosmo start screen and gameplay, with Cosmo flying between BYU-blue stadium pillars",
        hook: "A BYU-themed arcade game, playable in your browser.",
        paragraphs: [
            "Created a BYU-themed take on the classic flappy-style game using Python and Pygame. Players control Cosmo the Cougar, navigating through obstacles while avoiding collisions with the environment.",
            "Implemented the core game mechanics, including gravity-based movement, keyboard input, randomized obstacle generation, collision detection, and score tracking. The project applies object-oriented programming to organize game elements such as the player, obstacles, and ground into separate components.",
        ],
        tags: ["Python", "Pygame", "Object-Oriented Programming", "Game Loops", "Collision Detection", "WebAssembly"],
        live: { label: "Try the live demo", href: "https://cosmo.diego-orozco.com/" },
        code: "https://github.com/DiegoRodc/Flappy-Cosmo-Project",
    },
];

export const research = [
    {
        title: "Community Deception Techniques: Coordinated Social Engineering in WhatsApp Group Scams",
        badge: "IEEE CARS 2026",
        meta: "Presented in person · Grand Forks, North Dakota",
        text: "How scammers use coordinated social engineering inside WhatsApp groups: multiple participants, staged interactions and deceptive messages designed to make fraud look legitimate, and how those behavioral patterns can inform awareness and detection.",
        links: [
            { label: "Read the paper", href: "/research/files/Community-Deception-Techniques.pdf" },
            { label: "GitHub", href: "https://github.com/DiegoRodc/Community-Deception-Techniques/tree/main" },
        ],
    },
    {
        title: "Cryptocurrency Scam Website Detection",
        badge: "In development",
        meta: "Python · LightGBM · Feature engineering",
        text: "A detection pipeline that examines suspicious websites and connects wallet addresses, transaction activity and site characteristics to flag likely cryptocurrency scams. The pipeline is still being developed and evaluated.",
        links: [{ label: "About the research", href: "/research/#scam-detection" }],
    },
];

export const experience = [
    {
        role: "Computing Specialist", org: "Harman Continuing Education Building · BYU", dates: "Oct 2024 – Present",
        points: [
            "Monitor and investigate endpoint alerts and vulnerabilities in CrowdStrike Falcon across 1,000+ systems, tracing each finding to its system, application or update, assessing severity and finding the root cause.",
            "Remediate and verify vulnerabilities by applying security updates, reconfiguring systems and fixing software issues.",
            "Administer Windows accounts, Active Directory users and computers, reimaging and access permissions, and troubleshoot endpoint, hardware and network issues across the building.",
        ],
        tags: ["CrowdStrike Falcon", "Vulnerability management", "Active Directory", "Help desk"],
    },
    {
        role: "Research Assistant", org: "Cybersecurity Research · BYU", dates: "May 2026 – Present",
        points: [
            "Investigate cryptocurrency scams for Intelligence for Good's ScamBusters project: analyzing suspicious websites, identifying their wallets, tracing transactions and confirming scams with security-analysis tools.",
            "Build a Python and LightGBM pipeline that classifies potential scam websites, covering feature extraction, training, testing and evaluation.",
            "Research cryptocurrency, AI-enabled and messaging-app scams, contributing to a paper accepted at IEEE CARS 2026.",
        ],
        tags: ["Threat research", "Python", "LightGBM", "Blockchain tracing"],
    },
    {
        role: "Teaching Assistant", org: "Intro to Cybersecurity · BYU", dates: "Sep 2026 – Present",
        points: [
            "Help new cybersecurity students work through questions and understand core concepts.",
            "Grade coursework and create assignments.",
            "Co-developed the new version of the course with the professor.",
        ],
        tags: ["Teaching", "Course design", "Security fundamentals"],
    },
];

export const education = {
    school: "Brigham Young University",
    degree: "B.S. in Cybersecurity · Ira A. Fulton College of Engineering",
    dates: "Expected April 2028",
    gpa: "3.60",
    coursework: ["Web Systems & Security", "Networks & Security", "Adversarial & Cyber Mindset", "Operating Systems", "Computer Systems", "Data Structures", "Linear Algebra", "Computational Linear Algebra", "Ethics"],
};

export const skillGroups = [
    { name: "Security operations", items: ["CrowdStrike Falcon (EDR)", "MITRE ATT&CK", "CVEs & CWEs", "Vulnerability remediation", "Detection engineering", "Log analysis", "Active Directory"] },
    { name: "Networking", items: ["TCP/IP", "Routing & switching", "VLANs & segmentation", "Cisco CLI", "GNS3", "VRRP & failover"] },
    { name: "Languages", items: ["Python", "JavaScript", "SQL", "C", "C++", "Assembly", "PHP", "HTML & CSS"] },
    { name: "Frameworks & data", items: ["FastAPI", "Node.js & Express", "Vue.js", "PostgreSQL", "MongoDB", "REST APIs", "LightGBM"] },
    { name: "Platforms & tools", items: ["Linux", "Windows", "Virtual machines", "Git", "Nginx", "ServiceNow", "Jira & Confluence"] },
];

export const hobbies = {
    lead: "Before cybersecurity, there was soccer. I've played since I was ten, including semi-pro with CSD Municipal in Guatemala's third division, and I still play every chance I get.",
    items: ["Soccer", "Running", "Hiking & the outdoors", "Cooking", "Video games", "Time with friends & family"],
};

// Research page (/research/)
export const researchPage = {
    intro: "Exploring cybersecurity challenges through academic research, threat analysis, and practical tools for identifying and understanding online scams.",
    paper: {
        id: "whatsapp-research",
        badge: "IEEE CARS 2026",
        title: "Community Deception Techniques: Coordinated Social Engineering in WhatsApp Group Scams",
        meta: "Presented in person · Grand Forks, North Dakota",
        paragraphs: [
            "This research examines how scammers use coordinated social engineering techniques within WhatsApp group environments to manipulate users and establish credibility. Rather than relying on a single suspicious message, these scams can involve multiple participants, coordinated interactions, and deceptive communication strategies designed to make fraudulent activity appear legitimate.",
            "The project investigates these techniques to better understand how coordinated scam activity operates and how its behavioral patterns can inform cybersecurity awareness and detection efforts.",
        ],
        steps: [
            ["Literature review", "Reviewed existing cybersecurity research on online scams, social engineering, messaging platforms, and emerging deception techniques to establish the background for the study."],
            ["Scam behavior analysis", "Examined how coordinated social engineering can occur in WhatsApp group environments, focusing on deceptive communication, interactions between participants, and tactics used to influence potential victims."],
            ["Research and documentation", "Contributed to the research process by reviewing findings, organizing relevant information, and helping document the techniques and behaviors examined in the paper."],
            ["Conference presentation", "Presented at the 2026 IEEE Cyber Awareness and Research Symposium (CARS), sharing the work with researchers and cybersecurity professionals."],
        ],
        venue: { name: "6th IEEE Cyber Awareness and Research Symposium", place: "University of North Dakota · Grand Forks, ND", date: "October 2026", href: "https://www.ieee-cars.org/" },
        links: [
            { label: "Download the paper", href: "/research/files/Community-Deception-Techniques.pdf", download: true },
            { label: "View the research on GitHub", href: "https://github.com/DiegoRodc/Community-Deception-Techniques/tree/main" },
        ],
    },
    project: {
        id: "scam-detection",
        badge: "In development",
        title: "Cryptocurrency Scam Website Detection",
        paragraphs: [
            "Building on research into online fraud and deceptive behavior, I'm contributing to a tool that investigates and identifies potential cryptocurrency scam websites.",
            "The goal is a system that examines the characteristics of suspicious websites and connects related information, such as cryptocurrency wallets, transaction activity, and interactions with potentially fraudulent platforms. This work is ongoing, and the detection pipeline is still being developed and evaluated.",
        ],
        directions: [
            ["Website analysis", "Exploring website characteristics and features that may help distinguish legitimate platforms from potential scam websites."],
            ["Cryptocurrency investigation", "Incorporating wallet addresses, transaction information, and related blockchain activity into the analysis."],
            ["Machine learning", "Developing a Python detection pipeline using LightGBM to evaluate extracted features and identify patterns associated with scam websites."],
        ],
        next: "The current work focuses on developing and evaluating the initial detection pipeline. As the research progresses, the team is also exploring additional tools and approaches that could give a more complete picture of cryptocurrency-related scams.",
        tags: ["Python", "LightGBM", "Machine Learning", "Feature Engineering", "Data Analysis", "Cryptocurrency Investigation", "Website Analysis", "Cyber Threat Research"],
    },
};
