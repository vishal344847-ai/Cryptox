const { getPool } = require("./postgres");
const { STORAGE_MODE } = require("./runtime-config");

const cache = {
  users: null,
  sessions: null,
  notifications: null,
  offers: null,
  orders: null,
  walletRequests: null,
  transactions: null,
  kycSubmissions: null,
  supportTickets: null,
  auditLogs: null,
};

function isPostgresMode() {
  return STORAGE_MODE === "postgres";
}

async function hydrateCache() {
  if (!isPostgresMode()) {
    return;
  }

  const pool = getPool();

  if (!pool) {
    throw new Error("DATABASE_URL is required for postgres mode.");
  }

  const [
    usersResult,
    sessionsResult,
    notificationsResult,
    offersResult,
    ordersResult,
    walletRequestsResult,
    transactionsResult,
    kycSubmissionsResult,
    supportTicketsResult,
    auditLogsResult,
  ] = await Promise.all([
    pool.query(
      `
        select
          id,
          full_name as "fullName",
          mobile,
          email,
          password_hash as "passwordHash",
          role,
          status,
          kyc_status as "kycStatus",
          security_settings as "securitySettings",
          created_at as "createdAt"
        from users
      `
    ),
    pool.query(
      `
        select
          token,
          user_id as "userId",
          device_label as "deviceLabel",
          last_seen_at as "lastSeenAt",
          created_at as "createdAt",
          expires_at as "expiresAt"
        from sessions
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          title,
          body,
          tone,
          category,
          read,
          created_at as "createdAt"
        from notifications
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          merchant,
          type,
          asset,
          price,
          limits_text as limits,
          payment,
          note,
          status,
          created_at as "createdAt"
        from offers
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          full_name as "fullName",
          pair,
          side,
          order_type as "orderType",
          price,
          quantity,
          total,
          status,
          created_at as "createdAt"
        from orders
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          full_name as "fullName",
          kind,
          asset,
          amount,
          method,
          reference,
          destination,
          status,
          created_at as "createdAt"
        from wallet_requests
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          kind,
          asset,
          amount,
          note,
          status,
          created_at as "createdAt"
        from transactions
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          full_name as "fullName",
          email,
          document_type as "documentType",
          document_number as "documentNumber",
          national_id as "nationalId",
          city,
          address,
          document_front as "documentFront",
          document_back as "documentBack",
          selfie_document as "selfieDocument",
          status,
          review_note as "reviewNote",
          review_history as "reviewHistory",
          reviewed_at as "reviewedAt",
          created_at as "createdAt"
        from kyc_submissions
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          user_id as "userId",
          full_name as "fullName",
          email,
          subject,
          category,
          message,
          attachment,
          offer_id as "offerId",
          priority,
          status,
          messages,
          created_at as "createdAt"
        from support_tickets
        order by created_at desc
      `
    ),
    pool.query(
      `
        select
          id,
          actor_id as "actorId",
          actor_name as "actorName",
          actor_role as "actorRole",
          action,
          entity_type as "entityType",
          entity_id as "entityId",
          summary,
          created_at as "createdAt"
        from audit_logs
        order by created_at desc
      `
    ),
  ]);

  cache.users = usersResult.rows;
  cache.sessions = sessionsResult.rows;
  cache.notifications = notificationsResult.rows;
  cache.offers = offersResult.rows;
  cache.orders = ordersResult.rows;
  cache.walletRequests = walletRequestsResult.rows;
  cache.transactions = transactionsResult.rows;
  cache.kycSubmissions = kycSubmissionsResult.rows;
  cache.supportTickets = supportTicketsResult.rows;
  cache.auditLogs = auditLogsResult.rows;
}

function getCachedUsers() {
  return cache.users;
}

function getCachedSessions() {
  return cache.sessions;
}

function getCachedNotifications() {
  return cache.notifications;
}

function getCachedOffers() {
  return cache.offers;
}

function getCachedOrders() {
  return cache.orders;
}

function getCachedWalletRequests() {
  return cache.walletRequests;
}

function getCachedTransactions() {
  return cache.transactions;
}

function getCachedKycSubmissions() {
  return cache.kycSubmissions;
}

function getCachedSupportTickets() {
  return cache.supportTickets;
}

function getCachedAuditLogs() {
  return cache.auditLogs;
}

async function persistUsers(users) {
  if (!isPostgresMode()) {
    return;
  }

  cache.users = users;
  const pool = getPool();

  for (const user of users) {
    await pool.query(
      `
        insert into users (
          id, full_name, mobile, email, password_hash, role, status, kyc_status, security_settings, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)
        on conflict (id) do update set
          full_name = excluded.full_name,
          mobile = excluded.mobile,
          email = excluded.email,
          password_hash = excluded.password_hash,
          role = excluded.role,
          status = excluded.status,
          kyc_status = excluded.kyc_status,
          security_settings = excluded.security_settings,
          created_at = excluded.created_at
      `,
      [
        user.id,
        user.fullName,
        user.mobile || "",
        user.email,
        user.passwordHash || "",
        user.role || "user",
        user.status || "active",
        user.kycStatus || "not_submitted",
        JSON.stringify(user.securitySettings || {}),
        user.createdAt,
      ]
    );
  }
}

async function persistSessions(sessions) {
  if (!isPostgresMode()) {
    return;
  }

  cache.sessions = sessions;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from sessions");

  for (const session of sessions) {
    await pool.query(
      `
        insert into sessions (
          token, user_id, device_label, last_seen_at, created_at, expires_at
        )
        values ($1,$2,$3,$4,$5,$6)
      `,
      [
        session.token,
        session.userId,
        session.deviceLabel || "Unknown device",
        session.lastSeenAt || session.createdAt,
        session.createdAt,
        session.expiresAt,
      ]
    );
  }
}

async function persistNotifications(notifications) {
  if (!isPostgresMode()) {
    return;
  }

  cache.notifications = notifications;
  const pool = getPool();
  await pool.query("delete from notifications");

  for (const notification of notifications) {
    await pool.query(
      `
        insert into notifications (
          id, user_id, title, body, tone, category, read, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8)
      `,
      [
        notification.id,
        notification.userId,
        notification.title,
        notification.body,
        notification.tone || "info",
        notification.category || "general",
        Boolean(notification.read),
        notification.createdAt,
      ]
    );
  }
}

async function persistOffers(offers) {
  if (!isPostgresMode()) {
    return;
  }

  cache.offers = offers;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from offers");

  for (const offer of offers) {
    await pool.query(
      `
        insert into offers (
          id, user_id, merchant, type, asset, price, limits_text, payment, note, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      `,
      [
        offer.id,
        offer.userId,
        offer.merchant,
        offer.type,
        offer.asset,
        offer.price,
        offer.limits || "",
        offer.payment || "",
        offer.note || "",
        offer.status || "active",
        offer.createdAt,
      ]
    );
  }
}

async function persistOrders(orders) {
  if (!isPostgresMode()) {
    return;
  }

  cache.orders = orders;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from orders");

  for (const order of orders) {
    await pool.query(
      `
        insert into orders (
          id, user_id, full_name, pair, side, order_type, price, quantity, total, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      `,
      [
        order.id,
        order.userId,
        order.fullName || "",
        order.pair,
        order.side,
        order.orderType,
        order.price,
        order.quantity,
        order.total,
        order.status || "open",
        order.createdAt,
      ]
    );
  }
}

async function persistWalletRequests(walletRequests) {
  if (!isPostgresMode()) {
    return;
  }

  cache.walletRequests = walletRequests;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from wallet_requests");

  for (const walletRequest of walletRequests) {
    await pool.query(
      `
        insert into wallet_requests (
          id, user_id, full_name, kind, asset, amount, method, reference, destination, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      `,
      [
        walletRequest.id,
        walletRequest.userId,
        walletRequest.fullName || "",
        walletRequest.kind,
        walletRequest.asset,
        walletRequest.amount,
        walletRequest.method || "",
        walletRequest.reference || "",
        walletRequest.destination || "",
        walletRequest.status || "pending",
        walletRequest.createdAt,
      ]
    );
  }
}

async function persistTransactions(transactions) {
  if (!isPostgresMode()) {
    return;
  }

  cache.transactions = transactions;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from transactions");

  for (const transaction of transactions) {
    await pool.query(
      `
        insert into transactions (
          id, user_id, kind, asset, amount, note, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8)
      `,
      [
        transaction.id,
        transaction.userId,
        transaction.kind,
        transaction.asset,
        transaction.amount,
        transaction.note || "",
        transaction.status || "pending",
        transaction.createdAt,
      ]
    );
  }
}

async function persistKycSubmissions(kycSubmissions) {
  if (!isPostgresMode()) {
    return;
  }

  cache.kycSubmissions = kycSubmissions;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from kyc_submissions");

  for (const submission of kycSubmissions) {
    await pool.query(
      `
        insert into kyc_submissions (
          id, user_id, full_name, email, document_type, document_number, national_id, city, address,
          document_front, document_back, selfie_document, status, review_note, review_history, reviewed_at, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17)
      `,
      [
        submission.id,
        submission.userId,
        submission.fullName,
        submission.email,
        submission.documentType,
        submission.documentNumber,
        submission.nationalId,
        submission.city,
        submission.address,
        submission.documentFront || "",
        submission.documentBack || "",
        submission.selfieDocument || "",
        submission.status || "pending",
        submission.reviewNote || "",
        JSON.stringify(submission.reviewHistory || []),
        submission.reviewedAt || null,
        submission.createdAt,
      ]
    );
  }
}

async function persistSupportTickets(supportTickets) {
  if (!isPostgresMode()) {
    return;
  }

  cache.supportTickets = supportTickets;
  await persistUsers(cache.users || []);
  const pool = getPool();
  await pool.query("delete from support_tickets");

  for (const ticket of supportTickets) {
    await pool.query(
      `
        insert into support_tickets (
          id, user_id, full_name, email, subject, category, message, attachment, offer_id, priority, status, messages, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13)
      `,
      [
        ticket.id,
        ticket.userId,
        ticket.fullName,
        ticket.email,
        ticket.subject,
        ticket.category,
        ticket.message,
        ticket.attachment || "",
        ticket.offerId || "",
        ticket.priority || "normal",
        ticket.status || "open",
        JSON.stringify(ticket.messages || []),
        ticket.createdAt,
      ]
    );
  }
}

async function persistAuditLogs(auditLogs) {
  if (!isPostgresMode()) {
    return;
  }

  cache.auditLogs = auditLogs;
  const pool = getPool();
  await pool.query("delete from audit_logs");

  for (const log of auditLogs) {
    await pool.query(
      `
        insert into audit_logs (
          id, actor_id, actor_name, actor_role, action, entity_type, entity_id, summary, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      `,
      [
        log.id,
        log.actorId || "",
        log.actorName || "",
        log.actorRole || "system",
        log.action,
        log.entityType,
        log.entityId,
        log.summary,
        log.createdAt,
      ]
    );
  }
}

module.exports = {
  hydrateCache,
  getCachedUsers,
  getCachedSessions,
  getCachedNotifications,
  getCachedOffers,
  getCachedOrders,
  getCachedWalletRequests,
  getCachedTransactions,
  getCachedKycSubmissions,
  getCachedSupportTickets,
  getCachedAuditLogs,
  persistUsers,
  persistSessions,
  persistNotifications,
  persistOffers,
  persistOrders,
  persistWalletRequests,
  persistTransactions,
  persistKycSubmissions,
  persistSupportTickets,
  persistAuditLogs,
  isPostgresMode,
};
