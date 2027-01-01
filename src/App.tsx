import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, testFirestoreConnection } from './lib/firebase';
import { fetchPublicSiteData, type PublicSiteData } from './lib/repository';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VIDEOS,
} from './data/defaults';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicSite } from './components/PublicSite';
import { AdminDashboard } from './components/admin/AdminDashboard';

const INITIAL_DATA: PublicSiteData = {
  config: DEFAULT_SITE_CONFIG,
  projects: DEFAULT_PROJECTS,
  videos: DEFAULT_VIDEOS,
  services: DEFAULT_SERVICES,
  testimonials: DEFAULT_TESTIMONIALS,
  isFromDatabase: false,
};

export default function App() {
  const [view, setView] = useState<'public' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'public'
  );
  const [siteData, setSiteData] = useState<PublicSiteData>(INITIAL_DATA);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadPublicData = useCallback(async () => {
    const data = await fetchPublicSiteData();
    setSiteData(data);
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    loadPublicData();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setView('admin');
      } else if (window.location.hash === '' || window.location.hash === '#top') {
        setView('public');
      }
    };
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [loadPublicData]);

  const openAdmin = () => {
    window.location.hash = '#admin';
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitAdmin = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setView('public');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      {view === 'admin' ? (
        <AdminDashboard
          user={user}
          authReady={authReady}
          onExit={exitAdmin}
          onPublicDataChanged={loadPublicData}
        />
      ) : (
        <PublicSite
          config={siteData.config}
          projects={siteData.projects}
          videos={siteData.videos}
          services={siteData.services}
          testimonials={siteData.testimonials}
          onOpenAdmin={openAdmin}
        />
      )}
    </ErrorBoundary>
  );
}
