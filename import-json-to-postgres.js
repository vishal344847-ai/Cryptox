const fs = require("fs");
const path = require("path");
const { getPool } = require("../src/lib/postgres");

const dataDir = path.join(__dirname, "..", "data");

function readJsonFile(name, key) {
  const filePath = path.join(dataDir, name);

  if (!fs.existsSync(filePath)) {
    return [];
  }

  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return parsed[key] || [];
}

async function importUsers(client) {
  const users = readJsonFile("users.json", "users");

  for (const user of users) {
    await client.query(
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
        user.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importSessions(client) {
  const sessions = readJsonFile("sessions.json", "sessions");

  for (const session of sessions) {
    await client.query(
      `
        insert into sessions (token, user_id, device_label, last_seen_at, created_at, expires_at)
        values ($1,$2,$3,$4,$5,$6)
        on conflict (token) do update set
          user_id = excluded.user_id,
          device_label = excluded.device_label,
          last_seen_at = excluded.last_seen_at,
          created_at = excluded.created_at,
          expires_at = excluded.expires_at
      `,
      [
        session.token,
        session.userId,
        session.deviceLabel || "Imported session",
        session.lastSeenAt || session.createdAt || new Date().toISOString(),
        session.createdAt || new Date().toISOString(),
        session.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      ]
    );
  }
}

async function importOffers(client) {
  const offers = readJsonFile("offers.json", "offers");

  for (const offer of offers) {
    await client.query(
      `
        insert into offers (
          id, user_id, merchant, type, asset, price, limits_text, payment, note, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        on conflict (id) do update set
          user_id = excluded.user_id,
          merchant = excluded.merchant,
          type = excluded.type,
          asset = excluded.asset,
          price = excluded.price,
          limits_text = excluded.limits_text,
          payment = excluded.payment,
          note = excluded.note,
          status = excluded.status,
          created_at = excluded.created_at
      `,
      [
        offer.id,
        offer.userId,
        offer.merchant,
        offer.type,
        offer.asset,
        offer.price || "",
        offer.limits || "",
        offer.payment || "",
        offer.note || "",
        offer.status || "active",
        offer.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importOrders(client) {
  const orders = readJsonFile("orders.json", "orders");

  for (const order of orders) {
    await client.query(
      `
        insert into orders (
          id, user_id, full_name, pair, side, order_type, price, quantity, total, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        on conflict (id) do update set
          user_id = excluded.user_id,
          full_name = excluded.full_name,
          pair = excluded.pair,
          side = excluded.side,
          order_type = excluded.order_type,
          price = excluded.price,
          quantity = excluded.quantity,
          total = excluded.total,
          status = excluded.status,
          created_at = excluded.created_at
      `,
      [
        order.id,
        order.userId,
        order.fullName,
        order.pair,
        order.side,
        order.orderType,
        order.price,
        order.quantity,
        order.total,
        order.status || "open",
        order.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importWalletRequests(client) {
  const requests = readJsonFile("wallet-requests.json", "requests");

  for (const request of requests) {
    await client.query(
      `
        insert into wallet_requests (
          id, user_id, full_name, kind, asset, amount, method, reference, destination, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        on conflict (id) do update set
          user_id = excluded.user_id,
          full_name = excluded.full_name,
          kind = excluded.kind,
          asset = excluded.asset,
          amount = excluded.amount,
          method = excluded.method,
          reference = excluded.reference,
          destination = excluded.destination,
          status = excluded.status,
          created_at = excluded.created_at
      `,
      [
        request.id,
        request.userId,
        request.fullName,
        request.kind,
        request.asset,
        request.amount,
        request.method || "",
        request.reference || "",
        request.destination || "",
        request.status || "pending",
        request.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importTransactions(client) {
  const transactions = readJsonFile("transactions.json", "transactions");

  for (const transaction of transactions) {
    await client.query(
      `
        insert into transactions (
          id, user_id, kind, asset, amount, note, status, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8)
        on conflict (id) do update set
          user_id = excluded.user_id,
          kind = excluded.kind,
          asset = excluded.asset,
          amount = excluded.amount,
          note = excluded.note,
          status = excluded.status,
          created_at = excluded.created_at
      `,
      [
        transaction.id,
        transaction.userId,
        transaction.kind,
        transaction.asset,
        transaction.amount,
        transaction.note || "",
        transaction.status || "pending",
        transaction.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importNotifications(client) {
  const notifications = readJsonFile("notifications.json", "notifications");

  for (const notification of notifications) {
    await client.query(
      `
        insert into notifications (
          id, user_id, title, body, tone, category, read, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8)
        on conflict (id) do update set
          user_id = excluded.user_id,
          title = excluded.title,
          body = excluded.body,
          tone = excluded.tone,
          category = excluded.category,
          read = excluded.read,
          created_at = excluded.created_at
      `,
      [
        notification.id,
        notification.userId,
        notification.title,
        notification.body,
        notification.tone || "info",
        notification.category || "general",
        Boolean(notification.read),
        notification.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importKycSubmissions(client) {
  const submissions = readJsonFile("kyc-submissions.json", "submissions");

  for (const submission of submissions) {
    await client.query(
      `
        insert into kyc_submissions (
          id, user_id, full_name, email, document_type, document_number, national_id, city, address,
          document_front, document_back, selfie_document, status, review_note, review_history, reviewed_at, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17)
        on conflict (id) do update set
          user_id = excluded.user_id,
          full_name = excluded.full_name,
          email = excluded.email,
          document_type = excluded.document_type,
          document_number = excluded.document_number,
          national_id = excluded.national_id,
          city = excluded.city,
          address = excluded.address,
          document_front = excluded.document_front,
          document_back = excluded.document_back,
          selfie_document = excluded.selfie_document,
          status = excluded.status,
          review_note = excluded.review_note,
          review_history = excluded.review_history,
          reviewed_at = excluded.reviewed_at,
          created_at = excluded.created_at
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
        submission.documentFront,
        submission.documentBack,
        submission.selfieDocument,
        submission.status || "pending",
        submission.reviewNote || "",
        JSON.stringify(submission.reviewHistory || []),
        submission.reviewedAt || null,
        submission.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importSupportTickets(client) {
  const tickets = readJsonFile("support-tickets.json", "tickets");

  for (const ticket of tickets) {
    await client.query(
      `
        insert into support_tickets (
          id, user_id, full_name, email, subject, category, message, attachment, offer_id,
          priority, status, messages, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13)
        on conflict (id) do update set
          user_id = excluded.user_id,
          full_name = excluded.full_name,
          email = excluded.email,
          subject = excluded.subject,
          category = excluded.category,
          message = excluded.message,
          attachment = excluded.attachment,
          offer_id = excluded.offer_id,
          priority = excluded.priority,
          status = excluded.status,
          messages = excluded.messages,
          created_at = excluded.created_at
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
        ticket.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function importAuditLogs(client) {
  const logs = readJsonFile("audit-logs.json", "logs");

  for (const log of logs) {
    await client.query(
      `
        insert into audit_logs (
          id, actor_id, actor_name, actor_role, action, entity_type, entity_id, summary, created_at
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        on conflict (id) do update set
          actor_id = excluded.actor_id,
          actor_name = excluded.actor_name,
          actor_role = excluded.actor_role,
          action = excluded.action,
          entity_type = excluded.entity_type,
          entity_id = excluded.entity_id,
          summary = excluded.summary,
          created_at = excluded.created_at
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
        log.createdAt || new Date().toISOString(),
      ]
    );
  }
}

async function main() {
  const pool = getPool();

  if (!pool) {
    throw new Error("DATABASE_URL is required before importing data.");
  }

  const client = await pool.connect();

  try {
    await client.query("begin");
    await importUsers(client);
    await importSessions(client);
    await importOffers(client);
    await importOrders(client);
    await importWalletRequests(client);
    await importTransactions(client);
    await importNotifications(client);
    await importKycSubmissions(client);
    await importSupportTickets(client);
    await importAuditLogs(client);
    await client.query("commit");
    console.log("CryptoX JSON data imported into PostgreSQL successfully.");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Import failed:", error.message);
  process.exit(1);
});
