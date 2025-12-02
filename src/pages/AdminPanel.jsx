import React, {useState, useEffect} from 'react';
import {authFetch} from '../api'; // Ajusta la ruta si es '../api.js'
import Swal from 'sweetalert2';

const AdminPanel = ({navigateTo}) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  // --- ESTADOS USUARIOS ---
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userFormData, setUserFormData] = useState({completeName: ''});

  // --- ESTADOS PRODUCTOS ---
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  // ESTADO PARA EL BUSCADOR
  const [searchTerm, setSearchTerm] = useState('');

  // 1. CORRECCIÓN: Cambiamos 'categoryId' por 'category'
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    description: '',
    category: '', // <--- AQUI
  });

  // 🎨 PALETA DE COLORES POR CATEGORÍA
  const CATEGORY_COLORS = {
    FRUTAS: '#ff9f43', // Naranja
    VERDURAS: '#2ecc71', // Verde
    LACTEOS: '#54a0ff', // Azul
    ORGANICOS: '#10ac84', // Verde oscuro
    SEMILLAS: '#feca57', // Amarillo
    OTROS: '#8395a7', // Gris
  };

  const getBadgeColor = (cat) => CATEGORY_COLORS[cat] || '#bdc3c7';

  const formatCategory = (cat) => {
    if (!cat) return '';
    return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
  };

  // --- API CALLS ---
  const fetchUsers = async () => {
    try {
      const res = await authFetch('http://localhost:8080/api/v1/users');
      if (res.ok) setUsers(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await authFetch('http://localhost:8080/api/v1/products');
      if (res.ok) setProducts(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await authFetch('http://localhost:8080/api/v1/categories');
      if (res.ok) setCategories(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'products') {
      fetchProducts();
      fetchCategories();
    } else if (activeTab === 'dashboard') {
      fetchUsers();
      fetchProducts();
      fetchCategories();
    }
  }, [activeTab]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- LÓGICA USUARIOS ---
  const deleteUser = async (id) => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Se eliminará permanentemente el usuario.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await authFetch(`http://localhost:8080/api/v1/users/${id}`, {
            method: 'DELETE',
          });
          if (res.ok || res.status === 204) {
            Swal.fire('¡Eliminado!', 'El usuario ha sido eliminado.', 'success');
            fetchUsers();
          } else {
            Swal.fire('Error', 'No se pudo eliminar.', 'error');
          }
        } catch (error) {
          Swal.fire('Error', 'Error de conexión', error);
        }
      }
    });
  };

  const updateUser = async (id) => {
    try {
      await authFetch(`http://localhost:8080/api/v1/users/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(userFormData),
      });
      setEditingUserId(null);
      Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: 'Usuario actualizado',
        showConfirmButton: false,
        timer: 1500,
      });
      fetchUsers();
    } catch (error) {
      Swal.fire('Error', 'No se pudo actualizar', error);
    }
  };

  // --- LÓGICA PRODUCTOS ---
  const handleEditProductClick = (product) => {
    setEditingProductId(product.id);

    // 2. CORRECCIÓN: Asignamos directamente al campo 'category'
    setProductForm({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category, // <--- AQUI (El valor ya es "FRUTAS", "VERDURAS", etc.)
    });

    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleCancelEditProduct = () => {
    setEditingProductId(null);
    // 3. CORRECCIÓN: Limpiamos 'category'
    setProductForm({name: '', price: '', description: '', category: ''});
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    // 4. CORRECCIÓN: Validamos 'category'
    if (!productForm.category) {
      return Swal.fire('Atención', 'Selecciona una categoría', 'warning');
    }

    const url = editingProductId
      ? `http://localhost:8080/api/v1/products/${editingProductId}`
      : 'http://localhost:8080/api/v1/products';
    const method = editingProductId ? 'PUT' : 'POST';

    try {
      const response = await authFetch(url, {
        method: method,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(productForm),
      });

      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: editingProductId ? '¡Actualizado!' : '¡Creado!',
          text: editingProductId
            ? 'Producto actualizado correctamente'
            : 'Producto agregado al catálogo',
          confirmButtonColor: '#28a745',
        });
        handleCancelEditProduct();
        fetchProducts();
      } else {
        Swal.fire('Error', 'Hubo un problema al guardar. Revisa los datos.', 'error');
      }
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Error de conexión con el servidor', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    Swal.fire({
      title: '¿Eliminar producto?',
      text: 'Esta acción quitará el producto de la tienda.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, borrar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await authFetch(`http://localhost:8080/api/v1/products/${id}`, {
            method: 'DELETE',
          });
          if (res.ok) {
            Swal.fire('Eliminado', 'Producto borrado correctamente.', 'success');
            fetchProducts();
          } else {
            Swal.fire('Error', 'No se pudo borrar', 'error');
          }
        } catch (error) {
          Swal.fire('Error', 'Error de red', error);
        }
      }
    });
  };

  const handleBulkUpload = async () => {
    const {value: jsonString} = await Swal.fire({
      title: 'Carga Masiva de Productos',
      input: 'textarea',
      inputLabel: 'Pega tu JSON aquí',
      inputPlaceholder: '[{"name": "Manzana", "price": 1000, "category": "FRUTAS", ...}]',
      inputAttributes: {style: 'height: 200px; font-family: monospace; font-size: 12px;'},
      showCancelButton: true,
      confirmButtonText: 'Cargar',
      cancelButtonText: 'Cancelar',
      width: '700px',
    });

    if (jsonString) {
      try {
        const jsonData = JSON.parse(jsonString);
        if (!Array.isArray(jsonData))
          return Swal.fire('Error', 'Debe ser una lista [...]', 'error');

        const response = await authFetch('http://localhost:8080/api/v1/products/batch', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(jsonData),
        });

        if (response.ok) {
          Swal.fire({
            icon: 'success',
            title: '¡Carga Completada!',
            text: `Se procesaron ${jsonData.length} productos.`,
          });
          fetchProducts();
        } else {
          Swal.fire(
            'Error',
            'Revisa el formato de las categorías (deben ser mayúsculas).',
            'error'
          );
        }
      } catch (error) {
        Swal.fire('JSON Inválido', 'El texto ingresado no es correcto.', error);
      }
    }
  };

  const handleProductChange = (e) => {
    setProductForm({...productForm, [e.target.name]: e.target.value});
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-secondary">Panel de Administración</h2>
        <button onClick={() => navigateTo('home')} className="btn btn-outline-secondary">
          <i className="fas fa-home me-2"></i> Volver al Inicio
        </button>
      </div>

      <div className="btn-group mb-4 shadow-sm w-100 w-md-auto">
        <button
          className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <i className="fas fa-chart-line me-2"></i> Dashboard
        </button>
        <button
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('users')}
        >
          <i className="fas fa-users me-2"></i> Usuarios
        </button>
        <button
          className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('products')}
        >
          <i className="fas fa-apple-alt me-2"></i> Productos
        </button>
      </div>

      {/* VISTA DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="row g-4 mb-4 animate__animated animate__fadeIn">
          <div className="col-md-4">
            <div className="card text-white bg-primary h-100 shadow border-0">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase opacity-75">Usuarios</h6>
                  <h2 className="fw-bold mb-0">{users.length}</h2>
                </div>
                <i className="fas fa-users fa-3x opacity-25"></i>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-white bg-success h-100 shadow border-0">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase opacity-75">Productos</h6>
                  <h2 className="fw-bold mb-0">{products.length}</h2>
                </div>
                <i className="fas fa-leaf fa-3x opacity-25"></i>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-white bg-info h-100 shadow border-0">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase opacity-75">Categorías</h6>
                  <h2 className="fw-bold mb-0">{categories.length}</h2>
                </div>
                <i className="fas fa-tags fa-3x opacity-25"></i>
              </div>
            </div>
          </div>
          <div className="col-12">
            <div className="alert alert-light border shadow-sm p-4 mt-2">
              <h4 className="alert-heading text-primary">
                <i className="fas fa-smile-wink me-2"></i>¡Bienvenido Admin!
              </h4>
              <p className="mb-0">
                Sistema de gestión de <strong>Huerto Hogar</strong> listo. Selecciona una pestaña
                arriba para comenzar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VISTA USUARIOS */}
      {activeTab === 'users' && (
        <div className="table-responsive shadow-sm p-3 bg-white rounded border">
          <h4 className="mb-3 text-primary">Gestión de Usuarios</h4>
          <table className="table table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>
                    {editingUserId === u.id ? (
                      <input
                        className="form-control form-control-sm"
                        value={userFormData.completeName}
                        onChange={(e) =>
                          setUserFormData({...userFormData, completeName: e.target.value})
                        }
                      />
                    ) : (
                      u.completeName
                    )}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    {editingUserId === u.id ? (
                      <button className="btn btn-success btn-sm" onClick={() => updateUser(u.id)}>
                        <i className="fas fa-save"></i>
                      </button>
                    ) : (
                      <>
                        <button
                          className="btn btn-outline-info btn-sm me-2"
                          onClick={() => {
                            setEditingUserId(u.id);
                            setUserFormData({completeName: u.completeName});
                          }}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => deleteUser(u.id)}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* VISTA PRODUCTOS */}
      {activeTab === 'products' && (
        <div>
          <div
            className={`card mb-4 p-4 shadow-sm ${
              editingProductId ? 'border-warning' : 'bg-white border-0'
            }`}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className={`mb-0 ${editingProductId ? 'text-warning' : 'text-primary'}`}>
                {editingProductId ? '✏️ Editar Producto' : '➕ Agregar Nuevo Producto'}
              </h5>
              {!editingProductId && (
                <button className="btn btn-dark btn-sm" onClick={handleBulkUpload}>
                  <i className="fas fa-file-upload me-2"></i> Carga JSON
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitProduct} className="row g-3">
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nombre"
                  name="name"
                  value={productForm.name}
                  onChange={handleProductChange}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Precio"
                  name="price"
                  value={productForm.price}
                  onChange={handleProductChange}
                  required
                />
              </div>
              <div className="col-md-3">
                {/* 5. CORRECCIÓN: El nombre del select debe ser 'category' */}
                <select
                  className="form-select"
                  name="category"
                  value={productForm.category}
                  onChange={handleProductChange}
                  required
                >
                  <option value="">Categoría...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {formatCategory(c.name)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Descripción"
                  name="description"
                  value={productForm.description}
                  onChange={handleProductChange}
                  required
                />
              </div>
              <div className="col-12 text-end">
                {editingProductId && (
                  <button
                    type="button"
                    className="btn btn-secondary me-2"
                    onClick={handleCancelEditProduct}
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className={`btn ${editingProductId ? 'btn-warning' : 'btn-success'} px-4`}
                >
                  {editingProductId ? 'Guardar Cambios' : 'Agregar'}
                </button>
              </div>
            </form>
          </div>

          <div className="table-responsive shadow-sm p-3 bg-white rounded border">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 text-secondary">Inventario</h5>
              <div className="input-group" style={{maxWidth: '300px'}}>
                <span className="input-group-text bg-light">
                  <i className="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar producto..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <table className="table table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Descripcion</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-bold">{p.name}</td>
                      <td>
                        <span
                          className="badge rounded-pill"
                          style={{
                            backgroundColor: getBadgeColor(p.category),
                            fontSize: '0.85rem',
                            padding: '0.5em 0.8em',
                          }}
                        >
                          {formatCategory(p.category)}
                        </span>
                      </td>
                      <td>${p.price.toLocaleString('es-CL')}</td>
                      <td>{p.description}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-primary btn-sm me-2"
                          onClick={() => handleEditProductClick(p)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteProduct(p.id)}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center py-4 text-muted">
                      No se encontraron productos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
