import React, {useState, useEffect, useMemo} from 'react';
import Swal from 'sweetalert2';

import HomePage from './pages/HomePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import CartPage from './pages/CartPage.jsx';
import AdminPanel from './pages/AdminPanel.jsx';

const PAGE_STORAGE_KEY = 'huertohogar_last_page';

function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    try {
      return localStorage.getItem(PAGE_STORAGE_KEY) || 'login';
    } catch (e) {
      return 'login', e;
    }
  });

  useEffect(() => {
    localStorage.setItem(PAGE_STORAGE_KEY, currentPage);
  }, [currentPage]);

  const navigateTo = (page) => setCurrentPage(page);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const handleAuthSuccess = () => {
    setIsLoggedIn(true);
    navigateTo('home');
  };

  useEffect(() => {
    document.body.className = '';
    document.body.classList.add(`page--${currentPage}`);
  }, [currentPage]);

  const [cartItems, setCartItems] = useState([]);

  const total = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.price || 0) * item.cantidad, 0);
  }, [cartItems]);

  const addToCart = (productToAdd) => {
    const existingItem = cartItems.find((item) => item.id === productToAdd.id);

    if (existingItem && existingItem.cantidad >= 5) {
      Swal.fire({
        icon: 'warning',
        title: 'Límite alcanzado',
        text: 'Solo puedes llevar un máximo de 5 unidades de este producto.',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        toast: true,
        position: 'top-end',
      });
      return false;
    }

    setCartItems((prevItems) => {
      const itemInState = prevItems.find((item) => item.id === productToAdd.id);
      if (itemInState) {
        return prevItems.map((item) =>
          item.id === productToAdd.id ? {...item, cantidad: item.cantidad + 1} : item
        );
      } else {
        return [...prevItems, {...productToAdd, cantidad: 1}];
      }
    });

    return true;
  };

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      removeProduct(id);
      return;
    }

    if (newQuantity > 5) {
      Swal.fire({
        icon: 'info',
        title: '¡Ups!',
        text: 'El máximo es 5 unidades por producto.',
        confirmButtonColor: '#2c3e50',
      });
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => (item.id === id ? {...item, cantidad: newQuantity} : item))
    );
  };

  const removeProduct = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const renderPage = () => {
    const cartProps = {cartItems, addToCart, updateQuantity, removeProduct, total};
    const navProps = {navigateTo, isLoggedIn};

    switch (currentPage) {
      case 'home':
        return <HomePage {...navProps} addToCart={addToCart} />;
      case 'login':
        return <AuthPage navigateTo={navigateTo} onAuthSuccess={handleAuthSuccess} />;
      case 'cart':
        return <CartPage {...navProps} {...cartProps} />;
      case 'admin':
        return <AdminPanel navigateTo={navigateTo} />;
      default:
        return <HomePage {...navProps} addToCart={addToCart} />;
    }
  };

  return <>{renderPage()}</>;
}

export default App;
