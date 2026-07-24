import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { createRecordsRouter } from './routes/records';
import { RecordStore } from './store';

/**
 * Creates an Express application wired to the given store.
 * Kept separate from server.ts (which calls `.listen`) so integration
 * tests can exercise the app with supertest without opening a real port,
 * and so each test can use its own isolated RecordStore instance.
 */
export function createApp(store: RecordStore = new RecordStore()): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/records', createRecordsRouter(store));

  // 404 handler for unmatched routes
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Centralised error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    // express.json() rejects unparsable bodies with a SyntaxError before a
    // route handler ever runs; that's a client mistake, not a server fault.
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      return res.status(400).json({ error: 'Malformed JSON in request body' });
    }

    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
