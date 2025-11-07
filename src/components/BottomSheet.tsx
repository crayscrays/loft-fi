import { ReactNode, useEffect, useState } from 'react';
import { X, ArrowLeft } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  title: string;
  children: ReactNode;
  slideDirection?: 'forward' | 'backward';
  noOverlay?: boolean;
  noAnimation?: boolean;
}

export function BottomSheet({ isOpen, onClose, onBack, title, children, slideDirection = 'forward', noOverlay = false, noAnimation = false }: BottomSheetProps) {
  const [prevChildren, setPrevChildren] = useState<ReactNode>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (title) {
      setPrevChildren(children);
      setIsTransitioning(true);
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [title]);

  if (!shouldRender && !isOpen) return null;

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-start justify-center ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{ 
        background: noOverlay ? 'transparent' : 'rgba(0,0,0,0.15)',
        transition: 'opacity 250ms cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onClick={onClose}
    >
      <div 
        className={`w-full max-w-[520px] mx-4 bg-white rounded-[10px] ${
          isOpen ? 'translate-y-[72px] opacity-100' : 'translate-y-[40px] opacity-0'
        }`}
        style={{
          transition: 'all 250ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          paddingBottom: 'max(20px, env(safe-area-inset-bottom))'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-border/10">
          {onBack ? (
            <button 
              onClick={onBack}
              className="p-2 rounded-lg hover:bg-black/5 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-9 h-9" />
          )}
          <h2 className="text-base font-bungee text-foreground absolute left-1/2 -translate-x-1/2">{title}</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 overflow-hidden relative">
          {!noAnimation && isTransitioning && prevChildren && (
            <div 
              className={`absolute inset-0 p-4 ${
                slideDirection === 'forward' 
                  ? 'animate-slide-out-to-top' 
                  : 'animate-slide-out-to-bottom'
              }`}
            >
              {prevChildren}
            </div>
          )}
          <div 
            key={title}
            className={`${
              !noAnimation && (slideDirection === 'forward' 
                ? 'animate-slide-in-from-top' 
                : 'animate-slide-in-from-bottom')
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
