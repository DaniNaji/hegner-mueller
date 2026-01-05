import React, { useState, useRef, useEffect, createContext, useContext } from 'react';

const DropdownContext = createContext();

export function DropdownMenu({ children, onClose, open, onOpenChange }) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const menuRef = useRef(null);
  const prevIsOpenRef = useRef(false);
  
  // Verwende controlled mode wenn open prop vorhanden ist, sonst uncontrolled
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalIsOpen;
  const setIsOpen = isControlled ? onOpenChange : setInternalIsOpen;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, setIsOpen]);

  // Rufe onClose auf, wenn isOpen von true zu false wechselt
  useEffect(() => {
    if (prevIsOpenRef.current && !isOpen && onClose) {
      onClose();
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, onClose]);

  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="relative inline-block text-left" ref={menuRef}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownMenuTrigger({ asChild, children, onClick, ...props }) {
  const { isOpen, setIsOpen } = useContext(DropdownContext);
  
  if (!setIsOpen) {
    console.error('DropdownMenuTrigger: setIsOpen nicht verfügbar im Context');
    return <div>{children}</div>;
  }
  
  const handleClick = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const newValue = !isOpen;
    setIsOpen(newValue);
    // Rufe onClick auf, nachdem wir den State geändert haben
    if (onClick) {
      onClick(e);
    }
  };

  if (asChild && React.isValidElement(children)) {
    // Kombiniere onClick-Handler: zuerst der übergebene onClick, dann handleClick
    const originalOnClick = children.props.onClick;
    const combinedOnClick = (e) => {
      if (originalOnClick) {
        originalOnClick(e);
      }
      handleClick(e);
    };
    return React.cloneElement(children, { ...props, onClick: combinedOnClick });
  }
  return (
    <div onClick={handleClick} {...props}>
      {children}
    </div>
  );
}

export function DropdownMenuContent({ children, align = 'end', className = '', onOpen, ...props }) {
  const context = useContext(DropdownContext);
  const isOpen = context?.isOpen || false;
  
  useEffect(() => {
    if (isOpen && onOpen) {
      onOpen();
    }
  }, [isOpen, onOpen]);
  
  if (!isOpen) {
    return null;
  }

  const alignClasses = {
    start: 'left-0',
    end: 'right-0',
    center: 'left-1/2 -translate-x-1/2',
  };

  return (
    <div
      className={`absolute z-[100] mt-2 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none ${alignClasses[align]} ${className}`}
      style={{ 
        position: 'absolute', 
        top: '100%',
        right: align === 'end' ? 0 : 'auto',
        left: align === 'start' ? 0 : 'auto',
        minWidth: '320px',
        zIndex: 1000
      }}
      onClick={(e) => e.stopPropagation()}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownMenuItem({ children, className = '', onClick, ...props }) {
  const { setIsOpen } = useContext(DropdownContext);
  
  const handleClick = (e) => {
    onClick?.(e);
    setIsOpen(false);
  };

  return (
    <div
      className={`flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSeparator({ className = '' }) {
  return <div className={`h-px bg-gray-200 my-1 ${className}`} />;
}
