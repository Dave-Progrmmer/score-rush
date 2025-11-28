// Client-side API wrapper. The actual RapidAPI keys must be kept on the server.
// This module calls backend endpoints which proxy requests to the external APIs.

export async function fetchFootball() {
  const res = await fetch('/api/football');
  if (!res.ok) throw new Error(`Football API error: ${res.status}`);
  return res.json();
}

export async function fetchNba() {
  const res = await fetch('/api/nba');
  if (!res.ok) throw new Error(`NBA API error: ${res.status}`);
  return res.json();
}

export default { fetchFootball, fetchNba };