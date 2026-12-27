import { ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";

interface ModalPortalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

export default function ModalPortal({ isOpen, onClose, children }: ModalPortalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === "undefined" || !isOpen) return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-blue-900/78 p-4 sm:p-6 md:p-8 flex items-center justify-center overflow-hidden"
    >
      {children}
    </motion.div>,
    document.body
  );
}
