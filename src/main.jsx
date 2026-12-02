import { BrowserRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';

import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './components/Cart/CartProvider.jsx';
import { FavoritosProvider } from './context/FavoritosProvider.jsx';

import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <CartProvider>
        <FavoritosProvider>
          <App />
        </FavoritosProvider>
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);
