'use client';

import { useEffect, useState } from 'react';
import type { OrderStatus } from '@/lib/api/orders';
import { today } from '@/lib/dates';

export function usePedidosFilters() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  // "Hoy" es la jornada en curso, que puede pasar la medianoche: la calcula el
  // backend. Las fechas solo se usan en el rango elegido a mano.
  const [isToday, setIsToday] = useState(true);
  const [range, setRange] = useState<{ from?: string; to?: string }>({});
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Con "Hoy" activo el selector muestra la fecha actual como punto de partida.
  const shownRange = isToday ? { from: today(), to: today() } : range;

  function setDateFrom(from?: string) {
    setIsToday(false);
    setRange({ ...shownRange, from });
  }

  function setDateTo(to?: string) {
    setIsToday(false);
    setRange({ ...shownRange, to });
  }

  function showAll() {
    setIsToday(false);
    setRange({});
  }

  function resetToToday() {
    setIsToday(true);
  }

  return {
    searchInput,
    setSearchInput,
    search,
    isToday,
    dateFrom: shownRange.from,
    dateTo: shownRange.to,
    setDateFrom,
    setDateTo,
    status,
    setStatus,
    showAll,
    resetToToday,
  };
}
