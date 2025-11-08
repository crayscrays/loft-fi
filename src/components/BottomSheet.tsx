import { ReactNode, useEffect, useState } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import '@/styles/bottom-sheet.css';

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

  if (!shouldRender && !isOpen) return null;

  return (
    <div 
      className={`bottom-sheet-overlay ${isOpen ? 'open' : 'closed'} ${noOverlay ? 'no-overlay' : ''}`}
      onClick={onClose}
    >
      <div 
        className={`bottom-sheet-content ${isOpen ? 'open' : 'closed'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bottom-sheet-header">
          {onBack ? (
            <button 
              onClick={onBack}
              className="bottom-sheet-back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="bottom-sheet-spacer" />
          )}
          <h2 className="bottom-sheet-title">{title}</h2>
          <button 
            onClick={onClose}
            className="bottom-sheet-close-button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="bottom-sheet-body">
          {children}
        </div>
      </div>
    </div>
  );
}
