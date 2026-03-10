import { ReactNode, useEffect, useState } from 'react';
import { X, ArrowLeft } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  title: string;
  children: ReactNode;
  slideDirection?: 'forward' | 'backward'; // currently unused but kept for API compatibility
  noOverlay?: boolean;
  noAnimation?: boolean;
  centered?: boolean;
}

export function BottomSheet({ isOpen, onClose, onBack, title, children, slideDirection = 'forward', noOverlay = false, noAnimation = false, centered = false }: BottomSheetProps) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      // Keep the sheet mounted just long enough for the exit animation
      const timer = setTimeout(() => setShouldRender(false), noAnimation ? 0 : 260);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender && !isOpen) return null;

  const overlayBaseClasses = `fixed inset-0 z-50 flex ${centered ? 'items-center' : 'items-start'} justify-center`;
  const overlayStateClasses = isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none';

  const panelBaseClasses = 'w-full max-w-[520px] mx-4 bg-white rounded-[10px] flex flex-col';

  return (
    <div 
      className={`${overlayBaseClasses} ${noAnimation ? '' : overlayStateClasses}`}
      style={{ 
        background: noOverlay ? 'transparent' : 'rgba(0,0,0,0.15)',
        transition: noAnimation ? undefined : 'opacity 260ms cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onClick={onClose}
    >
      <div 
        className={panelBaseClasses}
        style={{
          // Simple slide + fade animation for all menus
          transform: centered
            ? isOpen
              ? 'scale(1) translateY(0)'
              : 'scale(0.97) translateY(12px)'
            : isOpen
              ? 'translateY(72px)'
              : 'translateY(100%)',
          opacity: noAnimation ? 1 : (isOpen ? 1 : 0),
          transition: noAnimation
            ? 'none'
            : 'transform 260ms cubic-bezier(0.4, 0, 0.2, 1), opacity 260ms cubic-bezier(0.4, 0, 0.2, 1)',
          maxHeight: centered ? 'calc(100vh - 40px)' : 'calc(100vh - 72px)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-border/10 flex-shrink-0">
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
          <h2 className="text-base font-bungee menu-text absolute left-1/2 -translate-x-1/2">{title}</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto flex-1 min-h-0">
          {children}
        </div>
      </div>
    </div>
  );
}
