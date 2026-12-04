import { BrandIcon } from './BrandIcon';

export function InviteTopBar() {
	return (
		<header className="invite-top-bar">
			<a className="invite-brand" href="/">
				<BrandIcon size={22} />
				<span className="invite-brand-name">Mission Creep</span>
			</a>
		</header>
	);
}
