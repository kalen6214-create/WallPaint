import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Studio from './pages/Studio.jsx';
import Auth from './pages/Auth.jsx';
import Projects from './pages/Projects.jsx';
import Footer from './components/Footer.jsx';
export default function App() {
  return <>
  <Navbar />
  <main>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/studio" element={<Studio />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route path="/projects" element={<Projects />} />
      </Routes>
      </main>
      <Footer />
      </>;
}
