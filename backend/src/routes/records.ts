import { Router, Request, Response } from 'express';
import { RecordStore } from '../store';
import { CreateRecordInput, RecordType, UpdateRecordInput } from '../types';

const VALID_TYPES: RecordType[] = ['ambulance', 'doctor'];

function isValidType(value: unknown): value is RecordType {
  return typeof value === 'string' && VALID_TYPES.includes(value as RecordType);
}

/**
 * Validates the required fields for creating a record.
 * Returns a list of human-readable error messages (empty = valid).
 */
function validateCreateInput(body: Partial<CreateRecordInput>): string[] {
  const errors: string[] = [];

  if (!isValidType(body.type)) {
    errors.push(`"type" must be one of: ${VALID_TYPES.join(', ')}`);
  }
  if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('"title" is required and must be a non-empty string');
  }
  if (!body.description || typeof body.description !== 'string' || !body.description.trim()) {
    errors.push('"description" is required and must be a non-empty string');
  }
  if (!body.location || typeof body.location !== 'string' || !body.location.trim()) {
    errors.push('"location" is required and must be a non-empty string');
  }
  if (body.imageUrl !== undefined && typeof body.imageUrl !== 'string') {
    errors.push('"imageUrl" must be a string when provided');
  }

  return errors;
}

function validateUpdateInput(body: Partial<UpdateRecordInput>): string[] {
  const errors: string[] = [];

  if (body.type !== undefined && !isValidType(body.type)) {
    errors.push(`"type" must be one of: ${VALID_TYPES.join(', ')}`);
  }
  if (body.title !== undefined && (typeof body.title !== 'string' || !body.title.trim())) {
    errors.push('"title" must be a non-empty string');
  }
  if (
    body.description !== undefined &&
    (typeof body.description !== 'string' || !body.description.trim())
  ) {
    errors.push('"description" must be a non-empty string');
  }
  if (
    body.location !== undefined &&
    (typeof body.location !== 'string' || !body.location.trim())
  ) {
    errors.push('"location" must be a non-empty string');
  }
  if (body.imageUrl !== undefined && typeof body.imageUrl !== 'string') {
    errors.push('"imageUrl" must be a string when provided');
  }

  return errors;
}

/**
 * Builds the /api/records router. Accepting the store as a parameter
 * (instead of importing the singleton directly) keeps the router
 * testable in isolation with a fresh store per test.
 */
export function createRecordsRouter(store: RecordStore): Router {
  const router = Router();

  // GET /api/records?page=1&limit=10&type=ambulance&search=foo
  router.get('/', (req: Request, res: Response) => {
    const { page, limit, type, search } = req.query;

    if (type !== undefined && !isValidType(type)) {
      return res.status(400).json({ error: `"type" must be one of: ${VALID_TYPES.join(', ')}` });
    }

    const result = store.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      type: type as RecordType | undefined,
      search: typeof search === 'string' ? search : undefined,
    });

    return res.json(result);
  });

  // GET /api/records/:id
  router.get('/:id', (req: Request, res: Response) => {
    const record = store.getById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.json(record);
  });

  // POST /api/records
  router.post('/', (req: Request, res: Response) => {
    const errors = validateCreateInput(req.body ?? {});
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const record = store.create(req.body as CreateRecordInput);
    return res.status(201).json(record);
  });

  // PUT /api/records/:id
  router.put('/:id', (req: Request, res: Response) => {
    const errors = validateUpdateInput(req.body ?? {});
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const updated = store.update(req.params.id, req.body as UpdateRecordInput);
    if (!updated) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.json(updated);
  });

  // DELETE /api/records/:id
  router.delete('/:id', (req: Request, res: Response) => {
    const deleted = store.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.status(204).send();
  });

  return router;
}
