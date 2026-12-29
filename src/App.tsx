import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { ProductPage } from './pages/ProductPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { AboutPage } from './pages/AboutPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { ParticleBackground } from './components/ParticleBackground';

export default function App() {
  return (
    <>
      <ParticleBackground />
      <div className="relative z-10 min-h-screen">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AboutPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/workspace" element={<WorkspacePage />} />
          </Routes>
        </BrowserRouter>
      </div>
    </>
  );
}
