import type { InviteBindings } from '../invites';

interface StoredInvite {
	mission: string;
	photo: number[] | null;
	photo_type: string | null;
	preview: number[] | null;
}

export function fakeBindings(allowed = true) {
	const rows = new Map<string, StoredInvite>();
	const database = {
		prepare(sql: string) {
			return {
				bind(...values: unknown[]) {
					return {
						async run() {
							const [code, savedMission, photo, photoType, preview] = values as [
								string,
								string,
								Uint8Array | null,
								string | null,
								Uint8Array | null
							];
							rows.set(code, {
								mission: savedMission,
								photo: photo === null ? null : Array.from(photo),
								photo_type: photoType,
								preview: preview === null ? null : Array.from(preview)
							});
						},
						async first() {
							const row = rows.get(values[0] as string);
							if (!sql.startsWith('SELECT') || row === undefined) return null;
							return { ...row, has_preview: row.preview === null ? 0 : 1 };
						}
					};
				}
			};
		}
	};
	const bindings = {
		DB: database,
		INVITE_CREATION_LIMIT: { limit: async () => ({ success: allowed }) }
	} as unknown as InviteBindings;
	return { bindings, rows };
}
