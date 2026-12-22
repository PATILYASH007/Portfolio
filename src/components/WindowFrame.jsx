import { useRef, useState } from "react";
import { Minus, Plus, X } from "lucide-react";

const getInitialPosition = (index) => {
    if (typeof window === "undefined") return { x: 80, y: 80 };
    const width = Math.min(900, window.innerWidth - 28);
    const menuHeight = window.innerWidth <= 430 ? 36 : 38;
    const dockSafeArea = window.innerWidth <= 760 ? 76 : 96;
    const safeTop = menuHeight + 8;
    const safeBottom = window.innerHeight - dockSafeArea - 12;
    const height = Math.min(620, safeBottom - safeTop - 12);
    return {
        x: Math.max(12, Math.min(92 + (index % 4) * 34, window.innerWidth - width - 12)),
        y: Math.max(safeTop, Math.min(menuHeight + 34 + (index % 4) * 26, safeBottom - height)),
    };
};

const WindowFrame = ({
    children,
    index,
    isMaximized,
    isMinimized,
    minimizeAnimation,
    onDoubleClickTitlebar,
    onClose,
    onFocus,
    onMaximize,
    onMinimize,
    title,
    zIndex,
}) => {
    const [position, setPosition] = useState(() => getInitialPosition(index));
    const dragState = useRef(null);

    const handlePointerDown = (event) => {
        if (isMaximized || event.target.closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        dragState.current = {
            pointerId: event.pointerId,
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: position.x,
            y: position.y,
        };
    };

    const handlePointerMove = (event) => {
        if (!dragState.current || dragState.current.pointerId !== event.pointerId) return;
        const area = event.currentTarget.closest(".desktop-area");
        const areaRect = area.getBoundingClientRect();
        const windowRect = event.currentTarget.parentElement.getBoundingClientRect();
        const minY = window.innerWidth <= 430 ? 36 : 38;
        const maxX = Math.max(0, areaRect.width - windowRect.width);
        const maxY = Math.max(minY, areaRect.height - windowRect.height);
        setPosition({
            x: Math.max(0, Math.min(maxX, dragState.current.x + event.clientX - dragState.current.pointerX)),
            y: Math.max(minY, Math.min(maxY, dragState.current.y + event.clientY - dragState.current.pointerY)),
        });
    };

    const releasePointer = () => {
        dragState.current = null;
    };

    return (
        <section
            aria-label={`${title} window`}
            aria-modal="false"
            aria-hidden={isMinimized}
            className={[
                "mac-window",
                isMaximized ? "maximized" : "",
                isMinimized ? "minimized" : "",
            ].filter(Boolean).join(" ")}
            data-minimize-animation={minimizeAnimation}
            inert={isMinimized}
            onPointerDown={onFocus}
            style={isMaximized ? { zIndex } : { left: position.x, top: position.y, zIndex }}
        >
            <header
                className="window-titlebar"
                onLostPointerCapture={releasePointer}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={releasePointer}
                onDoubleClick={(event) => {
                    if (event.target.closest("button")) return;
                    onDoubleClickTitlebar();
                }}
            >
                <div aria-label="Window controls" className="window-controls">
                    <button aria-label={`Close ${title}`} className="window-close" onClick={onClose} type="button">
                        <X aria-hidden="true" className="window-control-symbol" size={8} strokeWidth={3} />
                    </button>
                    <button aria-label={`Minimize ${title}`} className="window-minimize" onClick={onMinimize} type="button">
                        <Minus aria-hidden="true" className="window-control-symbol" size={8} strokeWidth={3} />
                    </button>
                    <button
                        aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
                        className="window-maximize"
                        onClick={onMaximize}
                        type="button"
                    >
                        <Plus aria-hidden="true" className="window-control-symbol" size={8} strokeWidth={3} />
                    </button>
                </div>
                <span className="window-title">{title}</span>
                <span className="window-title-spacer" aria-hidden="true" />
            </header>
            <div className="window-content">{children}</div>
        </section>
    );
};

export default WindowFrame;
