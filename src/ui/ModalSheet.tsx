import { useId, type MouseEvent, type ReactNode, type RefObject } from 'react';

interface ModalSheetProps {
	dialogRef: RefObject<HTMLDialogElement | null>;
	title: string;
	children: ReactNode;
}

export function ModalSheet({ dialogRef, title, children }: ModalSheetProps) {
	const titleId = useId();

	return (
		<dialog
			ref={dialogRef}
			className="modal-sheet"
			aria-labelledby={titleId}
			onClick={closeOnBackdropClick}
		>
			<div className="modal-sheet-body">
				<div className="modal-sheet-head">
					<h2 id={titleId} className="modal-sheet-title">
						{title}
					</h2>
					<button
						type="button"
						className="modal-sheet-close"
						aria-label="Close"
						onClick={() => dialogRef.current?.close()}
					>
						<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
							<path
								d="M6 6l12 12 M18 6L6 18"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.2"
								strokeLinecap="round"
							/>
						</svg>
					</button>
				</div>
				{children}
			</div>
		</dialog>
	);
}

function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
	if (event.target === event.currentTarget) event.currentTarget.close();
}
