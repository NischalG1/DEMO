import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard({ token }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state for adding/updating
  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    image: null,
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm((prev) => ({ ...prev, image: files[0] }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("price", form.price);
    formData.append("description", form.description);
    if (form.image) formData.append("image", form.image);

    try {
      if (editingId) {
        // Update
        await axios.put(
          `http://localhost:5000/api/products/${editingId}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        // Add new
        await axios.post("http://localhost:5000/api/products", formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setForm({ name: "", price: "", description: "", image: null });
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Failed to save product");
    }
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Failed to delete product");
    }
  };

  // Edit product (populate form)
  const handleEdit = (p) => {
    setForm({
      name: p.name,
      price: p.price,
      description: p.description,
      image: null,
    });
    setEditingId(p._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Add / Edit Product Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl shadow mb-8 flex flex-col gap-4"
      >
        <h2 className="text-2xl font-semibold">
          {editingId ? "Edit Product" : "Add New Product"}
        </h2>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          className="border px-4 py-2 rounded w-full"
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          className="border px-4 py-2 rounded w-full"
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="border px-4 py-2 rounded w-full"
          required
        />
        <input
          type="file"
          name="image"
          accept="image/*"
          onChange={handleChange}
          className="border px-4 py-2 rounded w-full"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:shadow-lg"
        >
          {editingId ? "Update Product" : "Add Product"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm({ name: "", price: "", description: "", image: null });
            }}
            className="px-4 py-2 rounded-full bg-gray-300 text-gray-800 font-semibold hover:bg-gray-400"
          >
            Cancel
          </button>
        )}
      </form>

      {/* Products List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products.map((p) => (
          <div key={p._id} className="bg-white p-4 rounded-2xl shadow flex flex-col">
            <img
              src={`http://localhost:5000${p.image}`}
              alt={p.name}
              className="w-full h-40 object-cover rounded-xl mb-2"
            />
            <h3 className="font-semibold">{p.name}</h3>
            <p className="text-gray-700 mb-1">${p.price}</p>
            <p className="text-gray-600 mb-2">{p.description}</p>
            <div className="mt-auto flex gap-2">
              <button
                onClick={() => handleEdit(p)}
                className="px-3 py-1 rounded-full bg-yellow-400 text-white hover:bg-yellow-500"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(p._id)}
                className="px-3 py-1 rounded-full bg-red-500 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
