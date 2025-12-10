import React, { useState } from "react";
import axios from "axios";

function EditProductForm({ product, onUpdated, onClose }) {
  const [form, setForm] = useState({ name: product.name, price: product.price, image: product.image, description: product.description });
  const [file, setFile] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let updatedData = { ...form };
      if (file) {
        const formData = new FormData();
        formData.append("name", form.name);
        formData.append("price", form.price);
        formData.append("description", form.description);
        formData.append("image", file);
        const res = await axios.post("http://localhost:5000/api/products", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        updatedData = res.data;
      } else {
        const res = await axios.put(`http://localhost:5000/api/products/${product._id}`, updatedData);
        updatedData = res.data;
      }
      onUpdated(updatedData);
      onClose();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded bg-gray-50">
      <h3 className="font-semibold mb-2">Edit Product</h3>
      <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Product name" className="border p-2 rounded w-full mb-2" required />
      <input type="number" name="price" value={form.price} onChange={handleChange} placeholder="Price" className="border p-2 rounded w-full mb-2" required />
      <input type="text" name="description" value={form.description} onChange={handleChange} placeholder="Product description" className="border p-2 rounded w-full mb-2" />
      <input type="text" name="image" value={form.image} onChange={handleChange} placeholder="Image URL" className="border p-2 rounded w-full mb-2" />
      <input type="file" onChange={handleFileChange} className="border p-2 rounded w-full mb-2" accept="image/*" />
      <div className="flex gap-2">
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Save</button>
        <button type="button" onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Cancel</button>
      </div>
    </form>
  );
}

export default EditProductForm;
