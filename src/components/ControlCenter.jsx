import { useEffect, useRef, useState } from "react";
import {
    Airplay,
    Bluetooth,
    Moon,
    PanelsTopLeft,
    Pause,
    Play,
    SlidersHorizontal,
    Sun,
    Volume2,
    VolumeX,
    Wifi,
} from "lucide-react";

const defaultVisibleControls = {
    focus: true,
    mirroring: true,
    stageManager: true,
};

const editableControls = [
    { id: "focus", label: "Focus" },
    { id: "mirroring", label: "Screen Mirroring" },
    { id: "stageManager", label: "Stage Manager" },
];

const ControlCenter = ({ open, onClose, onChange, settings }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [visibleControls, setVisibleControls] = useState(defaultVisibleControls);
    const [position, setPosition] = useState(null);
    const panelRef = useRef(null);
    const dragState = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose, open]);

    if (!open) return null;

    const toggle = (setting) => onChange(setting, !settings[setting]);

    const startPanelDrag = (event) => {
        if (event.target.closest("button")) return;
        const bounds = panelRef.current.getBoundingClientRect();
        dragState.current = {
            pointerId: event.pointerId,
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: bounds.left,
            y: bounds.top,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const movePanel = (event) => {
        if (!dragState.current || dragState.current.pointerId !== event.pointerId) return;
        const bounds = panelRef.current.getBoundingClientRect();
        setPosition({
            x: Math.max(8, Math.min(window.innerWidth - bounds.width - 8, dragState.current.x + event.clientX - dragState.current.pointerX)),
            y: Math.max(44, Math.min(window.innerHeight - bounds.height - 8, dragState.current.y + event.clientY - dragState.current.pointerY)),
        });
    };

    const stopPanelDrag = () => {
        dragState.current = null;
    };

    return (
        <>
            <button
                aria-label="Close Control Center"
                className="control-center-backdrop"
                onClick={onClose}
                type="button"
            />
            <section
                aria-label="Control Center"
                aria-modal="false"
                className="control-center-panel"
                ref={panelRef}
                role="dialog"
                style={position ? { left: position.x, right: "auto", top: position.y } : undefined}
            >
                <header
                    className="control-center-header"
                    onLostPointerCapture={stopPanelDrag}
                    onPointerDown={startPanelDrag}
                    onPointerMove={movePanel}
                    onPointerUp={stopPanelDrag}
                    title="Drag to move Control Center"
                >
                    <div>
                        <p>MACOS SETTINGS</p>
                        <h2>Control Center</h2>
                    </div>
                    <button
                        aria-pressed={isEditing}
                        className="control-edit-button"
                        onClick={() => setIsEditing((current) => !current)}
                        type="button"
                    >
                        <SlidersHorizontal aria-hidden="true" size={14} />
                        {isEditing ? "Done" : "Edit Controls"}
                    </button>
                </header>

                {isEditing && (
                    <section aria-label="Customize visible controls" className="control-editor">
                        <p>Show or hide controls</p>
                        {editableControls.map(({ id, label }) => (
                            <label key={id}>
                                <input
                                    checked={visibleControls[id]}
                                    onChange={(event) =>
                                        setVisibleControls((current) => ({ ...current, [id]: event.target.checked }))
                                    }
                                    type="checkbox"
                                />
                                {label}
                            </label>
                        ))}
                        <button
                            className="control-reset-button"
                            onClick={() => setVisibleControls(defaultVisibleControls)}
                            type="button"
                        >
                            Restore defaults
                        </button>
                    </section>
                )}

                <div className="control-center-grid">
                    <section aria-label="Connectivity" className="control-connectivity">
                        <button
                            aria-pressed={settings.wifi}
                            className={settings.wifi ? "control-toggle is-on" : "control-toggle"}
                            onClick={() => toggle("wifi")}
                            type="button"
                        >
                            <span className="control-icon"><Wifi aria-hidden="true" size={18} /></span>
                            <span><strong>Wi-Fi</strong><small>{settings.wifi ? "On" : "Off"}</small></span>
                        </button>
                        <button
                            aria-pressed={settings.bluetooth}
                            className={settings.bluetooth ? "control-toggle is-on" : "control-toggle"}
                            onClick={() => toggle("bluetooth")}
                            type="button"
                        >
                            <span className="control-icon"><Bluetooth aria-hidden="true" size={18} /></span>
                            <span><strong>Bluetooth</strong><small>{settings.bluetooth ? "On" : "Off"}</small></span>
                        </button>
                        <button
                            aria-pressed={settings.airdrop}
                            className={settings.airdrop ? "control-toggle is-on" : "control-toggle"}
                            onClick={() => toggle("airdrop")}
                            type="button"
                        >
                            <span className="control-icon"><Airplay aria-hidden="true" size={18} /></span>
                            <span><strong>AirDrop</strong><small>{settings.airdrop ? "On" : "Off"}</small></span>
                        </button>
                    </section>

                    <section aria-label="Media controls" className="control-media">
                        <div>
                            <p>NOW PLAYING</p>
                            <strong>{settings.isPlaying ? "Preview playing" : "Nothing playing"}</strong>
                        </div>
                        <button
                            aria-label={settings.isPlaying ? "Pause preview" : "Play preview"}
                            aria-pressed={settings.isPlaying}
                            className="media-play-button"
                            onClick={() => toggle("isPlaying")}
                            type="button"
                        >
                            {settings.isPlaying
                                ? <Pause aria-hidden="true" size={19} />
                                : <Play aria-hidden="true" size={19} />}
                        </button>
                    </section>
                </div>

                <div className="control-quick-actions">
                    {visibleControls.focus && (
                        <button
                            aria-pressed={settings.focus}
                            className={settings.focus ? "control-quick-tile is-on" : "control-quick-tile"}
                            onClick={() => toggle("focus")}
                            type="button"
                        >
                            <Moon aria-hidden="true" size={18} />
                            <span>{settings.focus ? "Focus On" : "Focus"}</span>
                        </button>
                    )}
                    {visibleControls.mirroring && (
                        <button
                            aria-pressed={settings.mirroring}
                            className={settings.mirroring ? "control-quick-tile is-on" : "control-quick-tile"}
                            onClick={() => toggle("mirroring")}
                            type="button"
                        >
                            <Airplay aria-hidden="true" size={18} />
                            <span>Screen Mirroring</span>
                        </button>
                    )}
                    {visibleControls.stageManager && (
                        <button
                            aria-pressed={settings.stageManager}
                            className={settings.stageManager ? "control-quick-tile is-on" : "control-quick-tile"}
                            onClick={() => toggle("stageManager")}
                            type="button"
                        >
                            <PanelsTopLeft aria-hidden="true" size={18} />
                            <span>Stage Manager</span>
                        </button>
                    )}
                </div>

                <label className="control-slider">
                    <span><Sun aria-hidden="true" size={16} /> Display</span>
                    <input
                        aria-label="Display brightness"
                        max="100"
                        min="0"
                        onChange={(event) => onChange("brightness", Number(event.target.value))}
                        type="range"
                        value={settings.brightness}
                    />
                    <output>{settings.brightness}%</output>
                </label>
                <label className="control-slider">
                    <span>
                        {settings.volume > 0
                            ? <Volume2 aria-hidden="true" size={16} />
                            : <VolumeX aria-hidden="true" size={16} />}
                        Sound
                    </span>
                    <input
                        aria-label="Sound volume"
                        max="100"
                        min="0"
                        onChange={(event) => onChange("volume", Number(event.target.value))}
                        type="range"
                        value={settings.volume}
                    />
                    <output>{settings.volume}%</output>
                </label>
            </section>
        </>
    );
};

export default ControlCenter;
