import { Route } from 'react-router-dom'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { HomePage } from '@/pages/public/HomePage'
import { PricingPage } from '@/pages/public/PricingPage'
import { ProgramsPage } from '@/pages/public/ProgramsPage'
import { ServicesPage } from '@/pages/public/ServicesPage'
import { TestimonialsPage } from '@/pages/public/TestimonialsPage'
import { TransformationsPage } from '@/pages/public/TransformationsPage'
import { routePaths } from './routePaths'

const { public: paths } = routePaths

/** Routes rendered inside PublicLayout. /login is registered separately. */
export const publicRoutes = [
  <Route key="home" index element={<HomePage />} />,
  <Route key="about" path={paths.about} element={<AboutPage />} />,
  <Route key="services" path={paths.services} element={<ServicesPage />} />,
  <Route key="programs" path={paths.programs} element={<ProgramsPage />} />,
  <Route
    key="transformations"
    path={paths.transformations}
    element={<TransformationsPage />}
  />,
  <Route key="testimonials" path={paths.testimonials} element={<TestimonialsPage />} />,
  <Route key="pricing" path={paths.pricing} element={<PricingPage />} />,
  <Route key="contact" path={paths.contact} element={<ContactPage />} />,
]
