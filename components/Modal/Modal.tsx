'use client';

import { createPortal } from 'react-dom';
import { useEffect } from 'react';
import styles from './Modal.module.css';
import { useModalStore } from '@/stores/modalStore';

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({ onClose, children }: ModalProps) {
  const setIsModalOpened = useModalStore((state) => state.setIsModalOpened);
  const setHowToPlayOpened = useModalStore((state) => state.setHowToPlayOpened);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    setIsModalOpened(true);
    document.addEventListener('keydown', handleKeyDown);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      // setHowToPlayOpened(false);
    };
  }, [onClose]);


  return createPortal(
    <div
      className={styles.backdrop}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
    >
      <div className={styles.modal}>
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close modal"
        >
          <svg width="24" height="24">
            <use href="/sprite.svg#icon-x" />
          </svg>
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
}
