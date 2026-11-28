import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import ExploreRentals from './pages/ExploreRentals';
import ProductDetails from './pages/ProductDetails';
import Auth from './pages/Auth';
import LenderPortal from './pages/LenderPortal';
import RenterPortal from './pages/RenterPortal';
import About from './pages/About';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import FAQ from './pages/FAQ';
import Help from './pages/Help';
import Admin from './pages/Admin';

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, key]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-white text-[#292929]">
        <ScrollManager />
        <Header />
        <div className="flex-1">
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<ExploreRentals />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/about" element={<About />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/help" element={<Help />} />

            {/* Preserved legacy entry routes mapped to marketplace flows */}
            <Route path="/list-product" element={<LenderPortal view="add" />} />
            <Route path="/find-rental" element={<ExploreRentals />} />

            {/* Lender Portal */}
            <Route path="/lender" element={<LenderPortal view="dashboard" />} />
            <Route path="/lender/listings" element={<LenderPortal view="listings" />} />
            <Route path="/lender/add-product" element={<LenderPortal view="add" />} />
            <Route path="/lender/edit/:productId" element={<LenderPortal view="edit" />} />
            <Route path="/lender/requests" element={<LenderPortal view="requests" />} />
            <Route path="/lender/active" element={<LenderPortal view="active" />} />
            <Route path="/lender/history" element={<LenderPortal view="history" />} />
            <Route path="/lender/notifications" element={<LenderPortal view="notifications" />} />
            <Route path="/lender/profile" element={<LenderPortal view="profile" />} />

            {/* Renter Portal */}
            <Route path="/renter" element={<RenterPortal view="dashboard" />} />
            <Route path="/renter/explore" element={<ExploreRentals />} />
            <Route path="/renter/requests" element={<RenterPortal view="requests" />} />
            <Route path="/renter/active" element={<RenterPortal view="active" />} />
            <Route path="/renter/history" element={<RenterPortal view="history" />} />
            <Route path="/renter/notifications" element={<RenterPortal view="notifications" />} />
            <Route path="/renter/profile" element={<RenterPortal view="profile" />} />

            {/* Admin Portal */}
            <Route path="/admin" element={<Admin />} />

            <Route path="*" element={<Help />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </AuthProvider>
  );
}
