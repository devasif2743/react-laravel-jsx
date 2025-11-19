import React from "react";
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";

export default function AddProduct() {
 
    return (
        <AppLayout>
            <Head title="Add Product" />

            <div className="p-6 flex flex-col gap-6">

                {/* ===================== ACTIVE PROJECTS TABLE ===================== */}
                <div className="bg-white rounded-xl p-5 shadow-sm border">
                    <h2 className="text-lg font-semibold mb-4">Active Projects</h2>

                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-500">
                                <th className="pb-3">Name</th>
                                <th className="pb-3">Progress</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3">Assigned</th>
                                <th className="pb-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                          
                        </tbody>
                    </table>

                    <div className="text-center mt-4">
                        <button className="text-blue-600 text-sm font-medium">
                            View All Projects
                        </button>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
