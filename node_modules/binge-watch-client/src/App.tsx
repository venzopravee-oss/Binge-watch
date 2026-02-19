import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import PageLoader from './components/PageLoader'

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Movies = lazy(() => import('./pages/Movies'))
const TVShows = lazy(() => import('./pages/TVShows'))
const Popular = lazy(() => import('./pages/Popular'))
const MyList = lazy(() => import('./pages/MyList'))
const Search = lazy(() => import('./pages/Search'))
const Recommendations = lazy(() => import('./pages/Recommendations'))
const Browse = lazy(() => import('./pages/Browse'))
const NotFound = lazy(() => import('./pages/NotFound'))

function App() {
  const { user } = useAuthStore()

  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={
            <Suspense fallback={<PageLoader />}>
              <Home />
            </Suspense>
          } />
          <Route 
            path="/login" 
            element={user ? <Navigate to="/browse" replace /> : 
              <Suspense fallback={<PageLoader />}>
                <Login />
              </Suspense>
            } 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to="/browse" replace /> : 
              <Suspense fallback={<PageLoader />}>
                <Register />
              </Suspense>
            } 
          />
          <Route 
            path="/browse" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <Browse />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/movies" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <Movies />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/tv-shows" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <TVShows />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/popular" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <Popular />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/my-list" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <MyList />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/search" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <Search />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/recommendations" 
            element={user ? 
              <Suspense fallback={<PageLoader />}>
                <Recommendations />
              </Suspense>
              : <Navigate to="/login" replace />
            } 
          />
          <Route path="*" element={
            <Suspense fallback={<PageLoader />}>
              <NotFound />
            </Suspense>
          } />
        </Route>
      </Routes>
    </ErrorBoundary>
  )
}

export default App
