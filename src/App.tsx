import { BrowserRouter as Router, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, useLayoutEffect } from 'react';
import Home from './Page/Home';
import BlogLayout from './components/BlogLayout';
import ThemeProvider from './theme/ThemeProvider';
import games from './features/song-catalog/config/games';
import { pageTitle } from './utils/pageTitle';

const Wiki = lazy(() => import('./Page/Wiki'));
const Article = lazy(() => import('./Page/Article'));
const Archive = lazy(() => import('./Page/Archive'));
const Note = lazy(() => import('./Page/Note'));
const BreakpointArticle = lazy(() => import('./Page/BreakpointArticle'));
const MuteUpstairsArticle = lazy(() => import('./Page/MuteUpstairsArticle'));
const RecallExpressArticle = lazy(() => import('./Page/RecallExpressArticle'));
const About = lazy(() => import('./Page/About'));
const Randomssiba = lazy(() => import('./Page/Randomssiba'));
const NotFound = lazy(() => import('./Page/NotFound'));
const Tools = lazy(() => import('./Page/Tools'));
const Games = lazy(() => import('./Page/Games'));
const SongCatalogHome = lazy(() => import('./features/song-catalog/components/SongCatalogHome'));
const SongCatalogPage = lazy(() => import('./features/song-catalog/components/SongCatalogPage'));

function PageTitle() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    document.title = pageTitle(pathname);
  }, [pathname]);
  return null;
}

const folderPaths = new Map([['tools', '/tools'], ['games', '/games'], ['catalog', '/songs']]);

function HomeRoute() {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  const pathname = folderPaths.get(params.get('folder') ?? '');
  if (!pathname) return <Home />;
  params.delete('folder');
  return <Navigate replace to={{ pathname, search: params.toString(), hash }} />;
}

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <PageTitle />
        <BlogLayout>
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/home" element={<HomeRoute />} />
            <Route path="/about" element={<About />} />
            <Route path="/article" element={<Article />} />
            <Route path="/article/breakpoint" element={<BreakpointArticle />} />
            <Route path="/article/mute-upstairs" element={<MuteUpstairsArticle />} />
            <Route path="/article/recall-express" element={<RecallExpressArticle />} />
            <Route path="/article/:slug" element={<Note />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/games" element={<Games />} />
            <Route path="/songs" element={<SongCatalogHome />} />
            {games.map(game => <Route key={game.id} path={game.path} element={<SongCatalogPage game={game} />} />)}
            <Route path="/wiki" element={<Wiki />} />
            <Route path="/wiki/index.html" element={<Wiki />} />
            <Route path="/randomssiba" element={<Randomssiba />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BlogLayout>
      </ThemeProvider>
    </Router>
  );
}

export default App;
