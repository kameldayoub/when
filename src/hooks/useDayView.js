import { useCallback, useMemo, useState } from 'react';
import { addDays, dateKey, taskOccursOn } from '../utils/time';

// Administra el día seleccionado y la tarea que está desplegada.
export default function useDayView(now, tasks) {
  const [dayOffset, setDayOffset] = useState(0);
  const [openTaskId, setOpenTaskId] = useState(null);

  const viewDate = addDays(now, dayOffset);
  const viewKey = dateKey(viewDate);
  const isToday = dayOffset === 0;

  const dayTasks = useMemo(
    () => tasks
      .filter((task) => taskOccursOn(task, viewDate))
      .sort((a, b) => a.startMin - b.startMin),
    // Solo se recalcula al cambiar las tareas o la fecha, no cada segundo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tasks, viewKey]
  );

  const moveByDays = useCallback((delta) => {
    setOpenTaskId(null);
    setDayOffset((currentOffset) => currentOffset + delta);
  }, []);

  const pickDay = useCallback((offset) => {
    setOpenTaskId(null);
    setDayOffset(offset);
  }, []);

  const toggleTask = useCallback((taskId) => {
    setOpenTaskId((currentId) => currentId === taskId ? null : taskId);
  }, []);

  return {
    dayOffset,
    setDayOffset,
    viewDate,
    isToday,
    dayTasks,
    openTaskId,
    moveByDays,
    pickDay,
    toggleTask,
  };
}
