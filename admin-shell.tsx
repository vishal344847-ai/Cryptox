"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { apiRequest } from "@/lib/api";
import { readSession } from "@/lib/auth-storage";

type AdminUser = {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  role: string;
  status: string;
  kycStatus: string;
  createdAt: string;
};

type AdminOffer = {
  id: string;
  merchant: string;
  userId: string;
  type: string;
  asset: string;
  price: string;
  limits: string;
  payment: string;
  note: string;
  status: string;
  createdAt: string;
};

type WalletRequest = {
  id: string;
  userId: string;
  fullName: string;
  kind: string;
  asset: string;
  amount: string;
  method: string;
  reference: string;
  destination: string;
  status: string;
  createdAt: string;
};

type AdminOrder = {
  id: string;
  userId: string;
  fullName: string;
  pair: string;
  side: string;
  orderType: string;
  price: string;
  quantity: string;
  total: string;
  status: string;
  createdAt: string;
};

type KycSubmission = {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  documentType: string;
  documentNumber: string;
  nationalId: string;
  city: string;
  address: string;
  documentFront: string;
  documentBack: string;
  selfieDocument: string;
  status: string;
  reviewNote: string;
  reviewHistory: Array<{
    id: string;
    status: string;
    note: string;
    actorName: string;
    actorRole: string;
    createdAt: string;
  }>;
  reviewedAt: string | null;
  createdAt: string;
};

type SupportTicket = {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  attachment: string;
  offerId: string;
  priority: string;
  status: string;
  messages: Array<{
    id: string;
    sender: string;
    authorRole: string;
    body: string;
    attachment: string;
    createdAt: string;
  }>;
  createdAt: string;
};

type AuditLog = {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
};

function isPreviewableImage(value: string) {
  return value.startsWith("data:image") || value.startsWith("http");
}

export function AdminShell() {
  const [accessRole, setAccessRole] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [offers, setOffers] = useState<AdminOffer[]>([]);
  const [walletRequests, setWalletRequests] = useState<WalletRequest[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [kycSubmissions, setKycSubmissions] = useState<KycSubmission[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState("");
  const [selectedPreview, setSelectedPreview] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [kycReviewNote, setKycReviewNote] = useState<Record<string, string>>({});

  const disputeItems = offers.filter((offer) => offer.status === "review");
  const pendingWalletRequests = walletRequests.filter(
    (request) => request.status === "pending"
  );
  const openOrders = orders.filter((order) => order.status === "open");
  const pendingKyc = kycSubmissions.filter((item) =>
    ["pending", "review"].includes(item.status)
  );
  const activeTickets = supportTickets.filter((item) =>
    ["open", "investigating"].includes(item.status)
  );
  const [supportReply, setSupportReply] = useState<Record<string, string>>({});

  async function handleStatusChange(offerId: string, status: string) {
    try {
      const result = await apiRequest(`/api/offers/${offerId}/status`, {
        method: "PATCH",
        body: { status },
      });

      setOffers((currentOffers) =>
        currentOffers.map((offer) =>
          offer.id === offerId ? result.offer : offer
        )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Offer status could not be updated."
      );
    }
  }

  async function handleWalletRequestStatus(requestId: string, status: string) {
    try {
      const result = await apiRequest(`/api/wallet-requests/${requestId}/status`, {
        method: "PATCH",
        body: { status },
      });

      setWalletRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.id === requestId ? result.request : request
        )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Wallet request could not be updated."
      );
    }
  }

  async function handleUserStatus(userId: string, status: string) {
    try {
      const result = await apiRequest(`/api/users/${userId}/status`, {
        method: "PATCH",
        body: { status },
      });

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? result.user : user
        )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "User status could not be updated."
      );
    }
  }

  async function handleUserRole(userId: string, role: string) {
    try {
      const result = await apiRequest(`/api/users/${userId}/role`, {
        method: "PATCH",
        body: { role },
      });

      setUsers((currentUsers) =>
        currentUsers.map((user) => (user.id === userId ? result.user : user))
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "User role could not be updated."
      );
    }
  }

  async function handleOrderStatus(orderId: string, status: string) {
    try {
      const result = await apiRequest(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status },
      });

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId ? result.order : order
        )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order status could not be updated."
      );
    }
  }

  async function handleKycStatus(submissionId: string, status: string) {
    try {
      const result = await apiRequest(`/api/kyc-submissions/${submissionId}/status`, {
        method: "PATCH",
        body: { status, reviewNote: kycReviewNote[submissionId] || "" },
      });

      setKycSubmissions((currentSubmissions) =>
        currentSubmissions.map((submission) =>
          submission.id === submissionId ? result.submission : submission
        )
      );

      if (result.user) {
        setUsers((currentUsers) =>
          currentUsers.map((user) =>
            user.id === result.user.id ? result.user : user
          )
        );
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "KYC status could not be updated."
      );
    }
  }

  async function handleSupportStatus(ticketId: string, status: string) {
    try {
      const result = await apiRequest(`/api/support-tickets/${ticketId}/status`, {
        method: "PATCH",
        body: { status },
      });

      setSupportTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === ticketId ? result.ticket : ticket
        )
        );
      setKycReviewNote((current) => ({
        ...current,
        [submissionId]: "",
      }));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Support ticket could not be updated."
      );
    }
  }

  async function handleSupportReply(ticketId: string) {
    const body = supportReply[ticketId]?.trim();
    if (!body) {
      return;
    }

    const session = readSession();

    try {
      const result = await apiRequest(`/api/support-tickets/${ticketId}/messages`, {
        method: "POST",
        body: {
          sender: session?.user.fullName || "Support Agent",
          authorRole: session?.user.role || "support",
          body,
        },
      });

      setSupportTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === ticketId ? result.ticket : ticket
        )
      );
      setSupportReply((current) => ({
        ...current,
        [ticketId]: "",
      }));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Support reply could not be added."
      );
    }
  }

  useEffect(() => {
    let active = true;
    const frameId = window.requestAnimationFrame(() => {
      const session = readSession();
      const role = session?.user.role || null;
      if (!active) {
        return;
      }

      setAccessRole(role);

      if (!role || !["admin", "support"].includes(role)) {
        setIsReady(true);
        return;
      }

        void Promise.all([
          apiRequest("/api/users"),
          apiRequest("/api/offers"),
          apiRequest("/api/wallet-requests"),
          apiRequest("/api/orders"),
          apiRequest("/api/kyc-submissions"),
          apiRequest("/api/support-tickets"),
          apiRequest("/api/audit-logs"),
        ])
          .then(([usersResult, offersResult, walletResult, ordersResult, kycResult, supportResult, auditResult]) => {
            if (!active) {
              return;
            }

          setUsers(usersResult.users);
          setOffers(offersResult.offers);
          setWalletRequests(walletResult.requests);
            setOrders(ordersResult.orders);
            setKycSubmissions(kycResult.submissions);
            setSupportTickets(supportResult.tickets);
            setAuditLogs(auditResult.logs);
            setIsReady(true);
          })
        .catch(() => {
          if (!active) {
            return;
          }

          setError("Admin data could not be loaded.");
          setIsReady(true);
        });
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  if (!isReady) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,_#08111b_0%,_#122435_100%)] px-6 py-10 text-white md:px-10">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-center">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/6 px-8 py-6 text-center backdrop-blur">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-200">
              Loading admin panel
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!accessRole || !["admin", "support"].includes(accessRole)) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,_#08111b_0%,_#122435_100%)] px-6 py-10 text-white md:px-10">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-center">
          <div className="rounded-[1.75rem] border border-rose-400/20 bg-rose-400/10 px-8 py-6 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-rose-200">
              Restricted area
            </p>
            <p className="mt-3 text-lg font-semibold">
              Admin panel sirf `admin` ya `support` role ke liye available hai.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#08111b_0%,_#122435_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(93,225,255,0.16),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(247,181,0,0.18),_transparent_30%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.03))] p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
            Admin control center
          </p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-semibold md:text-5xl">
                Monitor users, offers, and operational trust.
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200">
                A serious exchange product needs a clean internal control room.
                This panel is the first step toward moderation, risk review,
                support handling, and platform visibility.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 px-5 py-4">
              <p className="text-xs uppercase tracking-[0.3em] text-amber-300">
                Current mode
              </p>
              <p className="mt-2 text-lg font-semibold text-white">
                Foundational admin MVP
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          {[ 
            ["Total users", String(users.length), "Registered accounts in the system"],
            ["Total offers", String(offers.length), "Live P2P listings available"],
            ["Open orders", String(openOrders.length), "Orders waiting for execution"],
            ["Wallet reviews", String(pendingWalletRequests.length), "Deposit and withdrawal queue"],
            ["KYC reviews", String(pendingKyc.length), "Identity checks waiting"],
            ["Support inbox", String(activeTickets.length), "Disputes and support issues"],
          ].map(([label, value, note]) => (
            <div
              key={label}
              className="rounded-[1.75rem] border border-white/10 bg-white/6 p-5 backdrop-blur"
            >
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-3 text-4xl font-semibold text-white">{value}</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{note}</p>
            </div>
          ))}
        </section>

        {error ? (
          <div className="rounded-[1.5rem] border border-rose-400/30 bg-rose-400/10 px-5 py-4 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <SectionCard eyebrow="User registry" title="Registered users">
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full border-collapse bg-slate-950/45 text-left text-sm">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Mobile</th>
                    <th className="px-4 py-3 font-medium">Trust</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-t border-white/10">
                      <td className="px-4 py-4 text-white">{user.fullName}</td>
                      <td className="px-4 py-4 text-slate-200">{user.email}</td>
                      <td className="px-4 py-4 text-slate-200">{user.mobile}</td>
                      <td className="px-4 py-4 text-slate-300">
                        <div className="flex flex-col gap-1">
                          <span className="capitalize">
                            {user.status} • {user.role}
                          </span>
                          <span className="capitalize text-sky-200">
                            KYC: {user.kycStatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-300">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          {[
                            ["active", "Activate"],
                            ["review", "Review"],
                            ["suspended", "Suspend"],
                          ].map(([status, label]) => (
                            <button
                              key={status}
                              className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                              onClick={() => void handleUserStatus(user.id, status)}
                              type="button"
                            >
                              {label}
                            </button>
                          ))}
                          {[
                            ["user", "User role"],
                            ["support", "Support role"],
                            ["admin", "Admin role"],
                          ].map(([role, label]) => (
                            <button
                              key={role}
                              className="rounded-full border border-sky-300/20 px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-sky-300/10"
                              onClick={() => void handleUserRole(user.id, role)}
                              type="button"
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 ? (
                    <tr>
                      <td className="px-4 py-6 text-slate-300" colSpan={6}>
                        No users found yet.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard eyebrow="Ops checklist" title="Admin priorities">
            <div className="space-y-3">
              {[
                "Review new user registrations",
                "Scan unusual offer pricing",
                "Prepare KYC approval workflow",
                "Add dispute handling next",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 font-semibold text-slate-950">
                    {index + 1}
                  </div>
                  <p className="text-sm text-slate-200">{item}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </section>

        <SectionCard eyebrow="Dispute inbox" title="Items needing manual review">
          <div className="grid gap-4 lg:grid-cols-2">
            {disputeItems.map((offer) => (
              <div
                key={offer.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {offer.type} {offer.asset}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {offer.merchant}
                    </h3>
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
                    Review queue
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>Payment: {offer.payment}</p>
                  <p>Limits: {offer.limits}</p>
                  <p>Note: {offer.note}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                    onClick={() => void handleStatusChange(offer.id, "active")}
                    type="button"
                  >
                    Resolve and activate
                  </button>
                  <button
                    className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                    onClick={() => void handleStatusChange(offer.id, "hidden")}
                    type="button"
                  >
                    Hide listing
                  </button>
                </div>
              </div>
            ))}
            {disputeItems.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No offers are in the manual review queue right now.
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="KYC review" title="Identity verification queue">
          <div className="grid gap-4 lg:grid-cols-2">
            {pendingKyc.map((submission) => (
              <article
                key={submission.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {submission.documentType}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {submission.fullName}
                    </h3>
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-medium capitalize text-amber-200">
                    {submission.status}
                  </span>
                </div>
                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    <p>Email: {submission.email}</p>
                    <p>Document: {submission.documentNumber}</p>
                    <p>National ID: {submission.nationalId}</p>
                    <p>City: {submission.city}</p>
                    <p>Address: {submission.address}</p>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {[
                      ["Front document", submission.documentFront],
                      ["Back document", submission.documentBack],
                      ["Selfie", submission.selfieDocument],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/10 bg-white/5 p-3"
                      >
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                          {label}
                        </p>
                        {isPreviewableImage(value) ? (
                          <button
                            className="mt-3 block w-full"
                            onClick={() =>
                              setSelectedPreview({
                                src: value,
                                title: `${submission.fullName} • ${label}`,
                              })
                            }
                            type="button"
                          >
                            <img
                              alt={`${submission.fullName} ${label}`}
                              className="h-36 w-full rounded-2xl object-cover"
                              src={value}
                            />
                          </button>
                        ) : (
                          <div className="mt-3 rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-4 text-xs text-slate-400">
                            Preview not available
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-col gap-3">
                    <textarea
                      className="min-h-24 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-300/40"
                      placeholder="Add review note or rejection reason"
                      value={kycReviewNote[submission.id] || submission.reviewNote || ""}
                      onChange={(event) =>
                        setKycReviewNote((current) => ({
                          ...current,
                          [submission.id]: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      ["review", "Send to review"],
                      ["approved", "Approve"],
                      ["rejected", "Reject"],
                  ].map(([status, label]) => (
                    <button
                      key={status}
                      className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                      onClick={() => void handleKycStatus(submission.id, status)}
                      type="button"
                    >
                      {label}
                      </button>
                    ))}
                  </div>
                  {submission.reviewHistory.length > 0 ? (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                        Review history
                      </p>
                      <div className="mt-3 space-y-3">
                        {submission.reviewHistory.slice(0, 4).map((entry) => (
                          <div key={entry.id} className="rounded-xl bg-slate-950/50 p-3">
                            <p className="text-xs uppercase tracking-[0.18em] text-sky-200">
                              {entry.status} • {entry.actorName} • {entry.actorRole}
                            </p>
                            {entry.note ? (
                              <p className="mt-2 text-sm text-slate-200">{entry.note}</p>
                            ) : null}
                            <p className="mt-2 text-xs text-slate-400">
                              {new Date(entry.createdAt).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
            {pendingKyc.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No KYC submissions are waiting right now.
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Support inbox" title="Disputes and client support">
          <div className="grid gap-4 lg:grid-cols-2">
            {supportTickets.map((ticket) => (
              <article
                key={ticket.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {ticket.category} • {ticket.priority}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {ticket.subject}
                    </h3>
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-medium capitalize text-amber-200">
                    {ticket.status}
                  </span>
                </div>
                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    <p>User: {ticket.fullName}</p>
                    <p>Email: {ticket.email}</p>
                    <p>Offer ref: {ticket.offerId || "General support"}</p>
                    <p>Message: {ticket.message}</p>
                    {ticket.attachment ? (
                      <button
                        className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-white/10"
                        onClick={() =>
                          setSelectedPreview({
                            src: ticket.attachment,
                            title: `${ticket.subject} • attachment`,
                          })
                        }
                        type="button"
                      >
                        Open attachment
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-3">
                    {ticket.messages.slice(-3).map((message) => (
                      <div key={message.id} className="rounded-xl bg-slate-950/50 p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-sky-200">
                          {message.sender} • {message.authorRole}
                        </p>
                        <p className="mt-2 text-sm text-slate-200">{message.body}</p>
                        {message.attachment ? (
                          <button
                            className="mt-3 rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-white/10"
                            onClick={() =>
                              setSelectedPreview({
                                src: message.attachment,
                                title: `${message.sender} • attachment`,
                              })
                            }
                            type="button"
                          >
                            View attachment
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                <div className="mt-4 flex flex-col gap-3">
                  <textarea
                    className="min-h-24 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-300/40"
                    placeholder="Write a support update"
                    value={supportReply[ticket.id] || ""}
                    onChange={(event) =>
                      setSupportReply((current) => ({
                        ...current,
                        [ticket.id]: event.target.value,
                      }))
                    }
                  />
                  <button
                    className="w-fit rounded-full border border-sky-300/20 px-4 py-2 text-xs font-medium text-sky-100 transition hover:bg-sky-300/10"
                    onClick={() => void handleSupportReply(ticket.id)}
                    type="button"
                  >
                    Add reply
                  </button>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    ["investigating", "Investigate"],
                    ["resolved", "Resolve"],
                    ["closed", "Close"],
                  ].map(([status, label]) => (
                    <button
                      key={status}
                      className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                      onClick={() => void handleSupportStatus(ticket.id, status)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            {supportTickets.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No support tickets have been created yet.
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Wallet reviews" title="Deposit and withdrawal queue">
          <div className="grid gap-4 lg:grid-cols-2">
            {pendingWalletRequests.map((request) => (
              <article
                key={request.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {request.kind} {request.asset}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {request.fullName}
                    </h3>
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
                    Pending
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>Amount: {request.amount}</p>
                  <p>Method: {request.method || "Direct wallet transfer"}</p>
                  <p>Reference: {request.reference || "Not provided"}</p>
                  <p>Destination: {request.destination || "Internal deposit"}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                    onClick={() => void handleWalletRequestStatus(request.id, "approved")}
                    type="button"
                  >
                    Approve
                  </button>
                  <button
                    className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                    onClick={() => void handleWalletRequestStatus(request.id, "rejected")}
                    type="button"
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
            {pendingWalletRequests.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No wallet requests are waiting for review right now.
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Order supervision" title="Trading order management">
          <div className="grid gap-4 lg:grid-cols-2">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {order.side} {order.pair}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {order.fullName}
                    </h3>
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-medium capitalize text-amber-200">
                    {order.status}
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>Type: {order.orderType}</p>
                  <p>Price: {order.price}</p>
                  <p>Quantity: {order.quantity}</p>
                  <p>Total: {order.total} USDT</p>
                  <p>Created: {new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    ["open", "Mark open"],
                    ["filled", "Mark filled"],
                    ["cancelled", "Cancel"],
                  ].map(([status, label]) => (
                    <button
                      key={status}
                      className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                      onClick={() => void handleOrderStatus(order.id, status)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            {orders.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No trading orders have been created yet.
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Market supervision" title="Offer moderation view">
          <div className="grid gap-4 lg:grid-cols-2">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {offer.type} {offer.asset}
                    </p>
                    <h2 className="mt-3 text-xl font-semibold text-white">
                      {offer.merchant}
                    </h2>
                  </div>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium capitalize text-emerald-200">
                    {offer.status}
                  </span>
                </div>
                <p className="mt-4 text-3xl font-semibold text-amber-300">
                  {offer.price === "Market linked" ? offer.price : `Rs ${offer.price}`}
                </p>
                <div className="mt-5 space-y-2 text-sm text-slate-300">
                  <p>Limits: {offer.limits}</p>
                  <p>Payment: {offer.payment}</p>
                  <p>Note: {offer.note}</p>
                  <p>Created: {new Date(offer.createdAt).toLocaleString()}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    ["active", "Approve"],
                    ["review", "Send to review"],
                    ["hidden", "Hide"],
                  ].map(([status, label]) => (
                    <button
                      key={status}
                      className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/10"
                      onClick={() => void handleStatusChange(offer.id, status)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            {offers.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No offers have been created yet.
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Audit trail" title="Admin action history">
          <div className="grid gap-4 lg:grid-cols-2">
            {auditLogs.map((log) => (
              <article
                key={log.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
              >
                <p className="text-xs uppercase tracking-[0.22em] text-sky-200">
                  {log.action.replaceAll("_", " ")}
                </p>
                <h3 className="mt-3 text-lg font-semibold text-white">{log.summary}</h3>
                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>Actor: {log.actorName || "System"}</p>
                  <p>Role: {log.actorRole}</p>
                  <p>Type: {log.entityType}</p>
                  <p>Time: {new Date(log.createdAt).toLocaleString()}</p>
                </div>
              </article>
            ))}
            {auditLogs.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No admin actions have been recorded yet.
              </div>
            ) : null}
          </div>
        </SectionCard>
      </div>
      {selectedPreview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-6">
          <div className="w-full max-w-4xl rounded-[2rem] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-sky-200">Preview</p>
                <h3 className="mt-2 text-xl font-semibold text-white">
                  {selectedPreview.title}
                </h3>
              </div>
              <button
                className="rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/10"
                onClick={() => setSelectedPreview(null)}
                type="button"
              >
                Close
              </button>
            </div>
            <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/50">
              <img
                alt={selectedPreview.title}
                className="max-h-[75vh] w-full object-contain"
                src={selectedPreview.src}
              />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
