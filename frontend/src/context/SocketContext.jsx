import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [latestNotification, setLatestNotification] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    // Only connect when an authenticated user is active
    if (!user?.id) {
      setSocket(null);
      return;
    }

    const socketServerUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001';
    const socketInstance = io(socketServerUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      socketInstance.emit('join_user_room', user.id);
    });

    socketInstance.on('notification', (data) => {
      setLatestNotification(data);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = setTimeout(() => {
        setLatestNotification((current) => (current === data ? null : current));
      }, 7000);
    });

    setSocket(socketInstance);

    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      socketInstance.removeAllListeners();
      socketInstance.disconnect();
    };
  }, [user?.id]);

  return (
    <SocketContext.Provider value={{ socket, latestNotification, setLatestNotification }}>
      {children}
      {/* Real-time Toast Banner for Live Notifications */}
      {latestNotification && (
        <div className="modal-spring fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white/95 dark:bg-[#141418]/95 border border-[#FDE68A] dark:border-[#FACC15]/40 text-[#111113] dark:text-white p-4 rounded-2xl shadow-2xl backdrop-blur-lg">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] dark:bg-[#FACC15] animate-pulse" />
                <h4 className="font-heading font-semibold text-sm text-[#111113] dark:text-white">
                  {latestNotification.title}
                </h4>
              </div>
              <p className="mt-1 text-xs text-[#57534E] dark:text-zinc-300 leading-relaxed">
                {latestNotification.message}
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setLatestNotification(null)}
              className="text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white text-xs ml-2 p-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
