import { LifeShell } from './pages/Life/LifeIntro.jsx';
import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import LofiBar from './components/LofiBar.jsx';
import { Life, isLifePath, usePathname } from './lib/router.jsx';
import Home from './pages/Home/Home.jsx';
import './styles/index.css';

// GitHub Pages serves 404.html for /life; it stashes the path and sends us here.
const redirect = sessionStorage.getItem('spa-redirect');
if (redirect) {
    sessionStorage.removeItem('spa-redirect');
    history.replaceState(null, '', redirect);
}

const root = document.getElementById('root');
const hydrate = root.dataset.page === (isLifePath(location.pathname) ? 'life' : 'home');

function Root() {
    const [ready, setReady] = React.useState(!hydrate);
    // Let React attach to the static first screen before adding interactive content.
    React.useEffect(() => {
        if (hydrate) React.startTransition(() => setReady(true));
    }, []);
    const path = usePathname();
    return (
        <>
            {isLifePath(path) ? (
                <Suspense fallback={<LifeShell />}>
                    <Life ready={ready} />
                </Suspense>
            ) : (
                <Home ready={ready} />
            )}
            {/* lives outside the pages, so the music keeps playing when you switch between them */}
            {ready && <LofiBar />}
        </>
    );
}

const app = (
    <React.StrictMode>
        <Root />
    </React.StrictMode>
);
if (hydrate) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
