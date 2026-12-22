import { useEffect, useRef, useState } from "react";
import { CalendarDays, Film, Settings } from "lucide-react";

const dockItems = [
    { id: "finder", name: "Finder", icon: "finder.png", type: "finder", title: "Projects" },
    { id: "safari", name: "Safari", icon: "safari.png", type: "safari", title: "Safari" },
    { id: "calendar", name: "Calendar", icon: null, type: "calendar", title: "Calendar" },
    { id: "photos", name: "Photos", icon: "photos.png", type: "photos", title: "Photos" },
    { id: "contact", name: "Contact", icon: "contact.png", type: "contact", title: "Contact" },
    { id: "settings", name: "Settings", icon: null, type: "settings", title: "System Settings" },
    { id: "videos", name: "Videos", icon: null, type: "videos", title: "Videos" },
    { id: "terminal", name: "Terminal", icon: "terminal.png", type: "terminal", title: "Skills" },
    { id: "trash", name: "Trash", icon: "trash.png", type: "trash", title: "Trash" },
];

const windowIconByType = {
    about: "image.png",
    "about-mac": "image.png",
    blog: "txt.png",
    blogs: "blog1.png",
    contact: "contact.png",
    resume: "pdf.png",
    spotlight: "finder.png",
    terminal: "terminal.png",
    testimonials: "contact.png",
    wifi: "safari.png",
};

const Dock = ({ activeApps, dockSettings, onAppClick, openWindows, recentApps }) => {
    const [orderedItems, setOrderedItems] = useState(dockItems);
    const [draggedId, setDraggedId] = useState("");
    const [dropTargetId, setDropTargetId] = useState("");
    const [dockScales, setDockScales] = useState({});
    const [viewportWidth, setViewportWidth] = useState(() => typeof window === "undefined" ? 1280 : window.innerWidth);
    const [viewportHeight, setViewportHeight] = useState(() => typeof window === "undefined" ? 800 : window.innerHeight);
    const [hovered, setHovered] = useState(false);
    const [launchingId, setLaunchingId] = useState("");
    const itemRefs = useRef(new Map());
    const dockRef = useRef(null);
    const dragState = useRef(null);
    const suppressClick = useRef(false);
    const launchTimer = useRef(null);
    const windowItems = openWindows
        .filter((window) => !dockItems.some((item) => item.id === window.id))
        .map((window) => ({
            id: window.id,
            name: window.title,
            icon: windowIconByType[window.type] || "txt.png",
            type: window.type,
            title: window.title,
            isWindow: true,
            windowId: window.id,
        }));
    const minimizedItems = dockSettings.minimizeIntoAppIcon
        ? []
        : openWindows
            .filter((window) => window.isMinimized && dockItems.some((item) => item.id === window.id))
            .map((window) => ({
                id: `${window.id}-minimized`,
                name: window.title,
                icon: windowIconByType[window.type] || dockItems.find((item) => item.id === window.id)?.icon || "txt.png",
                type: window.type,
                title: window.title,
                isWindow: true,
                isMinimized: true,
                windowId: window.id,
            }));
    const recentItems = dockSettings.showRecentApps
        ? recentApps
            .filter((app) =>
                !dockItems.some((item) => item.id === app.id)
                && !openWindows.some((window) => window.id === app.id),
            )
            .slice(0, 3)
            .map((app) => ({
                ...app,
                icon: windowIconByType[app.type] || "txt.png",
                name: app.title,
                isWindow: true,
                isRecent: true,
                windowId: app.id,
            }))
        : [];
    const detachedItems = [...windowItems, ...minimizedItems, ...recentItems];
    const visibleItems = [...orderedItems, ...detachedItems];
    const dockPosition = dockSettings.dockPosition;
    const vertical = dockPosition === "left" || dockPosition === "right";
    const dockPositionClass = `position-${dockPosition}`;
    const cssMagnification = !vertical
        && typeof CSS !== "undefined"
        && CSS.supports("selector(:has(*))");
    const magnificationScale = dockSettings.magnification ? dockSettings.magnificationScale : 1;
    const visibleItemCount = visibleItems.length;
    const expansionUnits = cssMagnification
        ? 3 * (magnificationScale - 1)
        : visibleItemCount * (magnificationScale - 1);
    const gapUnits = cssMagnification ? 0 : 0.25 * Math.max(0, visibleItemCount - 1);
    const availableDockLength = vertical ? viewportHeight - 86 : viewportWidth - 40;
    const effectiveDockSize = Math.min(
        dockSettings.dockSize,
        Math.max(16, availableDockLength / (visibleItemCount + expansionUnits + gapUnits)),
    );
    const dockStyle = {
        "--dock-icon-size": `${effectiveDockSize}px`,
        "--dock-zoom-size": `${effectiveDockSize * magnificationScale}px`,
        "--dock-neighbor-size": `${effectiveDockSize * (1 + (magnificationScale - 1) * 2 / 3)}px`,
        "--dock-next-neighbor-size": `${effectiveDockSize * (1 + (magnificationScale - 1) / 3)}px`,
        "--dock-gap": cssMagnification ? "0px" : `${Math.max(4, Math.round(effectiveDockSize * 0.12))}px`,
    };

    useEffect(() => {
        const handleResize = () => {
            setViewportWidth(window.innerWidth);
            setViewportHeight(window.innerHeight);
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        if (!dockSettings.autoHideDock) return undefined;
        const handlePointerMove = (event) => {
            const bounds = dockRef.current?.getBoundingClientRect();
            if (!bounds) return;
            const insideDock =
                event.clientX >= bounds.left &&
                event.clientX <= bounds.right &&
                event.clientY >= bounds.top &&
                event.clientY <= bounds.bottom;
            const nearDockEdge =
                event.clientX >= bounds.left - 14 &&
                event.clientX <= bounds.right + 14 &&
                event.clientY >= bounds.top - 14 &&
                event.clientY <= bounds.bottom + 14;
            setHovered(insideDock || nearDockEdge);
        };
        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        return () => window.removeEventListener("pointermove", handlePointerMove);
    }, [dockPosition, dockSettings.autoHideDock]);

    const findDockTarget = (x, y) => dockItems.find((item) => {
        const bounds = itemRefs.current.get(item.id)?.getBoundingClientRect();
        return bounds && x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    });

    const reorderItems = (sourceId, targetId) => {
        if (!sourceId || !targetId || sourceId === targetId) return;
        setOrderedItems((items) => {
            const nextItems = [...items];
            const sourceIndex = nextItems.findIndex((item) => item.id === sourceId);
            const targetIndex = nextItems.findIndex((item) => item.id === targetId);
            if (sourceIndex < 0 || targetIndex < 0) return items;
            const [item] = nextItems.splice(sourceIndex, 1);
            nextItems.splice(targetIndex, 0, item);
            return nextItems;
        });
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        const targetElement = event.target instanceof Element ? event.target.closest(".dock-app") : null;
        const target = dockItems.find((item) => item.id === targetElement?.dataset.dockId)
            || findDockTarget(event.clientX, event.clientY);
        if (target) setDropTargetId(target.id);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        const sourceId = event.dataTransfer.getData("text/plain");
        const targetElement = event.target instanceof Element ? event.target.closest(".dock-app") : null;
        const target = dockItems.find((item) => item.id === targetElement?.dataset.dockId)
            || findDockTarget(event.clientX, event.clientY);
        if (sourceId && dockItems.some((item) => item.id === sourceId) && target) {
            reorderItems(sourceId, target.id);
            suppressClick.current = true;
            window.setTimeout(() => { suppressClick.current = false; }, 0);
        }
        dragState.current = null;
        setDraggedId("");
        setDropTargetId("");
    };

    const startDrag = (event, app) => {
        dragState.current = { sourceId: app.id };
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", app.id);
        setDraggedId(app.id);
    };

    const finishDrag = () => {
        if (dragState.current) {
            suppressClick.current = true;
            window.setTimeout(() => { suppressClick.current = false; }, 0);
        }
        dragState.current = null;
        setDraggedId("");
        setDropTargetId("");
    };

    const updateMagnification = (pointerPosition) => {
        if (cssMagnification) return;
        if (!dockSettings.magnification) {
            setDockScales({});
            return;
        }
        const maxScale = dockSettings.magnificationScale;
        const scales = {};
        itemRefs.current.forEach((element, itemId) => {
            const bounds = element.getBoundingClientRect();
            const center = vertical ? (bounds.top + bounds.bottom) / 2 : (bounds.left + bounds.right) / 2;
            const distance = Math.abs(pointerPosition - center);
            const scale = 1 + (maxScale - 1) * Math.exp(-(distance * distance) / (2 * 75 * 75));
            scales[itemId] = scale;
        });
        setDockScales(scales);
    };

    const updateDockOffset = (event) => {
        if (!cssMagnification || !dockRef.current) return;
        const button = event.target instanceof Element ? event.target.closest(".dock-app") : null;
        if (!button) {
            dockRef.current.style.setProperty("--dock-offset-left", "0px");
            dockRef.current.style.setProperty("--dock-offset-right", "0px");
            return;
        }
        const bounds = button.getBoundingClientRect();
        const cursorDistance = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const offset = (cursorDistance * 2 - 1) * 5 * effectiveDockSize / 60;
        dockRef.current.style.setProperty("--dock-offset-left", `${-offset}px`);
        dockRef.current.style.setProperty("--dock-offset-right", `${offset}px`);
    };

    const handleMouseMove = (event) => {
        updateMagnification(vertical ? event.clientY : event.clientX);
        updateDockOffset(event);
    };

    const getMagnificationStyle = (itemId) => {
        if (cssMagnification) return {};
        const scale = dockSettings.magnification ? dockScales[itemId] || 1 : 1;
        return {
            transform: `scale(${scale})`,
            zIndex: Math.round(scale * 10),
        };
    };

    const getDockItemStyle = (itemId) => {
        const scale = dockSettings.magnification ? dockScales[itemId] || 1 : 1;
        const size = effectiveDockSize;
        if (cssMagnification) return {};
        return {
            width: vertical ? size : size * scale,
            height: vertical ? size * scale : size,
        };
    };

    return (
        <>
        <nav
            aria-label="Dock"
            className={[
                "mac-dock",
                dockPositionClass,
                cssMagnification && dockSettings.magnification ? "dock-css-magnification" : "",
                dockSettings.autoHideDock && !hovered ? "dock-auto-hidden" : "",
            ].filter(Boolean).join(" ")}
            data-position={dockPosition}
            ref={dockRef}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => {
                setHovered(false);
                setDockScales({});
                if (dockRef.current) {
                    dockRef.current.style.setProperty("--dock-offset-left", "0px");
                    dockRef.current.style.setProperty("--dock-offset-right", "0px");
                }
            }}
            onMouseMove={handleMouseMove}
            onFocusCapture={(event) => {
                const button = event.target.closest(".dock-app");
                if (!button) return;
                const bounds = button.getBoundingClientRect();
                updateMagnification(vertical ? (bounds.top + bounds.bottom) / 2 : (bounds.left + bounds.right) / 2);
            }}
            style={dockStyle}
        >
            {visibleItems.map((app, index) => (
                <span className="dock-item-wrap" key={app.id} style={getDockItemStyle(app.id)}>
                    {index === orderedItems.length && detachedItems.length > 0 && <span aria-hidden="true" className={vertical ? "dock-separator vertical" : "dock-separator"} />}
                    <button
                        aria-label={`Open ${app.name}`}
                        aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"
                        className={[
                            "dock-app",
                            draggedId === app.id ? "dragging" : "",
                            dropTargetId === app.id ? "drop-target" : "",
                            app.isRecent ? "dock-recent-app" : "",
                            launchingId === app.id ? "dock-app-launching" : "",
                        ].filter(Boolean).join(" ")}
                        draggable={!app.isWindow}
                        data-dock-id={app.id}
                        key={app.id}
                        onClick={(event) => {
                            if (suppressClick.current) {
                                event.preventDefault();
                                return;
                            }
                            onAppClick(app.windowId || app.id, app.type, app.title);
                            setLaunchingId(dockSettings.animateOpeningApps ? app.id : "");
                            if (launchTimer.current) window.clearTimeout(launchTimer.current);
                            launchTimer.current = window.setTimeout(() => setLaunchingId(""), 680);
                        }}
                        onKeyDown={(event) => {
                            if (app.isWindow) return;
                            if (!event.altKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
                            const sourceIndex = orderedItems.findIndex((item) => item.id === app.id);
                            const nextIndex = sourceIndex + (event.key === "ArrowLeft" ? -1 : 1);
                            if (nextIndex < 0 || nextIndex >= orderedItems.length) return;
                            event.preventDefault();
                            const targetId = orderedItems[nextIndex].id;
                            setOrderedItems((items) => {
                                const nextItems = [...items];
                                const [item] = nextItems.splice(sourceIndex, 1);
                                nextItems.splice(nextIndex, 0, item);
                                return nextItems;
                            });
                            setDropTargetId(targetId);
                            window.setTimeout(() => setDropTargetId(""), 600);
                        }}
                        onDragEnd={finishDrag}
                        onDragStart={app.isWindow ? undefined : (event) => startDrag(event, app)}
                        ref={(element) => {
                            if (element) itemRefs.current.set(app.id, element);
                            else itemRefs.current.delete(app.id);
                        }}
                        style={getMagnificationStyle(app.id)}
                        type="button"
                    >
                        {app.icon ? (
                            <img alt="" src={`/images/${app.icon}`} />
                        ) : (
                            <span
                                aria-hidden="true"
                                className={`dock-app-icon dock-${app.id === "calendar" ? "calendar" : app.id === "settings" ? "settings" : app.id === "videos" ? "video" : "generic"}`}
                            >
                                {app.id === "calendar" ? <CalendarDays size={30} /> : app.id === "settings" ? <Settings size={30} strokeWidth={1.8} /> : app.id === "videos" ? <Film size={28} /> : <Settings size={28} />}
                            </span>
                        )}
                        {dockSettings.showAppIndicators && (
                            <span className={activeApps.includes(app.windowId || app.id) ? "dock-indicator active" : "dock-indicator"} />
                        )}
                        <span aria-hidden="true" className={`dock-tooltip ${vertical ? dockPosition : "above"}`}>
                            {app.name}
                        </span>
                    </button>
                </span>
            ))}
        </nav>
        </>
    );
};

export default Dock;
