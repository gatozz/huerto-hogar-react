import React, {useState, useEffect, useCallback} from 'react';
import Swal from 'sweetalert2';

const NAV_LINKS = [
  {name: 'Inicio', href: 'home', isExternal: false, isPage: true},
  {name: 'Acerca de', href: '#quienes', isExternal: false, isPage: false},
  {name: 'Inicia Sesión', href: 'login', isExternal: false, isLogin: true, isPage: true},
  {
    name: 'Blog',
    href: 'https://blogs.uoc.edu/cienciasdelasalud/es/que-es-alimentacion-sostenible/?utm_source',
    isExternal: true,
    isPage: false,
  },
  {name: 'Carrito', href: 'cart', isExternal: false, isCart: true, isPage: true},
];

const Header = ({navigateTo}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false); // Estado para saber si es admin

  const hasToken = localStorage.getItem('jwt_token');

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          window
            .atob(base64)
            .split('')
            .map(function (c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join('')
        );

        const payload = JSON.parse(jsonPayload);

        const role =
          payload.role || payload.roles || (payload.authorities && payload.authorities[0]);

        if (role && role.toString().includes('ADMIN')) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (e) {
        console.error('Error al leer rol:', e);
        setIsAdmin(false);
      }
    } else {
      setIsAdmin(false);
    }
  }, [hasToken]);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    if (isMenuOpen) setIsMenuOpen(false);
  }, [isMenuOpen]);

  const handleLogout = () => {
    Swal.fire({
      title: '¿Cerrar sesión?',
      text: 'Volverás a la pantalla de inicio',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, salir',
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('jwt_token');
        setIsAdmin(false);
        navigateTo('login');
      }
    });
  };

  const handleLinkClick = (e, link) => {
    closeMenu();

    if (link.isLogin && hasToken) {
      e.preventDefault();
      handleLogout();
      return;
    }

    if (link.isPage) {
      e.preventDefault();
      navigateTo(link.href);
    }
  };

  const handleAdminClick = (e) => {
    e.preventDefault();
    closeMenu();
    navigateTo('admin');
  };

  const menuShowClass = isMenuOpen ? 'nav__link--show' : '';

  return (
    <header className="hero">
      <nav className="nav container">
        <ul className={`nav__link nav__link--menu ${menuShowClass}`}>
          {/* 1. RENDERIZADO DE LINKS NORMALES */}
          {NAV_LINKS.map((link) => (
            <li key={link.name} className="nav__items">
              <a
                href={link.href}
                className="nav__links"
                target={link.isExternal ? '_blank' : '_self'}
                onClick={(e) => handleLinkClick(e, link)}
                rel={link.isExternal ? 'noopener noreferrer' : undefined}
                style={{cursor: 'pointer'}}
              >
                {link.isCart ? (
                  <img src="/images/carrito.png" alt="Carrito" className="about__icon" />
                ) : link.isLogin && hasToken ? (
                  'Cerrar Sesión'
                ) : (
                  link.name
                )}
              </a>
            </li>
          ))}

          {/* 2. BOTÓN DE ADMIN (SOLO SI ES ADMIN) */}
          {isAdmin && (
            <li className="nav__items">
              <a
                href="#"
                className="nav__links"
                onClick={handleAdminClick}
                style={{
                  color: '#f39c12',
                  fontWeight: 'bold',
                  border: '1px solid #f39c12',
                  padding: '5px 10px',
                  borderRadius: '5px',
                }}
              >
                <i className="fas fa-user-shield me-1"></i> Panel Admin
              </a>
            </li>
          )}

          <img
            src="/images/fondoFrutas.jpg"
            className="nav__close"
            alt="Cerrar menú"
            onClick={closeMenu}
          />
        </ul>

        <div className="nav__menu" onClick={toggleMenu}>
          <img src="/images/fondoFrutas.jpg" className="nav__img" alt="Abrir menú" />
        </div>
      </nav>

      <section className="hero_container container">
        <h1 className="hero__title">Huerto Hogar</h1>
        <p className="hero__paragraph">
          ¡Únete a nosotros y disfruta de productos frescos y saludables, directo a tu hogar!
        </p>
        <a href="#testimonios" className="cta">
          Explorar productos
        </a>
      </section>
    </header>
  );
};

export default Header;
