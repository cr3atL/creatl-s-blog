import { Link } from 'react-router-dom';
import WorksHeader from '../components/WorksHeader';
import tools from '../data/tools';
import '../styles/pages/tools.css';

export default function Tools() {
  return (
    <div className="content-page tools-page">
      <WorksHeader />
      <ul className="tools-list" data-motion-section>
        {tools.map(tool => <li key={tool.key}>
          <Link to={tool.path} className="tool-entry">
            <span className="tool-entry__body">
              <span className="tool-entry__title">{tool.title}</span>
              <span className="tool-entry__description">{tool.description}</span>
            </span>
            <span aria-hidden="true" className="tool-entry__arrow">↗</span>
          </Link>
        </li>)}
      </ul>
    </div>
  );
}
