export default async function handler(req, res) {
  const token = (
    process.env.FOOTBALL_DATA_KEY ||
    process.env.VITE_FOOTBALL_DATA_KEY ||
    ''
  ).trim();

  if (!token) {
    return res.status(500).json({
      ok: false,
      error:
        'Missing FOOTBALL_DATA_KEY in Vercel Environment Variables. Add it in Vercel -> Settings -> Environment Variables and redeploy.'
    });
  }

  try {
    const response = await fetch(
      'https://api.football-data.org/v4/competitions/PL/matches',
      {
        method: 'GET',
        headers: {
          'X-Auth-Token': token
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        status: response.status,
        error:
          data?.message ||
          `football-data.org returned HTTP ${response.status}`
      });
    }

    const mapped = (data.matches || [])
      .filter((m) => m.matchday && m.utcDate && m.homeTeam && m.awayTeam)
      .map((m) => {
        const homeScore = m.score?.fullTime?.home;
        const awayScore = m.score?.fullTime?.away;
        const isFinished = m.status === 'FINISHED' && homeScore !== null && awayScore !== null;

        return {
          round_number: Number(m.matchday),
          home_name: m.homeTeam.name || '',
          home_short: m.homeTeam.shortName || '',
          home_tla: m.homeTeam.tla || '',
          away_name: m.awayTeam.name || '',
          away_short: m.awayTeam.shortName || '',
          away_tla: m.awayTeam.tla || '',
          kickoff_utc: m.utcDate,
          status: m.status,
          finished: isFinished,
          home_score: isFinished ? Number(homeScore) : null,
          away_score: isFinished ? Number(awayScore) : null
        };
      });

    res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=300');
    return res.status(200).json({
      ok: true,
      competition: data.competition?.name || 'Premier League',
      count: mapped.length,
      fixtures: mapped
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Network error connecting to football-data.org'
    });
  }
}