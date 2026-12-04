import { HashRouter, Route, Routes } from 'react-router'
import { ModeProvider } from './context/ModeContext'
import SiteLayout from './layouts/SiteLayout'
import Home from './pages/Home'
import Cases from './pages/Cases'
import Honeytoken from './pages/Honeytoken'
import ConfigDrift from './pages/ConfigDrift'
import Sast from './pages/Sast'
import ContainerScanning from './pages/ContainerScanning'
import Glossary from './pages/Glossary'
import ResponsibleUse from './pages/ResponsibleUse'
import About from './pages/About'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <ModeProvider>
      <HashRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="cases" element={<Cases />} />
            <Route path="cases/honeytoken" element={<Honeytoken />} />
            <Route path="cases/config-drift" element={<ConfigDrift />} />
            <Route path="cases/sast" element={<Sast />} />
            <Route path="cases/container-scanning" element={<ContainerScanning />} />
            <Route path="glossary" element={<Glossary />} />
            <Route path="responsible-use" element={<ResponsibleUse />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ModeProvider>
  )
}
