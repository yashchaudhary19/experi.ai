import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { AddProductPage } from './pages/AddProductPage';
import { EditProductPage } from './pages/EditProductPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { RecipesPage } from './pages/RecipesPage';
import { CarbonPage } from './pages/CarbonPage';
import { NotificationsPage } from './pages/NotificationsPage';

function App() {
  return (
    <Router>
      <AppProvider>
        <ProductProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/add" element={<AddProductPage />} />
              <Route path="/edit/:productId" element={<EditProductPage />} />
              <Route path="/product/:productId" element={<ProductDetailPage />} />
              <Route path="/recipes" element={<RecipesPage />} />
              <Route path="/carbon" element={<CarbonPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Routes>
          </Layout>
        </ProductProvider>
      </AppProvider>
    </Router>
  );
}

export default App;