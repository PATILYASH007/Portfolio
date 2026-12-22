import { createElement, useState } from "react";
import {
    Bluetooth,
    CircleUserRound,
    Focus,
    Image as ImageIcon,
    Monitor,
    Moon,
    Palette,
    Settings,
    Volume2,
    Wifi,
} from "lucide-react";

const sections = [
    { id: "General", icon: Settings },
    { id: "Wi-Fi", icon: Wifi },
    { id: "Bluetooth", icon: Bluetooth },
    { id: "Appearance", icon: Palette },
    { id: "Wallpaper", icon: ImageIcon },
    { id: "Display", icon: Monitor },
    { id: "Sound", icon: Volume2 },
    { id: "Focus", icon: Moon },
    { id: "Desktop & Dock", icon: Monitor },
    { id: "About", icon: CircleUserRound },
];

const SystemSettings = ({ onChange, settings, wallpaperOptions }) => {
    const [activeSection, setActiveSection] = useState("General");

    return (
        <div className="system-settings">
            <aside aria-label="Settings categories" className="settings-sidebar">
                <p className="settings-sidebar-title">SYSTEM SETTINGS</p>
                {sections.map(({ id, icon: Icon }) => (
                    <button
                        aria-current={activeSection === id ? "page" : undefined}
                        className={activeSection === id ? "settings-nav-item active" : "settings-nav-item"}
                        key={id}
                        onClick={() => setActiveSection(id)}
                        type="button"
                    >
                        {createElement(Icon, { "aria-hidden": true, size: 16 })}
                        {id}
                    </button>
                ))}
            </aside>

            <section aria-label={`${activeSection} settings`} className="settings-detail">
                <p className="window-eyebrow">SYSTEM SETTINGS</p>
                <h2>{activeSection}</h2>

                {activeSection === "General" && (
                    <>
                        <div className="settings-summary-card">
                            <span className="settings-device-icon"><Settings aria-hidden="true" size={26} /></span>
                            <div>
                                <strong>Yash’s Portfolio</strong>
                                <span>macOS-inspired interactive desktop</span>
                            </div>
                        </div>
                        <label className="settings-row">
                            <span><strong>Appearance</strong><small>Choose the desktop color theme</small></span>
                            <select
                                aria-label="System appearance"
                                onChange={(event) => onChange("appearance", event.target.value)}
                                value={settings.appearance}
                            >
                                <option value="light">Light</option>
                                <option value="dark">Dark</option>
                            </select>
                        </label>
                        <p className="settings-note">Changes are applied immediately to this portfolio session.</p>
                    </>
                )}

                {activeSection === "Wi-Fi" && (
                    <>
                        <div className="settings-summary-card">
                            <span className="settings-device-icon"><Wifi aria-hidden="true" size={24} /></span>
                            <div>
                                <strong>{settings.wifi ? "Wi-Fi is on" : "Wi-Fi is off"}</strong>
                                <span>This toggle controls the portfolio’s network status display.</span>
                            </div>
                        </div>
                        <label className="settings-row">
                            <span><strong>Wi-Fi</strong><small>Show the connected state in the menu bar</small></span>
                            <input
                                aria-label="Wi-Fi"
                                checked={settings.wifi}
                                onChange={(event) => onChange("wifi", event.target.checked)}
                                type="checkbox"
                            />
                        </label>
                        <label className="settings-row">
                            <span><strong>AirDrop</strong><small>Toggle the simulated AirDrop control</small></span>
                            <input
                                aria-label="AirDrop"
                                checked={settings.airdrop}
                                onChange={(event) => onChange("airdrop", event.target.checked)}
                                type="checkbox"
                            />
                        </label>
                    </>
                )}

                {activeSection === "Bluetooth" && (
                    <>
                        <div className="settings-summary-card">
                            <span className="settings-device-icon"><Bluetooth aria-hidden="true" size={24} /></span>
                            <div>
                                <strong>{settings.bluetooth ? "Bluetooth is on" : "Bluetooth is off"}</strong>
                                <span>Bluetooth controls are simulated for this portfolio.</span>
                            </div>
                        </div>
                        <label className="settings-row">
                            <span><strong>Bluetooth</strong><small>Toggle Bluetooth in Control Center</small></span>
                            <input
                                aria-label="Bluetooth"
                                checked={settings.bluetooth}
                                onChange={(event) => onChange("bluetooth", event.target.checked)}
                                type="checkbox"
                            />
                        </label>
                    </>
                )}

                {activeSection === "Appearance" && (
                    <>
                        <div className="settings-theme-options">
                            {[
                                { id: "light", label: "Light", icon: <Palette aria-hidden="true" size={24} /> },
                                { id: "dark", label: "Dark", icon: <Moon aria-hidden="true" size={24} /> },
                            ].map((theme) => (
                                <button
                                    aria-pressed={settings.appearance === theme.id}
                                    className={settings.appearance === theme.id ? "settings-theme-option active" : "settings-theme-option"}
                                    key={theme.id}
                                    onClick={() => onChange("appearance", theme.id)}
                                    type="button"
                                >
                                    <span className={`settings-theme-preview ${theme.id}`}>{theme.icon}</span>
                                    {theme.label}
                                </button>
                            ))}
                        </div>
                        <label className="settings-row settings-glass-toggle">
                            <span><strong>Liquid Glass</strong><small>Use translucent, blurred materials across the desktop</small></span>
                            <input
                                aria-label="Liquid Glass"
                                checked={settings.glassEffect}
                                onChange={(event) => onChange("glassEffect", event.target.checked)}
                                type="checkbox"
                            />
                        </label>
                    </>
                )}

                {activeSection === "Wallpaper" && (
                    <div aria-label="Desktop wallpaper choices" className="settings-wallpapers">
                        {wallpaperOptions.map((wallpaper) => (
                            <button
                                aria-pressed={settings.wallpaper === wallpaper.id}
                                className={settings.wallpaper === wallpaper.id ? "settings-wallpaper-option active" : "settings-wallpaper-option"}
                                key={wallpaper.id}
                                onClick={() => onChange("wallpaper", wallpaper.id)}
                                type="button"
                            >
                                <span
                                    aria-hidden="true"
                                    className="settings-wallpaper-preview"
                                    style={{ backgroundImage: wallpaper.background }}
                                />
                                <span>{wallpaper.name}</span>
                            </button>
                        ))}
                    </div>
                )}

                {activeSection === "Display" && (
                    <label className="settings-range-card">
                        <span><Monitor aria-hidden="true" size={19} /><strong>Brightness</strong></span>
                        <input
                            aria-label="Display brightness"
                            max="100"
                            min="0"
                            onChange={(event) => onChange("brightness", Number(event.target.value))}
                            type="range"
                            value={settings.brightness}
                        />
                        <output>{settings.brightness}%</output>
                        <small>Adjusts the simulated screen brightness across the desktop and open windows.</small>
                    </label>
                )}

                {activeSection === "Sound" && (
                    <label className="settings-range-card">
                        <span><Volume2 aria-hidden="true" size={19} /><strong>Portfolio sound level</strong></span>
                        <input
                            aria-label="Sound volume"
                            max="100"
                            min="0"
                            onChange={(event) => onChange("volume", Number(event.target.value))}
                            type="range"
                            value={settings.volume}
                        />
                        <output>{settings.volume}%</output>
                        <small>This controls the portfolio’s simulated sound setting, not your device volume.</small>
                    </label>
                )}

                {activeSection === "Focus" && (
                    <label className="settings-row">
                        <span><strong>Focus</strong><small>{settings.focus ? "Focus is enabled" : "Silence simulated notifications"}</small></span>
                        <input
                            aria-label="Focus"
                            checked={settings.focus}
                            onChange={(event) => onChange("focus", event.target.checked)}
                            type="checkbox"
                        />
                    </label>
                )}

                {activeSection === "Desktop & Dock" && (
                    <div className="desktop-dock-settings">
                        <section aria-label="Dock settings" className="settings-preference-group">
                            <h3>Dock</h3>
                            <label className="settings-row settings-slider-row">
                                <span><strong>Size</strong><small>Adjust the size of Dock icons</small></span>
                                <input
                                    aria-label="Dock size"
                                    max="76"
                                    min="40"
                                    onChange={(event) => onChange("dockSize", Number(event.target.value))}
                                    type="range"
                                    value={settings.dockSize}
                                />
                                <output>{settings.dockSize}px</output>
                            </label>
                            <label className="settings-row settings-slider-row">
                                <span><strong>Magnification</strong><small>Scale nearby icons as the pointer moves across the Dock</small></span>
                                <input
                                    aria-label="Dock magnification"
                                    max="1.5"
                                    min="1"
                                    onChange={(event) => onChange("magnificationScale", Number(event.target.value))}
                                    step="0.05"
                                    type="range"
                                    value={settings.magnificationScale}
                                />
                                <output>{settings.magnification ? `${settings.magnificationScale.toFixed(2)}×` : "Off"}</output>
                            </label>
                            <label className="settings-row">
                                <span><strong>Dock magnification</strong><small>Animate icons near the pointer</small></span>
                                <input
                                    aria-label="Dock magnification enabled"
                                    checked={settings.magnification}
                                    onChange={(event) => onChange("magnification", event.target.checked)}
                                    type="checkbox"
                                />
                            </label>
                            <label className="settings-row">
                                <span><strong>Dock position on screen</strong></span>
                                <select
                                    aria-label="Dock position"
                                    onChange={(event) => onChange("dockPosition", event.target.value)}
                                    value={settings.dockPosition}
                                >
                                    <option value="bottom">Bottom</option>
                                    <option value="left">Left</option>
                                    <option value="right">Right</option>
                                    <option value="top">Top</option>
                                </select>
                            </label>
                            <label className="settings-row">
                                <span>
                                    <strong>Automatically hide and show the Dock</strong>
                                    <small>Hide the Dock when idle; move the pointer to the Dock edge to reveal it.</small>
                                </span>
                                <input
                                    aria-label="Automatically hide and show the Dock"
                                    checked={settings.autoHideDock}
                                    onChange={(event) => onChange("autoHideDock", event.target.checked)}
                                    type="checkbox"
                                />
                            </label>
                            <label className="settings-row">
                                <span><strong>Minimised window animation</strong></span>
                                <select
                                    aria-label="Minimised window animation"
                                    onChange={(event) => onChange("minimizeAnimation", event.target.value)}
                                    value={settings.minimizeAnimation}
                                >
                                    <option value="genie">Genie Effect</option>
                                    <option value="scale">Scale Effect</option>
                                </select>
                            </label>
                            <label className="settings-row">
                                <span><strong>Window title bar double-click action</strong></span>
                                <select
                                    aria-label="Window title bar double-click action"
                                    onChange={(event) => onChange("titleBarDoubleClick", event.target.value)}
                                    value={settings.titleBarDoubleClick}
                                >
                                    <option value="zoom">Zoom</option>
                                    <option value="minimize">Minimize</option>
                                    <option value="none">Do Nothing</option>
                                </select>
                            </label>
                            {[
                                ["minimizeIntoAppIcon", "Minimise windows into application icon", "Keep a minimised window grouped under its app in the Dock."],
                                ["animateOpeningApps", "Animate opening applications", "Use the Dock launch and window-opening animations."],
                                ["showAppIndicators", "Show indicators for open applications", "Show a dot under running apps in the Dock."],
                                ["showRecentApps", "Show suggested and recent apps in Dock", "Keep recently opened apps available after their windows close."],
                            ].map(([key, title, description]) => (
                                <label className="settings-row" key={key}>
                                    <span><strong>{title}</strong><small>{description}</small></span>
                                    <input
                                        aria-label={title}
                                        checked={settings[key]}
                                        onChange={(event) => onChange(key, event.target.checked)}
                                        type="checkbox"
                                    />
                                </label>
                            ))}
                        </section>
                    </div>
                )}

                {activeSection === "About" && (
                    <div className="settings-summary-card about-settings-card">
                        <span className="settings-device-icon"><Focus aria-hidden="true" size={24} /></span>
                        <div>
                            <strong>Yash Dargonda Patil</strong>
                            <span>Software Engineer · Interactive Portfolio</span>
                            <span>Built with React and Vite</span>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
};

export default SystemSettings;
