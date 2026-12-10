<?php

namespace App\Http\Controllers;

use App\Mail\PaymentApprovedMail;
use App\Mail\PaymentRejectedMail;
use App\Models\CaseStudy;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\ContentPiece;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\Referral;
use App\Models\ReferralCommission;
use App\Models\Subscription;
use App\Models\SupportTicket;
use App\Models\Testimonial;
use App\Models\TicketReply;
use App\Models\User;
use App\Support\PrivateFiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Illuminate\Support\Facades\Cache;

class AdminController extends Controller
{
    // ============================================
    // DASHBOARD
    // ============================================

    public function dashboard()
    {
        $totalClients = Client::count();
        $activeClients = Client::where('status', 'active')->count();
        $suspendedClients = Client::where('status', 'suspended')->count();

        $activeSubscriptions = Subscription::where('status', 'active')->get();
        $mrr = $activeSubscriptions->sum('price');
        $arr = $mrr * 12;

        $cancelledSubscriptions = Subscription::where('status', 'cancelled')->count();
        $totalSubscriptions = Subscription::count();
        $churnRate = $totalSubscriptions > 0
            ? round(($cancelledSubscriptions / $totalSubscriptions) * 100, 1)
            : 0;

        $totalContent = ContentPiece::count();
        $publishedContent = ContentPiece::where('status', 'published')->count();
        $pendingContent = ContentPiece::where('status', 'review')->count();

        $totalRevenue = Invoice::where('status', 'paid')->sum('amount');
        $unpaidRevenue = Invoice::where('status', '!=', 'paid')->sum('amount');

        $unreadMessages = ContactMessage::whereNull('read_at')->count();
        $openTickets = SupportTicket::whereIn('status', ['open', 'in_progress'])->count();
        $pendingPayments = PaymentSubmission::where('status', 'pending')->count();

        $revenueByMonth = [];
        $clientsByMonth = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);

            $monthRevenue = Invoice::where('status', 'paid')
                ->whereYear('paid_at', $date->year)
                ->whereMonth('paid_at', $date->month)
                ->sum('amount');

            $monthClients = Client::whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->count();

            $revenueByMonth[] = [
                'month' => $date->format('M'),
                'revenue' => (int) $monthRevenue,
            ];

            $clientsByMonth[] = [
                'month' => $date->format('M'),
                'clients' => $monthClients,
            ];
        }

        $topClients = Client::with([
            'user',
            'subscription' => function ($q) {
                $q->whereIn('status', ['active', 'cancelled'])->latest();
            },
        ])
            ->withCount('contentPieces')
            ->get()
            ->map(function ($client) {
                $totalPaid = Invoice::where('client_id', $client->id)
                    ->where('status', 'paid')
                    ->sum('amount');

                $sub = $client->subscription->first();

                return [
                    'id' => $client->id,
                    'company_name' => $client->company_name,
                    'user_email' => $client->user?->email,
                    'plan' => $sub?->plan,
                    'monthly_price' => $sub?->price ?? 0,
                    'total_paid' => (int) $totalPaid,
                    'content_count' => $client->content_pieces_count,
                ];
            })
            ->sortByDesc('total_paid')
            ->take(5)
            ->values();

        $recentClients = Client::with('user')->latest()->take(5)->get();
        $recentContent = ContentPiece::with('client')->latest()->take(5)->get();
        $recentInvoices = Invoice::with('client')
            ->where('status', 'paid')
            ->latest('paid_at')
            ->take(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_clients' => $totalClients,
                'active_clients' => $activeClients,
                'suspended_clients' => $suspendedClients,
                'mrr' => $mrr,
                'arr' => $arr,
                'churn_rate' => $churnRate,
                'total_content' => $totalContent,
                'published_content' => $publishedContent,
                'pending_content' => $pendingContent,
                'total_revenue' => (int) $totalRevenue,
                'unpaid_revenue' => (int) $unpaidRevenue,
                'unread_messages' => $unreadMessages,
                'open_tickets' => $openTickets,
                'pending_payments' => $pendingPayments,
            ],
            'revenueByMonth' => $revenueByMonth,
            'clientsByMonth' => $clientsByMonth,
            'topClients' => $topClients,
            'recentClients' => $recentClients,
            'recentContent' => $recentContent,
            'recentInvoices' => $recentInvoices,
        ]);
    }

    // ============================================
    // CLIENTS
    // ============================================

    public function clients()
    {
        $clients = Client::with([
            'user',
            'subscription' => function ($q) {
                $q->whereIn('status', ['active', 'cancelled'])->latest();
            },
        ])
            ->withCount('contentPieces')
            ->latest()
            ->get()
            ->map(function ($client) {
                $sub = $client->subscription->first();
                return [
                    'id' => $client->id,
                    'company_name' => $client->company_name,
                    'user_name' => $client->user?->name,
                    'user_email' => $client->user?->email,
                    'industry' => $client->industry,
                    'status' => $client->status,
                    'content_count' => $client->content_pieces_count,
                    'plan' => $sub?->plan,
                    'price' => $sub?->price,
                    'subscription_status' => $sub?->status,
                    'created_at' => $client->created_at,
                ];
            });

        return Inertia::render('Admin/Clients', [
            'clients' => $clients,
        ]);
    }

    public function toggleClientStatus(Client $client)
    {
        $client->update([
            'status' => $client->status === 'active' ? 'suspended' : 'active',
        ]);

        return back()->with('success', 'Client status updated.');
    }

    public function impersonate(Client $client)
    {
        if (!$client->user) {
            return back()->withErrors(['error' => 'Client user not found.']);
        }

        session([
            'impersonator_id' => Auth::id(),
            'impersonating' => true,
            'impersonating_since' => now()->timestamp,
        ]);

        Auth::login($client->user);

        return redirect('/dashboard')->with('success', 'Now viewing as ' . $client->user->name);
    }

    public function stopImpersonating()
    {
        $adminId = session('impersonator_id');

        session()->forget(['impersonator_id', 'impersonating', 'impersonating_since']);

        if (!$adminId) {
            return redirect('/admin/dashboard');
        }

        Auth::loginUsingId($adminId);

        return redirect('/admin/dashboard')->with('success', 'Returned to admin account.');
    }

    // ============================================
    // CONTENT MANAGEMENT
    // ============================================

    public function content(Request $request)
    {
        $query = ContentPiece::with('client');

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }
        if ($request->filled('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }
        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        $content = $query->latest()
            ->get()
            ->map(function ($piece) {
                return [
                    'id' => $piece->id,
                    'title' => $piece->title,
                    'type' => $piece->type,
                    'status' => $piece->status,
                    'word_count' => $piece->word_count,
                    'ai_model' => $piece->ai_model,
                    'client_name' => $piece->client?->company_name,
                    'client_id' => $piece->client_id,
                    'is_public' => $piece->is_public,
                    'created_at' => $piece->created_at,
                ];
            });

        $clients = Client::select('id', 'company_name')->orderBy('company_name')->get();

        return Inertia::render('Admin/Content', [
            'contentItems' => $content,
            'clients' => $clients,
            'filters' => [
                'client_id' => $request->client_id ?? '',
                'status' => $request->status ?? 'all',
                'type' => $request->type ?? 'all',
                'search' => $request->search ?? '',
            ],
        ]);
    }

    public function editContent($id)
    {
        $content = ContentPiece::with('client.user')->findOrFail($id);

        return Inertia::render('Admin/ContentEdit', [
            'content' => $content,
        ]);
    }

    public function updateContent(Request $request, $id)
    {
        $content = ContentPiece::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'status' => 'required|in:draft,review,approved,published',
            'type' => 'required|in:blog,social,email',
        ]);

        $updateData = [
            'title' => $validated['title'],
            'body' => $validated['body'],
            'status' => $validated['status'],
            'type' => $validated['type'],
            'word_count' => str_word_count(strip_tags($validated['body'])),
        ];

        if ($validated['status'] === 'published') {
            $updateData['is_public'] = true;
            $updateData['published_at'] = $content->published_at ?? now();
            if (!$content->slug) {
                $updateData['slug'] = ContentPiece::generateSlug($validated['title'], $content->id);
            }
        } else {
            $updateData['is_public'] = false;
        }

        $content->update($updateData);

        return redirect('/admin/content')->with('success', 'Content updated.');
    }

    public function deleteContent($id)
    {
        $content = ContentPiece::findOrFail($id);
        $title = $content->title;
        $content->delete();

        return back()->with('success', "Content deleted: {$title}");
    }

    public function bulkContentAction(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:content_pieces,id',
            'action' => 'required|in:delete,publish,approve,unpublish',
        ]);

        $ids = $validated['ids'];
        $action = $validated['action'];
        $count = count($ids);

        switch ($action) {
            case 'delete':
                ContentPiece::whereIn('id', $ids)->delete();
                $msg = "{$count} content piece(s) deleted.";
                break;

            case 'publish':
                foreach (ContentPiece::whereIn('id', $ids)->get() as $piece) {
                    $piece->update([
                        'status' => 'published',
                        'is_public' => true,
                        'slug' => $piece->slug ?? ContentPiece::generateSlug($piece->title, $piece->id),
                        'published_at' => $piece->published_at ?? now(),
                    ]);
                }
                $msg = "{$count} content piece(s) published.";
                break;

            case 'approve':
                ContentPiece::whereIn('id', $ids)->update(['status' => 'approved']);
                $msg = "{$count} content piece(s) approved.";
                break;

            case 'unpublish':
                ContentPiece::whereIn('id', $ids)->update([
                    'status' => 'approved',
                    'is_public' => false,
                ]);
                $msg = "{$count} content piece(s) unpublished.";
                break;

            default:
                $msg = 'No action taken.';
        }

        return back()->with('success', $msg);
    }

    // ============================================
    // SUPPORT TICKETS
    // ============================================

    public function tickets()
    {
        $tickets = SupportTicket::with('client')
            ->withCount('replies')
            ->latest('last_reply_at')
            ->latest()
            ->get()
            ->map(function ($ticket) {
                return [
                    'id' => $ticket->id,
                    'subject' => $ticket->subject,
                    'status' => $ticket->status,
                    'priority' => $ticket->priority,
                    'client_name' => $ticket->client?->company_name,
                    'replies_count' => $ticket->replies_count,
                    'last_reply_at' => $ticket->last_reply_at,
                    'created_at' => $ticket->created_at,
                ];
            });

        return Inertia::render('Admin/Tickets', [
            'tickets' => $tickets,
        ]);
    }

    public function ticketShow($id)
    {
        $ticket = SupportTicket::with(['client.user', 'replies.user'])->findOrFail($id);

        return Inertia::render('Admin/TicketShow', [
            'ticket' => $ticket,
        ]);
    }

    public function ticketReply(Request $request, $id)
    {
        $validated = $request->validate([
            'message' => 'required|string|max:5000',
            'attachment' => 'nullable|file|max:10240|mimes:pdf,doc,docx,png,jpg,jpeg,gif,zip,txt',
            'is_internal' => 'nullable|boolean',
        ]);

        $ticket = SupportTicket::findOrFail($id);

        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentName = $file->getClientOriginalName();
            $attachmentPath = PrivateFiles::store($file, 'ticket-attachments/' . $ticket->id, 'attachment');
        }

        $isInternal = (bool) ($validated['is_internal'] ?? false);

        $reply = TicketReply::create([
            'support_ticket_id' => $ticket->id,
            'user_id' => Auth::id(),
            'message' => $validated['message'],
            'is_admin' => true,
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'is_internal' => $isInternal,
        ]);

        $ticket->update([
            'status' => 'in_progress',
            'last_reply_at' => now(),
        ]);

        if (!$isInternal) {
            $user = $ticket->client?->user;
            if ($user && $user->email) {
                try {
                    Mail::to($user->email)->send(new \App\Mail\TicketRepliedMail($ticket, $reply));
                } catch (\Exception $e) {
                    Log::warning('Ticket reply email failed', ['error' => $e->getMessage()]);
                }
            }
        }

        return back()->with('success', $isInternal ? 'Internal note added.' : 'Reply sent to client.');
    }

    public function ticketUpdateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:open,in_progress,resolved,closed',
        ]);

        $ticket = SupportTicket::findOrFail($id);

        $wasResolved = $ticket->status !== 'resolved' && $validated['status'] === 'resolved';

        $ticket->update([
            'status' => $validated['status'],
            'resolved_at' => $validated['status'] === 'resolved' ? now() : $ticket->resolved_at,
        ]);

        if ($wasResolved) {
            $user = $ticket->client?->user;
            if ($user && $user->email) {
                try {
                    Mail::to($user->email)->send(new \App\Mail\TicketResolvedMail($ticket));
                } catch (\Exception $e) {
                    Log::warning('Ticket resolved email failed', ['error' => $e->getMessage()]);
                }
            }
        }

        return back()->with('success', 'Ticket status updated.');
    }

    public function saveInternalNotes(Request $request, $id)
    {
        $validated = $request->validate([
            'internal_notes' => 'nullable|string|max:5000',
        ]);

        $ticket = SupportTicket::findOrFail($id);
        $ticket->update(['internal_notes' => $validated['internal_notes']]);

        return back()->with('success', 'Internal notes saved.');
    }

    // ============================================
    // CONTACT MESSAGES
    // ============================================

    public function messages()
    {
        $messages = ContactMessage::latest()->get()->map(function ($msg) {
            return [
                'id' => $msg->id,
                'name' => $msg->name,
                'email' => $msg->email,
                'message' => $msg->message,
                'status' => $msg->status,
                'is_read' => $msg->read_at !== null,
                'is_replied' => $msg->replied_at !== null,
                'read_at' => $msg->read_at,
                'replied_at' => $msg->replied_at,
                'ip_address' => $msg->ip_address,
                'created_at' => $msg->created_at,
            ];
        });

        $stats = [
            'total' => $messages->count(),
            'unread' => $messages->where('is_read', false)->count(),
            'unreplied' => $messages->where('is_replied', false)->count(),
        ];

        return Inertia::render('Admin/Messages', [
            'messages' => $messages,
            'stats' => $stats,
        ]);
    }

    public function markMessageRead(ContactMessage $message)
    {
        if (!$message->read_at) {
            $message->update(['read_at' => now()]);
        }

        return back()->with('success', 'Message marked as read.');
    }

    public function markMessageReplied(ContactMessage $message)
    {
        $message->update([
            'read_at' => $message->read_at ?? now(),
            'replied_at' => now(),
            'status' => 'replied',
        ]);

        return back()->with('success', 'Message marked as replied.');
    }

    public function deleteMessage(ContactMessage $message)
    {
        $message->delete();

        return back()->with('success', 'Message deleted.');
    }

    // ============================================
    // PAYMENT SUBMISSIONS
    // ============================================

    public function paymentSubmissions(Request $request)
    {
        $status = $request->query('status', 'pending');
        $search = $request->query('search');

        $query = PaymentSubmission::with(['client', 'invoice', 'reviewer']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('reference_number', 'like', "%{$search}%")
                  ->orWhereHas('client', function ($cq) use ($search) {
                      $cq->where('company_name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('invoice', function ($iq) use ($search) {
                      $iq->where('invoice_number', 'like', "%{$search}%");
                  });
            });
        }

        $submissions = $query->latest()->paginate(20)->withQueryString();

        $stats = [
            'pending' => PaymentSubmission::where('status', 'pending')->count(),
            'approved' => PaymentSubmission::where('status', 'approved')->count(),
            'rejected' => PaymentSubmission::where('status', 'rejected')->count(),
            'pending_amount' => (float) PaymentSubmission::where('status', 'pending')->sum('amount'),
        ];

        return Inertia::render('Admin/PaymentSubmissions', [
            'submissions' => $submissions,
            'stats' => $stats,
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            'methods' => PaymentSubmission::methods(),
        ]);
    }

    public function approvePaymentSubmission($id)
    {
        $submission = PaymentSubmission::with(['invoice', 'client.user'])->findOrFail($id);

        if (!$submission->isPending()) {
            return back()->withErrors(['error' => 'This submission has already been reviewed.']);
        }

        $submission->update([
            'status' => 'approved',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
        ]);

        if ($submission->invoice) {
            $submission->invoice->update([
                'status' => 'paid',
                'paid_at' => now(),
            ]);

            // An upgrade invoice switches the plan once it is paid.
            $submission->invoice->applyPaidUpgrade();

            // Referral commission
            app(\App\Services\ReferralService::class)
                ->recordCommissionForInvoice($submission->invoice->fresh());
        }

        if ($submission->client?->owner?->email) {
            try {
                Mail::to($submission->client->owner->email)->send(new PaymentApprovedMail($submission));
            } catch (\Exception $e) {
                Log::warning('PaymentApprovedMail failed', ['error' => $e->getMessage()]);
            }
        }

        return back()->with('success', 'Payment approved. Invoice marked as paid.');
    }

    public function rejectPaymentSubmission(Request $request, $id)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        $submission = PaymentSubmission::with(['invoice', 'client.user'])->findOrFail($id);

        if (!$submission->isPending()) {
            return back()->withErrors(['error' => 'This submission has already been reviewed.']);
        }

        $submission->update([
            'status' => 'rejected',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
            'rejection_reason' => $validated['reason'],
        ]);

        if ($submission->client?->owner?->email) {
            try {
                Mail::to($submission->client->owner->email)->send(new PaymentRejectedMail($submission, $validated['reason']));
            } catch (\Exception $e) {
                Log::warning('PaymentRejectedMail failed', ['error' => $e->getMessage()]);
            }
        }

        return back()->with('success', 'Submission rejected. Client has been notified.');
    }

    // ============================================
    // TESTIMONIALS
    // ============================================

    public function testimonials(Request $request)
    {
        $status = $request->query('status', 'pending');

        $query = Testimonial::with(['client', 'user', 'reviewer']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $testimonials = $query->latest()->paginate(20)->withQueryString();

        $stats = [
            'pending' => Testimonial::where('status', 'pending')->count(),
            'approved' => Testimonial::where('status', 'approved')->count(),
            'rejected' => Testimonial::where('status', 'rejected')->count(),
            'featured' => Testimonial::where('is_featured', true)->count(),
        ];

        return Inertia::render('Admin/Testimonials', [
            'testimonials' => $testimonials,
            'stats' => $stats,
            'filters' => ['status' => $status],
        ]);
    }

        public function approveTestimonial($id)
    {
        $t = Testimonial::findOrFail($id);

        if (!$t->isPending()) {
            return back()->withErrors(['error' => 'Already reviewed.']);
        }

        $t->update([
            'status' => 'approved',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
        ]);

        Cache::forget('home.testimonials');

        return back()->with('success', 'Testimonial approved.');
    }

        public function rejectTestimonial(Request $request, $id)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $t = Testimonial::findOrFail($id);

        if (!$t->isPending()) {
            return back()->withErrors(['error' => 'Already reviewed.']);
        }

        $t->update([
            'status' => 'rejected',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
            'rejection_reason' => $validated['reason'],
        ]);

        Cache::forget('home.testimonials');

        return back()->with('success', 'Testimonial rejected.');
    }

        public function deleteTestimonial($id)
    {
        Testimonial::findOrFail($id)->delete();

        Cache::forget('home.testimonials');

        return back()->with('success', 'Testimonial deleted.');
    }

        public function toggleTestimonialFeatured($id)
    {
        $t = Testimonial::findOrFail($id);

        if (!$t->isApproved()) {
            return back()->withErrors(['error' => 'Only approved testimonials can be featured.']);
        }

        $t->update(['is_featured' => !$t->is_featured]);

        Cache::forget('home.testimonials');

        return back()->with('success', $t->is_featured ? 'Featured on homepage.' : 'Removed from homepage.');
    }

    // ============================================
    // CASE STUDIES
    // ============================================

    public function caseStudies()
    {
        $caseStudies = CaseStudy::with('client')->latest()->get()->map(function ($cs) {
            return [
                'id' => $cs->id,
                'title' => $cs->title,
                'slug' => $cs->slug,
                'industry' => $cs->industry,
                'status' => $cs->status,
                'is_featured' => $cs->is_featured,
                'client_name' => $cs->client?->company_name,
                'published_at' => $cs->published_at,
                'created_at' => $cs->created_at,
            ];
        });

        return Inertia::render('Admin/CaseStudies', [
            'caseStudies' => $caseStudies,
        ]);
    }

    public function createCaseStudy()
    {
        $clients = Client::select('id', 'company_name')->orderBy('company_name')->get();
        return Inertia::render('Admin/CaseStudyEdit', [
            'caseStudy' => null,
            'clients' => $clients,
        ]);
    }

    public function editCaseStudy($id)
    {
        $caseStudy = CaseStudy::findOrFail($id);
        $clients = Client::select('id', 'company_name')->orderBy('company_name')->get();
        return Inertia::render('Admin/CaseStudyEdit', [
            'caseStudy' => $caseStudy,
            'clients' => $clients,
        ]);
    }

        public function storeCaseStudy(Request $request)
    {
        $validated = $this->validateCaseStudy($request);

        $validated['slug'] = CaseStudy::generateSlug($validated['title']);
        $validated['published_at'] = $validated['status'] === 'published' ? now() : null;

        CaseStudy::create($validated);

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');

        return redirect('/admin/case-studies')->with('success', 'Case study created.');
    }

        public function updateCaseStudy(Request $request, $id)
    {
        $cs = CaseStudy::findOrFail($id);
        $validated = $this->validateCaseStudy($request, $id);

        if ($cs->status !== 'published' && $validated['status'] === 'published') {
            $validated['published_at'] = $cs->published_at ?? now();
        }

        $slugBefore = $cs->slug;
        $cs->update($validated);

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        Cache::forget("case_study.{$slugBefore}");
        Cache::forget("case_study.{$cs->slug}");

        return redirect('/admin/case-studies')->with('success', 'Case study updated.');
    }

        public function deleteCaseStudy($id)
    {
        $cs = CaseStudy::findOrFail($id);
        $slug = $cs->slug;

        $cs->delete();

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        Cache::forget("case_study.{$slug}");

        return back()->with('success', 'Case study deleted.');
    }

        public function toggleCaseStudyPublished($id)
    {
        $cs = CaseStudy::findOrFail($id);

        if ($cs->status === 'published') {
            $cs->update(['status' => 'draft']);
            $msg = 'Unpublished.';
        } else {
            $cs->update([
                'status' => 'published',
                'published_at' => $cs->published_at ?? now(),
            ]);
            $msg = 'Published.';
        }

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        Cache::forget("case_study.{$cs->slug}");

        return back()->with('success', $msg);
    }

        public function toggleCaseStudyFeatured($id)
    {
        $cs = CaseStudy::findOrFail($id);
        $cs->update(['is_featured' => !$cs->is_featured]);

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');

        return back()->with('success', 'Featured status updated.');
    }

    protected function validateCaseStudy(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'title' => 'required|string|max:255',
            'client_id' => 'nullable|exists:clients,id',
            'industry' => 'nullable|string|max:100',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'nullable|string',
            'results' => 'nullable|array',
            'results.*.label' => 'required_with:results|string|max:50',
            'results.*.value' => 'required_with:results|string|max:50',
            'status' => 'required|in:draft,published',
            'is_featured' => 'boolean',
        ]);
    }

    // ============================================
    // REFERRALS
    // ============================================

    public function referrals(Request $request)
    {
        $status = $request->query('status', 'all');

        $query = Referral::with(['referrer:id,company_name', 'referred:id,company_name']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $referrals = $query->latest()->paginate(20)->withQueryString();

        $stats = [
            'total' => Referral::count(),
            'active' => Referral::where('status', 'active')->count(),
            'pending' => Referral::where('status', 'pending')->count(),
            'expired' => Referral::where('status', 'expired')->count(),
            'total_earned' => (float) Referral::sum('total_earned'),
            'total_paid' => (float) Referral::sum('total_paid'),
            'pending_payouts' => (float) Referral::sum('total_earned') - (float) Referral::sum('total_paid'),
        ];

        return Inertia::render('Admin/Referrals', [
            'referrals' => $referrals,
            'stats' => $stats,
            'filters' => ['status' => $status],
        ]);
    }

    public function payReferralCommission(Request $request, $referralId)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_reference' => 'nullable|string|max:255',
        ]);

        $referral = Referral::findOrFail($referralId);

        $pendingBalance = $referral->pendingBalance();
        if ($validated['amount'] > $pendingBalance) {
            return back()->withErrors(['error' => 'Amount exceeds pending balance ($' . number_format($pendingBalance, 2) . ').']);
        }

        $remaining = (float) $validated['amount'];
        $pendingCommissions = $referral->commissions()->pending()->oldest()->get();

        foreach ($pendingCommissions as $c) {
            if ($remaining <= 0) break;

            $commissionAmount = (float) $c->commission_amount;

            if ($commissionAmount <= $remaining) {
                $c->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                    'paid_by' => Auth::id(),
                    'payment_reference' => $validated['payment_reference'] ?? null,
                ]);
                $remaining -= $commissionAmount;
            }
        }

        $referral->increment('total_paid', $validated['amount']);

        return back()->with('success', 'Payout recorded: $' . number_format($validated['amount'], 2));
    }

    public function toggleReferralStatus($referralId)
    {
        $referral = Referral::findOrFail($referralId);

        $newStatus = match ($referral->status) {
            'active' => 'cancelled',
            'cancelled' => 'active',
            'pending' => 'cancelled',
            'expired' => 'active',
            default => 'active',
        };

        $referral->update(['status' => $newStatus]);

        return back()->with('success', 'Referral status updated to ' . $newStatus . '.');
    }

    // ============================================
    // CLIENTS CSV EXPORT
    // ============================================

    public function exportClients()
    {
        $clients = Client::with('user')
            ->withCount('contentPieces')
            ->get();

        $filename = 'Verbena-Clients-Report-' . now()->format('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($clients) {
            $file = fopen('php://output', 'w');
            fprintf($file, chr(0xEF) . chr(0xBB) . chr(0xBF));

            fputcsv($file, ['VERBENA — CLIENT REPORT']);
            fputcsv($file, ['AI-Native Content Studio']);
            fputcsv($file, ['Generated: ' . now()->format('F j, Y · g:i A') . ' PKT']);
            fputcsv($file, ['Total Clients: ' . $clients->count()]);
            fputcsv($file, []);
            fputcsv($file, []);

            $activeCount = $clients->where('status', 'active')->count();
            $suspendedCount = $clients->where('status', 'suspended')->count();

            $mrr = $clients->sum(function ($client) {
                $sub = $client->subscription()->where('status', 'active')->latest()->first();
                return $sub?->price ?? 0;
            });

            $totalRevenue = Invoice::where('status', 'paid')->sum('amount');

            fputcsv($file, ['SUMMARY']);
            fputcsv($file, ['Active Clients', 'Suspended Clients', 'Monthly Recurring Revenue', 'Total Lifetime Revenue']);
            fputcsv($file, [
                $activeCount,
                $suspendedCount,
                '$' . number_format($mrr),
                '$' . number_format((int) $totalRevenue),
            ]);
            fputcsv($file, []);
            fputcsv($file, []);

            fputcsv($file, ['CLIENT DETAILS']);
            fputcsv($file, []);

            fputcsv($file, [
                'ID', 'Company Name', 'Contact Name', 'Email Address', 'Industry',
                'Current Plan', 'Monthly Price', 'Status', 'Content Pieces', 'Total Paid', 'Signup Date',
            ]);

            foreach ($clients as $client) {
                $sub = $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first();
                $totalPaid = Invoice::where('client_id', $client->id)->where('status', 'paid')->sum('amount');

                fputcsv($file, [
                    '#' . str_pad($client->id, 4, '0', STR_PAD_LEFT),
                    $client->company_name,
                    $client->user?->name ?? '—',
                    $client->user?->email ?? '—',
                    $client->industry ?? '—',
                    $sub?->plan ? ucfirst($sub->plan) : 'No Plan',
                    $sub?->price ? '$' . number_format($sub->price) . '/mo' : '—',
                    ucfirst($client->status),
                    $client->content_pieces_count,
                    '$' . number_format((int) $totalPaid),
                    $client->created_at->format('M j, Y'),
                ]);
            }

            fputcsv($file, []);
            fputcsv($file, []);
            fputcsv($file, ['—']);
            fputcsv($file, ['Report generated by Verbena Admin Panel']);
            fputcsv($file, ['sa1717595@gmail.com']);
            fputcsv($file, ['Built in Pakistan · Serving the World']);

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    // ============================================
    // CLIENTS PDF REPORT
    // ============================================

    public function clientsPdfReport()
    {
        $clients = Client::with('user')
            ->withCount('contentPieces')
            ->get();

        $activeCount = $clients->where('status', 'active')->count();
        $suspendedCount = $clients->where('status', 'suspended')->count();

        $mrr = $clients->sum(function ($client) {
            $sub = $client->subscription()->where('status', 'active')->latest()->first();
            return $sub?->price ?? 0;
        });

        $totalRevenue = Invoice::where('status', 'paid')->sum('amount');

        $clientRows = $clients->map(function ($client) {
            $sub = $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first();
            $totalPaid = Invoice::where('client_id', $client->id)->where('status', 'paid')->sum('amount');

            return [
                'id' => $client->id,
                'company_name' => $client->company_name,
                'user_name' => $client->user?->name ?? '—',
                'user_email' => $client->user?->email ?? '—',
                'industry' => $client->industry ?? '—',
                'plan' => $sub?->plan ? ucfirst($sub->plan) : 'No Plan',
                'price' => $sub?->price ?? 0,
                'status' => $client->status,
                'content_count' => $client->content_pieces_count,
                'total_paid' => (int) $totalPaid,
                'created_at' => $client->created_at,
            ];
        });

        return view('admin.clients-report', [
            'clients' => $clientRows,
            'activeCount' => $activeCount,
            'suspendedCount' => $suspendedCount,
            'mrr' => $mrr,
            'totalRevenue' => $totalRevenue,
            'generatedAt' => now(),
        ]);
    }
}