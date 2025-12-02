import React, {useState, useMemo} from 'react';
import Swal from 'sweetalert2';

const ProductList = ({products, addToCart, navigateTo}) => {
  const [filtro, setFiltro] = useState('Todos');

  const formatCategory = (cat) => {
    if (!cat) return '';
    return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
  };

  const categoriasDisponibles = useMemo(() => {
    if (!products) return ['Todos'];
    const cats = products.map((p) => p.category).filter(Boolean);
    return ['Todos', ...new Set(cats)];
  }, [products]);

  const productosFiltrados = useMemo(() => {
    if (filtro === 'Todos') {
      return products;
    }
    return products.filter((p) => p.category === filtro);
  }, [filtro, products]);

  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
  });

  const handleAddToCart = (product, event) => {
    const fueAgregado = addToCart(product);

    if (!fueAgregado) return;

    Toast.fire({
      icon: 'success',
      title: 'Agregado al carrito',
    });

    const btn = event.currentTarget;
    const originalIcon = '<i class="fas fa-cart-plus me-1"></i>';

    btn.innerHTML = '<i class="fas fa-check me-1"></i> Listo';
    btn.classList.remove('btn-agregar');
    btn.classList.add('btn-success');

    setTimeout(() => {
      btn.innerHTML = originalIcon + ' Agregar';
      btn.classList.remove('btn-success');
      btn.classList.add('btn-agregar');
    }, 1000);
  };

  return (
    <div className="col-lg-8">
      <div className="filtro-container d-flex align-items-center mb-4 p-3 bg-white rounded shadow-sm">
        <button
          className="btn btn-link me-3 icon-back-to-home"
          onClick={() => navigateTo('home')}
          title="Volver a la Tienda Principal"
          style={{color: 'var(--primary-color)', textDecoration: 'none'}}
        >
          <i className="fas fa-arrow-left fa-lg"></i>
        </button>

        <label htmlFor="filtroCategoria" className="fw-bold mb-0 me-2 text-secondary">
          Categoría:
        </label>
        <select
          id="filtroCategoria"
          className="form-select w-auto"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        >
          {categoriasDisponibles.map((cat) => (
            <option key={cat} value={cat}>
              {/* Mostramos "Todos" o el nombre formateado (Frutas) */}
              {cat === 'Todos' ? 'Todas las Categorías' : formatCategory(cat)}
            </option>
          ))}
        </select>
      </div>

      <h2 className="mb-4">Nuestros Productos</h2>

      <div id="listaProductos" className="row">
        {productosFiltrados.length === 0 ? (
          <div className="col-12 text-center py-5">
            <i className="fas fa-search fa-3x text-muted mb-3"></i>
            <p className="text-muted">No hay productos en esta categoría.</p>
          </div>
        ) : (
          productosFiltrados.map((p) => (
            <div key={p.id} className="col-md-6 mb-4">
              <div className="producto p-3 border rounded h-100 d-flex flex-column justify-content-between shadow-sm bg-white">
                <div>
                  {/* Categoría arriba a la derecha */}
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="badge bg-light text-dark border">
                      {formatCategory(p.category)}
                    </span>
                  </div>

                  <h3 className="h5 fw-bold">{p.name}</h3>
                  <p className="description small text-muted">{p.description}</p>
                </div>

                <div className="mt-3">
                  <p className="precio fs-4 fw-bold text-success mb-3">
                    $ {p.price?.toLocaleString('es-CL')}
                  </p>

                  <button
                    className="btn-agregar w-100 py-2 fw-bold"
                    onClick={(e) => handleAddToCart(p, e)}
                  >
                    <i className="fas fa-cart-plus me-1"></i> Agregar
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductList;
