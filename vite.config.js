import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite";
import { readdirSync, statSync, watch } from "node:fs";
import { basename, dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "url";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const mediaCollections = [
  {
    key: "videos",
    directory: resolve(projectRoot, "public/vedio"),
    publicPath: "/vedio/",
    extensions: new Map([
      [".mp4", "video/mp4"],
      [".m4v", "video/mp4"],
      [".mov", "video/quicktime"],
      [".webm", "video/webm"],
      [".ogv", "video/ogg"],
      [".ogg", "video/ogg"],
    ]),
  },
  {
    key: "photos",
    directory: resolve(projectRoot, "public/photos"),
    publicPath: "/photos/",
    extensions: new Map([
      [".jpg", "image/jpeg"],
      [".jpeg", "image/jpeg"],
      [".png", "image/png"],
      [".webp", "image/webp"],
      [".gif", "image/gif"],
      [".avif", "image/avif"],
      [".bmp", "image/bmp"],
      [".svg", "image/svg+xml"],
    ]),
  },
];

const createMediaCatalog = () => Object.fromEntries(
  mediaCollections.map((collection) => [
    collection.key,
    readdirSync(collection.directory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && collection.extensions.has(extname(entry.name).toLowerCase()))
      .map((entry) => ({
        entry,
        modifiedAt: statSync(resolve(collection.directory, entry.name)).mtimeMs,
      }))
      .sort((first, second) =>
        second.modifiedAt - first.modifiedAt ||
        first.entry.name.localeCompare(second.entry.name, undefined, { numeric: true, sensitivity: "base" }),
      )
      .map(({ entry }) => entry)
      .map((entry) => {
        const extension = extname(entry.name).toLowerCase();
        const title = basename(entry.name, extname(entry.name)).replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
        return {
          id: `${collection.key}:${entry.name}`,
          title,
          src: `${collection.publicPath}${encodeURIComponent(entry.name)}`,
          type: collection.extensions.get(extension),
        };
      }),
  ]),
);

const mediaCatalogPlugin = () => ({
  name: "public-media-catalog",
  configureServer(server) {
    const eventClients = new Set();

    server.middlewares.use("/__media-catalog", (request, response, next) => {
      if (request.method !== "GET") return next();
      response.statusCode = 200;
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.setHeader("Cache-Control", "no-store");
      response.end(JSON.stringify(createMediaCatalog()));
    });

    server.middlewares.use("/__media-catalog-events", (request, response, next) => {
      if (request.method !== "GET") return next();
      response.writeHead(200, {
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Content-Type": "text/event-stream",
        "X-Accel-Buffering": "no",
      });
      response.write(": connected\n\n");
      eventClients.add(response);
      response.on("close", () => eventClients.delete(response));
      response.on("error", (error) => {
        eventClients.delete(response);
        server.config.logger.error(`Media update stream failed: ${error.message}`);
      });
    });

    let updateTimer;
    const publishCatalog = () => {
      clearTimeout(updateTimer);
      updateTimer = setTimeout(() => {
        const event = `event: media-catalog:changed\ndata: ${JSON.stringify(createMediaCatalog())}\n\n`;
        for (const client of eventClients) client.write(event);
      }, 100);
    };
    const mediaWatchers = mediaCollections.map((collection) => {
      const watcher = watch(collection.directory, { persistent: true }, publishCatalog);
      watcher.on("error", (error) => {
        server.config.logger.error(`Unable to watch ${collection.directory}: ${error.message}`);
      });
      return watcher;
    });

    const closeMediaResources = () => {
      clearTimeout(updateTimer);
      for (const watcher of mediaWatchers) watcher.close();
      for (const client of eventClients) client.end();
      eventClients.clear();
    };
    if (server.httpServer) server.httpServer.once("close", closeMediaResources);
  },
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "media-catalog.json",
      source: JSON.stringify(createMediaCatalog(), null, 2),
    });
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), mediaCatalogPlugin()],
  resolve: {
    alias: {
      "#components": resolve(projectRoot, 'src/components'),
      "#constants": resolve(projectRoot, 'src/constants'),
      "#store": resolve(projectRoot, 'src/store'),
      "#hoc": resolve(projectRoot, 'src/hoc'),
      "#windows": resolve(projectRoot, 'src/windows'),
    }
  }
})
