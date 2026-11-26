import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import RouteSkeleton from './components/RouteSkeleton.jsx';

// Route-level code splitting via React.lazy() (Slide 8)
const PhotoGalleryLayout = lazy(() => import('./hw1/PhotoGalleryLayout.jsx'));
const SwipeDeck = lazy(() => import('./hw2/SwipeDeck.jsx'));
const FairPlayAppealPortal = lazy(() => import('./hw3/FairPlayAppealPortal.jsx'));
const DossierView = lazy(() => import('./hw3/DossierView.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/gallery" replace />} />
        <Route
          path="gallery"
          element={
            <Suspense fallback={<RouteSkeleton label="Loading Photo & Evidence Gallery..." />}>
              <PhotoGalleryLayout />
            </Suspense>
          }
        />
        <Route
          path="swipe"
          element={
            <Suspense fallback={<RouteSkeleton label="Loading Interactive Card-Swipe Deck..." />}>
              <SwipeDeck />
            </Suspense>
          }
        />
        <Route
          path="appeal"
          element={
            <Suspense fallback={<RouteSkeleton label="Loading Fair-Play Appeal Tribunal..." />}>
              <FairPlayAppealPortal />
            </Suspense>
          }
        >
          <Route index element={<Navigate to="/appeal/dossier/himass" replace />} />
          <Route path="dossier/:playerID" element={<DossierView />} />
        </Route>
        <Route path="*" element={<Navigate to="/gallery" replace />} />
      </Route>
    </Routes>
  );
}
