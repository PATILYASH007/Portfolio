import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { BatteryFull, Search, Settings, SlidersHorizontal, UserRound, Wifi } from "lucide-react";
import AppleMenu from "#components/AppleMenu.jsx";

const NavBar = ({ controlCenterOpen, onAppleAction, onOpen, onToggleControlCenter, recentApps, wifiOn }) => {
    const [now, setNow] = useState(() => dayjs());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(dayjs()), 30_000);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <nav aria-label="System menu" className="mac-menu-bar">
            <div className="menu-left">
                <AppleMenu onAction={onAppleAction} onOpen={onOpen} recentApps={recentApps} />
                <strong>Yash’s Portfolio</strong>
                <button onClick={() => onOpen("finder", "finder", "Projects")} type="button">Projects</button>
                <button onClick={() => onOpen("testimonials", "testimonials", "Testimonials")} type="button">Testimonials</button>
                <button onClick={() => onOpen("contact", "contact", "Contact")} type="button">Contact</button>
                <button onClick={() => onOpen("resume", "resume", "Resume")} type="button">Resume</button>
            </div>
            <div className="menu-right">
                <button aria-label="Open Wi-Fi settings" onClick={() => onOpen("wifi", "wifi", "Network")} title={wifiOn ? "Wi-Fi on" : "Wi-Fi off"} type="button">
                    <Wifi aria-hidden="true" className={wifiOn ? "" : "menu-icon-disabled"} size={16} />
                </button>
                <button aria-label="Search portfolio" onClick={() => onOpen("spotlight", "spotlight", "Spotlight")} title="Search" type="button">
                    <Search aria-hidden="true" size={16} />
                </button>
                <button aria-label="Open About" onClick={() => onOpen("about", "about", "About Yash")} title="About" type="button">
                    <UserRound aria-hidden="true" size={16} />
                </button>
                <button aria-label="Open System Settings" onClick={() => onOpen("settings", "settings", "System Settings")} title="System Settings" type="button">
                    <Settings aria-hidden="true" size={16} />
                </button>
                <button
                    aria-label="Toggle Control Center"
                    aria-expanded={controlCenterOpen}
                    className={controlCenterOpen ? "control-center-trigger active" : "control-center-trigger"}
                    onClick={onToggleControlCenter}
                    title="Control Center"
                    type="button"
                >
                    <SlidersHorizontal aria-hidden="true" size={16} />
                </button>
                <BatteryFull aria-label="Battery full" className="battery-indicator" size={17} title="Battery full" />
                <time dateTime={now.format("YYYY-MM-DDTHH:mm")}>{now.format("ddd MMM D, h:mm A")}</time>
            </div>
        </nav>
    );
};

export default NavBar;
