import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [latestNotification, setLatestNotification] = useState(null);

  useEffect(() => {
    const socketServerUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001';
    const socketInstance = io(socketServerUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      if (user?.id) {
        socketInstance.emit('join_user_room', user.id);
      }
    });

    socketInstance.on('notification', (data) => {
      setLatestNotification(data);
      // Auto-clear notification toast after 7s
      setTimeout(() => {
        setLatestNotification((current) => (current === data ? null : current));
      }, 7000);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user?.id]);

  return (
    <SocketContext.Provider value={{ socket, latestNotification, setLatestNotification }}>
      {children}
      {/* Real-time Toast Banner for Live Notifications */}
      {latestNotification && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white/95 border border-amber-300 text-black p-4 rounded-xl shadow-2xl backdrop-blur-lg animate-bounce duration-500">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <h4 className="font-heading font-semibold text-sm text-black">
                  {latestNotification.title}
                </h4>
              </div>
              <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                {latestNotification.message}
              </p>
            </div>
            <button
              onClick={() => setLatestNotification(null)}
              className="text-stone-500 hover:text-black text-xs ml-2"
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
