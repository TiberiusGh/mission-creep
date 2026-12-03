import { useEffect, useState } from 'react';
import { normalisedQuery, suggestPlaces } from '../mission/placeSearch';
import type { Place } from '../mission/places';

interface Lookup {
	query: string;
	state: 'loading' | 'done' | 'failed';
	places: Place[];
}

const minimumQueryLength = 3;
const typingPause = 300;

export function AddressSearch({
	near,
	onFound
}: {
	near: Place | null;
	onFound: (place: Place) => void;
}) {
	const [query, setQuery] = useState('');
	const [pickedQuery, setPickedQuery] = useState('');
	const [lookup, setLookup] = useState<Lookup | null>(null);
	const wantedQuery = normalisedQuery(query);
	const isPicked = wantedQuery === pickedQuery;
	const wantsSuggestions = wantedQuery.length >= minimumQueryLength && !isPicked;

	useEffect(() => {
		if (!wantsSuggestions) return;
		const controller = new AbortController();
		const timer = setTimeout(() => {
			setLookup({ query: wantedQuery, state: 'loading', places: [] });
			suggestPlaces(wantedQuery, near, controller.signal)
				.then((places) => setLookup({ query: wantedQuery, state: 'done', places }))
				.catch(() => {
					if (controller.signal.aborted) return;
					setLookup({ query: wantedQuery, state: 'failed', places: [] });
				});
		}, typingPause);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [wantedQuery, wantsSuggestions, near]);

	const current = lookup !== null && lookup.query === wantedQuery && !isPicked ? lookup : null;

	function pick(place: Place) {
		onFound(place);
		setQuery(place.name);
		setPickedQuery(normalisedQuery(place.name));
	}

	async function pickFirst() {
		if (wantedQuery === '' || isPicked) return;
		if (current !== null && current.places.length > 0) {
			pick(current.places[0]);
			return;
		}
		setLookup({ query: wantedQuery, state: 'loading', places: [] });
		try {
			const places = await suggestPlaces(wantedQuery, near, new AbortController().signal);
			if (places.length > 0) {
				pick(places[0]);
				return;
			}
			setLookup({ query: wantedQuery, state: 'done', places });
		} catch {
			setLookup({ query: wantedQuery, state: 'failed', places: [] });
		}
	}

	const message = lookupMessage(current, query.trim());

	return (
		<div className="field-group">
			<div className="search-row">
				<input
					id="place-search"
					name="place-search"
					className="text-input"
					type="search"
					autoComplete="off"
					aria-label="Search for a place"
					placeholder="Search for a place"
					value={query}
					maxLength={120}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => {
						if (event.key !== 'Enter') return;
						event.preventDefault();
						pickFirst();
					}}
				/>
				<button
					type="button"
					className="option-button search-button"
					disabled={current?.state === 'loading'}
					onClick={pickFirst}
				>
					{current?.state === 'loading' ? 'Finding…' : 'Find'}
				</button>
			</div>
			{current !== null && current.state === 'done' && current.places.length > 0 && (
				<ul className="suggestions" aria-label="Suggested places">
					{current.places.map((place) => (
						<li key={place.name}>
							<button type="button" className="suggestion" onClick={() => pick(place)}>
								{place.name}
							</button>
						</li>
					))}
				</ul>
			)}
			{message !== null && (
				<p className="note" role="status">
					{message}
				</p>
			)}
		</div>
	);
}

function lookupMessage(lookup: Lookup | null, typed: string): string | null {
	if (lookup === null) return null;
	if (lookup.state === 'done' && lookup.places.length === 0) {
		return `No place found for “${typed}”. Try adding a city or a country.`;
	}
	if (lookup.state === 'failed') {
		return "Couldn't reach the place search. Check your connection and try again.";
	}
	return null;
}
