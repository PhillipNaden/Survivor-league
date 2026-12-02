// api/afl-fixtures.js
export default async function handler(req, res) {
  const now = new Date();
  const year = req.query.year || (now.getUTCMonth() + 1 >= 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear());

  try {
    const response = await fetch(
      `https://api.squiggle.com.au/?q=games;year=${encodeURIComponent(year)};format=json`,
      {
        headers: {
          // Squiggle API v1.13+ requires an identifying User-Agent with a contact email
          'User-Agent': 'LastManStandingApp/1.0 (https://survivor-league-flax.vercel.app; admin@survivor-league-flax.vercel.app)',
          'Accept': 'application/json'
        }
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        error: `Squiggle API returned HTTP ${response.status}`
      });
    }

    const data = await response.json();
    const games = Array.isArray(data?.games) ? data.games : [];

    // Filter to regular season rounds (1-24) and normalize into your Supabase fixture format
    const fixtures = games
      .filter((g) => Number(g.is_final) === 0 && Number(g.round) > 0)
      .map((g) => {
        const isFinished = Number(g.complete) === 100;
        const hScore = g.hscore !== null && g.hscore !== undefined ? Number(g.hscore) : null;
        const aScore = g.ascore !== null && g.ascore !== undefined ? Number(g.ascore) : null;
        const isDraw = isFinished && hScore !== null && aScore !== null && hScore === aScore;

        let winner_side = null;
        if (isFinished && !isDraw) {
          if (g.winner && g.winner === g.hteam) winner_side = 'HOME_TEAM';
          else if (g.winner && g.winner === g.ateam) winner_side = 'AWAY_TEAM';
          else if (hScore !== null && aScore !== null) {
            winner_side = hScore > aScore ? 'HOME_TEAM' : 'AWAY_TEAM';
          }
        }

        const kickoff_utc = g.unixtime
          ? new Date(Number(g.unixtime) * 1000).toISOString()
          : g.date
          ? new Date(`${g.date.replace(' ', 'T')}+10:00`).toISOString()
          : null;

        return {
          round_number: Number(g.round),
          home_name: g.hteam,
          away_name: g.ateam,
          kickoff_utc,
          status: isFinished ? 'FINISHED' : 'SCHEDULED',
          winner_side,
          is_draw: isDraw
        };
      });

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ ok: true, season: String(year), fixtures });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Failed to fetch AFL fixtures from Squiggle'
    });
  }
}