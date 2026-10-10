import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Trash2, Edit, Eye, X, CheckSquare, Square, Loader2, Search } from 'lucide-react';

interface ContentRow {
    id: number;
    title: string;
    type: string;
    status: string;
    word_count: number;
    ai_model: string | null;
    client_name: string | null;
    client_id: number;
    is_public: boolean;
    created_at: string;
}

interface Client {
    id: number;
    company_name: string;
}

interface Filters {
    client_id: string;
    status: string;
    type: string;
    search: string;
}

interface Props {
    contentItems: ContentRow[];
    clients: Client[];
    filters: Filters;
}

export default function AdminContent({ contentItems, clients, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [clientId, setClientId] = useState(filters.client_id || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [type, setType] = useState(filters.type || 'all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [processing, setProcessing] = useState<number | null>(null);
    const [bulkProcessing, setBulkProcessing] = useState(false);

    const statusColors: Record<string, string> = {
        published: 'text-green-600 bg-green-50',
        review: 'text-amber-600 bg-amber-50',
        approved: 'text-blue-600 bg-blue-50',
        draft: 'text-verbena-muted bg-verbena-cream',
    };

    const typeLabels: Record<string, string> = {
        blog: 'Blog',
        social: 'Social',
        email: 'Email',
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
        });
    };

    const buildParams = () => {
        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (clientId) params.client_id = clientId;
        if (status !== 'all') params.status = status;
        if (type !== 'all') params.type = type;
        return params;
    };

    const applyFilters = () => {
        setSelectedIds([]);
        router.get('/admin/content', buildParams(), {
            preserveScroll: true,
        });
    };

    const handleStatusClick = (newStatus: string) => {
        setStatus(newStatus);
        setSelectedIds([]);

        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (clientId) params.client_id = clientId;
        if (newStatus !== 'all') params.status = newStatus;
        if (type !== 'all') params.type = type;

        router.get('/admin/content', params, {
            preserveScroll: true,
        });
    };

    const handleClientChange = (newClientId: string) => {
        setClientId(newClientId);
        setSelectedIds([]);

        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (newClientId) params.client_id = newClientId;
        if (status !== 'all') params.status = status;
        if (type !== 'all') params.type = type;

        router.get('/admin/content', params, {
            preserveScroll: true,
        });
    };

    const handleTypeChange = (newType: string) => {
        setType(newType);
        setSelectedIds([]);

        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (clientId) params.client_id = clientId;
        if (status !== 'all') params.status = status;
        if (newType !== 'all') params.type = newType;

        router.get('/admin/content', params, {
            preserveScroll: true,
        });
    };

    const resetFilters = () => {
        setSearch('');
        setClientId('');
        setStatus('all');
        setType('all');
        setSelectedIds([]);
        router.get('/admin/content', {}, { preserveScroll: true });
    };

    const toggleSelect = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === contentItems.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(contentItems.map((i) => i.id));
        }
    };

    const handleDelete = (id: number, title: string) => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
        setProcessing(id);
        router.delete(`/admin/content/${id}`, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    const handleBulkAction = (action: string) => {
        if (selectedIds.length === 0) return;

        const actionLabels: Record<string, string> = {
            delete: `Delete ${selectedIds.length} item(s)?`,
            publish: `Publish ${selectedIds.length} item(s)?`,
            approve: `Approve ${selectedIds.length} item(s)?`,
            unpublish: `Unpublish ${selectedIds.length} item(s)?`,
        };

        if (!confirm(actionLabels[action])) return;

        setBulkProcessing(true);
        router.post('/admin/content/bulk-action', {
            ids: selectedIds,
            action: action,
        }, {
            preserveScroll: true,
            onSuccess: () => setSelectedIds([]),
            onFinish: () => setBulkProcessing(false),
        });
    };

    const allSelected = contentItems.length > 0 && selectedIds.length === contentItems.length;

    return (
        <AdminLayout header={<h1 className="font-serif text-lg sm:text-xl md:text-2xl text-verbena-text truncate">Content</h1>}>
            <Head title="Content — Admin" />

            {/* Header */}
            <div className="mb-4 sm:mb-6 md:mb-8">
                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-red-600 mb-1.5 sm:mb-2">
                    Content Moderation
                </div>
                <h2 className="font-serif text-xl sm:text-2xl md:text-4xl text-verbena-text mb-1 sm:mb-2 leading-tight">
                    All content pieces.
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-verbena-muted">
                    {contentItems.length} total across all clients
                </p>
            </div>

            {/* Filters */}
            <div className="bg-white border border-verbena-border rounded-lg p-3 sm:p-4 md:p-5 mb-4 sm:mb-5 md:mb-6 space-y-3">
                {/* Search input */}
                <div className="relative">
                    <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-verbena-muted pointer-events-none"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Search by title..."
                        className="w-full border border-verbena-border rounded-md pl-9 pr-3 py-2 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm"
                    />
                </div>

                {/* Client + Type dropdowns */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    <select
                        value={clientId}
                        onChange={(e) => handleClientChange(e.target.value)}
                        className="border border-verbena-border rounded-md px-2.5 sm:px-3 py-2 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-xs sm:text-sm truncate"
                    >
                        <option value="">All Clients</option>
                        {clients.map((c) => (
                            <option key={c.id} value={c.id}>{c.company_name}</option>
                        ))}
                    </select>
                    <select
                        value={type}
                        onChange={(e) => handleTypeChange(e.target.value)}
                        className="border border-verbena-border rounded-md px-2.5 sm:px-3 py-2 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-xs sm:text-sm truncate"
                    >
                        <option value="all">All Types</option>
                        <option value="blog">Blog Post</option>
                        <option value="social">Social Post</option>
                        <option value="email">Email</option>
                    </select>
                </div>

                {/* Status pills */}
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {[
                        { key: 'all', label: 'All Status' },
                        { key: 'draft', label: 'Draft' },
                        { key: 'review', label: 'In Review' },
                        { key: 'approved', label: 'Approved' },
                        { key: 'published', label: 'Published' },
                    ].map((f) => (
                        <button
                            key={f.key}
                            onClick={() => handleStatusClick(f.key)}
                            className={`px-2.5 sm:px-3 py-1.5 rounded text-[10px] sm:text-xs whitespace-nowrap transition ${
                                status === f.key
                                    ? 'bg-red-600 text-white'
                                    : 'bg-verbena-bg border border-verbena-border text-verbena-muted hover:border-red-400 hover:text-red-600'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Apply Filters + Reset buttons */}
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                        onClick={applyFilters}
                        className="flex-1 sm:flex-none sm:px-5 bg-red-600 text-white py-2 rounded-md text-xs sm:text-sm font-medium hover:bg-red-700 transition"
                    >
                        Apply Filters
                    </button>
                    <button
                        onClick={resetFilters}
                        className="flex-1 sm:flex-none sm:px-5 border border-verbena-border text-verbena-muted py-2 rounded-md text-xs sm:text-sm hover:border-verbena-text hover:text-verbena-text transition"
                    >
                        Reset Filters
                    </button>
                </div>
            </div>

            {/* Bulk Actions Bar */}
            {selectedIds.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 sm:p-3 md:p-4 mb-3 sm:mb-4 flex flex-wrap items-center gap-2 md:gap-3 sticky top-20 z-20">
                    <div className="font-medium text-red-900 text-xs sm:text-sm whitespace-nowrap">
                        {selectedIds.length} selected
                    </div>
                    <div className="h-4 w-px bg-red-300 hidden sm:block" />
                    <button
                        onClick={() => handleBulkAction('publish')}
                        disabled={bulkProcessing}
                        className="px-2.5 sm:px-3 py-1.5 bg-green-600 text-white rounded text-[10px] sm:text-xs font-medium hover:bg-green-700 transition disabled:opacity-50"
                    >
                        Publish
                    </button>
                    <button
                        onClick={() => handleBulkAction('approve')}
                        disabled={bulkProcessing}
                        className="px-2.5 sm:px-3 py-1.5 bg-blue-600 text-white rounded text-[10px] sm:text-xs font-medium hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        Approve
                    </button>
                    <button
                        onClick={() => handleBulkAction('unpublish')}
                        disabled={bulkProcessing}
                        className="px-2.5 sm:px-3 py-1.5 bg-amber-600 text-white rounded text-[10px] sm:text-xs font-medium hover:bg-amber-700 transition disabled:opacity-50"
                    >
                        Unpublish
                    </button>
                    <button
                        onClick={() => handleBulkAction('delete')}
                        disabled={bulkProcessing}
                        className="px-2.5 sm:px-3 py-1.5 bg-red-600 text-white rounded text-[10px] sm:text-xs font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-1"
                    >
                        {bulkProcessing ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                        Delete
                    </button>
                    <button
                        onClick={() => setSelectedIds([])}
                        className="ml-auto text-[10px] sm:text-xs text-red-700 hover:text-red-900 transition flex items-center gap-1"
                    >
                        <X size={12} />
                        Clear
                    </button>
                </div>
            )}

            {/* Content List */}
            {contentItems.length > 0 ? (
                <>
                    {/* Mobile + Tablet cards */}
                    <div className="lg:hidden space-y-2.5 sm:space-y-3">
                        {contentItems.map((item) => (
                            <div
                                key={item.id}
                                className={`bg-white border rounded-lg p-3 sm:p-4 ${
                                    selectedIds.includes(item.id)
                                        ? 'border-red-400 bg-red-50/30'
                                        : 'border-verbena-border'
                                }`}
                            >
                                <div className="flex items-start gap-2.5 sm:gap-3 mb-3">
                                    <button
                                        onClick={() => toggleSelect(item.id)}
                                        className="mt-1 text-verbena-muted hover:text-red-600 transition shrink-0"
                                        aria-label="Select item"
                                    >
                                        {selectedIds.includes(item.id) ? (
                                            <CheckSquare size={18} className="text-red-600" />
                                        ) : (
                                            <Square size={18} />
                                        )}
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-1.5 text-sm leading-snug break-words">
                                            {item.title}
                                        </div>
                                        <div className="text-[10px] sm:text-xs text-verbena-muted mb-2 truncate">
                                            {item.client_name} · {formatDate(item.created_at)}
                                        </div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-red-600">
                                                {typeLabels[item.type] || item.type}
                                            </span>
                                            <span className="text-[10px] sm:text-xs text-verbena-muted">
                                                {item.word_count}w
                                            </span>
                                            <span
                                                className={`text-[10px] sm:text-xs px-2 py-0.5 rounded font-medium capitalize ${
                                                    statusColors[item.status] || statusColors['draft']
                                                }`}
                                            >
                                                {item.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Link
                                        href={`/admin/content/${item.id}/edit`}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-verbena-dark text-verbena-cream py-2 rounded text-xs font-medium hover:bg-verbena-text transition"
                                    >
                                        <Edit size={12} />
                                        Edit
                                    </Link>
                                    <a
                                        href={`/content/${item.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 border border-verbena-border text-verbena-text py-2 rounded text-xs font-medium hover:border-verbena-text transition"
                                    >
                                        <Eye size={12} />
                                        View
                                    </a>
                                    <button
                                        onClick={() => handleDelete(item.id, item.title)}
                                        disabled={processing === item.id}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 border border-red-300 text-red-600 py-2 rounded text-xs font-medium disabled:opacity-50 hover:bg-red-50 transition"
                                    >
                                        {processing === item.id ? (
                                            <Loader2 size={12} className="animate-spin" />
                                        ) : (
                                            <Trash2 size={12} />
                                        )}
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden lg:block bg-white border border-verbena-border rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-verbena-cream border-b border-verbena-border">
                                    <tr>
                                        <th className="px-4 py-3 w-12">
                                            <button
                                                onClick={toggleSelectAll}
                                                className="text-verbena-muted hover:text-red-600 transition"
                                                aria-label="Select all"
                                            >
                                                {allSelected ? (
                                                    <CheckSquare size={18} className="text-red-600" />
                                                ) : (
                                                    <Square size={18} />
                                                )}
                                            </button>
                                        </th>
                                        <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Title</th>
                                        <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Client</th>
                                        <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Type</th>
                                        <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Words</th>
                                        <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Status</th>
                                        <th className="text-right px-4 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-verbena-border">
                                    {contentItems.map((item) => (
                                        <tr
                                            key={item.id}
                                            className={`hover:bg-verbena-cream/30 transition ${
                                                selectedIds.includes(item.id) ? 'bg-red-50/30' : ''
                                            }`}
                                        >
                                            <td className="px-4 py-4">
                                                <button
                                                    onClick={() => toggleSelect(item.id)}
                                                    className="text-verbena-muted hover:text-red-600 transition"
                                                    aria-label="Select row"
                                                >
                                                    {selectedIds.includes(item.id) ? (
                                                        <CheckSquare size={18} className="text-red-600" />
                                                    ) : (
                                                        <Square size={18} />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="font-medium text-verbena-text truncate max-w-md">{item.title}</div>
                                                <div className="text-xs text-verbena-muted">{formatDate(item.created_at)}</div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-verbena-text">{item.client_name}</td>
                                            <td className="px-4 py-4">
                                                <span className="font-mono text-xs uppercase tracking-widest text-red-600">
                                                    {typeLabels[item.type] || item.type}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-verbena-muted">{item.word_count}</td>
                                            <td className="px-4 py-4">
                                                <span className={`text-xs px-2 py-1 rounded font-medium capitalize ${statusColors[item.status] || statusColors['draft']}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Link
                                                        href={`/admin/content/${item.id}/edit`}
                                                        className="p-1.5 text-verbena-dark hover:bg-verbena-cream rounded transition"
                                                        title="Edit"
                                                    >
                                                        <Edit size={14} />
                                                    </Link>
                                                    <a
                                                        href={`/content/${item.id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1.5 text-verbena-muted hover:bg-verbena-cream rounded transition"
                                                        title="View"
                                                    >
                                                        <Eye size={14} />
                                                    </a>
                                                    <button
                                                        onClick={() => handleDelete(item.id, item.title)}
                                                        disabled={processing === item.id}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                                                        title="Delete"
                                                    >
                                                        {processing === item.id ? (
                                                            <Loader2 size={14} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={14} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-white border border-verbena-border rounded-lg p-8 sm:p-12 text-center text-verbena-muted text-sm">
                    No content found matching your filters.
                </div>
            )}
        </AdminLayout>
    );
}