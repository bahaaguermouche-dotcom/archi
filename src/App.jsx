import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import FashionWomen from './pages/FashionWomen';
import DressesCollection from './pages/DressesCollection';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import FashionMen from './pages/FashionMen';
import MenCollection from './pages/MenCollection';
import MenProductDetails from './pages/MenProductDetails';
import MenCheckout from './pages/MenCheckout';
import MenOrderSuccess from './pages/MenOrderSuccess';
import AdminSeed from './pages/AdminSeed';
import AdminSeedGaming from './pages/AdminSeedGaming';
import AdminSeedSmartTech from './pages/AdminSeedSmartTech';
import Gaming from './pages/Gaming';
import GamingCollection from './pages/GamingCollection';
import GamingProductDetails from './pages/GamingProductDetails';
import GamingCheckout from './pages/GamingCheckout';
import GamingOrderSuccess from './pages/GamingOrderSuccess';
import GamingOrders from './pages/GamingOrders';
import SmartTech from './pages/SmartTech';
import SmartTechCollection from './pages/SmartTechCollection';
import SmartTechProductDetails from './pages/SmartTechProductDetails';
import SmartTechCheckout from './pages/SmartTechCheckout';
import SmartTechOrderSuccess from './pages/SmartTechOrderSuccess';
import SmartTechOrders from './pages/SmartTechOrders';
import Culture from './pages/Culture';
import CultureCollection from './pages/CultureCollection';
import AdminSeedCulture from './pages/AdminSeedCulture';
import Navigation from './components/Navigation';
import { useTheme } from './context/ThemeContext';
import './App.css';

const DynamicProductDetails = () => {
  const { theme } = useTheme();
  if (theme === 'gaming') return <GamingProductDetails />;
  if (theme === 'fashion-men') return <MenProductDetails />;
  return <ProductDetails />;
};

const DynamicCheckout = () => {
  const { theme } = useTheme();
  if (theme === 'gaming') return <GamingCheckout />;
  if (theme === 'fashion-men') return <MenCheckout />;
  return <Checkout />;
};

const DynamicOrderSuccess = () => {
  const { theme } = useTheme();
  if (theme === 'gaming') return <GamingOrderSuccess />;
  if (theme === 'fashion-men') return <MenOrderSuccess />;
  return <OrderSuccess />;
};

function App() {
  return (
    <Router>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/category/fashion-women" element={<FashionWomen />} />
        <Route path="/category/fashion-women/dresses" element={<DressesCollection />} />
        <Route path="/category/fashion-men" element={<FashionMen />} />
        <Route path="/category/fashion-men/:sub" element={<MenCollection />} />
        <Route path="/product/:id" element={<DynamicProductDetails />} />
        <Route path="/checkout" element={<DynamicCheckout />} />
        <Route path="/order-success" element={<DynamicOrderSuccess />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/category/fashion-men/orders" element={<Orders />} />
        <Route path="/category/fashion-women/orders" element={<Orders />} />
        <Route path="/category/gaming" element={<Gaming />} />
        <Route path="/category/gaming/orders" element={<GamingOrders />} />
        <Route path="/category/gaming/:sub" element={<GamingCollection />} />
        
        {/* Smart Tech Routes */}
        <Route path="/category/smart-tech" element={<SmartTech />} />
        <Route path="/category/smart-tech/orders" element={<SmartTechOrders />} />
        <Route path="/category/smart-tech/:sub" element={<SmartTechCollection />} />
        <Route path="/product/smart-tech/:id" element={<SmartTechProductDetails />} />
        <Route path="/checkout/smart-tech" element={<SmartTechCheckout />} />
        <Route path="/order-success/smart-tech" element={<SmartTechOrderSuccess />} />

        {/* Culture & Books Routes */}
        <Route path="/category/culture" element={<Culture />} />
        <Route path="/category/culture/:sub" element={<CultureCollection />} />

        <Route path="/seed-men" element={<AdminSeed />} />
        <Route path="/seed-gaming" element={<AdminSeedGaming />} />
        <Route path="/seed-smart-tech" element={<AdminSeedSmartTech />} />
        <Route path="/seed-culture" element={<AdminSeedCulture />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
