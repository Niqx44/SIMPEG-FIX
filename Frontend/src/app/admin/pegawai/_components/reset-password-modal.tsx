"use client";

import { Modal } from "@/components/Modal";

type ResetPasswordModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  nama: string;
};

export function ResetPasswordModal({
  isOpen,
  onClose,
  onConfirm,
  nama,
}: ResetPasswordModalProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Konfirmasi Reset Password"
      className="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-sm text-dark-6 dark:text-dark-6">
          Apakah Anda yakin ingin mereset password untuk{" "}
          <span className="font-semibold text-dark dark:text-white">
            {nama}
          </span>
          ? Password akan direset ke default.
        </p>

        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-stroke px-4 py-2.5 font-medium text-dark transition hover:bg-gray-100 dark:border-dark-3 dark:text-white dark:hover:bg-gray-700"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            className="rounded-lg bg-red px-4 py-2.5 font-medium text-white transition hover:bg-opacity-90"
          >
            Reset Password
          </button>
        </div>
      </div>
    </Modal>
  );
}
