import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface ClientRow {
    id: number;
    company_name: string;
    user_name: string | null;
    user_email: string | null;
    industry: string | null;
    status: string;
    content_count: number;
    plan: string | null;
    price: number | null;
    subscription_status: string | null;
    created_at: string;
}

interface Props {
    clients: ClientRow[];
}

export default function AdminClients({ clients }: Props) {
    const [filter, setFilter] = useState('all');
    const [processing, setProcessing] = useState<number | null>(null);

    const filtered = filter === 'all'
        ? clients
        : clients.filter((c) => c.status === filter);

    const handleImpersonate = (client: ClientRow) => {
        if (!confirm(`Login as ${client.user_name}?`)) return;
        setProcessing(client.id);
        router.post(`/admin/clients/${client.id}/impersonate`, {}, {
            onFinish: () => setProcessing(null),
        });
    };

    const handleToggleStatus = (client: ClientRow) => {
        const action = client.status === 'active' ? 'suspend' : 'activate';
        if (!confirm(`Are you sure you want to ${action} ${client.company_name}?`)) return;
        setProcessing(client.id);
        router.post(`/admin/clients/${client.id}/toggle-status`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-2xl text-verbena-text">Clients</h1>}>
            <Head title="Clients — Admin" />

            <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-red-600 mb-2">
                        Client Management
                    </div>
                    <h2 className="font-serif text-4xl text-verbena-text mb-2">All clients.</h2>
                    <p className="text-verbena-muted">
                        {clients.length} total · {clients.filter(c => c.status === 'active').length} active
                    </p>
                </div>
                <div className="flex gap-2">
                    {[
                        { key: 'all', label: 'All' },
                        { key: 'active', label: 'Active' },
                        { key: 'suspended', label: 'Suspended' },
                    ].map((f) => (
                        <button
                            key={f.key}
                            onClick={() => setFilter(f.key)}
                            className={`px-4 py-2 rounded text-sm transition ${
                                filter === f.key
                                    ? 'bg-verbena-dark text-verbena-cream'
                                    : 'bg-white border border-verbena-border text-verbena-muted hover:border-verbena-text'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white border border-verbena-border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-verbena-cream border-b border-verbena-border">
                            <tr>
                                <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Company</th>
                                <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Contact</th>
                                <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Plan</th>
                                <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Content</th>
                                <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Status</th>
                                <th className="text-right px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-verbena-border">
                            {filtered.map((client) => (
                                <tr key={client.id} className="hover:bg-verbena-cream/30 transition">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-verbena-text">{client.company_name}</div>
                                        <div className="text-xs text-verbena-muted">{client.industry || '—'}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-verbena-text">{client.user_name}</div>
                                        <div className="text-xs text-verbena-muted">{client.user_email}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-verbena-text capitalize">{client.plan || '—'}</div>
                                        <div className="text-xs text-verbena-muted">
                                            {client.price ? `$${client.price}/mo` : '—'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-verbena-text">{client.content_count} pieces</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded font-medium ${
                                            client.status === 'active' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                                        }`}>
                                            {client.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                        <button
                                            onClick={() => handleImpersonate(client)}
                                            disabled={processing === client.id}
                                            className="text-xs text-verbena-gold hover:text-verbena-gold-dark transition disabled:opacity-50"
                                        >
                                            Login as
                                        </button>
                                        <button
                                            onClick={() => handleToggleStatus(client)}
                                            disabled={processing === client.id}
                                            className={`text-xs transition disabled:opacity-50 ${
                                                client.status === 'active' ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'
                                            }`}
                                        >
                                            {client.status === 'active' ? 'Suspend' : 'Activate'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && (
                    <div className="p-12 text-center text-verbena-muted">No clients found.</div>
                )}
            </div>
        </AdminLayout>
    );
}