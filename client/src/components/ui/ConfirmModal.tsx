import Modal from './Modal';

export default function ConfirmModal({
    open, onCancel, onConfirm, title, description, confirmText = 'Delete',
}: {
    open: boolean; onCancel: () => void; onConfirm: () => void;
    title: string; description?: string; confirmText?: string;
}) {
    return (
        <Modal open={open} onClose={onCancel}>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            {description && <p className="text-sm text-slate-300">{description}</p>}
            <div className="flex justify-end gap-2 mt-4">
                <button onClick={onCancel} className="px-3 py-1 rounded-lg bg-slate-600">Cancel</button>
                <button onClick={onConfirm} className="px-3 py-1 rounded-lg bg-rose-600">{confirmText}</button>
            </div>
        </Modal>
    );
}
