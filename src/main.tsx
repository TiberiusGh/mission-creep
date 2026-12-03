import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { logMessageForEmployers } from './employerMessage';
import './fonts.css';
import { inviteCodeFromPath, isInvitePath } from './mission/inviteCode';
import { App } from './ui/App.tsx';
import { InvitePage } from './ui/InvitePage.tsx';

const rootElement = document.getElementById('root');
if (rootElement === null) throw new Error('Missing #root element in index.html');

const path = window.location.pathname;
const page = isInvitePath(path) ? <InvitePage code={inviteCodeFromPath(path)} /> : <App />;

createRoot(rootElement).render(<StrictMode>{page}</StrictMode>);
logMessageForEmployers();
