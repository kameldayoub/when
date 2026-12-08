import { useEffect, useState } from 'react';

// Mantiene la hora actualizada para el reloj digital y el analógico.
export default function useCurrentTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  return now;
}
