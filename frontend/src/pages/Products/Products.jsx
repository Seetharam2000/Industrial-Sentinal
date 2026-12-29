
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Package,
  Layers,
  IndianRupee,
  Search,
  Building2,
  Tag,
  ChevronRight,
  X,
  LoaderCircle,
  Activity,
  CircleAlert,
  CheckCircle2,
  Filter,
} from "lucide-react";
import api from "../../services/api";

function getRecords(data, keys = []) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
}

function Products() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [supplierError, setSupplierError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [selectedProduct, setSelectedProduct] = useState(null);

  // Fetch product and supplier records
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      setSupplierError("");

      const [productResponse, supplierResponse] = await Promise.all([
        api.get("/products/"),
        api.get("/suppliers/").catch((err) => {
          console.error("Supplier lookup failed:", err);
          setSupplierError("Supplier names are temporarily unavailable.");
          return null;
        }),
      ]);

      setProducts(
        getRecords(productResponse.data, [
          "products",
          "items",
        ])
      );

      if (supplierResponse) {
        setSuppliers(
          getRecords(supplierResponse.data, [
            "suppliers",
            "items",
          ])
        );
      } else {
        setSuppliers([]);
      }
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

  // Supplier lookup
  const getSupplier = (supplierId) =>
    suppliers.find(
      (supplier) => Number(supplier.id) === Number(supplierId)
    );

  const getSupplierName = (supplierId) => {
    if (supplierId == null) return "Not assigned";

    const supplier = getSupplier(supplierId);

    return supplier?.name || `Supplier #${supplierId}`;
  };

  // Currency formatting
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);

  // Category list
  const categories = useMemo(
    () =>
      [
        ...new Set(
          products
            .map((product) => product.category)
            .filter(Boolean)
        ),
      ].sort(),
    [products]
  );

  // Product metrics
  const totalUnitCost = products.reduce(
    (total, product) =>
      total + Number(product.unit_cost || 0),
    0
  );

  const assignedSuppliers = new Set(
    products
      .map((product) => product.supplier_id)
      .filter((id) => id != null)
  ).size;

  const averageUnitCost =
    products.length > 0
      ? totalUnitCost / products.length
      : 0;

  const highestUnitCost =
    products.length > 0
      ? Math.max(
          0,
          ...products.map((product) =>
            Number(product.unit_cost) || 0
          )
        )
      : 0;

  // Category distribution
  const categoryCounts = categories.map((category) => ({
    name: category,
    count: products.filter(
      (product) => product.category === category
    ).length,
  }));

  // Search and filter
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const supplierName = getSupplierName(
        product.supplier_id
      );

      const searchableText = [
        product.sku,
        product.name,
        product.category,
        supplierName,
        product.supplier_id,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(query);

      const matchesCategory =
        categoryFilter === "all" ||
        product.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, suppliers, search, categoryFilter]);

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
  };

  const selectedSupplier = selectedProduct
    ? getSupplier(selectedProduct.supplier_id)
    : null;

  return (
    <div className="space-y-6 text-[#E5E7EB]">

      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#36B6A5]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#36B6A5]">
              Inventory Intelligence
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#E5E7EB]">
            Product Management
          </h1>

          <p className="mt-1 text-sm text-[#9CA3AF]">
            Monitor product records, categories, costs and supplier relationships.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] px-4 py-2.5 text-xs font-semibold text-[#E5E7EB] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </section>

      {/* Error State */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E05D5D]/30 bg-[#E05D5D]/10 p-4">
          <div className="flex items-center gap-2 text-sm text-[#E05D5D]">
            <CircleAlert size={17} />
            {error}
          </div>

          <button
            onClick={fetchProducts}
            className="text-xs font-bold text-[#E05D5D] hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Supplier Lookup Warning */}
      {!error && supplierError && (
        <div className="flex items-center gap-2 rounded-lg border border-[#E5A33A]/30 bg-[#E5A33A]/10 p-3 text-xs text-[#E5A33A]">
          <CircleAlert size={15} />
          {supplierError} Supplier IDs will be displayed instead.
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-[#303940] bg-[#191E23] p-10 text-sm text-[#9CA3AF]">
          <LoaderCircle
            size={21}
            className="animate-spin text-[#36B6A5]"
          />
          Loading product records...
        </div>
      )}

      {!loading && !error && (
        <>
          {/* KPI Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Products"
              value={products.length}
              description="Registered product records"
              icon={<Package size={19} />}
              accent="teal"
            />

            <SummaryCard
              title="Product Categories"
              value={categories.length}
              description="Distinct product categories"
              icon={<Layers size={19} />}
              accent="neutral"
            />

            <SummaryCard
              title="Combined Unit Cost"
              value={formatCurrency(totalUnitCost)}
              description="Sum of registered product unit costs"
              icon={<IndianRupee size={19} />}
              accent="teal"
              compact
            />

            <SummaryCard
              title="Linked Suppliers"
              value={assignedSuppliers}
              description="Distinct suppliers assigned to products"
              icon={<Building2 size={19} />}
              accent="amber"
            />
          </section>

          {/* Product Intelligence Overview */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

            {/* Category Distribution */}
            <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 xl:col-span-3">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#E5E7EB]">
                    Product Category Overview
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Distribution of registered products across categories
                  </p>
                </div>

                <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
                  <Layers size={19} />
                </div>
              </div>

              {categoryCounts.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#687580]">
                  No product categories available.
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {categoryCounts.map((item) => {
                    const percentage =
                      products.length > 0
                        ? (item.count / products.length) * 100
                        : 0;

                    return (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-[#E5E7EB]">
                            {item.name}
                          </span>

                          <span className="text-xs text-[#9CA3AF]">
                            {item.count} products · {percentage.toFixed(0)}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#303940]">
                          <div
                            className="h-full rounded-full bg-[#36B6A5] transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 border-t border-[#303940] pt-4">
                <p className="text-[10px] text-[#687580]">
                  Based on {products.length} registered product records.
                </p>
              </div>
            </div>

            {/* Cost Overview */}
            <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 xl:col-span-2">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#E5E7EB]">
                    Product Cost Intelligence
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Unit-cost overview of the product catalogue
                  </p>
                </div>

                <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
                  <IndianRupee size={19} />
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-[#303940] bg-[#20272D] p-5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#687580]">
                  Combined Unit Cost
                </p>

                <p className="mt-3 break-words text-2xl font-bold tracking-tight text-[#E5E7EB]">
                  {formatCurrency(totalUnitCost)}
                </p>

                <p className="mt-2 text-[10px] text-[#687580]">
                  Sum of unit costs across registered products
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#303940] p-4">
                  <p className="text-[10px] text-[#687580]">
                    Average Unit Cost
                  </p>

                  <p className="mt-2 break-words text-base font-bold text-[#E5E7EB]">
                    {formatCurrency(averageUnitCost)}
                  </p>
                </div>

                <div className="rounded-lg border border-[#303940] p-4">
                  <p className="text-[10px] text-[#687580]">
                    Highest Unit Cost
                  </p>

                  <p className="mt-2 break-words text-base font-bold text-[#E5E7EB]">
                    {formatCurrency(highestUnitCost)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#36B6A5]/20 bg-[#36B6A5]/[0.06] p-3">
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-[#36B6A5]"
                />

                <p className="text-[10px] leading-4 text-[#9CA3AF]">
                  Cost figures are based on registered unit costs. Inventory quantities are not included.
                </p>
              </div>
            </div>
          </section>

          {/* Selected Product Details */}
          {selectedProduct && (
            <section className="overflow-hidden rounded-xl border border-[#36B6A5]/30 bg-[#191E23]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303940] p-5">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#36B6A5]">
                    <Package size={13} />
                    Product Profile
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-[#E5E7EB]">
                    {selectedProduct.name}
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    SKU: {selectedProduct.sku || "—"}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#20272D] hover:text-[#E5E7EB]"
                  aria-label="Close product details"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
                <div>
                  <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Product Information
                  </h3>

                  <div className="space-y-4">
                    <DetailItem
                      icon={<Tag size={16} />}
                      label="SKU"
                      value={selectedProduct.sku}
                    />

                    <DetailItem
                      icon={<Package size={16} />}
                      label="Product Name"
                      value={selectedProduct.name}
                    />

                    <DetailItem
                      icon={<Layers size={16} />}
                      label="Category"
                      value={selectedProduct.category}
                    />

                    <DetailItem
                      icon={<IndianRupee size={16} />}
                      label="Unit Cost"
                      value={
                        selectedProduct.unit_cost != null
                          ? formatCurrency(selectedProduct.unit_cost)
                          : "Not available"
                      }
                    />
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Supplier Relationship
                  </h3>

                  <div className="rounded-xl border border-[#303940] bg-[#20272D] p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg border border-[#36B6A5]/20 bg-[#36B6A5]/10 p-3 text-[#36B6A5]">
                        <Building2 size={20} />
                      </div>

                      <div>
                        <p className="text-[10px] text-[#687580]">
                          Assigned Supplier
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#E5E7EB]">
                          {getSupplierName(selectedProduct.supplier_id)}
                        </p>
                      </div>
                    </div>

                    {selectedProduct.supplier_id != null && (
                      <div className="mt-5 border-t border-[#303940] pt-4">
                        <p className="text-[10px] text-[#687580]">
                          Supplier ID
                        </p>

                        <p className="mt-1 text-xs font-semibold text-[#E5E7EB]">
                          {selectedProduct.supplier_id}
                        </p>

                        {selectedSupplier?.city && (
                          <p className="mt-3 text-xs text-[#9CA3AF]">
                            {[
                              selectedSupplier.city,
                              selectedSupplier.country,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}

                        {selectedSupplier?.contact_email && (
                          <p className="mt-2 break-all text-xs text-[#9CA3AF]">
                            {selectedSupplier.contact_email}
                          </p>
                        )}
                      </div>
                    )}

                    {selectedProduct.supplier_id == null && (
                      <p className="mt-4 text-xs text-[#E5A33A]">
                        No supplier is currently assigned to this product.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Product Registry */}
          <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
            <div className="border-b border-[#303940] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#E5E7EB]">
                    Product Registry
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Browse product records and supplier relationships
                  </p>
                </div>

                <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF]">
                  {filteredProducts.length} RECORDS
                </span>
              </div>

              {/* Search and Category Filter */}
              <div className="mt-5 flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search SKU, product, category or supplier..."
                    className="w-full rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-10 pr-4 text-xs text-[#E5E7EB] outline-none transition placeholder:text-[#687580] focus:border-[#36B6A5]"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
                  />

                  <select
                    value={categoryFilter}
                    onChange={(event) =>
                      setCategoryFilter(event.target.value)
                    }
                    className="w-full rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-9 pr-8 text-xs text-[#E5E7EB] outline-none focus:border-[#36B6A5] md:w-56"
                  >
                    <option value="all">All Categories</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Table */}
            {products.length === 0 ? (
              <div className="p-12 text-center">
                <Package
                  size={32}
                  className="mx-auto text-[#46535C]"
                />

                <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
                  No product records found
                </p>

                <p className="mt-1 text-xs text-[#687580]">
                  Product records will appear here when available.
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 text-center">
                <Search
                  size={28}
                  className="mx-auto text-[#46535C]"
                />

                <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
                  No matching products
                </p>

                <p className="mt-1 text-xs text-[#687580]">
                  Try a different search term or category.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#20272D]">
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Unit Cost</th>
                      <th className="px-5 py-4">Supplier</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#303940]">
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="transition hover:bg-[#20272D]/70"
                      >
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#36B6A5]/20 bg-[#36B6A5]/10 text-[#36B6A5]">
                              <Package size={17} />
                            </div>

                            <div>
                              <p className="text-xs font-bold text-[#E5E7EB]">
                                {product.name || "Unnamed Product"}
                              </p>

                              <p className="mt-1 text-[10px] text-[#687580]">
                                {product.sku || "No SKU"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#46535C] bg-[#20272D] px-2.5 py-1.5 text-[10px] font-semibold text-[#9CA3AF]">
                            <Layers size={12} />
                            {product.category || "Uncategorised"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-[#E5E7EB]">
                          {product.unit_cost != null
                            ? formatCurrency(product.unit_cost)
                            : "—"}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                            <Building2
                              size={14}
                              className="text-[#687580]"
                            />

                            {getSupplierName(product.supplier_id)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              handleSelectProduct(product)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#303940] px-3 py-2 text-[10px] font-bold text-[#9CA3AF] transition hover:border-[#36B6A5]/50 hover:bg-[#36B6A5]/10 hover:text-[#48C9B7]"
                          >
                            Details
                            <ChevronRight size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] px-5 py-3">
              <p className="text-[10px] text-[#687580]">
                Displaying {filteredProducts.length} of {products.length} products
              </p>

              <p className="flex items-center gap-1.5 text-[10px] text-[#687580]">
                <Activity size={12} className="text-[#36B6A5]" />
                Live backend records
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

/* Reusable Components */

function SummaryCard({
  title,
  value,
  description,
  icon,
  accent,
  compact = false,
}) {
  const styles = {
    teal: "bg-[#36B6A5]/10 text-[#36B6A5]",
    neutral: "bg-[#46535C]/20 text-[#9CA3AF]",
    amber: "bg-[#E5A33A]/10 text-[#E5A33A]",
  };

  return (
    <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 transition hover:border-[#46535C]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#9CA3AF]">
          {title}
        </p>

        <div className={`rounded-lg p-2.5 ${styles[accent]}`}>
          {icon}
        </div>
      </div>

      <p
        className={`mt-4 font-bold tracking-tight text-[#E5E7EB] ${
          compact ? "break-words text-xl" : "text-3xl"
        }`}
      >
        {value}
      </p>

      <p className="mt-2 text-[10px] text-[#687580]">
        {description}
      </p>
    </div>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-lg border border-[#303940] bg-[#20272D] p-2 text-[#36B6A5]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#687580]">
          {label}
        </p>

        <p className="mt-1 break-words text-xs font-medium text-[#E5E7EB]">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
}

export default Products;
