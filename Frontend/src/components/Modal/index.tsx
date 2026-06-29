"use client";

import { CloseIcon } from "@/assets/icons";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
};

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    <div 
      className="fixed inset-0"
      style={{ 
        zIndex: 99999,
        isolation: "isolate"
      }}
    >
      {/* Overlay - menutupi semua elemen termasuk header */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        style={{ 
          pointerEvents: "auto",
        }}
      />

      {/* Modal Container */}
      <div 
        className="absolute inset-0 flex items-center justify-center"
        style={{ 
          pointerEvents: "none" 
        }}
      >
        {/* Modal Content */}
        <div
          className={cn(
            "relative w-full max-w-lg rounded-lg bg-white shadow-lg dark:bg-gray-800 flex flex-col",
            className,
          )}
          style={{ 
            maxHeight: '90vh',
            pointerEvents: "auto" 
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
        >
          {/* Header */}
          <div className="flex-shrink-0 p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-dark dark:text-white">
                {title}
              </h2>
              <button
                onClick={onClose}
                className="rounded p-1 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <CloseIcon className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  // Use portal to render modal directly to body
  if (typeof window !== "undefined") {
    return createPortal(modalContent, document.body);
  }

  return null;
}

