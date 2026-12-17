import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ResponsiveLayout from '../../../components/ResponsiveLayout';
import games from '../config/games';
import '../styles/song-catalog.css';

function useSheetCounts() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    // Update each row independently so a slow mirror never holds up the other games.
    async function load(game) {
      let count = null;
      try {
        const response = await fetch(`${game.dataSource}/data.json`, { signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { songs } = await response.json();
        if (Array.isArray(songs)) {
          count = songs.reduce((sum, song) => sum + (Array.isArray(song.sheets) ? song.sheets.length : 0), 0);
        }
      } catch {
        // The game link remains usable when the count is unavailable.
      }
      if (!signal.aborted) setCounts(previous => ({ ...previous, [game.id]: count }));
    }
    games.forEach(load);
    return () => controller.abort();
  }, []);

  return counts;
}

export default function SongCatalogHome() {
  const { state } = useLocation();
  const previousGame = useRef(null);
  const counts = useSheetCounts();
  useEffect(() => {
    previousGame.current?.focus();
  }, [state?.catalogGameId]);

  return <ResponsiveLayout blog>
    <div className="song-catalog-home">
      <h1 className="song-catalog-home__title" data-motion-section>音游曲库</h1>
      <ul className="song-catalog-home__grid" aria-label="可用游戏" data-motion-section>
        {games.map(game => {
          const count = counts[game.id];
          return <li key={game.id}>
            <Link to={game.path} className="song-catalog-home__card"
              ref={game.id === state?.catalogGameId ? previousGame : null}
              aria-label={`打开 ${game.label} 曲库`} aria-describedby={`sheets-${game.id}`}>
              <img className={`song-catalog-home__logo song-catalog-home__logo--${game.id}`}
                src={game.icon} alt="" />
              <span className="song-catalog-home__label">{game.label}</span>
              <span className="song-catalog-home__count" id={`sheets-${game.id}`}>
                {count === undefined ? '统计中…' : count === null ? '数量暂不可用' :
                  <><b>{count.toLocaleString('zh-CN')}</b> 张谱面</>}
              </span>
              <span className="song-catalog-home__open" aria-hidden="true">→</span>
            </Link>
          </li>;
        })}
      </ul>
      <footer className="song-catalog-home__sources" aria-label="数据来源" data-motion-section>
        <span>数据来自 arcade-songs 镜像</span>
      </footer>
    </div>
  </ResponsiveLayout>;
}
