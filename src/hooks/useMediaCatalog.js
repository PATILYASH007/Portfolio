import { useEffect, useState } from "react";

const catalogUrl = import.meta.env.DEV ? "/__media-catalog" : "/media-catalog.json";
const eventsUrl = "/__media-catalog-events";
const emptyCatalog = { videos: [], photos: [] };
const updateEvent = "media-catalog:changed";

const isValidCatalog = (value) =>
    value &&
    Array.isArray(value.videos) &&
    Array.isArray(value.photos);

const useMediaCatalog = () => {
    const [catalog, setCatalog] = useState(emptyCatalog);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const applyCatalog = (nextCatalog) => {
            if (!isValidCatalog(nextCatalog)) {
                const catalogError = new Error("The media catalog response is invalid.");
                console.error("Unable to load the public media catalog.", catalogError);
                if (isMounted) setError("The media catalog could not be read.");
                return;
            }
            if (!isMounted) return;
            setCatalog(nextCatalog);
            setError("");
        };

        const loadCatalog = async () => {
            try {
                const response = await fetch(catalogUrl, { cache: "no-store" });
                if (!response.ok) {
                    throw new Error(`Media catalog request failed with status ${response.status}.`);
                }
                applyCatalog(await response.json());
            } catch (catalogError) {
                console.error("Unable to load the public media catalog.", catalogError);
                if (isMounted) setError("The media catalog could not be loaded. Check the media folders and refresh.");
            }
        };

        void loadCatalog();
        let eventStream;
        if (import.meta.env.DEV && typeof EventSource !== "undefined") {
            eventStream = new EventSource(eventsUrl);
            eventStream.addEventListener(updateEvent, (event) => {
                try {
                    applyCatalog(JSON.parse(event.data));
                } catch (catalogError) {
                    console.error("Unable to read a live media catalog update.", catalogError);
                    if (isMounted) setError("A live media catalog update could not be read.");
                }
            });
        }

        return () => {
            isMounted = false;
            if (eventStream) eventStream.close();
        };
    }, []);

    return { catalog, error };
};

export default useMediaCatalog;
