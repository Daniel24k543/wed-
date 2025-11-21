import { ReactNode } from 'react';

interface MessageFrameProps {
  children: ReactNode;
  frameName?: string;
  isSent?: boolean;
}

// Definir los marcos disponibles
const frames = {
  'Corazones': {
    border: 'border-2 border-pink-400',
    shadow: 'shadow-[0_0_10px_rgba(236,72,153,0.5)]',
    animation: 'animate-pulse',
  },
  'Estrellas': {
    border: 'border-2 border-yellow-400',
    shadow: 'shadow-[0_0_10px_rgba(250,204,21,0.5)]',
    animation: '',
  },
  'Flores': {
    border: 'border-2 border-purple-400',
    shadow: 'shadow-[0_0_10px_rgba(192,132,252,0.5)]',
    animation: '',
  },
  'Oro': {
    border: 'border-2 border-gradient-to-r from-yellow-400 to-orange-500',
    shadow: 'shadow-[0_0_15px_rgba(251,191,36,0.7)]',
    animation: 'animate-shine',
  },
  'Diamante': {
    border: 'border-2 border-cyan-400',
    shadow: 'shadow-[0_0_15px_rgba(34,211,238,0.7)]',
    animation: 'animate-freeze',
  },
  'Platino': {
    border: 'border-2 border-gray-300',
    shadow: 'shadow-[0_0_12px_rgba(209,213,219,0.6)]',
    animation: '',
  },
};

export default function MessageFrame({ children, frameName, isSent }: MessageFrameProps) {
  // Si no hay marco, solo devolver el children
  if (!frameName || !(frameName in frames)) {
    return <>{children}</>;
  }

  const frame = frames[frameName as keyof typeof frames];

  return (
    <div className={`relative ${frame.animation}`}>
      {/* Marco decorativo */}
      <div className={`${frame.border} ${frame.shadow} rounded-2xl p-0.5`}>
        {children}
      </div>
      
      {/* Partículas decorativas (solo para marcos premium) */}
      {(frameName === 'Oro' || frameName === 'Diamante') && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          <div className="absolute top-1 left-1 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDelay: '0s' }} />
          <div className="absolute top-2 right-3 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDelay: '0.5s' }} />
          <div className="absolute bottom-2 left-3 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDelay: '1s' }} />
        </div>
      )}
    </div>
  );
}
