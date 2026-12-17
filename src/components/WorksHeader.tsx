import { NavLink } from 'react-router-dom';

export default function WorksHeader() {
  return <header className="works-header" data-motion-section>
    <h1>作品</h1>
    <nav aria-label="作品分类">
      <NavLink to="/tools">工具</NavLink>
      <NavLink to="/games">游戏</NavLink>
    </nav>
  </header>;
}
