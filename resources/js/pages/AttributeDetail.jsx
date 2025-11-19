import React, { useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head, useForm } from "@inertiajs/react";
import { Edit2, Trash2 } from "lucide-react";

export default function AttributeDetail({ attribute }) {
    // Example attribute structure when coming from backend:
    // attribute = { id: 1, name: "Size", values: ["36","38","40", ...] }

    const [values, setValues] = useState(attribute.values || []);

    const { data, setData, post, processing, errors, reset } = useForm({
        attribute_id: attribute.id,
        value: "",
    });

    // save new value
    const handleAdd = (e) => {
        e.preventDefault();
        if (!data.value.trim()) return;

        // optimistic UI update
        setValues([...values, data.value.trim()]);

        reset("value");

        // Example API call:
        // post("/attributes/value/store", { data });
    };

    const handleDelete = (index) => {
        if (!confirm("Delete this value?")) return;

        const updated = values.filter((v, i) => i !== index);
        setValues(updated);

        // call backend delete:
        // post("/attributes/value/delete", { value: values[index] })
    };

    const handleEdit = (index) => {
        const current = values[index];
        const updated = prompt("Edit value", current);
        if (updated && updated.trim()) {
            const arr = [...values];
            arr[index] = updated.trim();
            setValues(arr);

            // backend update:
            // post("/attributes/value/update", { old: current, new: updated })
        }
    };

    return (
        <AppLayout>
            <Head title="Attribute Detail" />

            <div className="p-6">
                <h1 className="text-lg font-semibold mb-4">Attribute Detail</h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* LEFT PANEL */}
                    <div className="lg:col-span-8">
                        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">

                            <div className="px-6 py-4 border-b">
                                <h2 className="font-medium text-base">{attribute.name}</h2>
                            </div>

                            <div className="p-6">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full">
                                        <thead className="text-left text-sm text-gray-500">
                                            <tr>
                                                <th className="py-3 w-12">#</th>
                                                <th className="py-3">Value</th>
                                                <th className="py-3 text-right">Action</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y">
                                            {values.map((val, index) => (
                                                <tr key={index} className="hover:bg-gray-50">
                                                    <td className="py-4">{index + 1}</td>

                                                    <td className="py-4">
                                                        <span className="text-sm text-gray-700">
                                                            {val}
                                                        </span>
                                                    </td>

                                                    <td className="py-4 text-right">
                                                        <div className="inline-flex items-center gap-2">

                                                            {/* EDIT */}
                                                            <button
                                                                className="p-2 rounded-full bg-cyan-50 hover:bg-cyan-100"
                                                                onClick={() => handleEdit(index)}
                                                            >
                                                                <Edit2 size={14} className="text-cyan-600" />
                                                            </button>

                                                            {/* DELETE */}
                                                            <button
                                                                className="p-2 rounded-full bg-red-50 hover:bg-red-100"
                                                                onClick={() => handleDelete(index)}
                                                            >
                                                                <Trash2 size={14} className="text-red-500" />
                                                            </button>

                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}

                                            {values.length === 0 && (
                                                <tr>
                                                    <td colSpan="3" className="py-4 text-center text-gray-400 text-sm">
                                                        No values added yet.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* RIGHT PANEL - ADD NEW ATTRIBUTE VALUE */}
                    <div className="lg:col-span-4">
                        <div className="bg-white border rounded-lg shadow-sm p-6">

                            <h3 className="text-base font-medium mb-4">Add New Attribute Value</h3>

                            <form onSubmit={handleAdd} className="space-y-4">

                                <div>
                                    <label className="text-sm text-gray-600">Attribute Name</label>
                                    <input
                                        readOnly
                                        value={attribute.name}
                                        className="w-full border rounded px-3 py-2 mt-1 bg-gray-50"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-600">Attribute Value</label>
                                    <input
                                        value={data.value}
                                        onChange={(e) => setData("value", e.target.value)}
                                        placeholder="Name"
                                        className="w-full border rounded px-3 py-2 mt-1"
                                    />
                                    {errors.value && (
                                        <p className="text-xs text-red-500 mt-1">{errors.value}</p>
                                    )}
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                        type="submit"
                                        disabled={processing}
                                    >
                                        Save
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </AppLayout>
    );
}
