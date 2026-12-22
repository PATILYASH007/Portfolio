import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import {
    Apple,
    ChevronLeft,
    ChevronRight,
    Maximize,
    PanelLeftClose,
    PanelLeftOpen,
    Power,
    RotateCw,
    X,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import ControlCenter from "#components/ControlCenter.jsx";
import Dock from "#components/Dock.jsx";
import NavBar from "#components/NavBar.jsx";
import SystemSettings from "#components/SystemSettings.jsx";
import Terminal from "#components/Terminal.jsx";
import VideoPlayer from "#components/VideoPlayer.jsx";
import WindowFrame from "#components/WindowFrame.jsx";
import useMediaCatalog from "./hooks/useMediaCatalog.js";

const projects = [
    {
        id: "dam",
        name: "Database Activity Monitoring & Protection",
        summary:
            "Real-time database security product that monitors, analyzes, and blocks malicious queries across PostgreSQL, MySQL, Oracle, and AWS RDS.",
        details:
            "Built the C++ database proxy and connection layer, kernel-agent hooks, SIEM/SMTP alerting, brute-force prevention, centralized audit logging, a Python process orchestrator, and JDBC/HikariCP test automation.",
        technologies: ["C++", "Python", "Java", "PostgreSQL", "MySQL", "AWS RDS"],
    },
    {
        id: "nodo",
        name: "Nodo AI",
        summary:
            "AI-assisted document analysis and editing platform that provides contextual suggestions inside an editor.",
        details:
            "Developed a RAG pipeline with Claude API and locally hosted Llama 3.1 through Ollama, evaluated model output, integrated OnlyOffice, and containerized services with Docker.",
        technologies: ["Python", "RAG", "Claude API", "Ollama", "OnlyOffice", "Docker"],
    },
    {
        id: "face-recognition",
        name: "Real-Time Face Recognition",
        summary:
            "Face detection and recognition system for online exam monitoring, built to improve exam integrity.",
        details:
            "Implemented computer vision with Python and OpenCV, achieving 95%+ recognition accuracy and reducing manual monitoring effort by 80%. Led a four-member team.",
        technologies: ["Python", "OpenCV", "Machine Learning", "Computer Vision"],
    },
    {
        id: "medicard",
        name: "MediCard+",
        summary:
            "Healthcare management application that streamlines doctor-patient interactions and medical workflows.",
        details:
            "Built secure authentication and digital prescription management with healthcare API integrations, using a responsive React frontend and an Express/MongoDB backend.",
        technologies: ["React.js", "Express.js", "MongoDB", "Healthcare APIs"],
    },
];

const articles = [
    {
        id: "database-proxy",
        title: "Building a database activity monitoring proxy",
        summary: "Notes on inspecting database traffic and building a reliable security layer.",
        paragraphs: [
            "A database activity monitoring system needs to understand traffic at the point where queries move between clients and the database. My work focused on the C++ proxy and connection-handling layer that enables protocol-level query inspection and blocking.",
            "The surrounding system brought together kernel-agent hooks, centralized audit logging, SIEM and SMTP alerts, brute-force prevention, and a Python process orchestrator.",
            "I also built Java JDBC and HikariCP test automation to exercise the supported database connections.",
        ],
        technologies: ["C++", "Database protocols", "Python", "Java"],
    },
    {
        id: "rag-documents",
        title: "Adding grounded assistance to document workflows",
        summary: "How a retrieval-augmented pipeline can offer contextual help inside an editor.",
        paragraphs: [
            "Nodo AI explores document analysis and editing with suggestions grounded in industry-standard documentation. The goal was to keep assistance close to the document rather than separate from the editing workflow.",
            "I developed a RAG pipeline using the Claude API and a locally hosted Llama 3.1 model through Ollama, then evaluated model output and integrated OnlyOffice.",
            "Docker was used to containerize the application services.",
        ],
        technologies: ["Python", "RAG", "Claude API", "Ollama", "OnlyOffice", "Docker"],
    },
    {
        id: "exam-monitoring",
        title: "Computer vision for online exam monitoring",
        summary: "Building a real-time face recognition system to support remote proctoring.",
        paragraphs: [
            "The exam-monitoring project used Python and OpenCV for face detection and recognition during online exams.",
            "I led a four-person team and worked on the technical architecture and project timeline. The project reported recognition accuracy above 95% and an 80% reduction in manual monitoring effort.",
        ],
        technologies: ["Python", "OpenCV", "Machine learning", "Computer vision"],
    },
    {
        id: "medicard",
        title: "Streamlining healthcare workflows with MediCard+",
        summary: "A full-stack healthcare management application for doctor-patient workflows.",
        paragraphs: [
            "MediCard+ is a healthcare management application focused on doctor-patient interactions and medical workflows.",
            "The project includes secure authentication, digital prescription management, and healthcare API integrations, with a React frontend and an Express and MongoDB backend.",
        ],
        technologies: ["React.js", "Express.js", "MongoDB", "Healthcare APIs"],
    },
];

const photos = [
    {
        id: "shift",
        title: "At Infobip Shift",
        image: "/images/adrian-3.jpeg",
        alt: "Yash at the Infobip Shift event",
        categories: ["Memories", "Places", "People"],
    },
    {
        id: "portrait",
        title: "A portrait",
        image: "/images/adrian-2.jpg",
        alt: "Portrait of Yash outdoors",
        categories: ["Memories", "People"],
    },
    {
        id: "conversation",
        title: "A conversation at the event",
        image: "/images/gal3.png",
        alt: "Yash speaking with another attendee at an event",
        categories: ["Memories", "Places", "People"],
    },
    {
        id: "conference",
        title: "Conference day",
        image: "/images/gal4.png",
        alt: "Yash and another attendee at a conference",
        categories: ["Memories", "Places", "People"],
    },
    {
        id: "favorite-day",
        title: "A favorite moment",
        image: "/images/gal1.png",
        alt: "Yash outdoors at a landmark",
        categories: ["Memories", "Places"],
    },
];

const defaultBrowserSettings = {
    searchEngine: "Google",
    startPage: "portfolio",
    appearance: "light",
    privateBrowsing: false,
    preventTracking: true,
};

const defaultSystemSettings = {
    wifi: true,
    bluetooth: true,
    airdrop: true,
    focus: false,
    mirroring: false,
    stageManager: false,
    brightness: 82,
    volume: 62,
    isPlaying: false,
    appearance: "light",
    wallpaper: "sequoia",
    glassEffect: true,
    dockSize: 68,
    dockSizeVersion: 3,
    magnification: true,
    magnificationScale: 1.5,
    dockPosition: "bottom",
    minimizeAnimation: "genie",
    titleBarDoubleClick: "zoom",
    minimizeIntoAppIcon: true,
    autoHideDock: false,
    animateOpeningApps: true,
    showAppIndicators: true,
    showRecentApps: false,
};

const wallpaperPresets = [
    { id: "sequoia", name: "Sequoia Blue", background: 'url("/images/wallpaper.png")' },
    { id: "rays", name: "Radiant Rays", background: 'url("/images/wallpaper-rays.png")' },
    { id: "sunset", name: "Sunset", background: 'url("/images/wallpaper-sunset.png")' },
    { id: "aurora", name: "Aurora", background: 'url("/images/wallpaper-aurora.png")' },
    { id: "coastal", name: "Coastal Blue", background: 'url("/images/wallpaper-coastal.png")' },
];

const readStoredJson = (key, fallback) => {
    try {
        const storedValue = window.localStorage.getItem(key);
        return storedValue ? JSON.parse(storedValue) : fallback;
    } catch (error) {
        console.error(`Unable to read ${key} from local storage.`, error);
        return fallback;
    }
};

const readCalendarEvents = () => {
    const storedEvents = readStoredJson("portfolio-calendar-events", []);
    return Array.isArray(storedEvents)
        ? storedEvents.filter((event) =>
            event &&
            typeof event.id === "string" &&
            typeof event.date === "string" &&
            typeof event.title === "string" &&
            typeof event.time === "string",
        )
        : [];
};

const readWallpaper = () => {
    const storedWallpaper = readStoredJson("portfolio-wallpaper", "sequoia");
    return wallpaperPresets.some((wallpaper) => wallpaper.id === storedWallpaper)
        ? storedWallpaper
        : "sequoia";
};

const readSystemSettings = () => {
    const stored = readStoredJson("portfolio-system-settings", {});
    const storedSettings = stored && typeof stored === "object" ? stored : {};
    const settings = { ...defaultSystemSettings, ...storedSettings };
    const validPositions = ["bottom", "left", "right", "top"];
    const validMinimizeAnimations = ["genie", "scale"];
    const validTitlebarActions = ["zoom", "minimize", "none"];
    settings.appearance = ["light", "dark"].includes(settings.appearance) ? settings.appearance : "light";
    settings.wallpaper = wallpaperPresets.some((wallpaper) => wallpaper.id === storedSettings.wallpaper)
        ? storedSettings.wallpaper
        : readWallpaper();
    settings.dockPosition = validPositions.includes(settings.dockPosition) ? settings.dockPosition : "bottom";
    settings.minimizeAnimation = validMinimizeAnimations.includes(settings.minimizeAnimation) ? settings.minimizeAnimation : "genie";
    settings.titleBarDoubleClick = validTitlebarActions.includes(settings.titleBarDoubleClick) ? settings.titleBarDoubleClick : "zoom";
    settings.dockSize = Math.max(40, Math.min(76, Number(settings.dockSize) || defaultSystemSettings.dockSize));
    const storedDockSizeVersion = Number(storedSettings.dockSizeVersion) || 0;
    if (storedDockSizeVersion < defaultSystemSettings.dockSizeVersion && settings.dockSize <= 58) {
        settings.dockSize = defaultSystemSettings.dockSize;
    }
    if (storedDockSizeVersion < defaultSystemSettings.dockSizeVersion && Number(storedSettings.magnificationScale) === 1.35) {
        settings.magnificationScale = defaultSystemSettings.magnificationScale;
    }
    settings.dockSizeVersion = defaultSystemSettings.dockSizeVersion;
    settings.magnificationScale = Math.max(1, Math.min(1.5, Number(settings.magnificationScale) || defaultSystemSettings.magnificationScale));
    settings.brightness = Math.max(0, Math.min(100, Number(settings.brightness) || 0));
    settings.volume = Math.max(0, Math.min(100, Number(settings.volume) || 0));
    return settings;
};

const getInitialWidgetPositions = () => {
    const viewportWidth = typeof window === "undefined" ? 1280 : window.innerWidth;
    const viewportHeight = typeof window === "undefined" ? 800 : window.innerHeight;
    const left = viewportWidth <= 760 ? 12 : 22;
    const compactHeight = viewportHeight <= 520;
    const menuHeight = viewportWidth <= 430 ? 36 : 38;
    const top = compactHeight ? menuHeight + 8 : viewportWidth <= 760 ? 48 : 58;
    const width = Math.max(180, Math.min(320, viewportWidth - 104));
    const calendarWidth = (width - 10) * (compactHeight ? 0.5 : 0.525);
    const weatherWidth = width - calendarWidth - 10;
    const secondRowY = top + (compactHeight ? 126 : 158);
    const secondRowX = compactHeight ? left + calendarWidth + 10 : left;

    return {
        calendar: { x: left, y: top, width: calendarWidth },
        weather: { x: left + calendarWidth + 10, y: top, width: weatherWidth },
        memories: { x: left, y: secondRowY, width: compactHeight ? calendarWidth : width },
        macbook: { x: secondRowX, y: compactHeight ? secondRowY : top + 280, width: compactHeight ? weatherWidth : width },
    };
};

const resolveDesktopPosition = (desktopArea, drag, requestedX, requestedY, kind, id) => {
    const areaBounds = desktopArea.getBoundingClientRect();
    const menuHeight = window.innerWidth <= 430 ? 36 : 38;
    const dockSafeArea = window.innerWidth <= 760 ? 76 : 96;
    const maxX = Math.max(0, areaBounds.width - drag.width);
    const maxY = Math.max(menuHeight, areaBounds.height - dockSafeArea - drag.height);
    const desired = {
        x: Math.max(0, Math.min(maxX, requestedX)),
        y: Math.max(menuHeight, Math.min(maxY, requestedY)),
    };
    const others = Array.from(desktopArea.querySelectorAll(".home-widget, .desktop-icon"))
        .filter((element) => {
            const elementId = kind === "widget"
                ? element.dataset.widgetId
                : element.dataset.desktopIconId;
            return elementId !== id;
        })
        .map((element) => {
            const bounds = element.getBoundingClientRect();
            return {
                x: bounds.left - areaBounds.left,
                y: bounds.top - areaBounds.top,
                width: bounds.width,
                height: bounds.height,
            };
        });
    const overlaps = (position) => others.some((other) =>
        position.x < other.x + other.width + 10
        && position.x + drag.width + 10 > other.x
        && position.y < other.y + other.height + 10
        && position.y + drag.height + 10 > other.y,
    );

    if (!overlaps(desired)) return desired;

    const step = 18;
    let nearest = null;
    let nearestDistance = Infinity;
    for (let y = menuHeight; y <= maxY; y += step) {
        for (let x = 0; x <= maxX; x += step) {
            const candidate = { x, y };
            const distance = Math.abs(x - desired.x) + Math.abs(y - desired.y);
            if (distance < nearestDistance && !overlaps(candidate)) {
                nearest = candidate;
                nearestDistance = distance;
            }
        }
    }

    return nearest || desired;
};

function HomeScreenWidgets({ events, onDragEnd, onDragStart, onOpen, positions, shouldSuppressClick }) {
    const today = dayjs();
    const { catalog } = useMediaCatalog();
    const recentPhoto = catalog.photos[0];
    const monthStart = today.startOf("month");
    const datesWithEvents = new Set(events.map((event) => event.date));
    const widgetStyle = (id) => ({
        left: positions[id].x,
        top: positions[id].y,
        width: positions[id].width,
    });
    const calendarDays = Array.from({ length: 42 }, (_, index) => {
        const day = index - monthStart.day() + 1;
        return day > 0 && day <= today.daysInMonth() ? day : null;
    });

    return (
        <aside aria-label="Desktop widgets" className="desktop-widgets">
            <section
                aria-label="Calendar"
                className="home-widget calendar-widget"
                data-widget-id="calendar"
                draggable="true"
                onDragEnd={onDragEnd}
                onDragStart={(event) => onDragStart(event, "calendar", "widget")}
                style={widgetStyle("calendar")}
                title="Drag to move Calendar widget"
            >
                <div className="calendar-widget-title">
                    <span>{today.format("MMMM")}</span>
                    <strong>{today.format("YYYY")}</strong>
                </div>
                <div className="calendar-weekdays">
                    {["S", "M", "T", "W", "T", "F", "S"].map((weekday, index) => (
                        <span key={`${weekday}-${index}`}>{weekday}</span>
                    ))}
                </div>
                <div className="calendar-days">
                    {calendarDays.map((day, index) => (
                        day ? (
                            <button
                                aria-current={day === today.date() ? "date" : undefined}
                                aria-label={`${today.date(day).format("MMMM D")}${datesWithEvents.has(today.date(day).format("YYYY-MM-DD")) ? ", has events" : ""}`}
                                className={[
                                    "calendar-day",
                                    day === today.date() ? "today" : "",
                                    datesWithEvents.has(today.date(day).format("YYYY-MM-DD")) ? "has-events" : "",
                                ].filter(Boolean).join(" ")}
                                key={index}
                                onClick={() => onOpen("calendar", "calendar", "Calendar", { date: today.date(day).format("YYYY-MM-DD") })}
                                type="button"
                            >
                                {day}
                            </button>
                        ) : <span aria-hidden="true" className="calendar-day" key={index} />
                    ))}
                </div>
            </section>
            <section
                aria-label="Weather"
                className="home-widget weather-widget"
                data-widget-id="weather"
                draggable="true"
                onDragEnd={onDragEnd}
                onDragStart={(event) => onDragStart(event, "weather", "widget")}
                style={widgetStyle("weather")}
                title="Drag to move Weather widget"
            >
                <span aria-hidden="true" className="weather-symbol">☁</span>
                <p>WEATHER</p>
                <strong>Local forecast</strong>
                <span className="weather-unavailable">Weather data isn’t connected</span>
            </section>
            <button
                aria-label="Open Photos: recent memories"
                className="home-widget memory-widget"
                data-widget-id="memories"
                draggable="true"
                onClick={(event) => {
                    if (shouldSuppressClick("widget:memories")) {
                        event.preventDefault();
                        return;
                    }
                    onOpen("photos", "photos", "Photos");
                }}
                onDragEnd={onDragEnd}
                onDragStart={(event) => onDragStart(event, "memories", "widget")}
                style={widgetStyle("memories")}
                title="Drag to move Photo Memories widget"
                type="button"
            >
                <img alt="" src={recentPhoto?.src || "/images/gal1.png"} />
                <span className="memory-widget-copy">
                    <small>PHOTO DUMP</small>
                    <strong>Recent memories</strong>
                    <span>Open Photos <span aria-hidden="true">↗</span></span>
                </span>
            </button>
            <button
                aria-label="Open About this Mac"
                className="home-widget macbook-widget"
                data-widget-id="macbook"
                draggable="true"
                onClick={(event) => {
                    if (shouldSuppressClick("widget:macbook")) {
                        event.preventDefault();
                        return;
                    }
                    onOpen("about-mac", "about-mac", "About This Mac");
                }}
                onDragEnd={onDragEnd}
                onDragStart={(event) => onDragStart(event, "macbook", "widget")}
                style={widgetStyle("macbook")}
                title="Drag to move About this Mac widget"
                type="button"
            >
                <img alt="Centered red Apple logo on a perforated silver MacBook case" src="/images/macbook.png" />
                <span className="macbook-widget-copy">
                    <small>ABOUT THIS MAC</small>
                    <strong>Yash’s MacBook</strong>
                    <span>Explore the portfolio</span>
                </span>
            </button>
        </aside>
    );
}

function CalendarContent({ events, initialDate, onAddEvent, onDeleteEvent }) {
    const [selectedDate, setSelectedDate] = useState(() => dayjs(initialDate || undefined).format("YYYY-MM-DD"));
    const [visibleMonth, setVisibleMonth] = useState(() => dayjs(initialDate || undefined).startOf("month"));
    const [eventTitle, setEventTitle] = useState("");
    const [eventTime, setEventTime] = useState("09:00");
    const [eventNotes, setEventNotes] = useState("");
    const [formError, setFormError] = useState("");
    const firstWeekday = visibleMonth.startOf("month").day();
    const monthDays = Array.from({ length: 42 }, (_, index) => {
        const date = index - firstWeekday + 1;
        return date > 0 && date <= visibleMonth.daysInMonth() ? date : null;
    });
    const selectedEvents = events
        .filter((event) => event.date === selectedDate)
        .sort((first, second) => first.time.localeCompare(second.time));

    const addEvent = (event) => {
        event.preventDefault();
        const title = eventTitle.trim();
        if (!title) {
            setFormError("Add a title for this event.");
            return;
        }

        onAddEvent({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            date: selectedDate,
            title,
            time: eventTime,
            notes: eventNotes.trim(),
        });
        setEventTitle("");
        setEventNotes("");
        setFormError("");
    };

    const shiftMonth = (amount) => {
        setVisibleMonth((month) => month.add(amount, "month"));
    };

    const selectDate = (date) => {
        setSelectedDate(date);
    };

    return (
        <div className="calendar-app">
            <section aria-label="Calendar month" className="calendar-month-view">
                <header className="calendar-app-header">
                    <div>
                        <p className="window-eyebrow">CALENDAR</p>
                        <h2>{visibleMonth.format("MMMM YYYY")}</h2>
                    </div>
                    <div className="calendar-month-actions">
                        <button aria-label="Previous month" onClick={() => shiftMonth(-1)} type="button">‹</button>
                        <button aria-label="Next month" onClick={() => shiftMonth(1)} type="button">›</button>
                    </div>
                </header>
                <div className="calendar-app-weekdays">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((weekday) => (
                        <span key={weekday}>{weekday}</span>
                    ))}
                </div>
                <div className="calendar-app-days">
                    {monthDays.map((day, index) => {
                        if (!day) return <span aria-hidden="true" className="calendar-app-day empty" key={index} />;
                        const date = visibleMonth.date(day).format("YYYY-MM-DD");
                        const dayEvents = events.filter((event) => event.date === date);
                        const isToday = date === dayjs().format("YYYY-MM-DD");
                        return (
                            <button
                                aria-current={isToday ? "date" : undefined}
                                aria-pressed={selectedDate === date}
                                className={[
                                    "calendar-app-day",
                                    isToday ? "today" : "",
                                    selectedDate === date ? "selected" : "",
                                    dayEvents.length ? "has-events" : "",
                                ].filter(Boolean).join(" ")}
                                key={date}
                                onClick={() => selectDate(date)}
                                type="button"
                            >
                                <span>{day}</span>
                                {dayEvents.length > 0 && <span aria-hidden="true" className="calendar-event-dots" />}
                            </button>
                        );
                    })}
                </div>
            </section>
            <aside aria-label={`Events for ${dayjs(selectedDate).format("MMMM D, YYYY")}`} className="calendar-event-panel">
                <p className="window-eyebrow">SELECTED DAY</p>
                <h3>{dayjs(selectedDate).format("dddd, MMMM D")}</h3>
                <form className="calendar-event-form" onSubmit={addEvent}>
                    <label>
                        <span>Event title</span>
                        <input
                            aria-label="Event title"
                            maxLength={100}
                            onChange={(event) => setEventTitle(event.target.value)}
                            placeholder="Add a title"
                            value={eventTitle}
                        />
                    </label>
                    <label>
                        <span>Time</span>
                        <input
                            aria-label="Event time"
                            onChange={(event) => setEventTime(event.target.value)}
                            type="time"
                            value={eventTime}
                        />
                    </label>
                    <label>
                        <span>Notes</span>
                        <textarea
                            aria-label="Event notes"
                            maxLength={500}
                            onChange={(event) => setEventNotes(event.target.value)}
                            placeholder="Optional details"
                            rows="2"
                            value={eventNotes}
                        />
                    </label>
                    {formError && <p aria-live="polite" className="calendar-form-error">{formError}</p>}
                    <button className="calendar-add-event" type="submit">Add event</button>
                </form>
                <div aria-live="polite" className="calendar-event-list">
                    <h4>{selectedEvents.length ? "Events" : "No events yet"}</h4>
                    {selectedEvents.map((event) => (
                        <article className="calendar-event-item" key={event.id}>
                            <span className="calendar-event-time">{event.time}</span>
                            <div>
                                <strong>{event.title}</strong>
                                {event.notes && <p>{event.notes}</p>}
                            </div>
                            <button
                                aria-label={`Delete ${event.title}`}
                                onClick={() => onDeleteEvent(event.id)}
                                type="button"
                            >
                                ×
                            </button>
                        </article>
                    ))}
                </div>
            </aside>
        </div>
    );
}

function DesktopIcon({ icon, id, index, onDragEnd, onDragStart, onOpen, onSelect, position, selected, shouldSuppressClick }) {
    const style = position
        ? { left: position.x, right: "auto", top: position.y }
        : {
            "--desktop-icon-y": `${58 + index * 102}px`,
            "--desktop-icon-y-mobile": `${48 + index * 74}px`,
            "--desktop-icon-y-compact": `${46 + index * 70}px`,
            "--desktop-icon-short-right": `${12 + (index % 3) * 84}px`,
            "--desktop-icon-short-top": `${48 + Math.floor(index / 3) * 86}px`,
            "--desktop-icon-short-mobile-y": `${40 + index * 42}px`,
        };

    return (
        <button
            aria-label={`Open ${id}`}
            className={selected ? "desktop-icon selected" : "desktop-icon"}
            data-desktop-icon-id={id}
            draggable="true"
            key={id}
            onClick={(event) => {
                if (shouldSuppressClick(id)) {
                    event.preventDefault();
                    return;
                }
                onSelect(id);
                if (window.matchMedia("(pointer: coarse)").matches) onOpen(id);
            }}
            onDoubleClick={(event) => {
                if (shouldSuppressClick(id)) {
                    event.preventDefault();
                    return;
                }
                onOpen(id);
            }}
            onKeyDown={(event) => {
                if (event.key === "Enter") onOpen(id);
            }}
            onDragEnd={onDragEnd}
            onDragStart={(event) => onDragStart(event, id)}
            style={style}
            title="Drag to move; double-click to open"
            type="button"
        >
            <img src={icon} alt="" />
            <span>{id === "Resume" ? "Resume.pdf" : id}</span>
        </button>
    );
}

const skills = [
    ["Programming", "C++", "Python", "Java", "SQL", "Shell/Bash"],
    ["Databases", "PostgreSQL", "MySQL", "Cassandra", "Yugabyte", "AWS RDS"],
    ["Security & Systems", "Proxy architecture", "Database wire protocols", "Linux", "RHEL", "Docker"],
    ["Development", "React.js", "Node.js", "Git", "GitHub", "AWS"],
];

const locations = [
    { id: "Projects", icon: "/images/folder.png" },
    { id: "About Me", icon: "/icons/info.svg" },
    { id: "Resume", icon: "/images/pdf.png" },
    { id: "Blogs", icon: "/images/txt.png" },
    { id: "Photos", icon: "/images/photos.png" },
    { id: "Trash", icon: "/images/trash.png" },
];

const socialLinks = [
    { name: "Email", href: "mailto:yashdpatil.dev@gmail.com", icon: "/icons/file.svg" },
    { name: "Phone", href: "tel:+918261090994", icon: "/icons/user.svg" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/yash-patil095", icon: "/icons/linkedin.svg" },
    { name: "GitHub", href: "https://github.com/PATILYASH007", icon: "/icons/github.svg" },
    { name: "LeetCode", href: "https://leetcode.com/u/PATILYASH007/", icon: "/icons/atom.svg" },
];

const makeWindow = (id, type, title, data = null) => ({
    id,
    type,
    title,
    data,
    isOpen: true,
    isMinimized: false,
    zIndex: 1000,
});

function ForceQuitContent({ onQuit, windows }) {
    const applications = windows.filter((app) => app.id !== "force-quit");

    return (
        <section aria-label="Force Quit Applications" className="force-quit-content">
            <p>Choose an app to close. Unsaved changes in that app may be lost.</p>
            <div className="force-quit-list">
                {applications.map((app) => (
                    <div className="force-quit-row" key={app.id}>
                        <span className="force-quit-app-icon"><Apple aria-hidden="true" size={18} /></span>
                        <strong>{app.title}</strong>
                        <span>Running</span>
                        <button onClick={() => onQuit(app.id)} type="button">Force Quit</button>
                    </div>
                ))}
                {applications.length === 0 && <p className="force-quit-empty">No apps are open.</p>}
            </div>
        </section>
    );
}

function AboutThisMacContent({ onOpen }) {
    return (
        <section aria-label="About This Mac" className="about-mac-content">
            <div className="about-mac-heading">
                <img alt="" src="/images/macbook.png" />
                <div>
                    <p className="window-eyebrow">ABOUT THIS MAC</p>
                    <h2>Yash’s MacBook</h2>
                    <span>macOS-inspired portfolio desktop</span>
                </div>
            </div>
            <dl className="about-mac-details">
                <div><dt>System</dt><dd>Interactive browser desktop</dd></div>
                <div><dt>Owner</dt><dd>Yash Dargonda Patil</dd></div>
                <div><dt>Built with</dt><dd>React · Vite · CSS</dd></div>
            </dl>
            <button onClick={() => onOpen("about", "about", "About Yash")} type="button">More Info…</button>
        </section>
    );
}

function SystemStateOverlay({ mode, onResume }) {
    const states = {
        sleep: { title: "Your Mac is sleeping", detail: "Click below to wake your portfolio desktop.", action: "Wake" },
        lock: { title: "Screen Locked", detail: "Your portfolio is safe. Unlock to continue.", action: "Unlock" },
        shutdown: { title: "Your Mac is shut down", detail: "This is a simulated power state for the portfolio.", action: "Power On" },
        logout: { title: "You’re logged out", detail: "Sign in again to return to the portfolio.", action: "Sign In" },
        restarting: { title: "Restarting", detail: "Closing your apps and restarting the portfolio…", action: "" },
    };
    const state = states[mode];

    return (
        <div aria-label={state.title} aria-modal="true" className={`system-state-overlay ${mode}`} role="dialog">
            <div className="system-state-card">
                <span className="system-state-mark"><Apple aria-hidden="true" size={34} fill="currentColor" /></span>
                <h1>{state.title}</h1>
                <p>{state.detail}</p>
                {mode === "restarting" ? (
                    <span aria-label="Restarting" className="system-restart-spinner" />
                ) : (
                    <button onClick={onResume} type="button">
                        {mode === "shutdown" && <Power aria-hidden="true" size={15} />}
                        {state.action}
                    </button>
                )}
            </div>
        </div>
    );
}

function FinderContent({ onOpen }) {
    const [activeLocation, setActiveLocation] = useState("Projects");
    const [query, setQuery] = useState("");

    const items = useMemo(() => {
        if (activeLocation === "Projects") {
            return projects.map((project) => ({
                id: project.id,
                name: project.name,
                icon: "/images/folder.png",
                type: "project",
                data: project,
            }));
        }
        if (activeLocation === "About Me") {
            return [{ id: "about", name: "About Yash.txt", icon: "/images/txt.png", type: "about" }];
        }
        if (activeLocation === "Resume") {
            return [{ id: "resume", name: "Resume.pdf", icon: "/images/pdf.png", type: "resume" }];
        }
        if (activeLocation === "Blogs") {
            return articles.map((article) => ({
                id: article.id,
                name: article.title,
                icon: "/images/txt.png",
                type: "blog",
                data: article,
            }));
        }
        if (activeLocation === "Photos") {
            return [{ id: "photos", name: "Photos", icon: "/images/photos.png", type: "photos" }];
        }
        return [];
    }, [activeLocation]);

    const filteredItems = items.filter((item) =>
        item.name.toLowerCase().includes(query.trim().toLowerCase()),
    );

    const openItem = (item) => {
        if (item.type === "project") {
            onOpen(`project-${item.id}`, "project", item.data.name, item.data);
        } else if (item.type === "about") {
            onOpen("about", "about", "About Yash");
        } else if (item.type === "resume") {
            onOpen("resume", "resume", "Resume");
        } else if (item.type === "blog") {
            onOpen(`blog-${item.id}`, "blog", item.name, item.data);
        } else if (item.type === "photos") {
            onOpen("photos", "photos", "Photos");
        }
    };

    return (
        <div className="finder-layout">
            <aside className="finder-sidebar">
                <p className="finder-label">FAVORITES</p>
                {locations.map(({ id, icon }) => (
                    <button
                        className={activeLocation === id ? "finder-location active" : "finder-location"}
                        key={id}
                        onClick={() => {
                            setActiveLocation(id);
                            setQuery("");
                        }}
                        type="button"
                    >
                        <img src={icon} alt="" />
                        <span>{id}</span>
                    </button>
                ))}
            </aside>
            <div className="finder-content">
                <div className="finder-toolbar">
                    <span>{activeLocation}</span>
                    <input
                        aria-label="Search this folder"
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search"
                        value={query}
                    />
                </div>
                {activeLocation === "Trash" ? (
                    <div className="empty-folder">Trash is empty.</div>
                ) : (
                    <div className="finder-items">
                        {filteredItems.map((item) => (
                            <button
                                aria-label={`Open ${item.name}`}
                                className="finder-item"
                                key={item.id}
                                onDoubleClick={() => openItem(item)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") openItem(item);
                                }}
                                onClick={(event) => {
                                    event.currentTarget.focus();
                                    if (window.matchMedia("(pointer: coarse)").matches) openItem(item);
                                }}
                                title="Double-click to open"
                                type="button"
                            >
                                <img src={item.icon} alt="" />
                                <span>{item.name}</span>
                            </button>
                        ))}
                        {filteredItems.length === 0 && <div className="empty-folder">No matching items.</div>}
                    </div>
                )}
            </div>
        </div>
    );
}

function ProjectContent({ onNavigate, project }) {
    return (
        <article className="project-window-content">
            <p className="window-eyebrow">PROJECT</p>
            <h2>{project.name}</h2>
            <p>{project.summary}</p>
            <p>{project.details}</p>
            <p className="window-eyebrow">TECHNOLOGIES</p>
            <ul className="window-tags">
                {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            <button className="window-link" onClick={() => onNavigate("https://github.com/PATILYASH007")} type="button">
                Visit GitHub profile <span aria-hidden="true">↗</span>
            </button>
        </article>
    );
}

function AboutContent() {
    return (
        <article className="about-window-content">
            <div className="about-initials">YP</div>
            <div>
                <p className="window-eyebrow">ABOUT ME</p>
                <h2>Yash Dargonda Patil</h2>
                <p>
                    Software developer with 11 months of experience building real-time database
                    security products. I work across C++, Python, Java, database proxy architecture,
                    and full-stack web technologies.
                </p>
                <p>
                    B.Tech in Computer Science & Engineering (AI), with Honors in Blockchain, from
                    D.K.T.E. Society’s Textile & Engineering Institute, Ichalkaranji.
                </p>
                <p className="about-meta">CGPA 8.05/10 · July 2026</p>
            </div>
        </article>
    );
}

function BrowserSettingsPanel({ historyCount, onChange, onClearHistory, onClose, onReset, settings }) {
    return (
        <section className="browser-settings-panel">
            <header>
                <button aria-label="Back to Safari" onClick={onClose} type="button">←</button>
                <div>
                    <p className="window-eyebrow">BROWSER PREFERENCES</p>
                    <h2>Safari Settings</h2>
                </div>
            </header>
            <label className="browser-setting-row">
                <span><strong>Search engine</strong><small>Used when you enter a search term</small></span>
                <select
                    aria-label="Search engine"
                    onChange={(event) => onChange("searchEngine", event.target.value)}
                    value={settings.searchEngine}
                >
                    <option>Google</option>
                    <option>DuckDuckGo</option>
                    <option>Bing</option>
                </select>
            </label>
            <label className="browser-setting-row">
                <span><strong>Start page</strong><small>Shown when you open Safari</small></span>
                <select
                    aria-label="Start page"
                    onChange={(event) => onChange("startPage", event.target.value)}
                    value={settings.startPage}
                >
                    <option value="portfolio">Portfolio links</option>
                    <option value="blank">Blank page</option>
                </select>
            </label>
            <label className="browser-setting-row">
                <span><strong>Appearance</strong><small>Choose the Safari window theme</small></span>
                <select
                    aria-label="Browser appearance"
                    onChange={(event) => onChange("appearance", event.target.value)}
                    value={settings.appearance}
                >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                </select>
            </label>
            <label className="browser-setting-toggle">
                <span><strong>Private Browsing</strong><small>Do not keep navigation history in this window</small></span>
                <input
                    aria-label="Private Browsing"
                    checked={settings.privateBrowsing}
                    onChange={(event) => onChange("privateBrowsing", event.target.checked)}
                    type="checkbox"
                />
            </label>
            <label className="browser-setting-toggle">
                <span><strong>Prevent cross-site tracking</strong><small>Do not send referrer details to embedded sites</small></span>
                <input
                    aria-label="Prevent cross-site tracking"
                    checked={settings.preventTracking}
                    onChange={(event) => onChange("preventTracking", event.target.checked)}
                    type="checkbox"
                />
            </label>
            <div className="browser-history-setting">
                <span><strong>Browsing history</strong><small>{historyCount} {historyCount === 1 ? "entry" : "entries"} in this window</small></span>
                <button disabled={historyCount === 0} onClick={onClearHistory} type="button">Clear history</button>
            </div>
            <button className="browser-reset-settings" onClick={onReset} type="button">Restore default settings</button>
        </section>
    );
}

function SafariContent({ browserSettings, initialUrl, onBrowserSettingChange, onResetBrowserSettings }) {
    const [address, setAddress] = useState(initialUrl || "");
    const [activeUrl, setActiveUrl] = useState(initialUrl || "");
    const [history, setHistory] = useState(
        initialUrl && !browserSettings.privateBrowsing ? [initialUrl] : [],
    );
    const [historyIndex, setHistoryIndex] = useState(
        initialUrl && !browserSettings.privateBrowsing ? 0 : -1,
    );
    const [reloadKey, setReloadKey] = useState(0);
    const [copyStatus, setCopyStatus] = useState("");
    const [settingsOpen, setSettingsOpen] = useState(false);
    const links = [
        { name: "GitHub", href: "https://github.com/PATILYASH007", description: "Code and projects" },
        { name: "LinkedIn", href: "https://www.linkedin.com/in/yash-patil095", description: "Professional profile" },
        { name: "LeetCode", href: "https://leetcode.com/u/PATILYASH007/", description: "Problem solving" },
    ];
    const isContactAction = activeUrl.startsWith("mailto:") || activeUrl.startsWith("tel:");
    const contactValue = isContactAction ? activeUrl.slice(activeUrl.indexOf(":") + 1) : "";

    const navigateTo = (url) => {
        setAddress(url);
        setActiveUrl(url);
        if (browserSettings.privateBrowsing) {
            setHistory([]);
            setHistoryIndex(-1);
        } else {
            setHistory((current) => [...current.slice(0, historyIndex + 1), url]);
            setHistoryIndex((current) => current + 1);
        }
        setCopyStatus("");
    };

    const goHome = () => {
        if (activeUrl) {
            navigateTo("");
            return;
        }
        setAddress("");
        setCopyStatus("");
    };

    const submitAddress = (event) => {
        event.preventDefault();
        const value = address.trim();
        if (!value) return;

        let destination = value;
        if (value.startsWith("/")) {
            destination = new URL(value, window.location.origin).href;
        } else if (!/^(https?:|mailto:|tel:)/i.test(value)) {
            const isWebsite = value.includes(".") && !value.includes(" ");
            const searchUrls = {
                Google: "https://www.google.com/search?q=",
                DuckDuckGo: "https://duckduckgo.com/?q=",
                Bing: "https://www.bing.com/search?q=",
            };
            destination = isWebsite
                ? `https://${value}`
                : `${searchUrls[browserSettings.searchEngine]}${encodeURIComponent(value)}`;
        }

        if (/^(mailto:|tel:)/i.test(destination)) {
            navigateTo(destination);
            return;
        }

        try {
            const parsedUrl = new URL(destination, window.location.origin);
            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                setCopyStatus("Only web addresses, email addresses, and phone numbers are supported.");
                return;
            }
            navigateTo(parsedUrl.href);
        } catch {
            setCopyStatus("Enter a valid website address or search term.");
        }
    };

    const goToHistoryIndex = (index) => {
        const url = history[index];
        setHistoryIndex(index);
        setAddress(url);
        setActiveUrl(url);
        setCopyStatus("");
    };

    const copyContactValue = async () => {
        try {
            await navigator.clipboard.writeText(contactValue);
            setCopyStatus("Copied to clipboard.");
        } catch {
            setCopyStatus("Clipboard access is unavailable. Select and copy the value above.");
        }
    };

    const copyActiveUrl = async () => {
        try {
            await navigator.clipboard.writeText(activeUrl);
            setCopyStatus("Address copied.");
        } catch {
            setCopyStatus("Clipboard access is unavailable. Select and copy the address above.");
        }
    };

    const updateBrowserSetting = (key, value) => {
        onBrowserSettingChange(key, value);
        if (key === "privateBrowsing" && value) {
            setHistory([]);
            setHistoryIndex(-1);
        }
    };

    const clearHistory = () => {
        setHistory([]);
        setHistoryIndex(-1);
        setCopyStatus("Browsing history cleared.");
    };

    return (
        <div className={`safari-content in-app-browser browser-theme-${browserSettings.appearance}`}>
            <div className="browser-toolbar">
                <button
                    aria-label="Go back"
                    disabled={historyIndex <= 0}
                    onClick={() => goToHistoryIndex(historyIndex - 1)}
                    type="button"
                >
                    ←
                </button>
                <button
                    aria-label="Go forward"
                    disabled={historyIndex < 0 || historyIndex >= history.length - 1}
                    onClick={() => goToHistoryIndex(historyIndex + 1)}
                    type="button"
                >
                    →
                </button>
                <button aria-label="Go to Safari start page" onClick={goHome} type="button">
                    ⌂
                </button>
                <form className="browser-search" onSubmit={submitAddress}>
                    <input
                        aria-label="Address or search"
                        onChange={(event) => setAddress(event.target.value)}
                        placeholder="Search or enter a website"
                        value={address}
                    />
                    <button type="submit">Go</button>
                </form>
                {activeUrl && !isContactAction && (
                    <button aria-label="Reload page" onClick={() => setReloadKey((key) => key + 1)} type="button">
                        ↻
                    </button>
                )}
                <button
                    aria-label={settingsOpen ? "Close browser settings" : "Open browser settings"}
                    className={settingsOpen ? "browser-settings-trigger active" : "browser-settings-trigger"}
                    onClick={() => setSettingsOpen((current) => !current)}
                    type="button"
                >
                    ⚙
                </button>
            </div>
            {settingsOpen ? (
                <BrowserSettingsPanel
                    historyCount={history.length}
                    onChange={updateBrowserSetting}
                    onClearHistory={clearHistory}
                    onClose={() => setSettingsOpen(false)}
                    onReset={onResetBrowserSettings}
                    settings={browserSettings}
                />
            ) : copyStatus && !isContactAction ? (
                <p aria-live="polite" className="browser-error">{copyStatus}</p>
            ) : null}
            {!settingsOpen && activeUrl && !isContactAction ? (
                <div className="browser-page">
                    <iframe
                        key={`${activeUrl}-${reloadKey}`}
                        referrerPolicy={browserSettings.preventTracking ? "no-referrer" : "strict-origin-when-cross-origin"}
                        title="Website in portfolio browser"
                        src={activeUrl}
                    />
                    <p className="browser-embed-note">
                        Some sites block embedding with security headers, which this portfolio cannot override. Copy the address to open that site in a regular browser.
                        <button onClick={copyActiveUrl} type="button">Copy address</button>
                    </p>
                </div>
            ) : !settingsOpen && isContactAction ? (
                <section className="browser-contact-action">
                    <p className="window-eyebrow">{activeUrl.startsWith("mailto:") ? "EMAIL" : "PHONE"}</p>
                    <h2>{activeUrl.startsWith("mailto:") ? "Email Yash" : "Call Yash"}</h2>
                    <p>Copy this contact detail without leaving the portfolio.</p>
                    <code>{contactValue}</code>
                    <button onClick={copyContactValue} type="button">
                        Copy {activeUrl.startsWith("mailto:") ? "email address" : "phone number"}
                    </button>
                    <p aria-live="polite" className="browser-copy-status">{copyStatus}</p>
                </section>
            ) : !settingsOpen && (
                browserSettings.startPage === "blank" ? (
                    <div aria-label="Blank start page" className="browser-blank-page">
                        {copyStatus && <p aria-live="polite">{copyStatus}</p>}
                    </div>
                ) : (
                    <div className="browser-start-page">
                        <p className="window-eyebrow">YASH’S LINKS</p>
                        <h2>Browse from here</h2>
                        <p>Websites open in this Safari window instead of a new tab.</p>
                        <div className="browser-link-list">
                            {links.map((link) => (
                                <button key={link.name} onClick={() => navigateTo(link.href)} type="button">
                                    <strong>{link.name}</strong>
                                    <span>{link.description}</span>
                                    <span aria-hidden="true">↗</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )
            )}
        </div>
    );
}

function PhotosContent() {
    const { catalog, error } = useMediaCatalog();
    const categories = ["Library", "Memories", "Places", "People", "Favorites"];
    const [activeCategory, setActiveCategory] = useState("Library");
    const [search, setSearch] = useState("");
    const [favoriteIds, setFavoriteIds] = useState(["shift", "favorite-day"]);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [thumbnailBrowserOpen, setThumbnailBrowserOpen] = useState(true);
    const [zoom, setZoom] = useState(1);
    const filmstripRef = useRef(null);
    const filmstripDrag = useRef(null);
    const allPhotos = useMemo(() => [
        ...catalog.photos.map((photo) => ({
            id: `uploaded:${photo.id}`,
            title: photo.title,
            image: photo.src,
            alt: photo.title,
            categories: ["Memories"],
        })),
        ...photos,
    ], [catalog.photos]);
    const visiblePhotos = useMemo(() => allPhotos.filter((photo) => {
        const matchesCategory =
            activeCategory === "Library" ||
            (activeCategory === "Favorites"
                ? favoriteIds.includes(photo.id)
                : photo.categories.includes(activeCategory));
        const matchesSearch = `${photo.title} ${photo.alt}`.toLowerCase().includes(search.trim().toLowerCase());
        return matchesCategory && matchesSearch;
    }), [activeCategory, allPhotos, favoriteIds, search]);
    const selectedPhotoIndex = visiblePhotos.findIndex((photo) => photo.id === selectedPhoto?.id);

    useEffect(() => {
        if (!selectedPhoto) return undefined;
        const handleViewerKeyDown = (event) => {
            if (event.key === "Escape") setSelectedPhoto(null);
            if (event.key === "ArrowLeft" && visiblePhotos.length > 0) {
                setSelectedPhoto(visiblePhotos[(selectedPhotoIndex - 1 + visiblePhotos.length) % visiblePhotos.length]);
            }
            if (event.key === "ArrowRight" && visiblePhotos.length > 0) {
                setSelectedPhoto(visiblePhotos[(selectedPhotoIndex + 1) % visiblePhotos.length]);
            }
        };
        window.addEventListener("keydown", handleViewerKeyDown);
        return () => window.removeEventListener("keydown", handleViewerKeyDown);
    }, [selectedPhoto, selectedPhotoIndex, visiblePhotos]);

    const changeSelectedPhoto = (offset) => {
        if (visiblePhotos.length === 0) return;
        setSelectedPhoto(visiblePhotos[(selectedPhotoIndex + offset + visiblePhotos.length) % visiblePhotos.length]);
        setZoom(1);
    };

    const handleFilmstripPointerDown = (event) => {
        if (event.button !== 0 || !filmstripRef.current) return;
        filmstripDrag.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startScrollLeft: filmstripRef.current.scrollLeft,
            moved: false,
        };
    };

    const handleFilmstripPointerMove = (event) => {
        if (!filmstripDrag.current || filmstripDrag.current.pointerId !== event.pointerId) return;
        const delta = event.clientX - filmstripDrag.current.startX;
        if (Math.abs(delta) > 4) filmstripDrag.current.moved = true;
        if (filmstripRef.current) filmstripRef.current.scrollLeft = filmstripDrag.current.startScrollLeft - delta;
    };

    const finishFilmstripDrag = () => {
        if (filmstripDrag.current?.moved) {
            filmstripDrag.current.pointerId = null;
            setTimeout(() => {
                if (filmstripDrag.current?.pointerId === null) filmstripDrag.current = null;
            }, 0);
            return;
        }
        filmstripDrag.current = null;
    };

    const suppressDraggedThumbnailClick = (event) => {
        if (!filmstripDrag.current?.moved) return;
        event.preventDefault();
        event.stopPropagation();
        filmstripDrag.current = null;
    };

    const toggleFavorite = (photoId) => {
        setFavoriteIds((current) =>
            current.includes(photoId)
                ? current.filter((id) => id !== photoId)
                : [...current, photoId],
        );
    };

    return (
        <div className="photos-layout">
            <aside className="photos-sidebar">
                <p className="finder-label">PHOTOS</p>
                {categories.map((category) => (
                    <button
                        aria-pressed={activeCategory === category}
                        className={activeCategory === category ? "photos-category active" : "photos-category"}
                        key={category}
                        onClick={() => setActiveCategory(category)}
                        type="button"
                    >
                        <span aria-hidden="true">{category === "Favorites" ? "♥" : "▦"}</span>
                        {category}
                        {category === "Favorites" && <span className="photos-count">{favoriteIds.length}</span>}
                    </button>
                ))}
            </aside>
            <section aria-label={`${activeCategory} photos`} className="photos-library">
                <div className="photos-toolbar">
                    <div>
                        <p className="window-eyebrow">PHOTO DUMP</p>
                        <h2>{activeCategory}</h2>
                    </div>
                    <input
                        aria-label="Search photos"
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search photos"
                        value={search}
                    />
                </div>
                {error && <p className="media-catalog-error" role="status">{error}</p>}
                {visiblePhotos.length > 0 ? (
                    <div className="photo-grid">
                        {visiblePhotos.map((photo) => (
                            <article className="photo-card" key={photo.id}>
                                <button
                                    aria-label={`View ${photo.title}`}
                                    className="photo-preview-button"
                                    onClick={() => {
                                        setSelectedPhoto(photo);
                                        setZoom(1);
                                    }}
                                    type="button"
                                >
                                    <img alt={photo.alt} src={photo.image} />
                                    <span>{photo.title}</span>
                                </button>
                                <button
                                    aria-label={`${favoriteIds.includes(photo.id) ? "Remove from" : "Add to"} favorites: ${photo.title}`}
                                    aria-pressed={favoriteIds.includes(photo.id)}
                                    className={favoriteIds.includes(photo.id) ? "photo-favorite active" : "photo-favorite"}
                                    onClick={() => toggleFavorite(photo.id)}
                                    type="button"
                                >
                                    ♥
                                </button>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="empty-folder">No photos in this collection.</div>
                )}
            </section>
            {selectedPhoto && typeof document !== "undefined" && createPortal(
                <div className="photo-viewer-backdrop" onClick={() => setSelectedPhoto(null)}>
                    <div
                        aria-label={selectedPhoto.title}
                        aria-modal="true"
                        className={`photo-viewer${thumbnailBrowserOpen ? " thumbnails-open" : ""}`}
                        onClick={(event) => event.stopPropagation()}
                        role="dialog"
                    >
                        <header className="photo-viewer-titlebar">
                            <button
                                aria-expanded={thumbnailBrowserOpen}
                                aria-label={thumbnailBrowserOpen ? "Hide photo list" : "Show photo list"}
                                className="photo-viewer-icon-button"
                                onClick={() => setThumbnailBrowserOpen((open) => !open)}
                                type="button"
                            >
                                {thumbnailBrowserOpen
                                    ? <PanelLeftClose aria-hidden="true" size={16} />
                                    : <PanelLeftOpen aria-hidden="true" size={16} />}
                            </button>
                            <strong title={selectedPhoto.title}>{selectedPhoto.title}</strong>
                            <span>{selectedPhotoIndex + 1} / {visiblePhotos.length}</span>
                            <button
                                aria-label="Close photo preview"
                                className="photo-viewer-icon-button photo-viewer-close"
                                onClick={() => setSelectedPhoto(null)}
                                type="button"
                            >
                                <X aria-hidden="true" size={17} />
                            </button>
                        </header>
                        <div className="photo-viewer-body">
                            {thumbnailBrowserOpen && (
                                <aside aria-label="Photo thumbnails" className="photo-viewer-sidebar">
                                    <p>THUMBNAILS <span>({visiblePhotos.length})</span></p>
                                    <div className="photo-viewer-thumbnail-list">
                                        {visiblePhotos.map((photo, index) => (
                                            <button
                                                aria-current={selectedPhoto.id === photo.id ? "true" : undefined}
                                                className={selectedPhoto.id === photo.id ? "photo-viewer-thumbnail active" : "photo-viewer-thumbnail"}
                                                key={photo.id}
                                                onClick={() => {
                                                    setSelectedPhoto(photo);
                                                    setZoom(1);
                                                }}
                                                type="button"
                                            >
                                                <img alt="" src={photo.image} />
                                                <span>{photo.title || `Photo ${index + 1}`}</span>
                                            </button>
                                        ))}
                                    </div>
                                </aside>
                            )}
                            <section aria-label="Photo preview" className="photo-viewer-main">
                                <div aria-label="Photo tools" className="photo-viewer-tools">
                                    <button aria-label="Zoom out" className="photo-viewer-icon-button" onClick={() => setZoom((value) => Math.max(.5, value - .25))} type="button">
                                        <ZoomOut aria-hidden="true" size={16} />
                                    </button>
                                    <span>{Math.round(zoom * 100)}%</span>
                                    <button aria-label="Zoom in" className="photo-viewer-icon-button" onClick={() => setZoom((value) => Math.min(3, value + .25))} type="button">
                                        <ZoomIn aria-hidden="true" size={16} />
                                    </button>
                                    <button aria-label="Reset zoom" className="photo-viewer-icon-button" onClick={() => setZoom(1)} type="button">
                                        <RotateCw aria-hidden="true" size={15} />
                                    </button>
                                    <button aria-label="Fit photo to window" className="photo-viewer-icon-button" onClick={() => setZoom(1)} type="button">
                                        <Maximize aria-hidden="true" size={15} />
                                    </button>
                                </div>
                                <div
                                    className="photo-viewer-stage"
                                >
                                    <button aria-label="Previous photo" className="photo-viewer-nav previous" onClick={() => changeSelectedPhoto(-1)} type="button">
                                        <ChevronLeft aria-hidden="true" size={22} />
                                    </button>
                                    <img alt={selectedPhoto.alt} src={selectedPhoto.image} style={{ transform: `scale(${zoom})` }} />
                                    <button aria-label="Next photo" className="photo-viewer-nav next" onClick={() => changeSelectedPhoto(1)} type="button">
                                        <ChevronRight aria-hidden="true" size={22} />
                                    </button>
                                </div>
                                <footer className="photo-viewer-footer">
                                    <button aria-label="Previous photo" className="photo-viewer-icon-button" onClick={() => changeSelectedPhoto(-1)} type="button">
                                        <ChevronLeft aria-hidden="true" size={18} />
                                    </button>
                                    <span>{selectedPhotoIndex + 1} / {visiblePhotos.length}</span>
                                    <button aria-label="Next photo" className="photo-viewer-icon-button" onClick={() => changeSelectedPhoto(1)} type="button">
                                        <ChevronRight aria-hidden="true" size={18} />
                                    </button>
                                    <strong>{selectedPhoto.title}</strong>
                                </footer>
                                <div
                                    aria-label="Browse photos"
                                    className="photo-viewer-filmstrip"
                                    onClickCapture={suppressDraggedThumbnailClick}
                                    onPointerDown={handleFilmstripPointerDown}
                                    onPointerMove={handleFilmstripPointerMove}
                                    onPointerUp={finishFilmstripDrag}
                                    ref={filmstripRef}
                                >
                                    {visiblePhotos.map((photo, index) => (
                                        <button
                                            aria-label={`View photo ${index + 1}: ${photo.title}`}
                                            aria-current={selectedPhoto.id === photo.id ? "true" : undefined}
                                            className={selectedPhoto.id === photo.id ? "photo-filmstrip-item active" : "photo-filmstrip-item"}
                                            key={photo.id}
                                            onClick={() => {
                                                setSelectedPhoto(photo);
                                                setZoom(1);
                                            }}
                                            type="button"
                                        >
                                            <img alt="" draggable="false" src={photo.image} />
                                        </button>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>,
                document.body,
            )}
        </div>
    );
}

function BlogsContent({ onOpen }) {
    return (
        <div className="blogs-content">
            <p className="window-eyebrow">PROJECT NOTES</p>
            <h2>Engineering notes</h2>
            <p className="blogs-intro">A closer look at the ideas and implementation behind my projects.</p>
            <div className="blog-list">
                {articles.map((article, index) => (
                    <article className="blog-card" key={article.id}>
                        <span className="blog-number">0{index + 1}</span>
                        <div>
                            <p className="blog-category">PROJECT NOTE</p>
                            <h3>{article.title}</h3>
                            <p>{article.summary}</p>
                            <button
                                className="window-link"
                                onClick={() => onOpen(`blog-${article.id}`, "blog", article.title, article)}
                                type="button"
                            >
                                Read project note <span aria-hidden="true">→</span>
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}

function BlogArticleContent({ article }) {
    return (
        <article className="blog-article-content">
            <p className="window-eyebrow">PROJECT NOTE</p>
            <h2>{article.title}</h2>
            <p className="blog-article-lead">{article.summary}</p>
            {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p className="window-eyebrow">TECHNOLOGIES</p>
            <ul className="window-tags">
                {article.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
        </article>
    );
}

function TestimonialsContent({ onNavigate }) {
    return (
        <div className="testimonials-content">
            <p className="window-eyebrow">COLLABORATION</p>
            <h2>Testimonials</h2>
            <p>
                Public testimonials are not available yet. For a professional reference or to discuss
                how I work with teams, please get in touch.
            </p>
            <button className="window-link" onClick={() => onNavigate("mailto:yashdpatil.dev@gmail.com")} type="button">
                Contact Yash <span aria-hidden="true">↗</span>
            </button>
        </div>
    );
}

function ResumeContent({ onNavigate }) {
    return (
        <div className="resume-content">
            <iframe title="Yash Dargonda Patil resume" src="/files/resume.pdf" />
            <button onClick={() => onNavigate("/files/resume.pdf")} type="button">Open resume in Safari ↗</button>
        </div>
    );
}

function ContactContent({ onNavigate }) {
    return (
        <div className="contact-content">
            <p className="window-eyebrow">GET IN TOUCH</p>
            <h2>Let’s connect</h2>
            <p>Open to discussing software engineering opportunities and interesting projects.</p>
            <div className="contact-window-links">
                {socialLinks.map((link) => (
                    <button key={link.name} onClick={() => onNavigate(link.href)} type="button">
                        <img src={link.icon} alt="" />
                        <span>{link.name}</span>
                        <span aria-hidden="true">↗</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function NetworkContent({ wifiOn }) {
    return (
        <div className="network-content">
            <span className="network-icon">◉</span>
            <h2>{wifiOn ? "Wi-Fi is connected" : "Wi-Fi is off"}</h2>
            <p>{wifiOn ? "You’re online and ready to browse Yash’s portfolio." : "Turn Wi-Fi on in Control Center to reconnect."}</p>
        </div>
    );
}

function SpotlightContent({ onOpen }) {
    const [query, setQuery] = useState("");
    const normalizedQuery = query.trim().toLowerCase();
    const results = [
        ...projects.map((project) => ({
            id: `project-${project.id}`,
            name: project.name,
            type: "project",
            data: project,
        })),
        { id: "about", name: "About Yash", type: "about" },
        { id: "about-mac", name: "About This Mac", type: "about-mac" },
        { id: "resume", name: "Resume", type: "resume" },
        { id: "terminal", name: "Skills", type: "terminal" },
        { id: "videos", name: "Videos", type: "videos" },
        { id: "contact", name: "Contact", type: "contact" },
        { id: "blogs", name: "Blogs", type: "blogs" },
        { id: "testimonials", name: "Testimonials", type: "testimonials" },
        { id: "settings", name: "System Settings", type: "settings" },
    ].filter((result) => result.name.toLowerCase().includes(normalizedQuery));

    const openResult = (result) => {
        onOpen(result.id, result.type, result.name, result.data);
    };

    return (
        <div className="spotlight-content">
            <input
                autoFocus
                aria-label="Search portfolio"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search projects, apps, and files"
                value={query}
            />
            <div className="spotlight-results">
                {results.map((result) => (
                    <button key={result.id} onClick={() => openResult(result)} type="button">
                        <span>{result.type === "project" ? "📁" : "⌘"}</span>
                        {result.name}
                    </button>
                ))}
                {results.length === 0 && <p>No results found.</p>}
            </div>
        </div>
    );
}

function WindowContent({
    calendarEvents,
    browserSettings,
    openWindows,
    onAddCalendarEvent,
    onBrowserSettingChange,
    onChange,
    onCloseWindow,
    onDeleteCalendarEvent,
    onNavigate,
    onOpen,
    settings,
    wallpaperOptions,
    window,
}) {
    if (window.type === "finder") return <FinderContent onOpen={onOpen} />;
    if (window.type === "project") return <ProjectContent onNavigate={onNavigate} project={window.data} />;
    if (window.type === "about") return <AboutContent />;
    if (window.type === "about-mac") return <AboutThisMacContent onOpen={onOpen} />;
    if (window.type === "resume") return <ResumeContent onNavigate={onNavigate} />;
    if (window.type === "terminal") return <Terminal onOpen={onOpen} skills={skills} />;
    if (window.type === "videos") return <VideoPlayer />;
    if (window.type === "safari") {
        const initialUrl = window.data?.url || "";
        return (
            <SafariContent
                browserSettings={browserSettings}
                initialUrl={initialUrl}
                key={initialUrl || "start"}
                onBrowserSettingChange={onBrowserSettingChange}
                onResetBrowserSettings={() => onBrowserSettingChange(null, null)}
            />
        );
    }
    if (window.type === "photos") return <PhotosContent />;
    if (window.type === "calendar") {
        return (
            <CalendarContent
                events={calendarEvents}
                initialDate={window.data?.date}
                key={window.data?.date || "calendar"}
                onAddEvent={onAddCalendarEvent}
                onDeleteEvent={onDeleteCalendarEvent}
            />
        );
    }
    if (window.type === "blogs") return <BlogsContent onOpen={onOpen} />;
    if (window.type === "blog") return <BlogArticleContent article={window.data} />;
    if (window.type === "testimonials") return <TestimonialsContent onNavigate={onNavigate} />;
    if (window.type === "contact") return <ContactContent onNavigate={onNavigate} />;
    if (window.type === "wifi") return <NetworkContent wifiOn={settings.wifi} />;
    if (window.type === "settings") {
        return <SystemSettings onChange={onChange} settings={settings} wallpaperOptions={wallpaperOptions} />;
    }
    if (window.type === "spotlight") return <SpotlightContent onOpen={onOpen} />;
    if (window.type === "force-quit") return <ForceQuitContent onQuit={onCloseWindow} windows={openWindows} />;
    if (window.type === "trash") return <div className="empty-folder trash-empty">Trash is empty.</div>;
    return null;
}

const App = () => {
    const [windows, setWindows] = useState({});
    const [recentApps, setRecentApps] = useState([]);
    const [systemOverlay, setSystemOverlay] = useState("");
    const [selectedIcon, setSelectedIcon] = useState("");
    const [desktopIconPositions, setDesktopIconPositions] = useState({});
    const [desktopWidgetPositions, setDesktopWidgetPositions] = useState(getInitialWidgetPositions);
    const desktopAreaRef = useRef(null);
    const desktopDragState = useRef(null);
    const movedWidgetIds = useRef(new Set());
    const suppressedDesktopItem = useRef("");
    const [calendarEvents, setCalendarEvents] = useState(readCalendarEvents);
    const [nextZIndex, setNextZIndex] = useState(1001);
    const [controlCenterOpen, setControlCenterOpen] = useState(false);
    const [systemSettings, setSystemSettings] = useState(readSystemSettings);
    const [browserSettings, setBrowserSettings] = useState(defaultBrowserSettings);

    useEffect(() => {
        const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
        const handleResize = () => {
            const desktopArea = desktopAreaRef.current;
            if (!desktopArea) return;
            const { width, height } = desktopArea.getBoundingClientRect();
            const defaultPositions = getInitialWidgetPositions();
            const menuHeight = window.innerWidth <= 430 ? 36 : 38;
            const dockSafeArea = window.innerWidth <= 760 ? 76 : 96;
            const widgetHeights = window.innerHeight <= 520
                ? { calendar: 118, weather: 118, memories: 82, macbook: 82 }
                : { calendar: 148, weather: 148, memories: 112, macbook: 148 };

            setDesktopWidgetPositions((current) =>
                Object.fromEntries(Object.entries(current).map(([id, position]) => {
                    const base = movedWidgetIds.current.has(id) ? position : defaultPositions[id];
                    const widgetWidth = defaultPositions[id].width;
                    const maxX = Math.max(0, width - widgetWidth - 8);
                    const maxY = Math.max(menuHeight, height - dockSafeArea - widgetHeights[id]);
                    return [
                        id,
                        {
                            x: clamp(base.x, 0, maxX),
                            y: clamp(base.y, menuHeight, maxY),
                            width: widgetWidth,
                        },
                    ];
                })),
            );

            setDesktopIconPositions((current) =>
                Object.fromEntries(Object.entries(current).map(([id, position]) => {
                    const icon = Array.from(desktopArea.querySelectorAll(".desktop-icon"))
                        .find((element) => element.dataset.desktopIconId === id);
                    const iconBounds = icon?.getBoundingClientRect();
                    if (!iconBounds) return [id, position];
                    return [
                        id,
                        {
                            x: clamp(position.x, 0, Math.max(0, width - iconBounds.width)),
                            y: clamp(position.y, menuHeight, Math.max(menuHeight, height - dockSafeArea - iconBounds.height)),
                        },
                    ];
                })),
            );
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        try {
            window.localStorage.setItem("portfolio-calendar-events", JSON.stringify(calendarEvents));
        } catch (error) {
            console.error("Unable to save calendar events.", error);
        }
    }, [calendarEvents]);

    useEffect(() => {
        try {
            window.localStorage.setItem("portfolio-wallpaper", JSON.stringify(systemSettings.wallpaper));
        } catch (error) {
            console.error("Unable to save the selected wallpaper.", error);
        }
    }, [systemSettings.wallpaper]);

    useEffect(() => {
        try {
            window.localStorage.setItem("portfolio-system-settings", JSON.stringify(systemSettings));
        } catch (error) {
            console.error("Unable to save system settings.", error);
        }
    }, [systemSettings]);

    useEffect(() => {
        if (systemOverlay !== "restarting") return undefined;
        const timer = window.setTimeout(() => setSystemOverlay(""), 1350);
        return () => window.clearTimeout(timer);
    }, [systemOverlay]);

    const openWindow = (id, type, title, data = null) => {
        setWindows((current) => {
            const existing = current[id];
            const nextWindow = existing?.isOpen
                ? {
                    ...existing,
                    type,
                    title,
                    data: data ?? existing.data,
                    isMinimized: false,
                    zIndex: nextZIndex,
                }
                : { ...makeWindow(id, type, title, data), zIndex: nextZIndex };
            return { ...current, [id]: nextWindow };
        });
        if (id !== "force-quit") {
            setRecentApps((current) => [
                { id, type, title, data },
                ...current.filter((app) => app.id !== id),
            ].slice(0, 7));
        }
        setNextZIndex((value) => value + 1);
    };

    const openBrowserUrl = (href) => {
        const url = /^(mailto:|tel:)/i.test(href)
            ? href
            : new URL(href, window.location.origin).href;
        openWindow("safari", "safari", "Safari", { url });
    };

    const focusWindow = (id) => {
        setWindows((current) => ({
            ...current,
            [id]: { ...current[id], zIndex: nextZIndex },
        }));
        setNextZIndex((value) => value + 1);
    };

    const closeWindow = (id) => {
        setWindows((current) => ({ ...current, [id]: { ...current[id], isOpen: false } }));
    };

    const minimizeWindow = (id) => {
        setWindows((current) => ({ ...current, [id]: { ...current[id], isMinimized: true } }));
    };

    const restoreWindow = (id) => {
        setWindows((current) => ({
            ...current,
            [id]: { ...current[id], isMinimized: false, zIndex: nextZIndex },
        }));
        setNextZIndex((value) => value + 1);
    };

    const toggleDockApp = (id, type, title) => {
        const appWindow = windows[id];
        if (appWindow?.isOpen && !appWindow.isMinimized) {
            minimizeWindow(id);
        } else if (appWindow?.isOpen && appWindow.isMinimized) {
            restoreWindow(id);
        } else {
            openWindow(id, type, title);
        }
    };

    const toggleMaximize = (id) => {
        setWindows((current) => ({ ...current, [id]: { ...current[id], isMaximized: !current[id].isMaximized } }));
    };

    const handleAppleAction = (action) => {
        if (action === "about-mac") openWindow("about-mac", "about-mac", "About This Mac");
        else if (action === "settings") openWindow("settings", "settings", "System Settings");
        else if (action === "force-quit") openWindow("force-quit", "force-quit", "Force Quit Applications");
        else if (action === "restart" || action === "logout") {
            setWindows((current) => Object.fromEntries(
                Object.entries(current).map(([id, app]) => [id, { ...app, isOpen: false, isMinimized: false }]),
            ));
            setSystemOverlay(action === "restart" ? "restarting" : "logout");
        } else if (action === "sleep" || action === "lock" || action === "shutdown") {
            setSystemOverlay(action);
        }
    };

    const resumeSystem = () => setSystemOverlay("");

    const updateSystemSetting = (setting, value) => {
        setSystemSettings((current) => ({ ...current, [setting]: value }));
    };

    const addCalendarEvent = (event) => {
        setCalendarEvents((current) => [...current, event]);
    };

    const deleteCalendarEvent = (eventId) => {
        setCalendarEvents((current) => current.filter((event) => event.id !== eventId));
    };

    const startDesktopItemDrag = (event, id, kind) => {
        const iconRect = event.currentTarget.getBoundingClientRect();
        desktopDragState.current = {
            id,
            kind,
            offsetX: event.clientX - iconRect.left,
            offsetY: event.clientY - iconRect.top,
            width: iconRect.width,
            height: iconRect.height,
        };
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", `${kind}:${id}`);
    };

    const finishDesktopItemDrag = () => {
        const drag = desktopDragState.current;
        if (!drag) return;
        const dragKey = `${drag.kind}:${drag.id}`;
        suppressedDesktopItem.current = dragKey;
        window.setTimeout(() => {
            if (suppressedDesktopItem.current === dragKey) suppressedDesktopItem.current = "";
        }, 0);
        desktopDragState.current = null;
    };

    const dropDesktopItem = (event) => {
        event.preventDefault();
        const drag = desktopDragState.current;
        const [kind, id] = event.dataTransfer.getData("text/plain").split(":");
        if (
            !drag
            || drag.kind !== kind
            || drag.id !== id
            || (kind === "icon" && !locations.some((location) => location.id === id))
            || (kind === "widget" && !Object.hasOwn(desktopWidgetPositions, id))
        ) return;
        const areaRect = event.currentTarget.getBoundingClientRect();
        const position = resolveDesktopPosition(
            event.currentTarget,
            drag,
            event.clientX - areaRect.left - drag.offsetX,
            event.clientY - areaRect.top - drag.offsetY,
            kind,
            id,
        );
        if (kind === "icon") {
            setDesktopIconPositions((current) => ({ ...current, [id]: position }));
        } else {
            movedWidgetIds.current.add(id);
            setDesktopWidgetPositions((current) => ({
                ...current,
                [id]: { ...current[id], ...position },
            }));
        }
        finishDesktopItemDrag();
    };

    const updateBrowserSetting = (setting, value) => {
        setBrowserSettings((current) =>
            setting === null ? defaultBrowserSettings : { ...current, [setting]: value },
        );
    };

    const openLocation = (location) => {
        if (location === "Projects") openWindow("finder", "finder", "Projects");
        else if (location === "About Me") openWindow("about", "about", "About Yash");
        else if (location === "Resume") openWindow("resume", "resume", "Resume");
        else if (location === "Blogs") openWindow("blogs", "blogs", "Blogs");
        else if (location === "Photos") openWindow("photos", "photos", "Photos");
        else openWindow("trash", "trash", "Trash");
    };

    const openWindows = Object.values(windows).filter((window) => window.isOpen);
    const activeApps = openWindows
        .map((window) => window.id);
    const activeWallpaper = wallpaperPresets.find((wallpaper) => wallpaper.id === systemSettings.wallpaper) || wallpaperPresets[0];

    return (
        <main
            className="mac-desktop"
            data-animate-open={systemSettings.animateOpeningApps}
            data-appearance={systemSettings.appearance}
            data-glass={systemSettings.glassEffect}
            style={{
                "--desktop-wallpaper": activeWallpaper.background,
                "--screen-brightness": systemSettings.brightness / 100,
            }}
        >
            <NavBar
                controlCenterOpen={controlCenterOpen}
                onAppleAction={handleAppleAction}
                onOpen={openWindow}
                onToggleControlCenter={() => setControlCenterOpen((current) => !current)}
                recentApps={recentApps}
                wifiOn={systemSettings.wifi}
            />
            <ControlCenter
                onChange={updateSystemSetting}
                onClose={() => setControlCenterOpen(false)}
                open={controlCenterOpen}
                settings={systemSettings}
            />
            <section
                aria-label="Desktop"
                className="desktop-area"
                onDragOver={(event) => event.preventDefault()}
                onDrop={dropDesktopItem}
                ref={desktopAreaRef}
            >
                <HomeScreenWidgets
                    events={calendarEvents}
                    onDragEnd={finishDesktopItemDrag}
                    onDragStart={startDesktopItemDrag}
                    onOpen={openWindow}
                    positions={desktopWidgetPositions}
                    shouldSuppressClick={(itemKey) => suppressedDesktopItem.current === itemKey}
                />
                <div aria-label="Desktop items" className="desktop-icons">
                    {locations.map(({ id, icon }, index) => (
                        <DesktopIcon
                            icon={icon}
                            id={id}
                            index={index}
                            key={id}
                            onDragEnd={finishDesktopItemDrag}
                            onDragStart={(event, iconId) => startDesktopItemDrag(event, iconId, "icon")}
                            onOpen={openLocation}
                            onSelect={setSelectedIcon}
                            position={desktopIconPositions[id]}
                            selected={selectedIcon === id}
                            shouldSuppressClick={(iconId) => suppressedDesktopItem.current === `icon:${iconId}`}
                        />
                    ))}
                </div>
                <div aria-label="Open applications" className="window-layer">
                    {Object.values(windows)
                        .filter((window) => window.isOpen)
                        .map((window, index) => (
                            <WindowFrame
                                index={index}
                                isMaximized={window.isMaximized}
                                isMinimized={window.isMinimized}
                                minimizeAnimation={systemSettings.minimizeAnimation}
                                key={window.id}
                                onClose={() => closeWindow(window.id)}
                                onDoubleClickTitlebar={() => {
                                    if (systemSettings.titleBarDoubleClick === "zoom") toggleMaximize(window.id);
                                    if (systemSettings.titleBarDoubleClick === "minimize") minimizeWindow(window.id);
                                }}
                                onFocus={() => focusWindow(window.id)}
                                onMaximize={() => toggleMaximize(window.id)}
                                onMinimize={() => minimizeWindow(window.id)}
                                title={window.title}
                                zIndex={window.zIndex}
                            >
                                <WindowContent
                                    calendarEvents={calendarEvents}
                                    browserSettings={browserSettings}
                                    openWindows={openWindows}
                                    onAddCalendarEvent={addCalendarEvent}
                                    onBrowserSettingChange={updateBrowserSetting}
                                    onChange={updateSystemSetting}
                                    onCloseWindow={closeWindow}
                                    onDeleteCalendarEvent={deleteCalendarEvent}
                                    onNavigate={openBrowserUrl}
                                    onOpen={openWindow}
                                    settings={systemSettings}
                                    wallpaperOptions={wallpaperPresets}
                                    window={window}
                                />
                            </WindowFrame>
                        ))}
                </div>
            </section>
            <Dock
                activeApps={activeApps}
                dockSettings={systemSettings}
                openWindows={openWindows}
                onAppClick={toggleDockApp}
                recentApps={recentApps}
            />
            {systemOverlay && <SystemStateOverlay mode={systemOverlay} onResume={resumeSystem} />}
        </main>
    );
};

export default App;
