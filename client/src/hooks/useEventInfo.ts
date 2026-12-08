import { useEffect, useState } from 'react';
import { fetchPublicEvent } from '../services/api';
import { DEFAULT_EVENT_INFO, type PublicEventInfo } from '../utils/constants';

export function useEventInfo() {
  const [eventInfo, setEventInfo] = useState<PublicEventInfo>(DEFAULT_EVENT_INFO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicEvent()
      .then((info) => {
        if (active && info) {
          setEventInfo(info);
        }
      })
      .catch(() => {
        // Keep institutional defaults gracefully if backend is temporarily unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { eventInfo, loading };
}
