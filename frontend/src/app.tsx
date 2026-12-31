import { useAuthController } from './controllers/useAuthController'
import { useRouterController } from './controllers/useRouterController'
import { ForgotPasswordPage } from './views/pages/ForgotPasswordPage'
import { JobDetailPlaceholderPage } from './views/pages/JobDetailPlaceholderPage'
import { JobsPage } from './views/pages/JobsPage'
import { LandingPage } from './views/pages/LandingPage'
import { LoginPage } from './views/pages/LoginPage'
import { NotFoundPage } from './views/pages/NotFoundPage'
import { RegisterPage } from './views/pages/RegisterPage'
import { ResetPasswordPage } from './views/pages/ResetPasswordPage'
import { VerifyEmailPage } from './views/pages/VerifyEmailPage'
import { OnboardingPage } from './views/pages/OnboardingPage'
import { PublicProfilePage } from './views/pages/PublicProfilePage'
export function App() {
  const { route, navigate } = useRouterController()
  const { login, register, resolvePostAuthRoute } = useAuthController()

  switch (route.kind) {
    case 'landing':
      return <LandingPage onNavigate={navigate} />
    case 'jobs':
      return <JobsPage onNavigate={navigate} />
    case 'job':
      return <JobDetailPlaceholderPage slug={route.slug} onNavigate={navigate} />
    case 'login':
      return (
        <LoginPage
          onLogin={login}
          onSuccess={(me) => navigate(resolvePostAuthRoute(me, route.next))}
        />
      )
    case 'register':
      return (
        <RegisterPage
          onRegister={register}
          onSuccess={(me) => navigate(resolvePostAuthRoute(me))}
        />
      )
    case 'forgot-password':
      return <ForgotPasswordPage />
    case 'reset-password':
      return <ResetPasswordPage />
    case 'verify-email':
      return <VerifyEmailPage />
    case 'not-found':
      return <NotFoundPage path={route.path} onNavigate={navigate} />
case 'onboarding':
      return (
        <OnboardingPage
          onSuccess={(slug, role) =>
            navigate(role === 'applicant' ? `/in/${slug}` : `/company/${slug}`)
          }
        />
      )
    case 'applicant-profile':
      return (
        <PublicProfilePage
          kind="applicant"
          slug={route.slug}
          onNavigate={navigate}
        />
      )
    case 'company-profile':
      return (
        <PublicProfilePage
          kind="company"
          slug={route.slug}
          onNavigate={navigate}
        />
      )
  }
}
