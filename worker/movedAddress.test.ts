import { describe, expect, it } from 'vitest';
import { movedAddress } from './movedAddress';

const old = 'https://mission-creep.tiberius-gherac.workers.dev';

describe('movedAddress', () => {
	it('sends pages on the old address to the same page on the new one', () => {
		expect(movedAddress('GET', new URL(`${old}/i/k3Fq9xT2pLmZa8Rw0bYc1Q`))).toBe(
			'https://mission-creep.tiberiusgh.com/i/k3Fq9xT2pLmZa8Rw0bYc1Q'
		);
		expect(movedAddress('GET', new URL(`${old}/?from=chat`))).toBe(
			'https://mission-creep.tiberiusgh.com/?from=chat'
		);
	});

	it('leaves the API alone, so a page still open on the old address keeps working', () => {
		expect(movedAddress('GET', new URL(`${old}/api/invites/k3Fq9xT2pLmZa8Rw0bYc1Q`))).toBeNull();
		expect(movedAddress('POST', new URL(`${old}/api/invites`))).toBeNull();
	});

	it('leaves the new address and pull request previews alone', () => {
		expect(movedAddress('GET', new URL('https://mission-creep.tiberiusgh.com/'))).toBeNull();
		expect(
			movedAddress('GET', new URL('https://pr-158-mission-creep.tiberius-gherac.workers.dev/'))
		).toBeNull();
	});
});
