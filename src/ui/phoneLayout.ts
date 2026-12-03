export function isPhoneLayout(): boolean {
	return window.matchMedia('(max-width: 799px)').matches;
}
