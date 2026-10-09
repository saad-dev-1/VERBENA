import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Check,
    ArrowLeft,
    Download,
    Copy,
    ExternalLink,
    Loader2,
} from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';

interface ContentPiece {
    id: number;
    title: string;
    type: string;
    status: string;
    body: string | null;
    word_count: number;
    slug: string | null;
    is_public: boolean;
    ai_model: string | null;
    published_at: string | null;
    created_at: string;
}

interface Props {
    content: ContentPiece;
    isAdminView?: boolean;
}

export default function ContentDetail({ content, isAdminView = false }: Props) {
    const { permissions, isAdmin } = usePermissions();
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [processing, setProcessing] = useState(false);

    // Role-based permissions — admin bypasses
    const canApprove = isAdmin || permissions.canApproveContent;
    const canCreate = isAdmin || permissions.canCreateContent;

    const statusColors: Record<string, string> = {
        published: 'text-green-600 bg-green-50',
        review: 'text-amber-600 bg-amber-50',
        approved: 'text-blue-600 bg-blue-50',
        draft: 'text-verbena-muted bg-verbena-cream',
    };

    const statusLabels: Record<string, string> = {
        published: 'Published',
        review: 'In Review',
        approved: 'Approved',
        draft: 'Draft',
    };

    const typeLabels: Record<string, string> = {
        blog: 'Blog Post',
        social: 'Social Post',
        email: 'Email',
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const readTime = Math.max(1, Math.ceil(content.word_count / 250));

    const handleApprove = () => {
        if (!confirm('Approve this content?')) return;
        setProcessing(true);
        router.post(`/content/${content.id}/approve`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handlePublish = () => {
        if (!confirm('Publish this content? It will get a public share link.')) return;
        setProcessing(true);
        router.post(`/content/${content.id}/publish`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handleUnpublish = () => {
        if (!confirm('Unpublish this content? It will no longer be publicly accessible.')) return;
        setProcessing(true);
        router.post(`/content/${content.id}/unpublish`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handleRequestChanges = (e: React.FormEvent) => {
        e.preventDefault();
        if (!feedback.trim()) return;
        setProcessing(true);
        router.post(`/content/${content.id}/request-changes`, { feedback }, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setShowFeedback(false);
                setFeedback('');
            },
        });
    };

    const handleCopyLink = () => {
        if (!content.slug) return;
        const url = `${window.location.origin}/p/${content.slug}`;
        navigator.clipboard.writeText(url);
        alert('Public link copied to clipboard!');
    };

    const renderBody = (body: string | null) => {
        if (!body) {
            return (
                <p className="text-verbena-muted italic">
                    This content is still being generated. Check back soon.
                </p>
            );
        }

        const parts: { type: 'text' | 'code'; content: string }[] = [];
        const codeBlockRegex = /```([\s\S]*?)```/g;
        let lastIndex = 0;
        let match;

        while ((match = codeBlockRegex.exec(body)) !== null) {
            if (match.index > lastIndex) {
                parts.push({ type: 'text', content: body.slice(lastIndex, match.index) });
            }
            parts.push({ type: 'code', content: match[1].trim() });
            lastIndex = match.index + match[0].length;
        }
        if (lastIndex < body.length) {
            parts.push({ type: 'text', content: body.slice(lastIndex) });
        }

        return parts.map((part, partIdx) => {
            if (part.type === 'code') {
                return (
                    <pre
                        key={partIdx}
                        className="bg-verbena-dark text-verbena-cream p-3 md:p-4 rounded overflow-x-auto my-5 md:my-6 text-xs font-mono leading-relaxed"
                    >
                        {part.content}
                    </pre>
                );
            }

            return part.content.split('\n\n').map((para, i) => {
                const key = `${partIdx}-${i}`;
                if (para.startsWith('### ')) {
                    return (
                        <h3 key={key} className="font-serif text-lg md:text-xl text-verbena-text mt-5 md:mt-6 mb-3">
                            {para.replace('### ', '')}
                        </h3>
                    );
                }
                if (para.startsWith('## ')) {
                    return (
                        <h2 key={key} className="font-serif text-xl md:text-2xl text-verbena-text mt-6 md:mt-8 mb-3 md:mb-4">
                            {para.replace('## ', '')}
                        </h2>
                    );
                }
                if (para.trim() === '---') {
                    return <hr key={key} className="my-6 md:my-8 border-verbena-border" />;
                }
                if (para.match(/^\d\./m) || para.match(/^[-*]\s/m)) {
                    return (
                        <ul key={key} className="space-y-2 my-4 list-none">
                            {para.split('\n').map((line, j) => {
                                const cleaned = line
                                    .replace(/^\d\.\s*/, '')
                                    .replace(/^[-*]\s*/, '')
                                    .trim();
                                if (!cleaned) return null;
                                return (
                                    <li
                                        key={j}
                                        className="text-verbena-text pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-verbena-gold text-sm md:text-base"
                                        dangerouslySetInnerHTML={{
                                            __html: cleaned.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                                        }}
                                    />
                                );
                            })}
                        </ul>
                    );
                }
                return (
                    <p key={key} className="text-verbena-text mb-4 leading-relaxed text-sm md:text-base">
                        {para.replace(/\*\*(.*?)\*\*/g, '$1')}
                    </p>
                );
            });
        });
    };

    return (
        <AppLayout
            header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Content Detail</h1>}
        >
            <Head title={`${content.title} — Verbena`} />

            {/* Back Link */}
            <div className="mb-5 md:mb-6 text-sm print:hidden">
                {isAdminView ? (
                    <Link href="/admin/content" className="inline-flex items-center gap-1.5 text-verbena-muted hover:text-red-600 transition">
                        <ArrowLeft size={14} />
                        Back to Admin Content
                    </Link>
                ) : (
                    <Link href="/content" className="inline-flex items-center gap-1.5 text-verbena-muted hover:text-verbena-gold transition">
                        <ArrowLeft size={14} />
                        Back to Content
                    </Link>
                )}
            </div>

            {/* Admin View Warning */}
            {isAdminView && (
                <div className="mb-5 md:mb-6 p-3 md:p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-800">
                    <span className="font-mono text-xs uppercase tracking-wider bg-red-600 text-white px-2 py-0.5 rounded">
                        Admin View
                    </span>
                    You are viewing this content as an administrator.
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 order-2 lg:order-1">
                    <div
                        id="printable-content"
                        className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-8 print:border-0 print:p-0"
                    >
                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-5 md:mb-6 text-xs">
                            <span className="font-mono uppercase tracking-widest text-verbena-gold">
                                {typeLabels[content.type] || content.type}
                            </span>
                            <span className="text-verbena-muted">·</span>
                            <span className="text-verbena-muted">{content.word_count} words</span>
                            <span className="text-verbena-muted">·</span>
                            <span className="text-verbena-muted">{readTime} min read</span>
                        </div>

                        <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-4 leading-tight">
                            {content.title}
                        </h1>

                        <div className="text-xs md:text-sm text-verbena-muted mb-6 md:mb-8 pb-6 md:pb-8 border-b border-verbena-border">
                            By Verbena Team · {formatDate(content.created_at)}
                        </div>

                        <div className="prose prose-verbena max-w-none">
                            {renderBody(content.body)}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-4 md:space-y-6 order-1 lg:order-2 print:hidden">
                    <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-3">
                            Status
                        </div>
                        <div className={`inline-block text-xs px-3 py-1 rounded font-medium mb-5 md:mb-6 ${statusColors[content.status] || statusColors['draft']}`}>
                            {statusLabels[content.status] || content.status}
                        </div>

                        <div className="space-y-3">
                            {/* Review — Approve */}
                            {content.status === 'review' && canApprove && (
                                <>
                                    <button
                                        onClick={handleApprove}
                                        disabled={processing}
                                        className="w-full inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-4 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium disabled:opacity-50"
                                    >
                                        {processing ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                        {processing ? 'Processing...' : 'Approve'}
                                    </button>
                                    {canCreate && (
                                        <button
                                            onClick={() => setShowFeedback(!showFeedback)}
                                            className="w-full border border-verbena-border text-verbena-text px-4 py-3 rounded-md hover:border-verbena-text transition text-sm"
                                        >
                                            Request Changes
                                        </button>
                                    )}
                                </>
                            )}

                            {content.status === 'review' && !canApprove && (
                                <div className="text-xs text-verbena-muted text-center py-3 bg-verbena-cream rounded-md">
                                    Waiting for approval from team admin.
                                </div>
                            )}

                            {/* Approved — Publish */}
                            {content.status === 'approved' && canApprove && (
                                <>
                                    <button
                                        onClick={handlePublish}
                                        disabled={processing}
                                        className="w-full inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-4 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium disabled:opacity-50"
                                    >
                                        {processing ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                        {processing ? 'Publishing...' : 'Publish Now'}
                                    </button>
                                    <div className="text-xs text-verbena-muted text-center py-2">
                                        ✓ Approved
                                    </div>
                                </>
                            )}

                            {content.status === 'approved' && !canApprove && (
                                <div className="text-xs text-verbena-muted text-center py-3 bg-verbena-cream rounded-md">
                                    Approved. Waiting for admin to publish.
                                </div>
                            )}

                            {/* Published */}
                            {content.status === 'published' && (
                                <div className="space-y-3">
                                    <div className="text-sm text-green-600 text-center py-3 bg-green-50 rounded-md">
                                        Published {content.published_at && formatDate(content.published_at)}
                                    </div>

                                    {content.slug && (
                                        <div className="pt-3 border-t border-verbena-border">
                                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-2">
                                                Public Link
                                            </div>
                                            <input
                                                type="text"
                                                readOnly
                                                value={`${window.location.origin}/p/${content.slug}`}
                                                className="w-full text-xs border border-verbena-border rounded-md px-3 py-2 bg-verbena-bg text-verbena-text mb-2"
                                                onClick={(e) => (e.target as HTMLInputElement).select()}
                                            />
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={handleCopyLink}
                                                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-verbena-gold text-verbena-dark px-3 py-2 rounded-md text-xs hover:bg-verbena-gold-dark transition"
                                                >
                                                    <Copy size={12} />
                                                    Copy
                                                </button>
                                                <a
                                                    href={`/p/${content.slug}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex-1 inline-flex items-center justify-center gap-1.5 border border-verbena-border text-verbena-text px-3 py-2 rounded-md text-xs hover:border-verbena-text transition"
                                                >
                                                    <ExternalLink size={12} />
                                                    View
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {canApprove && (
                                        <button
                                            onClick={handleUnpublish}
                                            disabled={processing}
                                            className="w-full text-verbena-muted hover:text-red-600 transition text-xs py-2 disabled:opacity-50"
                                        >
                                            Unpublish
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Draft */}
                            {content.status === 'draft' && (
                                <div className="text-xs text-verbena-muted text-center py-3 bg-verbena-cream rounded-md">
                                    Draft — waiting for revision
                                </div>
                            )}

                            {/* Download PDF */}
                            <button
                                onClick={() => window.print()}
                                className="w-full inline-flex items-center justify-center gap-2 text-verbena-muted hover:text-verbena-gold transition text-sm py-2 border-t border-verbena-border mt-3 pt-3"
                            >
                                <Download size={14} />
                                Download PDF
                            </button>
                        </div>

                        {/* Feedback Form */}
                        {showFeedback && (
                            <form onSubmit={handleRequestChanges} className="mt-4 pt-4 border-t border-verbena-border">
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    What needs to change?
                                </label>
                                <textarea
                                    rows={4}
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                    required
                                    placeholder="e.g., Make it shorter, add more examples..."
                                    className="w-full border border-verbena-border rounded-md px-3 py-2 bg-verbena-bg text-verbena-text text-sm focus:border-verbena-gold focus:outline-none transition resize-none"
                                />
                                <div className="flex gap-2 mt-3">
                                    <button
                                        type="submit"
                                        disabled={processing || !feedback.trim()}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-verbena-dark text-verbena-cream px-4 py-2 rounded-md text-sm hover:bg-verbena-text transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processing ? <Loader2 size={12} className="animate-spin" /> : null}
                                        {processing ? 'Sending...' : 'Submit'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowFeedback(false);
                                            setFeedback('');
                                        }}
                                        className="px-4 py-2 rounded-md text-sm border border-verbena-border hover:border-verbena-text transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    {/* Details Card */}
                    <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-4">
                            Details
                        </div>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-verbena-muted">Type</span>
                                <span className="text-verbena-text">{typeLabels[content.type] || content.type}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-verbena-muted">Words</span>
                                <span className="text-verbena-text">{content.word_count}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-verbena-muted">Read time</span>
                                <span className="text-verbena-text">{readTime} min</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-verbena-muted">Created</span>
                                <span className="text-verbena-text text-xs">{formatDate(content.created_at)}</span>
                            </div>
                            {content.ai_model && (
                                <div className="flex justify-between">
                                    <span className="text-verbena-muted">AI Model</span>
                                    <span className="text-verbena-text font-mono text-xs">{content.ai_model}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}