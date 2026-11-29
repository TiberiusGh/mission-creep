import './App.css';

export function App() {
	return (
		<>
			<header className="top-bar">
				<div className="brand">
					<svg
						width="26"
						height="26"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.2"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<circle cx="12" cy="12" r="3.5" fill="currentColor" />
					</svg>
					<span className="brand-name">Mission Creep</span>
				</div>
			</header>
			<main className="placeholder">
				<h1>Turn anything into a mission.</h1>
				<p>The image maker is under construction.</p>
			</main>
		</>
	);
}
