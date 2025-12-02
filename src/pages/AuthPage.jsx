import React, {useState, useCallback} from 'react';
import '../css/estilo_login.css';

const AuthPage = ({navigateTo}) => {
  const [isLoginView, setIsLoginView] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    confirmPassword: '',
  });

  const handleChange = useCallback((e) => {
    const {name, value} = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setErrorMessage('');
      setIsLoading(true);

      if (!isLoginView && formData.password !== formData.confirmPassword) {
        setErrorMessage('Las contraseñas no coinciden.');
        setIsLoading(false);
        return;
      }

      const endpoint = isLoginView
        ? 'http://localhost:8080/api/v1/auth/login'
        : 'http://localhost:8080/api/v1/auth/register';

      const payload = isLoginView
        ? {
            email: formData.email,
            password: formData.password,
          }
        : {
            // RegisterRequest
            completeName: formData.name,
            email: formData.email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
          };

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Error en la autenticación');
        }

        if (data.token) {
          localStorage.setItem('jwt_token', data.token);

          console.log('Token guardado:', data.token);
          navigateTo('home');
        }
      } catch (error) {
        console.error('Error:', error);
        setErrorMessage('Credenciales inválidas o error de conexión.');
      } finally {
        setIsLoading(false);
      }
    },
    [isLoginView, formData, navigateTo]
  );

  const toggleView = useCallback(() => {
    setIsLoginView((prev) => !prev);
    setErrorMessage('');
    setFormData({email: '', password: '', name: '', confirmPassword: ''});
  }, []);

  const getPlaceholder = (name) => {
    switch (name) {
      case 'email':
        return 'tu@email.com';
      case 'password':
        return isLoginView ? 'Ingresa tu contraseña' : 'Crea una contraseña segura';
      case 'name':
        return 'Tu nombre completo';
      case 'confirmPassword':
        return 'Repite tu contraseña';
      default:
        return '';
    }
  };

  return (
    <section className="login-container">
      <div className="logo">
        <h1>Huerto Hogar</h1>
        <p>Productos orgánicos frescos directamente a tu hogar</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Renderizado Condicional del Input Nombre */}
        {!isLoginView && (
          <div className="input-group">
            <label htmlFor="name">Nombre completo</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder={getPlaceholder('name')}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <div className="input-group">
          <label htmlFor="email">Correo electrónico</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder={getPlaceholder('email')}
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="password">Contraseña</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder={getPlaceholder('password')}
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        {!isLoginView && (
          <div className="input-group">
            <label htmlFor="confirmPassword">Confirmar contraseña</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder={getPlaceholder('confirmPassword')}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        )}

        {/* Mensaje de Error Visual */}
        {errorMessage && (
          <div style={{color: 'red', marginBottom: '10px', textAlign: 'center'}}>
            {errorMessage}
          </div>
        )}

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? 'Procesando...' : isLoginView ? 'Iniciar Sesión' : 'Registrarse'}
        </button>
      </form>

      {/* Sección inferior (Social, Toggle, Links) - Sin Cambios Lógicos */}
      {isLoginView && (
        <>
          <div className="separator">
            <span className="line"></span>
            <p>o</p>
            <span className="line"></span>
          </div>
          <div className="social-login">
            <div className="social-btn facebook">
              <i className="fab fa-facebook-f"></i>
            </div>
            <div className="social-btn google">
              <i className="fab fa-google"></i>
            </div>
          </div>
          <div className="footer-links">
            <a href="#!" onClick={(e) => e.preventDefault()}>
              ¿Olvidaste tu contraseña?
            </a>
          </div>
        </>
      )}

      <div className="footer-links" style={{marginTop: '20px'}}>
        {isLoginView ? (
          <button onClick={toggleView} className="btn btn-register">
            Crear Cuenta
          </button>
        ) : (
          <a
            href="#!"
            onClick={(e) => {
              e.preventDefault();
              toggleView();
            }}
            className="back-to-login"
          >
            Volver a Iniciar Sesión
          </a>
        )}
      </div>

      <div className="footer-links">
        <a
          href="#!"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('home');
          }}
        >
          Volver al Inicio
        </a>
      </div>
    </section>
  );
};

export default AuthPage;
