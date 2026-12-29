import { useRouterController } from './controllers/useRouterController'
import { AuthPlaceholderPage } from './views/pages/AuthPlaceholderPage'
import { JobDetailPlaceholderPage } from './views/pages/JobDetailPlaceholderPage'
import { JobsPage } from './views/pages/JobsPage'
import { LandingPage } from './views/pages/LandingPage'
import { NotFoundPage } from './views/pages/NotFoundPage'

export function App() {
  const { route, navigate } = useRouterController()

  switch (route.kind) {
    case 'landing':
      return <LandingPage onNavigate={navigate} />
    case 'jobs':
      return <JobsPage onNavigate={navigate} />
    case 'job':
      return <JobDetailPlaceholderPage slug={route.slug} onNavigate={navigate} />
    case 'login':
      return <AuthPlaceholderPage mode="login" nextPath={route.next} onNavigate={navigate} />
    case 'register':
      return <AuthPlaceholderPage mode="register" onNavigate={navigate} />
    case 'not-found':
      return <NotFoundPage path={route.path} onNavigate={navigate} />
  }
}
