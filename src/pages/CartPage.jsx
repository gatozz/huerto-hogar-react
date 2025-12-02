// src/pages/CartPage.jsx
import React, {useState, useEffect, useRef} from 'react';
import ProductList from '../components/Cart/ProductList.jsx';
import CartSidebar from '../components/Cart/CartSidebar.jsx';
import {authFetch} from '../api.js';

import '../css/estilo_carrito.css';

const CartPage = ({navigateTo, addToCart, cartItems, updateQuantity, removeProduct, total}) => {
  const [isCartFixed, setIsCartFixed] = useState(false);
  const headerRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');

    if (!token) {
      console.warn('Acceso denegado: No hay sesión activa.');
      navigateTo('login');
      return;
    }

    const fetchProducts = async () => {
      try {
        const response = await authFetch('http://localhost:8080/api/v1/products');
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        } else {
          console.error('Error al cargar productos');
          setError('No se pudieron cargar los productos.');
        }
      } catch (err) {
        console.error(err);
        setError('Error de conexión con el servidor.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    const handleScroll = () => {
      if (headerRef.current) {
        const headerBottom = headerRef.current.getBoundingClientRect().bottom;
        if (headerBottom < 20) {
          setIsCartFixed(true);
        } else {
          setIsCartFixed(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navigateTo]);

  return (
    <>
      {/* HEADER LIMPIO (Sin botón de cerrar sesión) */}
      <div className="header text-center" ref={headerRef}>
        <a href="#" onClick={() => navigateTo('home')} className="text-white text-decoration-none">
          <h1>
            <i className="fas fa-leaf me-2"></i>Huerto Hogar
          </h1>
        </a>
        <p>Productos frescos y orgánicos directamente a tu hogar</p>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="container">
        <div className="row">
          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div className="col-lg-8 text-center mt-5">
              <h3>
                <i className="fas fa-spinner fa-spin"></i> Cargando productos...
              </h3>
            </div>
          ) : (
            <ProductList products={products} addToCart={addToCart} navigateTo={navigateTo} />
          )}

          <CartSidebar
            cartItems={cartItems}
            updateQuantity={updateQuantity}
            removeProduct={removeProduct}
            total={total}
            isCartFixed={isCartFixed}
          />
        </div>
      </div>
    </>
  );
};

export default CartPage;
