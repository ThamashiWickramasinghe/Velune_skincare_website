
import React, { useEffect, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X, Package,
  ImagePlus, RefreshCw, CheckCircle2, AlertCircle
} from "lucide-react";
import "./Products.css";

const API = "http://localhost/velune/backend/api/admin/products.php";
const IMAGE_BASE = "http://localhost/velune/backend/";

const emptyForm = {
  product_name: "",
  brand: "",
  category: "",
  description: "",
  price: "",
  old_price: "",
  stock_quantity: "",
  product_status: "active",
  image: null
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const money = (value) =>
    `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;

  const imageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return IMAGE_BASE + path.replace(/^\/+/, "");
  };

  const loadProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    `${product.product_name} ${product.brand} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setPreview("");
    setModalOpen(true);
    setNotice("");
    setError("");
  };

  const openEditModal = (product) => {
    setEditingId(product.id);

    setForm({
      product_name: product.product_name || "",
      brand: product.brand || "",
      category: product.category || "",
      description: product.description || "",
      price: product.price || "",
      old_price: product.old_price || "",
      stock_quantity: product.stock_quantity ?? 0,
      product_status: product.product_status || "active",
      image: null
    });

    setPreview(imageUrl(product.image));
    setModalOpen(true);
    setNotice("");
    setError("");
  };

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setForm((previous) => ({ ...previous, image: file }));
    setPreview(URL.createObjectURL(file));
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const formData = new FormData();

      formData.append("action", editingId ? "update" : "add");

      if (editingId) {
        formData.append("id", editingId);
      }

      [
        "product_name",
        "brand",
        "category",
        "description",
        "price",
        "old_price",
        "stock_quantity",
        "product_status"
      ].forEach((key) => {
        formData.append(key, form[key] ?? "");
      });

      if (form.image) {
        formData.append("image", form.image);
      }

      const response = await fetch(API, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save product.");
      }

      setNotice(data.message);
      setModalOpen(false);
      setForm(emptyForm);
      setPreview("");

      await loadProducts();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Move "${product.product_name}" to inactive products?`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const formData = new FormData();
      formData.append("action", "delete");
      formData.append("id", product.id);

      const response = await fetch(API, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update product.");
      }

      setNotice(data.message);
      await loadProducts();

    } catch (err) {
      setError(err.message);
    }
  };

  const activeCount = products.filter(
    (p) => p.product_status === "active"
  ).length;

  const totalStock = products.reduce(
    (sum, p) => sum + Number(p.stock_quantity || 0), 0
  );

  return (
    <div className="admin-page-content products-management">

      <section className="products-welcome">
        <div>
          <p className="admin-eyebrow">YOUR SKINCARE COLLECTION</p>
          <h2>Thoughtful products, <em>beautifully managed.</em></h2>
          <p>
            Add, update and manage the essentials available in your VÉLUNE store.
          </p>
        </div>
        <div className="products-welcome-icon">
          <Package size={38} strokeWidth={1.2} />
        </div>
      </section>

      <section className="products-summary-grid">
        <article>
          <span>Total products</span>
          <strong>{products.length}</strong>
          <Package size={21} />
        </article>
        <article>
          <span>Active products</span>
          <strong>{activeCount}</strong>
          <CheckCircle2 size={21} />
        </article>
        <article>
          <span>Total stock units</span>
          <strong>{totalStock}</strong>
          <RefreshCw size={21} />
        </article>
      </section>

      <section className="admin-panel products-list-panel">

        <div className="products-toolbar">
          <div>
            <p className="admin-eyebrow">PRODUCT INVENTORY</p>
            <h3>All products</h3>
            <p>Manage your skincare products and availability.</p>
          </div>

          <button
            className="products-add-button"
            onClick={openAddModal}
          >
            <Plus size={18} />
            ADD PRODUCT
          </button>
        </div>

        <div className="products-search-row">
          <div className="products-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, brand or category..."
            />
          </div>

          <button
            className="products-refresh"
            onClick={loadProducts}
            title="Refresh products"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {notice && (
          <div className="products-message success">
            <CheckCircle2 size={17} />
            {notice}
            <button onClick={() => setNotice("")}><X size={15} /></button>
          </div>
        )}

        {error && !modalOpen && (
          <div className="products-message error">
            <AlertCircle size={17} />
            {error}
            <button onClick={() => setError("")}><X size={15} /></button>
          </div>
        )}

        {loading ? (
          <div className="products-loading">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={42} />
            <h3>No products found</h3>
            <p>
              {search
                ? "Try a different search."
                : "Start building your skincare collection by adding your first product."}
            </p>
            {!search && (
              <button onClick={openAddModal}>
                <Plus size={17} /> ADD YOUR FIRST PRODUCT
              </button>
            )}
          </div>
        ) : (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>BRAND</th>
                  <th>PRICE</th>
                  <th>STOCK</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-table-info">
                        {product.image ? (
                          <img
                            src={imageUrl(product.image)}
                            alt={product.product_name}
                          />
                        ) : (
                          <div className="product-no-image">
                            <Package size={20} />
                          </div>
                        )}
                        <div>
                          <strong>{product.product_name}</strong>
                          <small>{product.category}</small>
                        </div>
                      </div>
                    </td>

                    <td>{product.brand}</td>

                    <td>
                      <strong>{money(product.price)}</strong>
                      {Number(product.old_price) > 0 && (
                        <del className="product-old-price">
                          {money(product.old_price)}
                        </del>
                      )}
                    </td>

                    <td>
                      <span className={
                        Number(product.stock_quantity) <= 5
                          ? "stock-low"
                          : "stock-normal"
                      }>
                        {product.stock_quantity}
                      </span>
                    </td>

                    <td>
                      <span className={`product-status-badge ${
                        product.product_status === "active"
                          ? "status-active"
                          : "status-inactive"
                      }`}>
                        {product.product_status}
                      </span>
                    </td>

                    <td>
                      <div className="product-action-buttons">
                        <button
                          title="Edit product"
                          onClick={() => openEditModal(product)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Deactivate product"
                          onClick={() => deleteProduct(product)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {modalOpen && (
        <div
          className="products-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setModalOpen(false);
              setError("");
            }
          }}
        >
          <section className="products-modal">

            <div className="products-modal-heading">
              <div>
                <p className="admin-eyebrow">VÉLUNE INVENTORY</p>
                <h2>{editingId ? "Edit product" : "Add new product"}</h2>
                <p>Enter your product information below.</p>
              </div>
              <button
                onClick={() => {
                  setModalOpen(false);
                  setError("");
                }}
                disabled={saving}
                aria-label="Close"
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveProduct}>

              <div className="products-image-upload">
                <div className="products-image-preview">
                  {preview ? (
                    <img src={preview} alt="Product preview" />
                  ) : (
                    <ImagePlus size={32} />
                  )}
                </div>

                <div>
                  <strong>Product image</strong>
                  <p>JPG, PNG or WEBP. Maximum 5 MB.</p>
                  <label className="products-upload-button">
                    CHOOSE IMAGE
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImage}
                    />
                  </label>
                </div>
              </div>

              <div className="products-form-grid">

                <label>
                  PRODUCT NAME *
                  <input
                    name="product_name"
                    value={form.product_name}
                    onChange={updateField}
                    placeholder="e.g. Hydrating Serum"
                    required
                  />
                </label>

                <label>
                  BRAND *
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={updateField}
                    placeholder="e.g. ANUA"
                    required
                  />
                </label>

                <label>
                  CATEGORY *
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Cleanser">Cleanser</option>
                    <option value="Toner">Toner</option>
                    <option value="Serum">Serum</option>
                    <option value="Moisturiser">Moisturiser</option>
                    <option value="Sunscreen">Sunscreen</option>
                    <option value="Exfoliant">Exfoliant</option>
                    <option value="Mask">Mask</option>
                    <option value="Body Care">Body Care</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label>
                  SELLING PRICE (LKR) *
                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={updateField}
                    placeholder="4500"
                    required
                  />
                </label>

                <label>
                  OLD PRICE (LKR)
                  <input
                    type="number"
                    name="old_price"
                    min="0"
                    step="0.01"
                    value={form.old_price}
                    onChange={updateField}
                    placeholder="5000"
                  />
                </label>

                <label>
                  STOCK QUANTITY *
                  <input
                    type="number"
                    name="stock_quantity"
                    min="0"
                    step="1"
                    value={form.stock_quantity}
                    onChange={updateField}
                    placeholder="20"
                    required
                  />
                </label>

                {editingId && (
                  <label>
                    PRODUCT STATUS
                    <select
                      name="product_status"
                      value={form.product_status}
                      onChange={updateField}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </label>
                )}

              </div>

              <label className="products-description">
                PRODUCT DESCRIPTION
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Write a short description about this product..."
                  rows="4"
                />
              </label>

              {error && (
                <div className="products-message error">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              <div className="products-modal-actions">
                <button
                  type="button"
                  className="products-cancel-button"
                  disabled={saving}
                  onClick={() => {
                    setModalOpen(false);
                    setError("");
                  }}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="products-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "SAVING..."
                    : editingId
                      ? "SAVE CHANGES"
                      : "ADD PRODUCT"}
                </button>
              </div>

            </form>
          </section>
        </div>
      )}

    </div>
  );
}
