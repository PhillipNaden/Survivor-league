// api/nrl-fixtures.js
export default async function handler(req, res) {
  const now = new Date();
  const season = req.query.season || String(now.getUTCMonth() + 1 >= 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear());

  try {
    const fixtures = [];

    // Fetch regular season rounds 1 to 27 from official NRL draw data
    const roundNumbers = Array.from({ length: 27 }, (_, i) => i + 1);
    const results = await Promise.allSettled(
      roundNumbers.map((round) =>
        fetch(`https://www.nrl.com/draw/data?competition=111&season=${encodeURIComponent(season)}&round=${round}`, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; LastManStandingApp/1.0)',
            'Accept': 'application/json'
          }
        }).then((r) => (r.ok ? r.json() : null))
      )
    );

    results.forEach((result, idx) => {
      if (result.status !== 'fulfilled' || !result.value?.fixtures) return;
      const roundNum = idx + 1;

      result.value.fixtures.forEach((m) => {
        if (m.type !== 'Match' || !m.homeTeam || !m.awayTeam) return;

        const kickoff_utc = m.clock?.kickOffTimeLong || null;
        if (!kickoff_utc) return;

        const isFinished = m.matchState === 'FullTime';
        const homeScore = m.homeTeam.score !== undefined ? Number(m.homeTeam.score) : null;
        const awayScore = m.awayTeam.score !== undefined ? Number(m.awayTeam.score) : null;
        const isDraw = isFinished && homeScore !== null && awayScore !== null && homeScore === awayScore;

        let winner_side = null;
        if (isFinished && !isDraw && homeScore !== null && awayScore !== null) {
          winner_side = homeScore > awayScore ? 'HOME_TEAM' : 'AWAY_TEAM';
        }

        fixtures.push({
          round_number: roundNum,
          home_name: m.homeTeam.nickName || m.homeTeam.name,
          away_name: m.awayTeam.nickName || m.awayTeam.name,
          kickoff_utc: new Date(kickoff_utc).toISOString(),
          status: isFinished ? 'FINISHED' : 'SCHEDULED',
          winner_side,
          is_draw: isDraw
        });
      });
    });

    // Fallback to TheSportsDB if NRL.com returned 0 matches
    if (fixtures.length === 0) {
      const tsdbRes = await fetch(
        `https://www.thesportsdb.com/api/v1/json/123/eventsseason.php?id=4416&s=${encodeURIComponent(season)}`
      );
      if (tsdbRes.ok) {
        const tsdbJson = await tsdbRes.json();
        (tsdbJson?.events || []).forEach((ev) => {
          const roundNum = Number(ev.intRound);
          if (!roundNum || roundNum > 27) return;

          const kickoffISO = ev.strTimestamp
            ? new Date(ev.strTimestamp.endsWith('Z') ? ev.strTimestamp : `${ev.strTimestamp}Z`).toISOString()
            : ev.dateEvent
            ? new Date(`${ev.dateEvent}T${(ev.strTime || '15:00:00').slice(0, 8)}Z`).toISOString()
            : null;
          if (!kickoffISO) return;

          const homeScore = ev.intHomeScore !== null && ev.intHomeScore !== '' ? Number(ev.intHomeScore) : null;
          const awayScore = ev.intAwayScore !== null && ev.intAwayScore !== '' ? Number(ev.intAwayScore) : null;
          const isFinished =
            (ev.strStatus === 'Match Finished' || ev.strStatus === 'FT') &&
            homeScore !== null &&
            awayScore !== null;
          const isDraw = isFinished && homeScore === awayScore;

          fixtures.push({
            round_number: roundNum,
            home_name: ev.strHomeTeam,
            away_name: ev.strAwayTeam,
            kickoff_utc: kickoffISO,
            status: isFinished ? 'FINISHED' : 'SCHEDULED',
            winner_side: isFinished && !isDraw ? (homeScore > awayScore ? 'HOME_TEAM' : 'AWAY_TEAM') : null,
            is_draw: isDraw
          });
        });
      }
    }

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ ok: true, season, fixtures });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Failed to fetch NRL fixtures'
    });
  }
}