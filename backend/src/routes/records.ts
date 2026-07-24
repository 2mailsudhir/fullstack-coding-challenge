import { Router, Request, Response } from 'express';
import { RecordStore } from '../store';
import { CreateRecordInput, RecordType, UpdateRecordInput } from '../types';

const VALID_TYPES: RecordType[] = ['ambulance', 'doctor'];

// Only these fields may ever be written by a client. Anything else in the
// request body (e.g. "id", "createdAt", "updatedAt") is silently dropped
// rather than being spread onto the stored record.
const UPDATABLE_FIELDS = ['type', 'title', 'description', 'location', 'imageUrl'] as const;

function isValidType(value: unknown): value is RecordType {
  return typeof value === 'string' && VALID_TYPES.includes(value as RecordType);
}

/** Strips any field not in UPDATABLE_FIELDS out of an arbitrary request body. */
function pickUpdatableFields(body: Record<string, unknown>): Partial<UpdateRecordInput> {
  const picked: Partial<UpdateRecordInput> = {};
  for (const field of UPDATABLE_FIELDS) {
    if (body[field] !== undefined) {
      (picked as Record<string, unknown>)[field] = body[field];
    }
  }
  return picked;
}

/**
 * Parses a query-string pagination param (page/limit).
 * Returns `undefined` when the param wasn't supplied, the parsed positive
 * integer when valid, or `null` when supplied but invalid.
 */
function parsePositiveIntParam(value: unknown): number | undefined | null {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.trim() === '') return null;
  if (!/^\d+$/.test(value.trim())) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return null;
  return n;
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

    const parsedPage = parsePositiveIntParam(page);
    if (parsedPage === null) {
      return res.status(400).json({ error: '"page" must be a positive integer' });
    }

    const parsedLimit = parsePositiveIntParam(limit);
    if (parsedLimit === null) {
      return res.status(400).json({ error: '"limit" must be a positive integer' });
    }

    const result = store.list({
      page: parsedPage,
      limit: parsedLimit,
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
    // Drop anything that isn't an updatable field (e.g. "id", "createdAt")
    // before validating or persisting, so clients can never overwrite them.
    const updateInput = pickUpdatableFields(req.body ?? {});

    if (Object.keys(updateInput).length === 0) {
      return res
        .status(400)
        .json({ error: 'Request body must include at least one field to update' });
    }

    const errors = validateUpdateInput(updateInput);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const updated = store.update(req.params.id, updateInput);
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
