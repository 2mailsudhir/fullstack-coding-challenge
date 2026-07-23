import { FormEvent, useState } from 'react';
import styled from 'styled-components';
import { tokens } from '../styles/GlobalStyle';
import { HealthRecord, RecordFormValues, RecordType } from '../types/record';

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(16, 36, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 10;
`;

const Panel = styled.div`
  background: ${tokens.color.surface};
  border-radius: 14px;
  padding: 28px;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
`;

const Heading = styled.h2`
  font-size: 1.3rem;
  margin-bottom: 18px;
`;

const Field = styled.label`
  display: block;
  margin-bottom: 14px;
  font-size: 0.85rem;
  font-weight: 600;
  color: ${tokens.color.ink};
`;

const inputStyles = `
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 10px 12px;
  border: 1px solid ${tokens.color.border};
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 400;
  color: ${tokens.color.ink};
`;

const Input = styled.input`
  ${inputStyles}
`;

const TextArea = styled.textarea`
  ${inputStyles}
  resize: vertical;
  min-height: 80px;
`;

const Select = styled.select`
  ${inputStyles}
`;

const ErrorText = styled.p`
  color: ${tokens.color.danger};
  font-size: 0.85rem;
  margin: -8px 0 14px;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
`;

const Button = styled.button<{ $variant?: 'primary' | 'ghost' }>`
  padding: 10px 18px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
  border: 1px solid ${({ $variant }) => ($variant === 'primary' ? 'transparent' : tokens.color.border)};
  background: ${({ $variant }) => ($variant === 'primary' ? tokens.color.primary : 'transparent')};
  color: ${({ $variant }) => ($variant === 'primary' ? '#fff' : tokens.color.ink)};

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const emptyValues: RecordFormValues = {
  type: 'ambulance',
  title: '',
  description: '',
  location: '',
  imageUrl: '',
};

interface RecordFormProps {
  initialRecord?: HealthRecord | null;
  onCancel: () => void;
  onSubmit: (values: RecordFormValues) => Promise<void>;
}

export function RecordForm({ initialRecord, onCancel, onSubmit }: RecordFormProps) {
  const [values, setValues] = useState<RecordFormValues>(
    initialRecord
      ? {
          type: initialRecord.type,
          title: initialRecord.title,
          description: initialRecord.description,
          location: initialRecord.location,
          imageUrl: initialRecord.imageUrl ?? '',
        }
      : emptyValues,
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialRecord);

  function update<K extends keyof RecordFormValues>(key: K, value: RecordFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!values.title.trim() || !values.description.trim() || !values.location.trim()) {
      setError('Title, description and location are all required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ ...values, imageUrl: values.imageUrl?.trim() || undefined });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while saving.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Overlay
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <Panel role="dialog" aria-modal="true" aria-labelledby="record-form-title">
        <Heading id="record-form-title">{isEditing ? 'Edit record' : 'Add a record'}</Heading>

        <form onSubmit={handleSubmit} noValidate>
          <Field htmlFor="record-type">
            Type
            <Select
              id="record-type"
              value={values.type}
              onChange={(e) => update('type', e.target.value as RecordType)}
            >
              <option value="ambulance">Ambulance</option>
              <option value="doctor">Doctor</option>
            </Select>
          </Field>

          <Field htmlFor="record-title">
            Title
            <Input
              id="record-title"
              value={values.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Dr. Aisha Verma - General Physician"
              required
            />
          </Field>

          <Field htmlFor="record-description">
            Description
            <TextArea
              id="record-description"
              value={values.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="What should someone know before contacting them?"
              required
            />
          </Field>

          <Field htmlFor="record-location">
            Location
            <Input
              id="record-location"
              value={values.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="e.g. Connaught Place, New Delhi"
              required
            />
          </Field>

          <Field htmlFor="record-image">
            Image URL (optional)
            <Input
              id="record-image"
              value={values.imageUrl}
              onChange={(e) => update('imageUrl', e.target.value)}
              placeholder="https://..."
            />
          </Field>

          {error && <ErrorText role="alert">{error}</ErrorText>}

          <Actions>
            <Button type="button" onClick={onCancel} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" $variant="primary" disabled={submitting}>
              {submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add record'}
            </Button>
          </Actions>
        </form>
      </Panel>
    </Overlay>
  );
}
