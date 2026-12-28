
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Package,
  Layers,
  IndianRupee,
} from "lucide-react";
import api from "../../services/api";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products/");

      const data = response.data;
      const records = Array.isArray(data)
        ? data
        : data?.items ?? data?.products ?? [];

      setProducts(records);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load products. Please check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = new Set(
    products.map((product) => product.category).filter(Boolean)
  );

  const totalValue = products.reduce(
    (total, product) =>
      total + Number(product.unit_cost || 0),
    0
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Product Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage products, categories and supply chain inventory.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Package size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Products</p>
              <p className="text-2xl font-bold text-slate-900">
                {products.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <Layers size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Product Categories</p>
              <p className="text-2xl font-bold text-slate-900">
                {categories.size}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <IndianRupee size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Combined Unit Cost
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(totalValue)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Products table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            All Products
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading product records...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No product records found in the database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Unit Cost</th>
                  <th className="px-6 py-4">Supplier ID</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                      {product.sku || "—"}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-700">
                      {product.name || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {product.category || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {product.unit_cost != null
                        ? formatCurrency(Number(product.unit_cost))
                        : "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {product.supplier_id ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;
