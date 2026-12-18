import './styles/responsive.css';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useLayoutEffect } from 'react';
import Home from './Page/Home';
import { getGameById } from './features/song-catalog/config/games';
import { pageTitle } from './utils/pageTitle';

const Article = lazy(() => import('./Page/Article'));
const Archive = lazy(() => import('./Page/Archive'));
const Note = lazy(() => import('./Page/Note'));
const BreakpointArticle = lazy(() => import('./Page/BreakpointArticle'));
const MuteUpstairsArticle = lazy(() => import('./Page/MuteUpstairsArticle'));
const About = lazy(() => import('./Page/About'));
const Randomssiba = lazy(() => import('./Page/Randomssiba'));
const NotFound = lazy(() => import('./Page/NotFound'));
const Tools = lazy(() => import('./Page/Tools'));
const Games = lazy(() => import('./Page/Games'));
const SongCatalogHome = lazy(() => import('./features/song-catalog/components/SongCatalogHome'));
const SongCatalogPage = lazy(() => import('./features/song-catalog/components/SongCatalogPage'));

function PageTitle() {
  const { pathname, search } = useLocation();

  useLayoutEffect(() => {
    document.title = pageTitle(pathname, search);
  }, [pathname, search]);

  return null;
}

const SongCatalogRoot = () => <SongCatalogHome />;

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <PageTitle />
      <Suspense fallback={<div className="route-loading" role="status">正在加载页面…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/article" element={<Article />} />
          <Route path="/article/breakpoint" element={<BreakpointArticle />} />
          <Route path="/article/mute-upstairs" element={<MuteUpstairsArticle />} />
          <Route path="/article/:slug" element={<Note />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/games" element={<Games />} />
          <Route path="/songs" element={<SongCatalogRoot />} />
          <Route path="/songs/maimai" element={<SongCatalogPage game={getGameById('maimai')} />} />
          <Route path="/songs/chunithm" element={<SongCatalogPage game={getGameById('chunithm')} />} />
          <Route path="/songs/sdvx" element={<SongCatalogPage game={getGameById('sdvx')} />} />
          <Route path="/randomssiba" element={<Randomssiba />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
