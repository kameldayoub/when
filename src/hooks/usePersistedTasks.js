import { useEffect, useState } from 'react';
import { loadTasks, saveTasks } from '../utils/storage';

// Único lugar encargado de cargar y guardar las tareas en AsyncStorage.
export default function usePersistedTasks() {
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadTasks().then((savedTasks) => {
      setTasks(savedTasks);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveTasks(tasks);
  }, [tasks, loaded]);

  return { tasks, setTasks };
}
