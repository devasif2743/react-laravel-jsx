import React, { useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head, useForm,Link } from "@inertiajs/react";
import { Edit2, Trash2, Settings } from "lucide-react";
import {attributessetting,products as productsRoute} from "@/routes";
import {route} from "ziggy-js";
// import { products as productsRoute } from "@/routes"; 

const demoAttributes = [
  { id: 1, name: "Size", values: ["36","38","40","42","44","45"] },
  { id: 2, name: "Size (in gms)", values: ["100","150","175","200","300","350","400","450","500"] },
  { id: 3, name: "Flavour", values: ["Sweet","Spicy","Salted","Tangy","Mixed","Others"] },
  { id: 4, name: "Kid Size", values: ["4","6","8","10","11","12","13","14"] },
  { id: 5, name: "FOOT SIZE", values: ["35","36","37","38","39","40","41"] },
  { id: 6, name: "Fit", values: ["T1","T2"] },
  { id: 7, name: "Fabric", values: [] },
  { id: 8, name: "Size", values: ["39","40","42","44","46","48","XS","S","M","L","XL","XXL","XXXL","36","38"] },
];

const breadcrumbs = [
  {
    title: "Attributes",
    href: productsRoute().url,
  },
];
export default function Attributes() {
    
  const [showEdit, setShowEdit] = useState(false);
    const [editItem, setEditItem] = useState(null);

// Inertia form (change url to your API)
  const { data, setData, post, processing, errors, reset } = useForm({
    name: "",
  });

  const [attributes, setAttributes] = useState(demoAttributes);
  const [selected, setSelected] = useState(null);

  function addAttribute(e) {
    e.preventDefault();
    if (!data.name || !data.name.trim()) return;
    // optimistic UI add (replace with post to server)
    const next = [
      ...attributes,
      { id: Date.now(), name: data.name.trim(), values: [] },
    ];
    setAttributes(next);
    reset("name");
    // Example server call:
    // post("/attributes", { data: { name: data.name } });
  }

  function removeAttribute(id) {
    if (!confirm("Delete attribute?")) return;
    setAttributes(attributes.filter(a => a.id !== id));
    // call server delete...
  }

  function editAttribute(id) {
    const attr = attributes.find(a => a.id === id);
    if (!attr) return;
    const newName = prompt("Edit attribute name", attr.name);
    if (newName && newName.trim()) {
      setAttributes(attributes.map(a => a.id === id ? { ...a, name: newName.trim() } : a));
    }
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="All Attributes" />

      <div className="p-6">
        <h1 className="text-lg font-semibold mb-4">All Attributes</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: table (span 8 on lg) */}
          <div className="lg:col-span-8">
            <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b">
                <div className="text-base font-medium">Attributes</div>
              </div>

              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="text-left text-sm text-gray-500">
                      <tr>
                        <th className="py-3 px-4 w-12">#</th>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Values</th>
                        <th className="py-3 px-4 text-right">Options</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {attributes.map((a, idx) => (
                        <tr key={a.id} className="hover:bg-gray-50">
                          <td className="py-4 px-4 text-sm font-medium">{idx + 1}</td>

                          <td className="py-4 px-4 text-sm">
                            <div className="font-medium">{a.name}</div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-2">
                              {a.values && a.values.length > 0 ? (
                                a.values.map((v, i) => (
                                  <span
                                    key={i}
                                    className="text-xs px-2 py-1 rounded bg-gray-100 border text-gray-700"
                                  >
                                    {v}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400">—</span>
                              )}
                            </div>
                          </td>

                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                title="Settings"
                                 href={route('attributessetting', a.id)}
                             
                                className="p-2 rounded-full bg-violet-100 hover:bg-violet-200"
                              >
                                <Settings size={14} className="text-violet-700" />
                              </Link>

                              <button
                                title="Edit"
                               
                                onClick={() => {
                                     setEditItem(a),
                                    setShowEdit(true)
                                        // editAttribute(a.id)
                                
                                }}
                                className="p-2 rounded-full bg-cyan-50 hover:bg-cyan-100"
                              >
                                <Edit2 size={14} className="text-cyan-600" />
                              </button>

                              <button
                                title="Delete"
                                onClick={() => removeAttribute(a.id)}
                                className="p-2 rounded-full bg-red-50 hover:bg-red-100"
                              >
                                <Trash2 size={14} className="text-red-500" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

          {/* Right: add new card (span 4 on lg) */}
          <div className="lg:col-span-4">
            <div className="bg-white border rounded-lg shadow-sm p-6">
              <h3 className="text-base font-medium mb-4">Add New Attribute</h3>

              <form onSubmit={addAttribute} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Name</label>
                  <input
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    placeholder="Name"
                    className="w-full border rounded px-3 py-2 text-sm"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={processing}
                    className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              </form>

              {/* optional quick list / preview */}
              <div className="mt-6 border-t pt-4">
                <div className="text-xs text-gray-500 mb-2">Quick preview</div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-600 rounded" />
                    <div className="text-gray-700">Attributes summary: {attributes.length}</div>
                  </div>
                  <div className="text-xs text-gray-400">Click the settings icon to manage values for each attribute.</div>
                </div>
              </div>
            </div>

            {/* small spacer card for mobile layout balance */}
            <div className="hidden md:block mt-6"></div>
          </div>
        </div>
      </div>
      {/* ====================== EDIT DRAWER ====================== */}
        <div
        className={`fixed inset-0 z-50 flex justify-end transition ${
            showEdit ? "pointer-events-auto" : "pointer-events-none"
        }`}
        >
        {/* Overlay */}
        <div
            className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
            showEdit ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setShowEdit(false)}
        />

        {/* Drawer */}
        <div
            className={`relative w-full max-w-md bg-white h-full shadow-xl transform transition-transform duration-300 ${
            showEdit ? "translate-x-0" : "translate-x-full"
            }`}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold">Edit Attribute</h2>
            <button
                className="p-2 hover:bg-gray-100 rounded"
                onClick={() => setShowEdit(false)}
            >
                ✕
            </button>
            </div>

            {/* Body */}
            <div className="p-6">
            {editItem && (
                <form
                onSubmit={(e) => {
                    e.preventDefault();

                    // Update UI (replace with API later)
                    const updated = attributes.map((x) =>
                    x.id === editItem.id ? { ...x, name: editItem.name } : x
                    );

                    setAttributes(updated);
                    setShowEdit(false);
                }}
                className="space-y-4"
                >
                <div>
                    <label className="text-sm text-gray-600">Attribute Name</label>
                    <input
                    className="w-full border rounded px-3 py-2 mt-1"
                    value={editItem.name}
                    onChange={(e) =>
                        setEditItem({ ...editItem, name: e.target.value })
                    }
                    />
                </div>

                <div className="flex justify-end">
                    <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                    Save Changes
                    </button>
                </div>
                </form>
            )}
            </div>
        </div>
        </div>
    {/* ====================== END EDIT DRAWER ====================== */}

    </AppLayout>
  );
}
