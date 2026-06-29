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
        <p className="text-gray-600 dark:text-gray-400">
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
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
          >
            Hapus
          </button>
        </div>
      </div>
    </Modal>
  );
}
