import { useEffect, useRef } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { dataConnectedAtom, robotMessageAtom, RobotMessage } from '../state/message';
import { robotEndpointAtom } from '../state/ui';
import { connect, disconnect, listen, Payload } from '@kuyoonjo/tauri-plugin-tcp';
import { Event } from '@tauri-apps/api/event';

const CONNECTION_ID = 'data';

export const useRobotConnection = () => {
  const endpoint         = useAtomValue(robotEndpointAtom);
  const setDataConnected = useSetAtom(dataConnectedAtom);
  const setRobotMessage  = useSetAtom(robotMessageAtom);
  const unlistenRef      = useRef<(() => void) | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await connect(CONNECTION_ID, endpoint);
        setDataConnected(true);

        const unlisten = await listen((event: Event<Payload>) => {
          const payload = event.payload;
          if (payload.id !== CONNECTION_ID) return;

          if (payload.event.disconnect !== undefined) {
            setDataConnected(false);
            return;
          }

          const data = payload.event.message?.data;
          if (!data || data.length < 264) return;

          try {
            const view = new DataView(new Uint8Array(data).buffer);
            const programState = view.getInt32(4, false);
            const jointMode    = Array.from({ length: 6 }, (_, i) =>
              view.getInt8(258 + i)
            );
            const msg: RobotMessage = { programState, jointMode };
            setRobotMessage(msg);
          } catch (_) {}
        });

        unlistenRef.current = unlisten;
      } catch (e) {
        console.error('로봇 연결 실패:', e);
        setDataConnected(false);
      }
    };

    init();

    return () => {
      unlistenRef.current?.();
      disconnect(CONNECTION_ID).catch(() => {});
      setDataConnected(false);
    };
  }, [endpoint]); // ✅ endpoint 변경 시 재연결
};