import { linkedInProfileUrl, repositoryUrl } from '../config';
import { GitHubIcon, LinkedInIcon } from './ProfileIcons';

export function ProfileLinks() {
	return (
		<div className="profile-links">
			<a className="profile-link" href={repositoryUrl} target="_blank" rel="noreferrer">
				<GitHubIcon size={18} />
				GitHub
			</a>
			<a className="profile-link" href={linkedInProfileUrl} target="_blank" rel="noreferrer">
				<LinkedInIcon size={18} />
				LinkedIn
			</a>
		</div>
	);
}
