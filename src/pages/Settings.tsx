import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/FormControls';
import { DataNotice } from '@/components/DataNotice';
import { FIELD_TYPES, sortFields } from '@/lib/custom-fields';
import { useTable } from '@/lib/data';
import { TEXT } from '@/config/text';
import type { TicketField } from '@/types';

const text = TEXT.settings;

type Draft = { label: string; field_type: TicketField['field_type']; options: string };
const emptyDraft: Draft = { label: '', field_type: 'text', options: '' };

/**
 * Settings: the custom ticket fields. Fields added here appear on the ticket forms and on every
 * ticket page; their values are stored on the ticket (tickets.custom_fields).
 */
export function Settings() {
  const fields = useTable<TicketField>('ticket_fields');
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sorted = sortFields(fields.rows);

  const toRow = (d: Draft) => ({
    label: d.label.trim(),
    field_type: d.field_type,
    options:
      d.field_type === 'select'
        ? d.options
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : null,
  });

  const resetForm = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setError(null);
  };

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!draft.label.trim()) return setError(text.needName);
    if (draft.field_type === 'select' && !toRow(draft).options?.length) return setError(text.needChoices);
    try {
      if (editingId) {
        await fields.update(editingId, toRow(draft));
      } else {
        const position = Math.max(0, ...fields.rows.map((f) => f.position ?? 0)) + 1;
        await fields.create({ ...toRow(draft), position });
      }
      resetForm();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  const edit = (field: TicketField) => {
    setEditingId(field.id);
    setDraft({ label: field.label, field_type: field.field_type, options: (field.options || []).join(', ') });
  };

  const remove = async (field: TicketField) => {
    if (!confirm(text.confirmDelete(field.label))) return;
    await fields.remove(field.id);
    if (editingId === field.id) resetForm();
  };

  /** Swap a field's position with its neighbour above (-1) or below (1). */
  const move = async (index: number, direction: -1 | 1) => {
    const a = sorted[index];
    const b = sorted[index + direction];
    if (!a || !b) return;
    await Promise.all([
      fields.update(a.id, { position: b.position ?? index + direction }),
      fields.update(b.id, { position: a.position ?? index }),
    ]);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <DataNotice error={fields.error} />
        <h1 className="text-2xl font-heading">{text.title}</h1>

        <Card>
          <CardHeader>
            <CardTitle>{text.fieldsTitle}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{text.fieldsIntro}</p>
          </CardHeader>
          <CardContent>
            {sorted.length === 0 && !fields.loading && <p className="text-sm text-muted-foreground">{text.noFields}</p>}
            <div className="space-y-2">
              {sorted.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-center justify-between bg-muted/60 rounded-lg px-4 py-3 border border-border"
                >
                  <div className="min-w-0">
                    <div className="font-medium">{field.label}</div>
                    <div className="text-sm text-muted-foreground">
                      {FIELD_TYPES.find((t) => t.value === field.field_type)?.label}
                      {field.field_type === 'select' && field.options?.length ? `: ${field.options.join(', ')}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 shrink-0">
                    <Button variant="secondary" size="sm" title={text.moveUp} disabled={index === 0} onClick={() => move(index, -1)}>
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      title={text.moveDown}
                      disabled={index === sorted.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                    <Button variant="secondary" size="sm" title={text.edit} onClick={() => edit(field)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="secondary" size="sm" title={text.delete} onClick={() => remove(field)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={save} className="mt-6 pt-6 border-t border-border space-y-4">
              <h4 className="font-medium">{editingId ? text.editTitle : text.addTitle}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label={text.fieldName}>
                  <Input
                    value={draft.label}
                    onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                    placeholder={text.fieldNameHint}
                  />
                </Field>
                <Field label={text.type}>
                  <Select
                    value={draft.field_type}
                    onChange={(e) => setDraft({ ...draft, field_type: e.target.value as Draft['field_type'] })}
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              {draft.field_type === 'select' && (
                <Field label={text.choices}>
                  <Input
                    value={draft.options}
                    onChange={(e) => setDraft({ ...draft, options: e.target.value })}
                    placeholder={text.choicesHint}
                  />
                </Field>
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex items-center space-x-2">
                <Button type="submit" className="flex items-center">
                  <Plus className="w-4 h-4 mr-2" />
                  {editingId ? text.save : text.add}
                </Button>
                {editingId && (
                  <Button type="button" variant="secondary" className="flex items-center" onClick={resetForm}>
                    <X className="w-4 h-4 mr-2" />
                    {text.cancel}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
