import React, { useState, useEffect } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head, useForm } from "@inertiajs/react";
import { Plus, X, Trash2 } from "lucide-react";
import { products as productsRoute } from "@/routes"; // renamed import to avoid name clash

const breadcrumbs = [
  {
    title: "Products",
    href: productsRoute().url,
  },
];

// helpers
function makeTempId(prefix = "t") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
function cartesian(arrays) {
  if (!arrays.length) return [];
  return arrays.reduce((a, b) => a.flatMap(x => b.map(y => [...x, y])), [[]]);
}
function generateSku(baseSku = "", labels = []) {
  const parts = [baseSku, ...labels.map(l => String(l).replace(/\s+/g, "-").toUpperCase())].filter(Boolean);
  return parts.join("-");
}

export default function Products() {
  const [showAdd, setShowAdd] = useState(false);
  const [warning, setWarning] = useState(null);

  // useForm: include attributes & variants in data so they submit with Inertia
  const { data, setData, post, processing, errors, reset } = useForm({
    name: "",
    grams: "",
    price: "",
    discount: "",
    category: "",
    image: "",
    stock: "",
    sku: "",
    // new fields for variations UI:
    attributes: [], // [{ tempId, name, options: [{ tempId, value }] }]
    variants: [],   // [{ tempId, option_values: [], option_labels: [], sku, price, stock }]
  });

  // Demo list (local). Keep name different from imported route.
  const productList = [
    { id: 1, name: "Almond Nuts Premium", sku: "ALM-500", category: "Dry Fruits", grams: 500, price: 450, discount: 10, stock: 12, image: "https://via.placeholder.com/80x80.png?text=Alm" },
    { id: 2, name: "Cashew Gold", sku: "CAS-250", category: "Dry Fruits", grams: 250, price: 380, discount: 5, stock: 0, image: "https://via.placeholder.com/80x80.png?text=Cashew" },
    { id: 3, name: "Pistachios Salted", sku: "PST-200", category: "Dry Fruits", grams: 200, price: 520, discount: 8, stock: 22, image: "https://via.placeholder.com/80x80.png?text=Pista" },
    { id: 4, name: "Organic Honey", sku: "HNY-1KG", category: "Grocery", grams: 1000, price: 750, discount: 12, stock: 10, image: "https://via.placeholder.com/80x80.png?text=Honey" },
    { id: 5, name: "Green Tea Bags", sku: "GTEA-50", category: "Beverages", grams: 50, price: 180, discount: 3, stock: 34, image: "https://via.placeholder.com/80x80.png?text=Tea" },
  ];

  // submit handler
  const handleSubmit = (e) => {
    e.preventDefault();

    // small client validation
    if (!data.name || !data.name.trim()) {
      setWarning("Product name is required.");
      return;
    }
    if (!data.price || Number(data.price) <= 0) {
      setWarning("Price is required and must be > 0.");
      return;
    }

    // prepare payload: convert attributes/options and variants to server-friendly shape
    const payload = {
      name: data.name,
      grams: data.grams,
      price: data.price,
      discount: data.discount,
      category: data.category,
      image: data.image,
      stock: data.stock,
      sku: data.sku,
      attributes: (data.attributes || []).map(a => ({
        name: a.name,
        options: (a.options || []).map(o => o.value),
      })),
      variants: (data.variants || []).map(v => ({
        sku: v.sku,
        price: v.price,
        stock: v.stock,
        option_values: v.option_values,
      })),
    };

    post("/products", {
      preserveScroll: true,
      data: payload,
      onSuccess: () => {
        reset();
        setShowAdd(false);
        setWarning(null);
      },
    });
  };

  // drawer keyboard + body scroll
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setShowAdd(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (showAdd) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [showAdd]);

  // ATTRIBUTES helpers
  const addAttribute = () => {
    const attrs = [...(data.attributes || [])];
    attrs.push({ tempId: makeTempId("a"), name: "", options: [{ tempId: makeTempId("o"), value: "" }] });
    setData("attributes", attrs);
  };
  const removeAttribute = (tempId) => {
    setData("attributes", (data.attributes || []).filter(a => a.tempId !== tempId));
  };
  const setAttributeName = (tempId, name) => {
    setData("attributes", (data.attributes || []).map(a => a.tempId === tempId ? { ...a, name } : a));
  };
  const addOption = (attrId) => {
    setData("attributes", (data.attributes || []).map(a => a.tempId === attrId ? { ...a, options: [...a.options, { tempId: makeTempId("o"), value: "" }] } : a));
  };
  const setOptionValue = (attrId, optId, value) => {
    setData("attributes", (data.attributes || []).map(a => {
      if (a.tempId !== attrId) return a;
      return { ...a, options: a.options.map(o => o.tempId === optId ? { ...o, value } : o) };
    }));
  };
  const removeOption = (attrId, optId) => {
    setData("attributes", (data.attributes || []).map(a => {
      if (a.tempId !== attrId) return a;
      return { ...a, options: a.options.filter(o => o.tempId !== optId) };
    }));
  };

  // VARIANTS helpers
  const clearVariants = () => setData("variants", []);
  const generateVariants = () => {
    setWarning(null);
    const attrs = (data.attributes || []);
    if (!attrs.length) {
      setWarning("Add at least one attribute with options to generate variants.");
      return;
    }
    // ensure every attribute has at least one non-empty option
    for (const a of attrs) {
      if (!a.name || !a.name.trim()) {
        setWarning("All attributes must have a name.");
        return;
      }
      const validOpts = (a.options || []).filter(o => o.value && o.value.toString().trim() !== "");
      if (!validOpts.length) {
        setWarning(`Attribute "${a.name || "Unnamed"}" needs at least one option.`);
        return;
      }
    }

    // build arrays of option values for cartesian
    const optionArrays = attrs.map(a => (a.options || []).filter(o => o.value && o.value.toString().trim() !== "").map(o => o.value));
    const combos = cartesian(optionArrays); // array of arrays of option values

    // guard: avoid huge combos
    if (combos.length > 500) {
      setWarning(`Too many combinations (${combos.length}). Please reduce options.`);
      return;
    }

    // map combos to variant objects
    const variants = combos.map((combo, idx) => {
      const labels = combo.map(v => String(v));
      const sku = data.sku ? generateSku(data.sku, labels) : generateSku("", labels);
      return {
        tempId: makeTempId("v"),
        option_values: combo,
        option_labels: labels,
        sku,
        price: data.price || "",
        stock: 0,
      };
    });

    // check duplicates (by sorted option_values)
    const hashes = new Set();
    for (const v of variants) {
      const key = JSON.stringify([...v.option_values].sort());
      if (hashes.has(key)) {
        setWarning("Duplicate variant combinations detected.");
        return;
      }
      hashes.add(key);
    }

    setData("variants", variants);
    setWarning(null);
  };

  const updateVariantField = (tempId, field, value) => {
    setData("variants", (data.variants || []).map(v => v.tempId === tempId ? { ...v, [field]: value } : v));
  };

  const removeVariant = (tempId) => {
    setData("variants", (data.variants || []).filter(v => v.tempId !== tempId));
  };

  const bulkSetPrice = (val) => {
    setData("variants", (data.variants || []).map(v => ({ ...v, price: val })));
  };
  const bulkSetStock = (val) => {
    setData("variants", (data.variants || []).map(v => ({ ...v, stock: val })));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Products" />

      <div className="p-6">
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Products</h2>

            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Plus size={16} />
              Add Product
            </button>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[400px] sm:min-w-full">
              <table className="min-w-[900px] w-full">
                <thead className="bg-gray-100 text-left text-sm font-semibold">
                  <tr>
                    <th className="py-3 px-3">#</th>
                    <th className="py-3 px-3">Image</th>
                    <th className="py-3 px-3">Product</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Weight</th>
                    <th className="py-3 px-3">Price</th>
                    <th className="py-3 px-3">Discount</th>
                    <th className="py-3 px-3">Stock</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {productList.map((p, index) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="py-4 px-3 font-medium">{index + 1}</td>
                      <td className="py-4 px-3">
                        <img src={p.image} className="w-12 h-12 rounded-md object-cover border" alt={p.name} />
                      </td>
                      <td className="py-4 px-3 font-medium">
                        {p.name}
                        <div className="text-xs text-gray-400">{p.sku}</div>
                      </td>
                      <td className="py-4 px-3">
                        <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-md text-xs">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-4 px-3">{p.grams} g</td>
                      <td className="py-4 px-3 font-semibold">₹{p.price}</td>
                      <td className="py-4 px-3 text-green-600 font-medium">{p.discount}%</td>
                      <td className="py-4 px-3">
                        {p.stock > 0 ? (
                          <span className="text-green-600 font-medium">In Stock</span>
                        ) : (
                          <span className="text-red-600 font-medium">Out of Stock</span>
                        )}
                      </td>
                      <td className="py-4 px-3 text-right">
                        <button className="p-2 rounded hover:bg-gray-200 transition">⋮</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-gray-500 text-sm mt-4">Your product list goes here…</p>
        </div>
      </div>

      {/* DRAWER (always mounted for smooth animation) */}
      <div
        className="fixed inset-0 z-50 pointer-events-none"
        aria-hidden={!showAdd}
      >
        {/* Overlay */}
        <div
          className={`fixed inset-0 bg-black/40 transition-opacity duration-300
            ${showAdd ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAdd(false);
          }}
        />

        {/* Drawer container aligned to right */}
        <div className="absolute inset-0 flex justify-end">
          <div
            // Panel: translate-x-full when hidden, translate-x-0 when visible
            className={`relative w-full max-w-2xl h-full bg-white shadow-xl transform transition-transform duration-300 pointer-events-auto
              ${showAdd ? "translate-x-0" : "translate-x-full"}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h3 id="drawer-title" className="text-lg font-semibold">Add Product</h3>
              <button
                onClick={() => setShowAdd(false)}
                className="p-2 rounded hover:bg-gray-100"
                aria-label="Close drawer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body (scrollable) */}
            <div className="p-6 h-[calc(100vh-72px)] overflow-y-auto">
              {/* Form */}
              <form onSubmit={handleSubmit} className="grid gap-4">

                {/* basic fields */}
                <div className="grid md:grid-cols-2 gap-2">
                  <div>
                    <input
                      type="text"
                      placeholder="Product Name"
                      className="w-full border p-2 rounded"
                      value={data.name}
                      onChange={(e) => setData("name", e.target.value)}
                    />
                    {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Category"
                      className="w-full border p-2 rounded"
                      value={data.category}
                      onChange={(e) => setData("category", e.target.value)}
                    />
                  </div>

                  <div>
                    <input
                      type="number"
                      placeholder="Weight (grams)"
                      className="w-full border p-2 rounded"
                      value={data.grams}
                      onChange={(e) => setData("grams", e.target.value)}
                    />
                  </div>

                  <div>
                    <input
                      type="number"
                      placeholder="Base Price"
                      className="w-full border p-2 rounded"
                      value={data.price}
                      onChange={(e) => setData("price", e.target.value)}
                    />
                    {errors.price && <p className="text-red-500 text-xs">{errors.price}</p>}
                  </div>

                  <div>
                    <input
                      type="number"
                      placeholder="Discount (%)"
                      className="w-full border p-2 rounded"
                      value={data.discount}
                      onChange={(e) => setData("discount", e.target.value)}
                    />
                  </div>

                  <div>
                    <input
                      type="number"
                      placeholder="Stock"
                      className="w-full border p-2 rounded"
                      value={data.stock}
                      onChange={(e) => setData("stock", e.target.value)}
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Image URL"
                      className="w-full border p-2 rounded"
                      value={data.image}
                      onChange={(e) => setData("image", e.target.value)}
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Base SKU (optional)"
                      className="w-full border p-2 rounded"
                      value={data.sku}
                      onChange={(e) => setData("sku", e.target.value)}
                    />
                  </div>
                </div>

                {/* attributes area */}
                <div className="mt-2 border rounded p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-semibold">Attributes (e.g. Size, Color)</div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={addAttribute} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">+ Add attribute</button>
                      <button type="button" onClick={clearVariants} className="px-3 py-1 bg-gray-100 rounded text-sm">Clear variants</button>
                      <button type="button" onClick={generateVariants} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Generate variants</button>
                    </div>
                  </div>

                  {warning && <div className="text-sm text-red-600 mb-2">{warning}</div>}

                  {(data.attributes || []).length === 0 && (
                    <div className="text-xs text-gray-500">No attributes yet — add one to create variants.</div>
                  )}

                  <div className="space-y-3 mt-3">
                    {(data.attributes || []).map((attr, ai) => (
                      <div key={attr.tempId} className="border rounded p-3 bg-gray-50">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <input
                            type="text"
                            placeholder="Attribute name (e.g. Size)"
                            className="flex-1 border p-2 rounded"
                            value={attr.name}
                            onChange={(e) => setAttributeName(attr.tempId, e.target.value)}
                          />
                          <button type="button" onClick={() => removeAttribute(attr.tempId)} className="p-2 rounded hover:bg-gray-200">
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="space-y-2">
                          {(attr.options || []).map((opt) => (
                            <div key={opt.tempId} className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Option value (e.g. M, Red)"
                                className="flex-1 border p-2 rounded"
                                value={opt.value}
                                onChange={(e) => setOptionValue(attr.tempId, opt.tempId, e.target.value)}
                              />
                              <button type="button" onClick={() => removeOption(attr.tempId, opt.tempId)} className="p-2 rounded hover:bg-gray-200">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          ))}

                          <div>
                            <button type="button" onClick={() => addOption(attr.tempId)} className="px-3 py-1 bg-gray-100 rounded text-sm">+ Add option</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* variants editor */}
                <div className="mt-3 border rounded p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-semibold">Variants ({(data.variants || []).length})</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Set price for all"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            bulkSetPrice(e.target.value);
                            e.target.value = "";
                          }
                        }}
                        className="w-36 border p-1 rounded text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Set stock for all"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            bulkSetStock(Number(e.target.value));
                            e.target.value = "";
                          }
                        }}
                        className="w-36 border p-1 rounded text-sm"
                      />
                    </div>
                  </div>

                  {(data.variants || []).length === 0 && <div className="text-xs text-gray-500">No variants yet. Use Generate variants to create combinations from attributes.</div>}

                  <div className="space-y-2">
                    {(data.variants || []).map((v) => (
                      <div key={v.tempId} className="flex flex-col md:flex-row md:items-center md:gap-2 border rounded p-2 bg-white">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {v.option_labels.map((lab, i) => <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 rounded">{lab}</span>)}
                          </div>
                        </div>

                        <div className="mt-2 md:mt-0 flex gap-2">
                          <input type="text" className="w-36 border p-1 rounded text-sm" placeholder="SKU" value={v.sku} onChange={(e) => updateVariantField(v.tempId, "sku", e.target.value)} />
                          <input type="number" className="w-28 border p-1 rounded text-sm" placeholder="Price" value={v.price} onChange={(e) => updateVariantField(v.tempId, "price", e.target.value)} />
                          <input type="number" className="w-24 border p-1 rounded text-sm" placeholder="Stock" value={v.stock} onChange={(e) => updateVariantField(v.tempId, "stock", e.target.value)} />
                          <button type="button" onClick={() => removeVariant(v.tempId)} className="p-2 rounded hover:bg-gray-100">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* actions */}
                <div className="flex justify-end gap-3 mt-4">
                  <button type="button" onClick={() => { setShowAdd(false); }} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
                  <button type="submit" disabled={processing} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">{processing ? "Saving..." : "Save"}</button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
