import ResponsiveLayout from '../components/ResponsiveLayout';
import WorksHeader from '../components/WorksHeader';
import games from '../data/games';
import { trackEvent } from '../utils/analytics';
import '../styles/pages/content-pages.css';
import '../styles/pages/tools.css';

export default function Games() {
  return <ResponsiveLayout blog>
    <div className="content-page games-page">
      <WorksHeader />
      <ul className="tools-list" data-motion-section>
        {games.map(game => <li key={game.key}>
          <a href={game.path} className="tool-entry" target="_blank" rel="noopener noreferrer"
            onClick={() => trackEvent('Navigation', 'Click', game.analyticsLabel)}>
            <span className="tool-entry__body">
              <span className="tool-entry__title">{game.title}</span>
              <span className="tool-entry__description">{game.description}</span>
            </span>
            <span aria-hidden="true" className="tool-entry__arrow">↗</span>
          </a>
        </li>)}
      </ul>
    </div>
  </ResponsiveLayout>;
}
