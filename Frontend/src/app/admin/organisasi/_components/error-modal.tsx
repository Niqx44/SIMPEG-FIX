"use client";

import { Modal } from "@/components/Modal";

type ErrorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  message: string;
};

export function ErrorModal({
  isOpen,
  onClose,
  message,
}: ErrorModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Peringatan">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <svg className="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-dark-6 dark:text-dark-6">
            {message}
          </p>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90"
          >
            OK
          </button>
        </div>
      </div>
    </Modal>
  );
}
