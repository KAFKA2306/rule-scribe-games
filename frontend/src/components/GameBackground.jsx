import { useMemo } from 'react'

export const GameBackground = ({ games }) => {
  // Use a deterministic shuffle based on content so it's pure (SSR safe) and stable
  const shuffledGames = useMemo(() => {
    if (!games?.length) return []

    // Keep the last full batch in the shuffle before taking the 300 visible tiles.
    const tileCount = Math.ceil(300 / games.length) * games.length
    return Array.from({ length: tileCount }, (_, index) => {
      const game = games[index % games.length]
      let h = 0x811c9dc5
      const s = `${game.slug}-${index}`
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i)
        h = Math.imul(h, 0x01000193)
      }
      return { game, sort: h >>> 0 }
    })
      .sort((a, b) => a.sort - b.sort)
      .map((item) => item.game)
      .slice(0, 300)
  }, [games])

  if (!shuffledGames.length) return null

  return (
    <div className="game-background-container">
      <div className="game-background-grid">
        {shuffledGames.map((game, index) => (
          <div key={`${game.slug}-${index}`} className="bg-game-tile">
            <img
              src={`/assets/games/${game.slug}.webp`}
              alt=""
              loading="lazy"
              onError={(e) => (e.target.style.opacity = 0)}
            />
          </div>
        ))}
      </div>
      <div className="game-background-overlay" />
    </div>
  )
}
