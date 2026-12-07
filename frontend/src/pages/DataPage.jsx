import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { api } from '../lib/api'

const PAGE_SIZE = 100

async function fetchAllGames() {
  const games = []
  let total = null

  while (total === null || games.length < total) {
    const response = await api.get(`/api/games?limit=${PAGE_SIZE}&offset=${games.length}`)
    if (!response || !Array.isArray(response.games) || !Number.isInteger(response.total)) {
      throw new Error('ゲーム一覧APIの応答形式を確認できませんでした。')
    }
    if (response.games.length === 0 && games.length < response.total) {
      throw new Error('ゲーム一覧の取得が途中で止まりました。再試行してください。')
    }

    games.push(...response.games)
    total = response.total
  }

  return games
}

/** @param {{title: string, counts: Array<[string, number]>, unit: string}} props */
function CountCard({ title, counts, unit }) {
  return (
    <div className="stat-card">
      <h3>{title}</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {counts.map(([label, count]) => (
          <li
            key={label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.5rem 0',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <span>{label}{unit}</span>
            <span style={{ fontWeight: 600 }}>{count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** @param {Record<string, number>} counts */
const topTen = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)

/** @typedef {{total: number, playerCounts: Array<[string, number]>, playTimes: Array<[string, number]>, recentGames: Array<{slug: string, title_ja: string}>}} Stats */
/** @typedef {{status: 'loading'} | {status: 'error'} | {status: 'ready', stats: Stats}} LoadState */
function DataPage() {
  const [state, setState] = useState(/** @type {LoadState} */ ({ status: 'loading' }))
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchAllGames().then((list) => {
      if (cancelled) return
      const playerCounts = {}
      const playTimes = {}
      for (const game of list) {
        const players = `${game.min_players}-${game.max_players}`
        const time = game.play_time || 'Unknown'
        playerCounts[players] = (playerCounts[players] || 0) + 1
        playTimes[time] = (playTimes[time] || 0) + 1
      }
      setState({ status: 'ready', stats: {
        total: list.length,
        playerCounts: topTen(playerCounts),
        playTimes: topTen(playTimes),
        recentGames: list.slice(0, 10),
      } })
    }).catch((err) => {
      if (cancelled) return
      console.error('Failed to load game data statistics:', err)
      setState({ status: 'error' })
    })
    return () => { cancelled = true }
  }, [reloadKey])

  return (
    <div className="app-container">
      <Helmet>
        <title>データ | ボドゲのミカタ</title>
      </Helmet>

      <header className="main-header">
        <Link to="/" className="brand">
          <span className="logo-icon">♜</span>
          <h1>ボドゲのミカタ</h1>
        </Link>
        <nav>
          <span style={{ color: 'var(--accent-primary)' }}>📊 データ</span>
        </nav>
      </header>

      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '2rem' }}>📊 ゲームデータ統計</h2>

        {state.status === 'error' ? (
          <div className="page-state page-state--error" role="alert">
            <p>ゲームデータを読み込めませんでした。通信を確認して再試行してください。</p>
            <button
              type="button"
              onClick={() => {
                setState({ status: 'loading' })
                setReloadKey((current) => current + 1)
              }}
            >
              再試行
            </button>
          </div>
        ) : state.status === 'loading' ? (
          <div className="spinner" />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem',
            }}
          >
            <div className="stat-card">
              <h3>🎲 総ゲーム数</h3>
              <p style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                {state.stats.total}
              </p>
            </div>

            <CountCard title="👥 プレイ人数別" counts={state.stats.playerCounts} unit="人" />
            <CountCard title="⏱️ プレイ時間別" counts={state.stats.playTimes} unit="分" />

            <div className="stat-card" style={{ gridColumn: '1 / -1' }}>
              <h3>🆕 最新ゲーム</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {state.stats.recentGames.map((game) => (
                  <Link
                    key={game.slug}
                    to={`/?q=${encodeURIComponent(game.title_ja)}`}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'var(--bg-tertiary)',
                      borderRadius: '0.5rem',
                      color: 'var(--text-primary)',
                      textDecoration: 'none',
                    }}
                  >
                    {game.title_ja}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="main-footer">© {new Date().getFullYear()} ボドゲのミカタ</footer>
    </div>
  )
}

export default DataPage
