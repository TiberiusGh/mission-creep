export function pngFile(canvas: HTMLCanvasElement, fileName: string): Promise<File> {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob === null) {
				reject(new Error('The canvas could not be saved as a PNG.'));
				return;
			}
			resolve(new File([blob], fileName, { type: 'image/png' }));
		}, 'image/png');
	});
}

export function downloadFile(file: File) {
	const url = URL.createObjectURL(file);
	const link = document.createElement('a');
	link.href = url;
	link.download = file.name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
