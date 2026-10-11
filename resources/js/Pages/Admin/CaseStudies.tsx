import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Edit2, Trash2, Eye, Star, EyeOff } from 'lucide-react';

interface CaseStudy {
    id: number;
    title: string;
    slug: string;
    industry: string | null;
    status: 'draft' | 'published';
    is_featured: boolean;
    client_name: string | null;
    published_at: string | null;
    created_at: string;
}

interface Props {
    caseStudies: CaseStudy[];
}

export default function CaseStudies({ caseStudies }: Props) {
    const handleDelete = (id: number) => {
        if (!confirm('Delete this case study permanently?')) return;
        router.delete(`/admin/case-studies/${id}`, { preserveScroll: true });
    };

    const handleTogglePublish = (id: number) => {
        router.post(`/admin/case-studies/${id}/toggle-published`, {}, { preserveScroll: true });
    };

    const handleToggleFeatured = (id: number) => {
        router.post(`/admin/case-studies/${id}/toggle-featured`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-gray-900">Case Studies</h1>}>
            <Head title="Case Studies — Admin" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <p className="text-sm text-gray-500">
                    {caseStudies.length} case {caseStudies.length === 1 ? 'study' : 'studies'}
                </p>
                <Link
                    href="/admin/case-studies/create"
                    className="inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white px-5 py-2.5 rounded text-sm hover:bg-gray-800 transition"
                >
                    <Plus size={16} /> New Case Study
                </Link>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                {caseStudies.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 text-sm">
                        No case studies yet. Create your first one.
                    </div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {caseStudies.map((cs) => (
                            <div key={cs.id} className="p-4 md:p-5">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className="font-medium text-gray-900">{cs.title}</span>
                                            {cs.is_featured && (
                                                <span className="text-xs px-2 py-0.5 rounded bg-red-600 text-white inline-flex items-center gap-1">
                                                    <Star size={10} /> Featured
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 md:gap-3 text-xs text-gray-500 flex-wrap">
                                            {cs.industry && <span>{cs.industry}</span>}
                                            {cs.client_name && (
                                                <>
                                                    <span>·</span>
                                                    <span>{cs.client_name}</span>
                                                </>
                                            )}
                                            <span>·</span>
                                            <span className={`px-2 py-0.5 rounded font-medium ${
                                                cs.status === 'published'
                                                    ? 'text-green-600 bg-green-50'
                                                    : 'text-gray-500 bg-gray-50'
                                            }`}>
                                                {cs.status === 'published' ? 'Published' : 'Draft'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap">
                                        <button
                                            onClick={() => handleTogglePublish(cs.id)}
                                            title={cs.status === 'published' ? 'Unpublish' : 'Publish'}
                                            className="w-9 h-9 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900 transition"
                                        >
                                            {cs.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                                        </button>
                                        <button
                                            onClick={() => handleToggleFeatured(cs.id)}
                                            title={cs.is_featured ? 'Unfeature' : 'Feature'}
                                            className={`w-9 h-9 flex items-center justify-center rounded border transition ${
                                                cs.is_featured
                                                    ? 'border-red-500 bg-gray-900 text-white'
                                                    : 'border-gray-200 text-gray-500 hover:border-red-400'
                                            }`}
                                        >
                                            <Star size={14} className={cs.is_featured ? 'fill-current' : ''} />
                                        </button>
                                        {cs.status === 'published' && (
                                            <a
                                                href={`/case-studies/${cs.slug}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-9 h-9 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:border-red-400 hover:text-red-600 transition"
                                                title="View public page"
                                            >
                                                <Eye size={14} />
                                            </a>
                                        )}
                                        <Link
                                            href={`/admin/case-studies/${cs.id}/edit`}
                                            className="w-9 h-9 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900 transition"
                                            title="Edit"
                                        >
                                            <Edit2 size={14} />
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(cs.id)}
                                            className="w-9 h-9 flex items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50 transition"
                                            title="Delete"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}