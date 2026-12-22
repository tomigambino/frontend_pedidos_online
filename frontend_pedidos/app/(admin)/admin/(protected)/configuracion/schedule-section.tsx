'use client';

import { useState } from 'react';
import {
  createScheduleSlot,
  deleteScheduleSlot,
  updateScheduleSlot,
  type CreateScheduleDto,
  type RegularScheduleDto,
} from '@/lib/api/tenants';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Toast, useToast } from '@/components/admin/Toast';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function trimTime(time: string): string {
  return time.slice(0, 5);
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

function TimeInput({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: string;
  /** Devuelve false si no se pudo guardar. */
  onCommit: (v: string) => Promise<boolean>;
}) {
  const [local, setLocal] = useState(value);

  async function commit() {
    if (local === value) return;
    // Vacío o rechazado: se vuelve a la hora que está guardada.
    if (!local || !(await onCommit(local))) setLocal(value);
  }

  return (
    <input
      type="time"
      aria-label={label}
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
      }}
      className="h-11 bg-white border border-black/15 rounded-lg px-3 focus:ring-2 focus:ring-primary focus:outline-none text-sm max-md:[&::-webkit-calendar-picker-indicator]:hidden"
    />
  );
}

interface ScheduleSectionProps {
  slug: string;
  slots: RegularScheduleDto[];
  onChange: (update: (prev: RegularScheduleDto[]) => RegularScheduleDto[]) => void;
}

export function ScheduleSection({ slug, slots, onChange }: ScheduleSectionProps) {
  const { toast, show } = useToast();
  const [confirmDay, setConfirmDay] = useState<number | null>(null);
  const [slotToDelete, setSlotToDelete] = useState<RegularScheduleDto | null>(null);

  const slotsByDay = (dayOfWeek: number) =>
    slots.filter((s) => s.dayOfWeek === dayOfWeek).sort((a, b) =>
      a.openingTime.localeCompare(b.openingTime),
    );

  async function handleAddSlot(dayOfWeek: number) {
    try {
      const created = await createScheduleSlot(slug, {
        dayOfWeek,
        openingTime: '19:00',
        closingTime: '23:00',
      });
      onChange((prev) => [...prev, created]);
      show('Franja horaria agregada');
    } catch (err) {
      show(errorMessage(err, 'No se pudo agregar el horario'), 'error');
    } finally {
      setConfirmDay(null);
    }
  }

  async function handleUpdateSlot(
    id: string,
    dto: Partial<CreateScheduleDto>,
  ): Promise<boolean> {
    try {
      const updated = await updateScheduleSlot(slug, id, dto);
      onChange((prev) => prev.map((s) => (s.id === id ? updated : s)));
      show('Horario guardado');
      return true;
    } catch (err) {
      show(errorMessage(err, 'No se pudo actualizar el horario'), 'error');
      return false;
    }
  }

  async function handleDeleteSlot(id: string) {
    try {
      await deleteScheduleSlot(slug, id);
      onChange((prev) => prev.filter((s) => s.id !== id));
      show('Franja horaria eliminada');
    } catch (err) {
      show(errorMessage(err, 'No se pudo eliminar el horario'), 'error');
    } finally {
      setSlotToDelete(null);
    }
  }

  return (
    <>
      <p className="mb-2 text-xs text-muted">
        Si el cierre es menor que la apertura, el turno termina al día siguiente.
      </p>

      <ul className="divide-y divide-black/5">
        {DIAS.map((dia, index) => {
          const dayOfWeek = index + 1;
          const daySlots = slotsByDay(dayOfWeek);
          return (
            <li key={dayOfWeek} className="py-2 md:flex md:items-start md:gap-6">
              <div className="flex items-center justify-between md:w-40">
                <h3 className="font-semibold text-foreground">{dia}</h3>
                <button
                  type="button"
                  onClick={() => setConfirmDay(dayOfWeek)}
                  className="flex size-11 items-center justify-center rounded-lg text-primary transition-colors hover:bg-primary/10"
                  aria-label={`Agregar franja a ${dia}`}
                  title={`Agregar franja a ${dia}`}
                >
                  <span className="material-symbols-outlined text-xl">add_circle</span>
                </button>
              </div>
              <div className="flex-1 space-y-2">
                {daySlots.length === 0 ? (
                  <p className="pb-2 text-sm text-muted md:py-3">Cerrado todo el día</p>
                ) : (
                  daySlots.map((slot) => (
                    <div key={slot.id} className="flex items-center gap-2">
                      <TimeInput
                        key={`${slot.id}-abre-${trimTime(slot.openingTime)}`}
                        label={`Apertura del ${dia.toLowerCase()}`}
                        value={trimTime(slot.openingTime)}
                        onCommit={(v) => handleUpdateSlot(slot.id, { openingTime: v })}
                      />
                      <span className="text-sm text-muted">a</span>
                      <TimeInput
                        key={`${slot.id}-cierra-${trimTime(slot.closingTime)}`}
                        label={`Cierre del ${dia.toLowerCase()}`}
                        value={trimTime(slot.closingTime)}
                        onCommit={(v) => handleUpdateSlot(slot.id, { closingTime: v })}
                      />
                      {slot.closesNextDay && (
                        <span className="text-xs leading-tight text-muted">día siguiente</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSlotToDelete(slot)}
                        className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-500/10"
                        aria-label={`Eliminar franja del ${dia.toLowerCase()}`}
                        title="Eliminar franja"
                      >
                        <span className="material-symbols-outlined text-xl">delete</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {confirmDay !== null && (
        <ConfirmModal
          title="Agregar franja horaria"
          message={`¿Agregar una franja de 19:00 a 23:00 para los ${DIAS[confirmDay - 1]}? Podrás editarla después. Si el cierre es menor que la apertura, el turno termina al día siguiente.`}
          confirmLabel="Agregar"
          tone="primary"
          onConfirm={() => handleAddSlot(confirmDay)}
          onCancel={() => setConfirmDay(null)}
        />
      )}

      {slotToDelete && (
        <ConfirmModal
          title="Eliminar franja horaria"
          message={`¿Eliminar la franja del ${DIAS[slotToDelete.dayOfWeek - 1].toLowerCase()} de ${trimTime(slotToDelete.openingTime)} a ${trimTime(slotToDelete.closingTime)}?`}
          onConfirm={() => handleDeleteSlot(slotToDelete.id)}
          onCancel={() => setSlotToDelete(null)}
        />
      )}

      <Toast toast={toast} />
    </>
  );
}
