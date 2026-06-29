"use client";

import { Modal } from "@/components/Modal";

type KonfirmasiHapusModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  itemName?: string;
};

export function KonfirmasiHapusModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  itemName,
}: KonfirmasiHapusModalProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        <p className="text-dark-6 dark:text-dark-6">
          {message}
          {itemName && (
            <span className="font-semibold text-dark dark:text-white">
              {" "}
              "{itemName}"?
            </span>
          )}
        </p>

        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            className="rounded-lg bg-red px-4 py-2 text-sm font-medium text-white transition hover:bg-red/90"
          >
            Hapus
          </button>
        </div>
      </div>
    </Modal>
  );
}
