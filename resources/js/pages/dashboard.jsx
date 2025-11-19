import React from "react";
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { dashboard } from "@/routes";

const breadcrumbs = [
  {
    title: "Dashboard",
    href: dashboard().url,
  },
];

export default function Dashboard() {
    const stats = [
        {
            label: "Total Projects",
            value: 6,
            sub: "2 Completed",
            icon: "📁",
            color: "bg-green-50",
        },
        {
            label: "Task",
            value: 132,
            sub: "28 Completed",
            icon: "📋",
            color: "bg-cyan-50",
        },
        {
            label: "Members",
            value: 8,
            sub: "2 Completed",
            icon: "🧑‍🤝‍🧑",
            color: "bg-green-50",
        },
        {
            label: "Productivity",
            value: "76%",
            sub: "26% Increased",
            icon: "🏃‍♂️",
            color: "bg-yellow-50",
        },
    ];

    const projects = [
        {
            name: "Website Redesign",
            date: "Jan 30, 2025",
            progress: 65,
            status: "On Track",
            statusColor: "bg-green-100 text-green-600",
            assigned: 5,
        },
        {
            name: "Marketing Campaign",
            date: "Feb 10, 2025",
            progress: 20,
            status: "Delayed",
            statusColor: "bg-red-100 text-red-600",
            assigned: 2,
        },
        {
            name: "Mobile App Development",
            date: "Mar 1, 2025",
            progress: 45,
            status: "At Risk",
            statusColor: "bg-yellow-100 text-yellow-700",
            assigned: 1,
        },
        {
            name: "Customer Portal Upgrade",
            date: "Feb 15, 2025",
            progress: 89,
            status: "On Track",
            statusColor: "bg-green-100 text-green-600",
            assigned: 1,
        },
        {
            name: "Product Launch",
            date: "Jan 25, 2025",
            progress: 100,
            status: "Completed",
            statusColor: "bg-blue-100 text-blue-600",
            assigned: 1,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-6 flex flex-col gap-6">

                {/* ===================== TOP STATS CARDS ===================== */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {stats.map((item, index) => (
                        <div
                            key={index}
                            className={`rounded-xl p-5 flex flex-col gap-2 shadow-sm border ${item.color}`}
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-gray-500 text-sm">{item.label}</p>
                                <span className="text-xl">{item.icon}</span>
                            </div>

                            <p className="text-3xl font-semibold">{item.value}</p>
                            <p className="text-xs text-gray-500">{item.sub}</p>
                        </div>
                    ))}
                </div>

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
                            {projects.map((p, i) => (
                                <tr key={i}>
                                    <td className="py-3">
                                        <div className="font-medium">{p.name}</div>
                                        <div className="text-gray-400 text-xs">{p.date}</div>
                                    </td>

                                    <td className="py-3">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{p.progress}%</span>
                                            <div className="h-2 bg-gray-200 rounded-full w-24">
                                                <div
                                                    style={{ width: `${p.progress}%` }}
                                                    className="h-2 bg-blue-500 rounded-full"
                                                />
                                            </div>
                                        </div>
                                    </td>

                                    <td className="py-3">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${p.statusColor}`}
                                        >
                                            {p.status}
                                        </span>
                                    </td>

                                    <td className="py-3">
                                        <div className="flex items-center">
                                            <div className="flex -space-x-2">
                                                {[...Array(3)].map((_, idx) => (
                                                    <img
                                                        key={idx}
                                                        className="w-7 h-7 rounded-full border"
                                                        src={`https://i.pravatar.cc/30?img=${idx + 3}`}
                                                    />
                                                ))}
                                            </div>
                                            <span className="ml-2 text-xs text-gray-500">
                                                +{p.assigned}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="py-3 text-gray-500 cursor-pointer">
                                        ⋮
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="text-center mt-4">
                        <button className="text-blue-600 text-sm font-medium">
                            View All Projects
                        </button>
                    </div>
                </div>

                {/* ===================== RIGHT SIDE BOXES (TASK PROGRESS + AI CARD) ===================== */}
                <div className="grid md:grid-cols-2 gap-6">

                    {/* Task Progress */}
                    <div className="bg-white rounded-xl p-5 shadow-sm border">
                        <h2 className="text-lg font-semibold">Task Progress</h2>

                        <p className="mt-2 text-3xl font-semibold">64%</p>

                        <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="text-gray-500">24%</span>
                            <span className="flex-1 h-1 bg-green-400"></span>
                            <span className="flex-1 h-1 bg-yellow-400"></span>
                            <span className="flex-1 h-1 bg-red-400"></span>
                        </div>

                        <div className="grid grid-cols-3 text-center mt-6">
                            <div className="p-4 rounded-lg bg-blue-50">
                                <p className="text-xl font-semibold">8</p>
                                <p className="text-xs text-gray-500">Completed</p>
                            </div>
                            <div className="p-4 rounded-lg bg-green-50">
                                <p className="text-xl font-semibold">12</p>
                                <p className="text-xs text-gray-500">In-Progress</p>
                            </div>
                            <div className="p-4 rounded-lg bg-orange-50">
                                <p className="text-xl font-semibold">14</p>
                                <p className="text-xs text-gray-500">Upcoming</p>
                            </div>
                        </div>
                    </div>

                    {/* AI Help Card */}
                    <div className="rounded-xl p-6 shadow-sm border bg-teal-500 text-white flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold leading-tight">
                                How AI assist will help you?
                            </h2>
                            <p className="text-sm mt-2 opacity-90">
                                Improve productivity using AI-powered tools.
                            </p>
                            <button className="mt-4 bg-white text-teal-600 px-4 py-2 rounded-lg font-medium">
                                Start AI
                            </button>
                        </div>

                        <img
                            src="https://cdn-icons-png.flaticon.com/512/4712/4712100.png"
                            className="w-28"
                        />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
