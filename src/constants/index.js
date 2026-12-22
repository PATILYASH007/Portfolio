const navLinks = [
    {
        id: 1,
        name: "Projects",
        type: "finder",
    },
    {
        id: 3,
        name: "Contact",
        type: "contact",
    },
    {
        id: 4,
        name: "Resume",
        type: "resume",
    },
];

const navIcons = [
    {
        id: 1,
        img: "/icons/wifi.svg",
    },
    {
        id: 2,
        img: "/icons/search.svg",
    },
    {
        id: 3,
        img: "/icons/user.svg",
    },
    {
        id: 4,
        img: "/icons/mode.svg",
    },
];

const dockApps = [
    {
        id: "finder",
        name: "Portfolio", // was "Finder"
        icon: "finder.png",
        canOpen: true,
    },
    {
        id: "safari",
        name: "Articles", // was "Safari"
        icon: "safari.png",
        canOpen: true,
    },
    {
        id: "photos",
        name: "Gallery", // was "Photos"
        icon: "photos.png",
        canOpen: true,
    },
    {
        id: "contact",
        name: "Contact", // or "Get in touch"
        icon: "contact.png",
        canOpen: true,
    },
    {
        id: "terminal",
        name: "Skills", // was "Terminal"
        icon: "terminal.png",
        canOpen: true,
    },
    {
        id: "trash",
        name: "Archive", // was "Trash"
        icon: "trash.png",
        canOpen: false,
    },
];

const blogPosts = [
    {
        id: 1,
        date: "Mar 2026",
        title: "Database Access Monitoring and Protection",
        image: "/images/dam-system.svg",
        link: "https://github.com/PATILYASH007",
    },
    {
        id: 2,
        date: "Dec 2025",
        title: "Nodo AI: RAG-Based Document Editing",
        image: "/images/nodo-ai.svg",
        link: "https://github.com/PATILYASH007",
    },
    {
        id: 3,
        date: "2025",
        title: "Real-Time Face Recognition for Exam Monitoring",
        image: "/images/face-recognition.svg",
        link: "https://github.com/PATILYASH007",
    },
];

const techStack = [
    {
        category: "Frontend",
        items: ["React.js", "HTML", "CSS", "JavaScript"],
    },
    {
        category: "Languages",
        items: ["C++", "Python", "Java", "SQL", "Shell/Bash"],
    },
    {
        category: "Backend",
        items: ["Node.js", "JDBC", "HikariCP", "RAG"],
    },
    {
        category: "Database",
        items: ["PostgreSQL", "MySQL", "Oracle", "Cassandra", "AWS RDS"],
    },
    {
        category: "Dev Tools",
        items: ["Git", "GitHub", "Docker", "Linux", "AWS"],
    },
];

const socials = [
    {
        id: 1,
        text: "Github",
        icon: "/icons/github.svg",
        bg: "#f4656b",
        link: "https://github.com/PATILYASH007",
    },
    {
        id: 2,
        text: "LeetCode",
        icon: "/icons/gicon1.svg",
        bg: "#4bcb63",
        link: "https://leetcode.com/u/PATILYASH007/",
    },
    {
        id: 3,
        text: "Email",
        icon: "/icons/file.svg",
        bg: "#8b5cf6",
        link: "mailto:yashdpatil.dev@gmail.com",
    },
    {
        id: 4,
        text: "LinkedIn",
        icon: "/icons/linkedin.svg",
        bg: "#05b6f6",
        link: "https://www.linkedin.com/in/yash-patil095",
    },
];

const photosLinks = [
    {
        id: 1,
        icon: "/icons/gicon1.svg",
        title: "Library",
    },
    {
        id: 2,
        icon: "/icons/gicon2.svg",
        title: "Memories",
    },
    {
        id: 3,
        icon: "/icons/file.svg",
        title: "Places",
    },
    {
        id: 4,
        icon: "/icons/gicon4.svg",
        title: "People",
    },
    {
        id: 5,
        icon: "/icons/gicon5.svg",
        title: "Favorites",
    },
];

const gallery = [
    {
        id: 1,
        img: "/images/gal1.png",
    },
    {
        id: 2,
        img: "/images/gal2.png",
    },
    {
        id: 3,
        img: "/images/gal3.png",
    },
    {
        id: 4,
        img: "/images/gal4.png",
    },
];

export {
    navLinks,
    navIcons,
    dockApps,
    blogPosts,
    techStack,
    socials,
    photosLinks,
    gallery,
};

const WORK_LOCATION = {
    id: 1,
    type: "work",
    name: "Work",
    icon: "/icons/work.svg",
    kind: "folder",
    children: [
        {
            id: 5,
            name: "Database Access Monitoring & Protection",
            icon: "/images/folder.png",
            kind: "folder",
            position: "top-10 left-5",
            windowPosition: "top-[5vh] left-5",
            children: [
                {
                    id: 1,
                    name: "DAM System.txt",
                    icon: "/images/txt.png",
                    kind: "file",
                    fileType: "txt",
                    position: "top-5 left-10",
                    description: [
                        "Real-time database security product that monitors, analyzes, and blocks malicious queries across PostgreSQL, MySQL, Oracle, and AWS RDS.",
                        "Core developer of the C++ database proxy and connection-handling layer for protocol-level query inspection and blocking.",
                        "Built kernel-level agent hooks, SIEM and SMTP alerting, brute-force login prevention, centralized audit logging, a Python process orchestrator, and Java JDBC/HikariCP testing automation.",
                        "Tech: C++, Python, Java, React.js, Node.js, PostgreSQL, MySQL, Oracle, AWS RDS",
                    ],
                },
                {
                    id: 2,
                    name: "GitHub Profile",
                    icon: "/images/safari.png",
                    kind: "file",
                    fileType: "url",
                    href: "https://github.com/PATILYASH007",
                    position: "top-10 right-20",
                },
                {
                    id: 4,
                    name: "dam-system.png",
                    icon: "/images/image.png",
                    kind: "file",
                    fileType: "img",
                    position: "top-52 right-80",
                    imageUrl: "/images/dam-system.svg",
                },
            ],
        },

        // ▶ Project 2
        {
            id: 6,
            name: "Nodo AI",
            icon: "/images/folder.png",
            kind: "folder",
            position: "top-52 right-80",
            windowPosition: "top-[20vh] left-7",
            children: [
                {
                    id: 1,
                    name: "Nodo AI Project.txt",
                    icon: "/images/txt.png",
                    kind: "file",
                    fileType: "txt",
                    position: "top-5 right-10",
                    description: [
                        "AI-assisted document analysis and editing platform that analyzes industry-standard documentation and provides contextual suggestions inside an editor.",
                        "Developed a self-learning RAG pipeline using the Claude API and a locally hosted Llama 3.1 model through Ollama.",
                        "Fine-tuned and evaluated model outputs, integrated OnlyOffice for in-document suggestions across supported document formats, and containerized all services with Docker.",
                        "Tech: Python, React.js, RAG, Claude API, Ollama, Docker, OnlyOffice",
                    ],
                },
                {
                    id: 2,
                    name: "GitHub Profile",
                    icon: "/images/safari.png",
                    kind: "file",
                    fileType: "url",
                    href: "https://github.com/PATILYASH007",
                    position: "top-20 left-20",
                },
                {
                    id: 4,
                    name: "nodo-ai.png",
                    icon: "/images/image.png",
                    kind: "file",
                    fileType: "img",
                    position: "top-52 left-80",
                    imageUrl: "/images/nodo-ai.svg",
                },
            ],
        },
        {
            id: 7,
            name: "Real-Time Face Recognition",
            icon: "/images/folder.png",
            kind: "folder",
            position: "top-10 left-80",
            windowPosition: "top-[33vh] left-7",
            children: [
                {
                    id: 1,
                    name: "Face Recognition Project.txt",
                    icon: "/images/txt.png",
                    kind: "file",
                    fileType: "txt",
                    position: "top-5 left-10",
                    description: [
                        "ML-based face detection and recognition system for real-time online exam monitoring.",
                        "Implemented computer vision algorithms with Python and OpenCV for automated proctoring.",
                        "Achieved 95%+ recognition accuracy, improved exam integrity, and reduced manual monitoring effort by 80%.",
                        "Led a team of four members and managed project timelines and technical architecture.",
                    ],
                },
                {
                    id: 2,
                    name: "GitHub Profile",
                    icon: "/images/safari.png",
                    kind: "file",
                    fileType: "url",
                    href: "https://github.com/PATILYASH007",
                    position: "top-10 right-20",
                },
                {
                    id: 4,
                    name: "face-recognition.png",
                    icon: "/images/image.png",
                    kind: "file",
                    fileType: "img",
                    position: "top-52 right-80",
                    imageUrl: "/images/face-recognition.svg",
                },
            ],
        },
        {
            id: 8,
            name: "MediCard+",
            icon: "/images/folder.png",
            kind: "folder",
            position: "top-52 left-80",
            windowPosition: "top-[38vh] left-10",
            children: [
                {
                    id: 1,
                    name: "MediCard+ Project.txt",
                    icon: "/images/txt.png",
                    kind: "file",
                    fileType: "txt",
                    position: "top-5 left-10",
                    description: [
                        "Full-stack healthcare management system that streamlines doctor-patient interactions and medical workflows.",
                        "Implemented secure authentication and digital prescription management with healthcare API integrations.",
                        "Built a responsive React.js frontend and an Express.js backend with MongoDB for reliable data management.",
                        "Tech: React.js, Express.js, MongoDB, Authentication, Healthcare APIs",
                    ],
                },
                {
                    id: 2,
                    name: "GitHub Profile",
                    icon: "/images/safari.png",
                    kind: "file",
                    fileType: "url",
                    href: "https://github.com/PATILYASH007",
                    position: "top-10 right-20",
                },
                {
                    id: 4,
                    name: "medicard-plus.png",
                    icon: "/images/image.png",
                    kind: "file",
                    fileType: "img",
                    position: "top-52 right-80",
                    imageUrl: "/images/project-1.png",
                },
            ],
        },
    ],
};

const ABOUT_LOCATION = {
    id: 2,
    type: "about",
    name: "About me",
    icon: "/icons/info.svg",
    kind: "folder",
    children: [
        {
            id: 1,
            name: "yash-patil.jpeg",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-10 left-5",
            imageUrl: "/images/yash-patil.jpeg",
        },
        {
            id: 2,
            name: "conference-photo.jpeg",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-28 right-72",
            imageUrl: "/images/yash-patil.jpeg",
        },
        {
            id: 3,
            name: "tech-event.jpeg",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-52 left-80",
            imageUrl: "/images/yash-patil.jpeg",
        },
        {
            id: 4,
            name: "about-me.txt",
            icon: "/images/txt.png",
            kind: "file",
            fileType: "txt",
            position: "top-60 left-5",
            subtitle: "Meet the Developer Behind the Code",
            image: "/images/yash-patil.jpeg",
            description: [
                "Hey! I’m Yash Dargonda Patil, a software developer with 11 months of experience building real-time database security products.",
                "I specialize in C++, Python, Java, database proxy architecture, protocol-level monitoring, React.js, Node.js, Docker, and Linux.",
                "I have built database activity monitoring, RAG-based document analysis, SIEM alerting, and real-time face recognition systems.",
                "Education: B.Tech CSE (AI) with Honors in Blockchain at D.K.T.E. Society’s Textile & Engineering Institute, Ichalkaranji — expected July 2026, CGPA 8.05/10.",
            ],
        },
    ],
};

const RESUME_LOCATION = {
    id: 3,
    type: "resume",
    name: "Resume",
    icon: "/icons/file.svg",
    kind: "folder",
    children: [
        {
            id: 1,
            name: "Resume.pdf",
            icon: "/images/pdf.png",
            kind: "file",
            fileType: "pdf",
            href: "/files/resume.pdf",
        },
    ],
};

const TRASH_LOCATION = {
    id: 4,
    type: "trash",
    name: "Trash",
    icon: "/icons/trash.svg",
    kind: "folder",
    children: [
        {
            id: 1,
            name: "trash1.png",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-10 left-10",
            imageUrl: "/images/trash-1.png",
        },
        {
            id: 2,
            name: "trash2.png",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-40 left-80",
            imageUrl: "/images/trash-2.png",
        },
    ],
};

export const locations = {
    work: WORK_LOCATION,
    about: ABOUT_LOCATION,
    resume: RESUME_LOCATION,
    trash: TRASH_LOCATION,
};

const INITIAL_Z_INDEX = 1000;

const WINDOW_CONFIG = {
    finder: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    contact: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    resume: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    safari: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    photos: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    terminal: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    txtfile: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
    imgfile: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null },
};

export { INITIAL_Z_INDEX, WINDOW_CONFIG };