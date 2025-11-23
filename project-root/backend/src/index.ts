import { createServer } from "./infra/http/server";

/**
 * Application entry point.
 * Creates the configured Express application and starts listening on the
 * configured port. Exits the process on fatal errors.
 */
function start() {
  const port = process.env.PORT ? Number(process.env.PORT) : 3000;

  try {
    const app = createServer();
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on port ${port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Fatal error while starting server:", err);
    process.exit(1);
  }
}

start();

export {};
// Entry point

export {};
