import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChatbot from './components/AIChatbot';
import Home from './pages/Home';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ScrollToTop from './components/ScrollToTop';
import { TermsOfService, PrivacyPolicy, RiskDisclaimer } from './pages/Legal';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import PaymentSuccess from './pages/PaymentSuccess';
import Checkout from './pages/Checkout';
import Academy from './pages/Academy';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-black text-white selection:bg-electric-blue/30">

          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={
                <PrivateRoute>
                  <Admin />
                </PrivateRoute>
              } />
              <Route path="/dashboard" element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              } />
              <Route path="/profile" element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              } />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/risk" element={<RiskDisclaimer />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/checkout/:tier" element={<Checkout />} />
              <Route path="/academy" element={<Academy />} />
            </Routes>
          </main>
          <Footer />
          <AIChatbot />
          <ScrollToTop />

          {/* Global decorative elements */}
          <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
            <div className="absolute top-[20%] left-[-10%] w-[40%] h-[40%] bg-electric-blue/5 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[10%] right-[-10%] w-[50%] h-[50%] bg-deep-indigo/5 rounded-full blur-[150px]"></div>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
