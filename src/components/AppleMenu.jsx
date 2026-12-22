import { useEffect, useRef, useState } from "react";
import { Apple, ChevronRight, CircleHelp, LogOut, Power, Settings, Store, Sun, UserRound, X } from "lucide-react";

const AppleMenu = ({ onAction, onOpen, recentApps }) => {
    const [open, setOpen] = useState(false);
    const [recentOpen, setRecentOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const closeOnOutsideClick = (event) => {
            if (!menuRef.current?.contains(event.target)) {
                setOpen(false);
                setRecentOpen(false);
            }
        };
        const closeOnEscape = (event) => {
            if (event.key === "Escape") {
                setOpen(false);
                setRecentOpen(false);
            }
        };
        document.addEventListener("pointerdown", closeOnOutsideClick);
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.removeEventListener("pointerdown", closeOnOutsideClick);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [open]);

    const runAction = (action) => {
        setOpen(false);
        setRecentOpen(false);
        onAction(action);
    };

    return (
        <div className="apple-menu-wrap" ref={menuRef}>
            <button
                aria-expanded={open}
                aria-haspopup="menu"
                aria-label="Apple menu"
                className={open ? "apple-menu active" : "apple-menu"}
                onClick={() => setOpen((value) => !value)}
                type="button"
            >
                <Apple aria-hidden="true" fill="currentColor" size={16} strokeWidth={1.7} />
            </button>
            {open && (
                <div aria-label="Apple menu" className="apple-menu-popover" role="menu">
                    <button onClick={() => runAction("about-mac")} role="menuitem" type="button">
                        <UserRound aria-hidden="true" size={14} /> About This Mac
                    </button>
                    <button onClick={() => runAction("settings")} role="menuitem" type="button">
                        <Settings aria-hidden="true" size={14} /> System Settings…
                    </button>
                    <button
                        onClick={() => {
                            setOpen(false);
                            onOpen("app-store", "safari", "App Store", { url: "https://www.apple.com/app-store/" });
                        }}
                        role="menuitem"
                        type="button"
                    >
                        <Store aria-hidden="true" size={14} /> App Store
                    </button>
                    <div className="apple-menu-divider" />
                    <div className="apple-recent-wrap">
                        <button
                            aria-expanded={recentOpen}
                            className="apple-recent-trigger"
                            onClick={() => setRecentOpen((value) => !value)}
                            role="menuitem"
                            type="button"
                        >
                            <CircleHelp aria-hidden="true" size={14} /> Recent Items
                            <ChevronRight aria-hidden="true" className="apple-menu-chevron" size={14} />
                        </button>
                        {recentOpen && (
                            <div aria-label="Recent Items" className="apple-recent-popover" role="menu">
                                {recentApps.length ? recentApps.slice(0, 7).map((app) => (
                                    <button
                                        key={app.id}
                                        onClick={() => {
                                            setOpen(false);
                                            setRecentOpen(false);
                                            onOpen(app.id, app.type, app.title, app.data);
                                        }}
                                        role="menuitem"
                                        type="button"
                                    >
                                        {app.title}
                                    </button>
                                )) : <span className="apple-recent-empty">No recent items</span>}
                            </div>
                        )}
                    </div>
                    <div className="apple-menu-divider" />
                    <button onClick={() => runAction("force-quit")} role="menuitem" type="button">
                        <X aria-hidden="true" size={14} /> Force Quit…
                        <kbd>⌥⌘⎋</kbd>
                    </button>
                    <div className="apple-menu-divider" />
                    <button onClick={() => runAction("sleep")} role="menuitem" type="button">
                        <Sun aria-hidden="true" size={14} /> Sleep
                    </button>
                    <button onClick={() => runAction("restart")} role="menuitem" type="button">
                        <Power aria-hidden="true" size={14} /> Restart…
                    </button>
                    <button onClick={() => runAction("shutdown")} role="menuitem" type="button">
                        <Power aria-hidden="true" size={14} /> Shut Down…
                    </button>
                    <div className="apple-menu-divider" />
                    <button onClick={() => runAction("lock")} role="menuitem" type="button">
                        <Settings aria-hidden="true" size={14} /> Lock Screen
                        <kbd>⌃⌘Q</kbd>
                    </button>
                    <button onClick={() => runAction("logout")} role="menuitem" type="button">
                        <LogOut aria-hidden="true" size={14} /> Log Out Yash…
                        <kbd>⇧⌘Q</kbd>
                    </button>
                </div>
            )}
        </div>
    );
};

export default AppleMenu;
