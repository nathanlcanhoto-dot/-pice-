import React from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = () => {
  return null;
};

interface ConnectionStatusBadgeProps {
  pendingCount?: number;
  isSyncing?: boolean;
  compact?: boolean;
}

export const ConnectionStatusBadge: React.FC<ConnectionStatusBadgeProps> = ({
  pendingCount = 0,
  isSyncing = false,
  compact = false,
}) => {
  const isOnline = useOnlineStatus();

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0"
      role="status"
      aria-live="polite"
      title={
        isOnline
          ? 'Conectado à internet'
          : 'Sem internet · Dados salvos localmente no aparelho'
      }
    >
      {isSyncing ? (
        <>
          <RefreshCw className="w-3.5 h-3.5 text-[#82B6FF] animate-spin shrink-0" />
          <span className="text-[#82B6FF]">Sincronizando</span>
        </>
      ) : isOnline ? (
        <>
          <Wifi className="w-3.5 h-3.5 text-[#438DFF] shrink-0" />
          <span className="text-[#9BB5DC]">
            {compact ? 'Online' : 'Online · Local seguro'}
          </span>
        </>
      ) : (
        <>
          <WifiOff className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
          <span className="text-[#FCD34D]">
            {compact
              ? 'Offline'
              : pendingCount > 0
              ? `Offline · ${pendingCount} pendente(s)`
              : 'Offline'}
          </span>
        </>
      )}
    </div>
  );
};

export const OfflineIndicator: React.FC<{ pendingCount?: number }> = ({
  pendingCount = 0,
}) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 lg:bottom-5 left-4 z-30 flex items-center gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#0D1E38]/95 backdrop-blur-md px-3.5 py-2 text-xs font-medium text-[#EAF1FF] shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
      <span>
        Modo offline · Dados salvos no aparelho
        {pendingCount > 0 ? ` (${pendingCount} aguardando conexão)` : ''}
      </span>
    </div>
  );
};
