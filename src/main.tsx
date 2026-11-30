import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts.css';
import { inviteFromHash, isInviteHash } from './mission/invite';
import { App } from './ui/App.tsx';
import { InvitePage } from './ui/InvitePage.tsx';

const rootElement = document.getElementById('root');
if (rootElement === null) throw new Error('Missing #root element in index.html');

const hash = window.location.hash;
const page = isInviteHash(hash) ? <InvitePage invite={await inviteFromHash(hash)} /> : <App />;

window.addEventListener('hashchange', () => window.location.reload());

createRoot(rootElement).render(<StrictMode>{page}</StrictMode>);
