import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { logMessageForEmployers } from './employerMessage';
import './fonts.css';
import { inviteCodeFromPath, isInvitePath } from './mission/inviteCode';
import { loadInvite, type LoadedInvite } from './mission/inviteRequests';
import './ui/App.css';

const rootElement = document.getElementById('root');
if (rootElement === null) throw new Error('Missing #root element in index.html');
const root = createRoot(rootElement);

const path = window.location.pathname;
if (isInvitePath(path)) showInvitePage(inviteCodeFromPath(path));
else if (isEditorPath(path)) showEditor();
else showNotFoundPage();
logMessageForEmployers();

async function showEditor() {
	const { App } = await import('./ui/App.tsx');
	render(<App />);
}

function isEditorPath(path: string): boolean {
	return path === '/' || path === '/index.html';
}

async function showNotFoundPage() {
	startDownloadingInviteMap();
	const { NotFoundPage } = await import('./ui/NotFoundPage.tsx');
	render(<NotFoundPage subject="page" />);
}

async function showInvitePage(code: string | null) {
	const invite = inviteFor(code);
	if (code !== null) startDownloadingInviteMap();
	const { InvitePage } = await import('./ui/InvitePage.tsx');
	render(<InvitePage invite={invite} />);
}

function inviteFor(code: string | null): Promise<LoadedInvite> {
	if (code === null) return Promise.resolve({ state: 'missing' });
	return loadInvite(code);
}

function startDownloadingInviteMap() {
	// InviteMap imports the same module once the invite arrives, and finds it downloaded.
	void import('./render/inviteMap');
}

function render(page: ReactNode) {
	root.render(<StrictMode>{page}</StrictMode>);
}
