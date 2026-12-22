import { useRef, useState } from "react";
import {
    Film,
    ArrowDownAZ,
    ListVideo,
    Maximize,
    Pause,
    Play,
    Repeat,
    Shuffle,
    SkipBack,
    SkipForward,
    Volume2,
    VolumeX,
    X,
} from "lucide-react";
import useMediaCatalog from "../hooks/useMediaCatalog.js";

const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
};

const VideoPlayer = () => {
    const { catalog, error } = useMediaCatalog();
    const videoRef = useRef(null);
    const stageRef = useRef(null);
    const playlistSwipeStart = useRef(null);
    const [activeVideoId, setActiveVideoId] = useState("");
    const [playlistOpen, setPlaylistOpen] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isRepeating, setIsRepeating] = useState(false);
    const [isShuffled, setIsShuffled] = useState(false);
    const [sortByTitle, setSortByTitle] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [playbackError, setPlaybackError] = useState("");
    const videos = catalog.videos;
    const activeVideo = videos.find((video) => video.id === activeVideoId) || videos[0] || null;
    const playlistVideos = sortByTitle
        ? [...videos].sort((first, second) => first.title.localeCompare(second.title))
        : videos;

    const selectAdjacentVideo = (direction) => {
        if (playlistVideos.length < 2 || !activeVideo) return;
        if (isShuffled && direction > 0) {
            const choices = playlistVideos.filter((video) => video.id !== activeVideo.id);
            setActiveVideoId(choices[Math.floor(Math.random() * choices.length)].id);
            return;
        }
        const index = playlistVideos.findIndex((video) => video.id === activeVideo.id);
        const nextIndex = (index + direction + playlistVideos.length) % playlistVideos.length;
        setActiveVideoId(playlistVideos[nextIndex].id);
    };

    const startPlaylistSwipe = (event) => {
        playlistSwipeStart.current = { pointerId: event.pointerId, x: event.clientX };
    };

    const endPlaylistSwipe = (event) => {
        if (playlistSwipeStart.current?.pointerId !== event.pointerId) return;
        const distance = event.clientX - playlistSwipeStart.current.x;
        playlistSwipeStart.current = null;
        if (distance < -64) setPlaylistOpen(true);
        if (distance > 64) setPlaylistOpen(false);
    };

    const togglePlayback = async () => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) {
            try {
                await video.play();
                setPlaybackError("");
            } catch (playError) {
                console.error("Unable to play this video.", playError);
                setPlaybackError("This video could not be played in your browser.");
            }
        } else {
            video.pause();
        }
    };

    const skip = (seconds) => {
        if (videoRef.current) videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime + seconds);
    };

    const toggleFullscreen = async () => {
        const stage = stageRef.current;
        if (!stage) return;
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await stage.requestFullscreen();
        } catch (fullscreenError) {
            console.error("Unable to enter fullscreen video playback.", fullscreenError);
            setPlaybackError("Fullscreen is unavailable in this browser.");
        }
    };

    return (
        <div className={`video-player-app${playlistOpen ? " playlist-open" : ""}`}>
            <section aria-label={activeVideo?.title || "Video player"} className="video-player-stage" ref={stageRef}>
                <header className="video-player-topbar">
                    <div className="video-player-title">
                        <Film aria-hidden="true" size={16} />
                        <span>{activeVideo?.title || "Videos"}</span>
                    </div>
                    <button
                        aria-expanded={playlistOpen}
                        aria-label={playlistOpen ? "Close playlist" : "Open playlist"}
                        className="video-player-icon-button"
                        onClick={() => setPlaylistOpen((open) => !open)}
                        type="button"
                    >
                        <ListVideo aria-hidden="true" size={17} />
                    </button>
                </header>
                {activeVideo ? (
                    <>
                        <div
                            className="video-player-screen"
                            onPointerCancel={() => { playlistSwipeStart.current = null; }}
                            onPointerDown={startPlaylistSwipe}
                            onPointerUp={endPlaylistSwipe}
                        >
                            <video
                                aria-label={activeVideo.title}
                                key={activeVideo.src}
                                loop={isRepeating}
                                muted={isMuted}
                                onLoadStart={() => {
                                    setCurrentTime(0);
                                    setDuration(0);
                                    setIsPlaying(false);
                                    setPlaybackError("");
                                }}
                                onDurationChange={(event) => setDuration(event.currentTarget.duration || 0)}
                                onEnded={() => setIsPlaying(false)}
                                onError={() => {
                                    setIsPlaying(false);
                                    setPlaybackError("This video format could not be decoded by your browser.");
                                }}
                                onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
                                onPause={() => setIsPlaying(false)}
                                onPlay={() => setIsPlaying(true)}
                                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                                playsInline
                                preload="metadata"
                                ref={videoRef}
                            >
                                <source src={activeVideo.src} type={activeVideo.type} />
                                Your browser does not support HTML video playback.
                            </video>
                            {!isPlaying && (
                                <button
                                    aria-label="Play video"
                                    className="video-player-center-play"
                                    onClick={togglePlayback}
                                    type="button"
                                >
                                    <Play aria-hidden="true" fill="currentColor" size={26} />
                                </button>
                            )}
                            {playbackError && <p className="video-playback-error" role="status">{playbackError}</p>}
                        </div>
                        <div className="video-player-controls">
                            <div className="video-player-seek-row">
                                <span>{formatTime(currentTime)}</span>
                                <input
                                    aria-label="Video position"
                                    max={Math.max(duration, 1)}
                                    min="0"
                                    onChange={(event) => {
                                        const nextTime = Number(event.target.value);
                                        if (videoRef.current) videoRef.current.currentTime = nextTime;
                                        setCurrentTime(nextTime);
                                    }}
                                    type="range"
                                    value={Math.min(currentTime, Math.max(duration, 1))}
                                />
                                <span>{formatTime(duration)}</span>
                            </div>
                            <div className="video-player-control-row">
                                <div className="video-player-control-group">
                                    <button
                                        aria-label={isMuted ? "Unmute video" : "Mute video"}
                                        className="video-player-icon-button"
                                        onClick={() => setIsMuted((muted) => !muted)}
                                        type="button"
                                    >
                                        {isMuted ? <VolumeX aria-hidden="true" size={17} /> : <Volume2 aria-hidden="true" size={17} />}
                                    </button>
                                    <button
                                        aria-label="Go back 10 seconds"
                                        className="video-player-icon-button"
                                        onClick={() => skip(-10)}
                                        type="button"
                                    >
                                        <SkipBack aria-hidden="true" size={17} />
                                        <span>10</span>
                                    </button>
                                </div>
                                <div className="video-player-control-group">
                                    <button
                                        aria-label="Previous video"
                                        className="video-player-icon-button"
                                        disabled={videos.length < 2}
                                        onClick={() => selectAdjacentVideo(-1)}
                                        type="button"
                                    >
                                        <SkipBack aria-hidden="true" size={16} />
                                    </button>
                                    <button
                                        aria-label={isPlaying ? "Pause video" : "Play video"}
                                        className="video-player-play-button"
                                        onClick={togglePlayback}
                                        type="button"
                                    >
                                        {isPlaying ? <Pause aria-hidden="true" fill="currentColor" size={17} /> : <Play aria-hidden="true" fill="currentColor" size={17} />}
                                    </button>
                                    <button
                                        aria-label="Next video"
                                        className="video-player-icon-button"
                                        disabled={videos.length < 2}
                                        onClick={() => selectAdjacentVideo(1)}
                                        type="button"
                                    >
                                        <SkipForward aria-hidden="true" size={16} />
                                    </button>
                                </div>
                                <div className="video-player-control-group">
                                    <button
                                        aria-label={isRepeating ? "Turn repeat off" : "Repeat video"}
                                        aria-pressed={isRepeating}
                                        className={`video-player-icon-button${isRepeating ? " selected" : ""}`}
                                        onClick={() => setIsRepeating((repeating) => !repeating)}
                                        type="button"
                                    >
                                        <Repeat aria-hidden="true" size={16} />
                                    </button>
                                    <button aria-label="Fullscreen" className="video-player-icon-button" onClick={toggleFullscreen} type="button">
                                        <Maximize aria-hidden="true" size={16} />
                                    </button>
                                </div>
                            </div>
                            <p className="video-player-caption">{activeVideo.title}</p>
                        </div>
                    </>
                ) : (
                    <div className="video-player-empty">
                        <Film aria-hidden="true" size={28} />
                        <strong>Your video library is empty</strong>
                        <span>Add a supported video file to <code>public/vedio</code> to get started.</span>
                    </div>
                )}
                {!playlistOpen && (
                    <button
                        aria-label="Open playlist"
                        className="video-playlist-reopen"
                        onClick={() => setPlaylistOpen(true)}
                        type="button"
                    >
                        <ListVideo aria-hidden="true" size={16} />
                        <span>Playlist</span>
                    </button>
                )}
            </section>
            <aside aria-label="Video playlist" aria-hidden={!playlistOpen} className="video-playlist" inert={!playlistOpen}>
                <div className="video-playlist-heading">
                    <div>
                        <strong>Playlist</strong>
                        <span>Now Playing · {videos.length} {videos.length === 1 ? "video" : "videos"}</span>
                    </div>
                    <button aria-label="Close playlist" className="video-player-icon-button" onClick={() => setPlaylistOpen(false)} type="button">
                        <X aria-hidden="true" size={16} />
                    </button>
                </div>
                <div aria-label="Playlist actions" className="video-playlist-actions">
                    <button aria-pressed={isShuffled} onClick={() => setIsShuffled((shuffled) => !shuffled)} type="button">
                        <Shuffle aria-hidden="true" size={14} />Shuffle
                    </button>
                    <button aria-pressed={isRepeating} onClick={() => setIsRepeating((repeating) => !repeating)} type="button">
                        <Repeat aria-hidden="true" size={14} />Repeat
                    </button>
                    <button aria-pressed={sortByTitle} onClick={() => setSortByTitle((sorted) => !sorted)} type="button">
                        <ArrowDownAZ aria-hidden="true" size={14} />Sort
                    </button>
                </div>
                <div className="video-playlist-items">
                    {playlistVideos.map((video, index) => (
                        <button
                            aria-current={activeVideo?.id === video.id ? "true" : undefined}
                            className={activeVideo?.id === video.id ? "video-playlist-item active" : "video-playlist-item"}
                            key={video.id}
                            onClick={() => setActiveVideoId(video.id)}
                            title={video.title}
                            type="button"
                        >
                            <span className="video-library-thumbnail"><Film aria-hidden="true" size={16} /></span>
                            <span className="video-playlist-item-title">{video.title}</span>
                            <span className="video-playlist-index">{index + 1}</span>
                        </button>
                    ))}
                    {videos.length === 0 && (
                        <p className="video-library-empty">No videos found. Add MP4, WebM, or Ogg files to <code>public/vedio</code>.</p>
                    )}
                </div>
                {error && <p className="video-library-error" role="status">{error}</p>}
                <p className="video-playlist-note">Add videos to <code>public/vedio</code>. The playlist updates automatically while developing.</p>
            </aside>
        </div>
    );
};

export default VideoPlayer;
