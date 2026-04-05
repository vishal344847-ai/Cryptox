const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  PORT,
  MARKET_DATA_MODE,
  MARKET_DATA_PROVIDER,
  getRuntimeConfig,
} = require("./lib/runtime-config");
const { getPostgresStatus } = require("./lib/postgres");
const {
  saveBase64Asset,
  readUploadedFile,
} = require("./lib/asset-storage");
const {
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
} = require("./lib/postgres-store");
const DATA_DIR = path.join(__dirname, "..", "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const OFFERS_FILE = path.join(DATA_DIR, "offers.json");
const WALLET_REQUESTS_FILE = path.join(DATA_DIR, "wallet-requests.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const TRANSACTIONS_FILE = path.join(DATA_DIR, "transactions.json");
const NOTIFICATIONS_FILE = path.join(DATA_DIR, "notifications.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const KYC_SUBMISSIONS_FILE = path.join(DATA_DIR, "kyc-submissions.json");
const SUPPORT_TICKETS_FILE = path.join(DATA_DIR, "support-tickets.json");
const AUDIT_LOGS_FILE = path.join(DATA_DIR, "audit-logs.json");

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2));
  }

  if (!fs.existsSync(OFFERS_FILE)) {
    fs.writeFileSync(OFFERS_FILE, JSON.stringify({ offers: [] }, null, 2));
  }

  if (!fs.existsSync(WALLET_REQUESTS_FILE)) {
    fs.writeFileSync(
      WALLET_REQUESTS_FILE,
      JSON.stringify({ requests: [] }, null, 2)
    );
  }

  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders: [] }, null, 2));
  }

  if (!fs.existsSync(TRANSACTIONS_FILE)) {
    fs.writeFileSync(
      TRANSACTIONS_FILE,
      JSON.stringify({ transactions: [] }, null, 2)
    );
  }

  if (!fs.existsSync(NOTIFICATIONS_FILE)) {
    fs.writeFileSync(
      NOTIFICATIONS_FILE,
      JSON.stringify({ notifications: [] }, null, 2)
    );
  }

  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify({ sessions: [] }, null, 2));
  }

  if (!fs.existsSync(KYC_SUBMISSIONS_FILE)) {
    fs.writeFileSync(
      KYC_SUBMISSIONS_FILE,
      JSON.stringify({ submissions: [] }, null, 2)
    );
  }

  if (!fs.existsSync(SUPPORT_TICKETS_FILE)) {
    fs.writeFileSync(
      SUPPORT_TICKETS_FILE,
      JSON.stringify({ tickets: [] }, null, 2)
    );
  }

  if (!fs.existsSync(AUDIT_LOGS_FILE)) {
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify({ logs: [] }, null, 2));
  }
}

function readUsers() {
  if (isPostgresMode() && getCachedUsers()) {
    return getCachedUsers();
  }
  ensureStorage();
  const raw = fs.readFileSync(USERS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.users || [];
}

function writeUsers(users) {
  if (isPostgresMode()) {
    void persistUsers(users).catch((error) => {
      console.error("Failed to persist users:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2));
}

function readOffers() {
  if (isPostgresMode() && getCachedOffers()) {
    return getCachedOffers();
  }
  ensureStorage();
  const raw = fs.readFileSync(OFFERS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.offers || [];
}

function writeOffers(offers) {
  if (isPostgresMode()) {
    void persistOffers(offers).catch((error) => {
      console.error("Failed to persist offers:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(OFFERS_FILE, JSON.stringify({ offers }, null, 2));
}

function readWalletRequests() {
  if (isPostgresMode() && getCachedWalletRequests()) {
    return getCachedWalletRequests();
  }
  ensureStorage();
  const raw = fs.readFileSync(WALLET_REQUESTS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.requests || [];
}

function writeWalletRequests(requests) {
  if (isPostgresMode()) {
    void persistWalletRequests(requests).catch((error) => {
      console.error("Failed to persist wallet requests:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(
    WALLET_REQUESTS_FILE,
    JSON.stringify({ requests }, null, 2)
  );
}

function readOrders() {
  if (isPostgresMode() && getCachedOrders()) {
    return getCachedOrders();
  }
  ensureStorage();
  const raw = fs.readFileSync(ORDERS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.orders || [];
}

function writeOrders(orders) {
  if (isPostgresMode()) {
    void persistOrders(orders).catch((error) => {
      console.error("Failed to persist orders:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders }, null, 2));
}

function readTransactions() {
  if (isPostgresMode() && getCachedTransactions()) {
    return getCachedTransactions();
  }
  ensureStorage();
  const raw = fs.readFileSync(TRANSACTIONS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.transactions || [];
}

function writeTransactions(transactions) {
  if (isPostgresMode()) {
    void persistTransactions(transactions).catch((error) => {
      console.error("Failed to persist transactions:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(
    TRANSACTIONS_FILE,
    JSON.stringify({ transactions }, null, 2)
  );
}

function readNotifications() {
  if (isPostgresMode() && getCachedNotifications()) {
    return getCachedNotifications();
  }
  ensureStorage();
  const raw = fs.readFileSync(NOTIFICATIONS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.notifications || [];
}

function writeNotifications(notifications) {
  if (isPostgresMode()) {
    void persistNotifications(notifications).catch((error) => {
      console.error("Failed to persist notifications:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(
    NOTIFICATIONS_FILE,
    JSON.stringify({ notifications }, null, 2)
  );
}

function readSessions() {
  if (isPostgresMode() && getCachedSessions()) {
    return getCachedSessions();
  }
  ensureStorage();
  const raw = fs.readFileSync(SESSIONS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.sessions || [];
}

function writeSessions(sessions) {
  if (isPostgresMode()) {
    void persistSessions(sessions).catch((error) => {
      console.error("Failed to persist sessions:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify({ sessions }, null, 2));
}

function readKycSubmissions() {
  if (isPostgresMode() && getCachedKycSubmissions()) {
    return getCachedKycSubmissions();
  }
  ensureStorage();
  const raw = fs.readFileSync(KYC_SUBMISSIONS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.submissions || [];
}

function writeKycSubmissions(submissions) {
  if (isPostgresMode()) {
    void persistKycSubmissions(submissions).catch((error) => {
      console.error("Failed to persist KYC submissions:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(
    KYC_SUBMISSIONS_FILE,
    JSON.stringify({ submissions }, null, 2)
  );
}

function readSupportTickets() {
  if (isPostgresMode() && getCachedSupportTickets()) {
    return getCachedSupportTickets();
  }
  ensureStorage();
  const raw = fs.readFileSync(SUPPORT_TICKETS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.tickets || [];
}

function writeSupportTickets(tickets) {
  if (isPostgresMode()) {
    void persistSupportTickets(tickets).catch((error) => {
      console.error("Failed to persist support tickets:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(
    SUPPORT_TICKETS_FILE,
    JSON.stringify({ tickets }, null, 2)
  );
}

function readAuditLogs() {
  if (isPostgresMode() && getCachedAuditLogs()) {
    return getCachedAuditLogs();
  }
  ensureStorage();
  const raw = fs.readFileSync(AUDIT_LOGS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return parsed.logs || [];
}

function writeAuditLogs(logs) {
  if (isPostgresMode()) {
    void persistAuditLogs(logs).catch((error) => {
      console.error("Failed to persist audit logs:", error.message);
    });
    return;
  }
  ensureStorage();
  fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify({ logs }, null, 2));
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  response.end(JSON.stringify(payload));
}

function sendFile(response, statusCode, mimeType, fileBuffer) {
  response.writeHead(statusCode, {
    "Content-Type": mimeType,
    "Access-Control-Allow-Origin": "*",
  });
  response.end(fileBuffer);
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function createToken(seed) {
  return crypto
    .createHash("sha256")
    .update(`${seed}-${Date.now()}-${Math.random()}`)
    .digest("hex");
}

function parseBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk.toString();
    });

    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    request.on("error", reject);
  });
}

function sanitizeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    mobile: user.mobile,
    email: user.email,
    role: user.role || "user",
    status: user.status || "active",
    kycStatus: user.kycStatus || "not_submitted",
    securitySettings: {
      twoFactorEnabled: Boolean(user.securitySettings?.twoFactorEnabled),
      loginAlerts: user.securitySettings?.loginAlerts !== false,
      withdrawalLock: Boolean(user.securitySettings?.withdrawalLock),
      withdrawalPinEnabled: Boolean(user.securitySettings?.withdrawalPinHash),
      otpVerifiedAt: user.securitySettings?.otpVerifiedAt || null,
    },
    createdAt: user.createdAt,
  };
}

function sanitizeOffer(offer) {
  return {
    id: offer.id,
    merchant: offer.merchant,
    userId: offer.userId,
    type: offer.type,
    asset: offer.asset,
    price: offer.price,
    limits: offer.limits,
    payment: offer.payment,
    note: offer.note,
    status: offer.status,
    createdAt: offer.createdAt,
  };
}

function sanitizeWalletRequest(request) {
  return {
    id: request.id,
    userId: request.userId,
    fullName: request.fullName,
    kind: request.kind,
    asset: request.asset,
    amount: request.amount,
    method: request.method,
    reference: request.reference,
    destination: request.destination,
    status: request.status,
    createdAt: request.createdAt,
  };
}

function sanitizeOrder(order) {
  return {
    id: order.id,
    userId: order.userId,
    fullName: order.fullName,
    pair: order.pair,
    side: order.side,
    orderType: order.orderType,
    price: order.price,
    quantity: order.quantity,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
  };
}

function sanitizeTransaction(transaction) {
  return {
    id: transaction.id,
    userId: transaction.userId,
    kind: transaction.kind,
    asset: transaction.asset,
    amount: transaction.amount,
    note: transaction.note,
    status: transaction.status,
    createdAt: transaction.createdAt,
  };
}

function sanitizeNotification(notification) {
  return {
    id: notification.id,
    userId: notification.userId,
    title: notification.title,
    body: notification.body,
    tone: notification.tone,
    category: notification.category || "general",
    read: notification.read,
    createdAt: notification.createdAt,
  };
}

function sanitizeSession(session) {
  return {
    token: session.token,
    userId: session.userId,
    deviceLabel: session.deviceLabel || "Unknown device",
    lastSeenAt: session.lastSeenAt || session.createdAt,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
  };
}

function sanitizeKycSubmission(submission) {
  return {
    id: submission.id,
    userId: submission.userId,
    fullName: submission.fullName,
    email: submission.email,
    documentType: submission.documentType,
    documentNumber: submission.documentNumber,
    nationalId: submission.nationalId,
    city: submission.city,
    address: submission.address,
    documentFront: submission.documentFront || "",
    documentBack: submission.documentBack || "",
    selfieDocument: submission.selfieDocument || "",
    status: submission.status,
    reviewNote: submission.reviewNote || "",
    reviewHistory: (submission.reviewHistory || []).map((entry) => ({
      id: entry.id,
      status: entry.status,
      note: entry.note || "",
      actorName: entry.actorName || "",
      actorRole: entry.actorRole || "",
      createdAt: entry.createdAt,
    })),
    reviewedAt: submission.reviewedAt || null,
    createdAt: submission.createdAt,
  };
}

function sanitizeSupportTicket(ticket) {
  return {
    id: ticket.id,
    userId: ticket.userId,
    fullName: ticket.fullName,
    email: ticket.email,
    subject: ticket.subject,
    category: ticket.category,
      message: ticket.message,
      attachment: ticket.attachment || "",
      offerId: ticket.offerId || "",
      priority: ticket.priority || "normal",
      status: ticket.status,
      messages: (ticket.messages || []).map((message) => ({
        id: message.id,
        sender: message.sender,
        authorRole: message.authorRole,
        body: message.body,
        attachment: message.attachment || "",
        createdAt: message.createdAt,
      })),
      createdAt: ticket.createdAt,
    };
  }

function sanitizeAuditLog(log) {
  return {
    id: log.id,
    actorId: log.actorId || "",
    actorName: log.actorName || "",
    actorRole: log.actorRole || "",
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId,
    summary: log.summary,
    createdAt: log.createdAt,
  };
}

function createOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function isRecentOtpVerification(user) {
  const verifiedAt = user.securitySettings?.otpVerifiedAt;

  if (!verifiedAt) {
    return false;
  }

  return Date.now() - new Date(verifiedAt).getTime() <= 10 * 60 * 1000;
}

function createNotification(
  userId,
  title,
  body,
  tone = "info",
  category = "general"
) {
  const notifications = readNotifications();
  notifications.unshift({
    id: crypto.randomUUID(),
    userId,
    title,
    body,
    tone,
    category,
    read: false,
    createdAt: new Date().toISOString(),
  });
  writeNotifications(notifications);
}

function createAuditLog(actor, action, entityType, entityId, summary) {
  const logs = readAuditLogs();
  logs.unshift({
    id: crypto.randomUUID(),
    actorId: actor?.id || "",
    actorName: actor?.fullName || "System",
    actorRole: actor?.role || "system",
    action,
    entityType,
    entityId,
    summary,
    createdAt: new Date().toISOString(),
  });
  writeAuditLogs(logs);
}

function createSession(userId, email, metadata = {}) {
  const sessions = readSessions();
  const token = createToken(`${userId}-${email}`);
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const session = {
    token,
    userId,
    deviceLabel: metadata.deviceLabel || metadata.userAgent || "Unknown device",
    lastSeenAt: createdAt,
    createdAt,
    expiresAt,
  };

  sessions.unshift(session);
  writeSessions(
    sessions.filter((item) => new Date(item.expiresAt).getTime() > Date.now())
  );

  return session;
}

function readValidSession(token) {
  if (!token) {
    return null;
  }

  const sessions = readSessions();
  const session = sessions.find((item) => item.token === token);

  if (!session) {
    return null;
  }

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    writeSessions(sessions.filter((item) => item.token !== token));
    return null;
  }

  const updatedSessions = sessions.map((item) =>
    item.token === token
      ? {
          ...item,
          lastSeenAt: new Date().toISOString(),
        }
      : item
  );
  writeSessions(updatedSessions);

  return updatedSessions.find((item) => item.token === token) || session;
}

function extractBearerToken(request) {
  const header = request.headers.authorization || request.headers.Authorization;

  if (!header || typeof header !== "string") {
    return "";
  }

  if (!header.startsWith("Bearer ")) {
    return "";
  }

  return header.slice("Bearer ".length).trim();
}

function readActorUser(request) {
  const token = extractBearerToken(request);
  const session = readValidSession(token);

  if (!session) {
    return null;
  }

  return readUsers().find((item) => item.id === session.userId) || null;
}

function hasRequiredRole(user, roles) {
  return Boolean(user && roles.includes(user.role || "user"));
}

function buildBalances(userId) {
  const transactions = readTransactions().filter((item) => item.userId === userId);
  const base = {
    totalUsdt: 14.01,
    pkr: 245000,
    usdt: 1840.25,
    escrow: 320,
  };

  for (const transaction of transactions) {
    const amount = Number(transaction.amount) || 0;

    if (transaction.kind === "deposit" && transaction.asset === "PKR") {
      base.pkr += amount;
    }

    if (transaction.kind === "withdraw" && transaction.asset === "PKR") {
      base.pkr -= amount;
    }

    if (transaction.kind === "trade-buy") {
      base.usdt -= amount / 10;
    }

    if (transaction.kind === "trade-sell") {
      base.usdt += amount / 12;
    }
  }

  base.totalUsdt = Number((base.usdt + base.escrow).toFixed(2));

  return {
    totalUsdt: base.totalUsdt.toFixed(2),
    wallets: [
      { label: "PKR Wallet", value: `Rs ${base.pkr.toLocaleString()}`, note: "Funding balance" },
      { label: "USDT Wallet", value: base.usdt.toFixed(2), note: "Spot wallet" },
      { label: "Escrow", value: `${base.escrow.toFixed(2)} USDT`, note: "Locked in trades" },
    ],
  };
}

const MARKET_BASE_PRICES = {
  "BTC-USDT": 68539.9,
  "ETH-USDT": 2131.77,
  "BNB-USDT": 614.86,
  "SOL-USDT": 83.32,
  "DOGE-USDT": 0.09238,
  "XRP-USDT": 0.642,
};

const TIMEFRAME_MINUTES = {
  "1m": 1,
  "5m": 5,
  "15m": 15,
  "1H": 60,
  "4H": 240,
  "1D": 1440,
};

function buildMarketCandles(symbol, timeframe = "1H", count = 36) {
  const basePrice = MARKET_BASE_PRICES[symbol] || 100;
  const intervalMinutes = TIMEFRAME_MINUTES[timeframe] || 60;
  const intervalMs = intervalMinutes * 60 * 1000;
  const now = Date.now();
  const candles = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    const bucketTime = Math.floor((now - index * intervalMs) / intervalMs) * intervalMs;
    const drift = Math.sin(bucketTime / 900000) * basePrice * 0.012;
    const trend = Math.cos(bucketTime / 1400000) * basePrice * 0.007;
    const open = basePrice + drift + trend;
    const close = open + Math.sin(bucketTime / 400000) * basePrice * 0.004;
    const high = Math.max(open, close) + basePrice * 0.0035;
    const low = Math.min(open, close) - basePrice * 0.003;
    const volume = Math.abs(Math.sin(bucketTime / 300000)) * 900 + 120;

    candles.push({
      time: new Date(bucketTime).toISOString(),
      open: Number(open.toFixed(6)),
      high: Number(high.toFixed(6)),
      low: Number(low.toFixed(6)),
      close: Number(close.toFixed(6)),
      volume: Number(volume.toFixed(2)),
    });
  }

  return candles;
}

function readOfferById(id) {
  return readOffers().find((offer) => offer.id === id);
}

async function handleSignup(request, response) {
  const body = await parseBody(request);
  const fullName = body.fullName?.trim();
  const mobile = body.mobile?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password?.trim();

  if (!fullName || !mobile || !email || !password) {
    sendJson(response, 400, {
      success: false,
      message: "All fields are required.",
    });
    return;
  }

  const users = readUsers();
  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    sendJson(response, 409, {
      success: false,
      message: "An account with this email already exists.",
    });
    return;
  }

  const newUser = {
    id: crypto.randomUUID(),
    fullName,
    mobile,
    email,
    passwordHash: hashPassword(password),
    role: users.length === 0 ? "admin" : "user",
    status: "active",
    kycStatus: "not_submitted",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);
    const session = createSession(newUser.id, newUser.email, {
      userAgent: request.headers["user-agent"] || "",
    });
  createNotification(
    newUser.id,
    "Account secured",
    "Your CryptoX account is live. Complete KYC to unlock higher trust features.",
    "success",
    "account"
  );

  sendJson(response, 201, {
    success: true,
    message: "Account created successfully.",
    user: sanitizeUser(newUser),
    token: session.token,
    session: sanitizeSession(session),
  });
}

async function handleBase64Upload(request, response) {
  const actor = readActorUser(request);

  if (!actor) {
    sendJson(response, 401, {
      success: false,
      message: "Valid session is required for uploads.",
    });
    return;
  }

  const body = await parseBody(request);
  const dataUri = body.dataUri?.trim();
  const category = body.category?.trim() || "general";

  if (!dataUri) {
    sendJson(response, 400, {
      success: false,
      message: "Image data is required.",
    });
    return;
  }

  const asset = await saveBase64Asset(request, dataUri, category);

  sendJson(response, 201, {
    success: true,
    asset,
  });
}

async function handleLogin(request, response) {
  const body = await parseBody(request);
  const email = body.email?.trim().toLowerCase();
  const password = body.password?.trim();

  if (!email || !password) {
    sendJson(response, 400, {
      success: false,
      message: "Email and password are required.",
    });
    return;
  }

  const users = readUsers();
  const user = users.find((entry) => entry.email === email);

  if (!user || user.passwordHash !== hashPassword(password)) {
    sendJson(response, 401, {
      success: false,
      message: "Invalid email or password.",
    });
    return;
  }

  if (user.status === "suspended") {
    sendJson(response, 403, {
      success: false,
      message: "This account is suspended. Contact support.",
    });
    return;
  }

  const session = createSession(user.id, user.email, {
    userAgent: request.headers["user-agent"] || "",
  });

  sendJson(response, 200, {
    success: true,
    message: "Login successful.",
    user: sanitizeUser(user),
    token: session.token,
    session: sanitizeSession(session),
  });
}

async function handleGoogleMobileAuth(request, response) {
  const body = await parseBody(request);
  const email = body.email?.trim().toLowerCase();
  const fullName = body.fullName?.trim();
  const mobile = body.mobile?.trim() || "";

  if (!email || !fullName) {
    sendJson(response, 400, {
      success: false,
      message: "Google profile is incomplete.",
    });
    return;
  }

  const users = readUsers();
  let user = users.find((entry) => entry.email === email);

  if (!user) {
    user = {
      id: crypto.randomUUID(),
      fullName,
      mobile,
      email,
      passwordHash: "",
      role: users.length === 0 ? "admin" : "user",
      status: "active",
      kycStatus: "not_submitted",
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    writeUsers(users);
    createNotification(
      user.id,
      "Google account connected",
      "Your CryptoX profile was created using Google sign-in.",
      "success",
      "account"
    );
  }

  if (user.status === "suspended") {
    sendJson(response, 403, {
      success: false,
      message: "This account is suspended. Contact support.",
    });
    return;
  }

  const session = createSession(user.id, user.email, {
    userAgent: request.headers["user-agent"] || "",
  });

  sendJson(response, 200, {
    success: true,
    message: "Google login successful.",
    user: sanitizeUser(user),
    token: session.token,
    session: sanitizeSession(session),
  });
}

function handleAuthSession(response, token) {
  const session = readValidSession(token);

  if (!session) {
    sendJson(response, 401, {
      success: false,
      message: "Session is invalid or expired.",
    });
    return;
  }

  const user = readUsers().find((item) => item.id === session.userId);

  if (!user) {
    sendJson(response, 404, {
      success: false,
      message: "User not found for this session.",
    });
    return;
  }

  sendJson(response, 200, {
    success: true,
    user: sanitizeUser(user),
    session: sanitizeSession(session),
  });
}

async function handleLogout(request, response) {
  const body = await parseBody(request);
  const token = body.token?.trim();

  if (!token) {
    sendJson(response, 400, {
      success: false,
      message: "Token is required.",
    });
    return;
  }

  const sessions = readSessions();
  writeSessions(sessions.filter((item) => item.token !== token));

  sendJson(response, 200, {
    success: true,
    message: "Logged out successfully.",
  });
}

function handleUsers(request, response) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const users = readUsers().map(sanitizeUser);

  sendJson(response, 200, {
    success: true,
    count: users.length,
    users,
  });
}

async function handleUserProfileUpdate(request, response, userId) {
  const body = await parseBody(request);
  const fullName = body.fullName?.trim();
  const mobile = body.mobile?.trim();

  if (!fullName || !mobile) {
    sendJson(response, 400, {
      success: false,
      message: "Full name and mobile are required.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    fullName,
    mobile,
  };

  writeUsers(users);

  sendJson(response, 200, {
    success: true,
    message: "Profile updated successfully.",
    user: sanitizeUser(users[userIndex]),
  });
}

async function handleSecurityOtpRequest(request, response, userId) {
  const actor = readActorUser(request);

  if (!actor || actor.id !== userId) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to request this OTP.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  const otpCode = createOtpCode();
  users[userIndex] = {
    ...users[userIndex],
    securitySettings: {
      ...(users[userIndex].securitySettings || {}),
      otpCodeHash: hashPassword(otpCode),
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      otpVerifiedAt: null,
    },
  };
  writeUsers(users);
  createNotification(
    userId,
    "Security OTP requested",
    "Use the latest one-time verification code to confirm your security changes.",
    "info",
    "account"
  );

  sendJson(response, 200, {
    success: true,
    message: "OTP generated successfully.",
    demoCode: otpCode,
    expiresAt: users[userIndex].securitySettings.otpExpiresAt,
  });
}

async function handleSecurityOtpVerify(request, response, userId) {
  const actor = readActorUser(request);

  if (!actor || actor.id !== userId) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to verify this OTP.",
    });
    return;
  }

  const body = await parseBody(request);
  const otpCode = body.otpCode?.trim();

  if (!otpCode) {
    sendJson(response, 400, {
      success: false,
      message: "OTP code is required.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  const settings = users[userIndex].securitySettings || {};

  if (!settings.otpCodeHash || !settings.otpExpiresAt) {
    sendJson(response, 400, {
      success: false,
      message: "Request a fresh OTP first.",
    });
    return;
  }

  if (new Date(settings.otpExpiresAt).getTime() < Date.now()) {
    sendJson(response, 400, {
      success: false,
      message: "OTP has expired. Request a new code.",
    });
    return;
  }

  if (settings.otpCodeHash !== hashPassword(otpCode)) {
    sendJson(response, 401, {
      success: false,
      message: "OTP code is invalid.",
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    securitySettings: {
      ...settings,
      otpCodeHash: "",
      otpExpiresAt: "",
      otpVerifiedAt: new Date().toISOString(),
    },
  };
  writeUsers(users);
  createAuditLog(actor, "security_otp_verified", "user", userId, "Security OTP verified");

  sendJson(response, 200, {
    success: true,
    message: "OTP verified successfully.",
    user: sanitizeUser(users[userIndex]),
  });
}

async function handleUserSecurityUpdate(request, response, userId) {
  const actor = readActorUser(request);

  if (!actor || actor.id !== userId) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to update these settings.",
    });
    return;
  }

  const body = await parseBody(request);
  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  const currentSettings = users[userIndex].securitySettings || {};
  const nextSettings = {
    twoFactorEnabled: body.twoFactorEnabled === true,
    loginAlerts: body.loginAlerts !== false,
    withdrawalLock: body.withdrawalLock === true,
    otpVerifiedAt: currentSettings.otpVerifiedAt || null,
    otpCodeHash: currentSettings.otpCodeHash || "",
    otpExpiresAt: currentSettings.otpExpiresAt || "",
  };

  if (
    (nextSettings.twoFactorEnabled || nextSettings.withdrawalLock) &&
    !isRecentOtpVerification(users[userIndex])
  ) {
    sendJson(response, 400, {
      success: false,
      message: "OTP verification is required for these security changes.",
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    securitySettings: nextSettings,
  };
  writeUsers(users);
  createNotification(
    userId,
    "Security settings updated",
    "Your CryptoX security preferences were updated.",
    "success",
    "account"
  );
  createAuditLog(actor, "security_settings_updated", "user", userId, "Security settings updated");

  sendJson(response, 200, {
    success: true,
    message: "Security settings updated successfully.",
    user: sanitizeUser(users[userIndex]),
  });
}

function handleUserSessions(request, response, userId) {
  const actor = readActorUser(request);

  if (!actor || (actor.id !== userId && !hasRequiredRole(actor, ["admin", "support"]))) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to view these sessions.",
    });
    return;
  }

  const sessions = readSessions()
    .filter(
      (item) =>
        item.userId === userId && new Date(item.expiresAt).getTime() > Date.now()
    )
    .map(sanitizeSession);

  sendJson(response, 200, {
    success: true,
    count: sessions.length,
    sessions,
  });
}

async function handleSessionRevoke(request, response, sessionToken) {
  const actor = readActorUser(request);
  const sessions = readSessions();
  const targetSession = sessions.find((item) => item.token === sessionToken);

  if (!targetSession) {
    sendJson(response, 404, {
      success: false,
      message: "Session not found.",
    });
    return;
  }

  if (!actor || (actor.id !== targetSession.userId && !hasRequiredRole(actor, ["admin"]))) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to revoke this session.",
    });
    return;
  }

  writeSessions(sessions.filter((item) => item.token !== sessionToken));
  createAuditLog(actor, "session_revoked", "session", sessionToken, "Active session revoked");

  sendJson(response, 200, {
    success: true,
    message: "Session revoked successfully.",
  });
}

async function handlePasswordChange(request, response, userId) {
  const actor = readActorUser(request);

  if (!actor || actor.id !== userId) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to change this password.",
    });
    return;
  }

  const body = await parseBody(request);
  const currentPassword = body.currentPassword?.trim() || "";
  const nextPassword = body.newPassword?.trim() || "";

  if (!nextPassword || nextPassword.length < 6) {
    sendJson(response, 400, {
      success: false,
      message: "New password must be at least 6 characters long.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  if (users[userIndex].passwordHash && users[userIndex].passwordHash !== hashPassword(currentPassword)) {
    sendJson(response, 401, {
      success: false,
      message: "Current password is invalid.",
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    passwordHash: hashPassword(nextPassword),
  };
  writeUsers(users);
  createNotification(
    userId,
    "Password updated",
    "Your account password was changed successfully.",
    "success",
    "account"
  );
  createAuditLog(actor, "password_changed", "user", userId, "Account password changed");

  sendJson(response, 200, {
    success: true,
    message: "Password updated successfully.",
    user: sanitizeUser(users[userIndex]),
  });
}

async function handleWithdrawalPinUpdate(request, response, userId) {
  const actor = readActorUser(request);

  if (!actor || actor.id !== userId) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to update this withdrawal PIN.",
    });
    return;
  }

  const body = await parseBody(request);
  const pin = body.pin?.trim() || "";
  const confirmPin = body.confirmPin?.trim() || "";
  const disable = body.disable === true;
  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  if (!isRecentOtpVerification(users[userIndex])) {
    sendJson(response, 400, {
      success: false,
      message: "OTP verification is required before updating withdrawal PIN.",
    });
    return;
  }

  if (disable) {
    users[userIndex] = {
      ...users[userIndex],
      securitySettings: {
        ...(users[userIndex].securitySettings || {}),
        withdrawalPinHash: "",
      },
    };
  } else {
    if (!/^\d{4,6}$/.test(pin)) {
      sendJson(response, 400, {
        success: false,
        message: "Withdrawal PIN must be 4 to 6 digits.",
      });
      return;
    }

    if (pin !== confirmPin) {
      sendJson(response, 400, {
        success: false,
        message: "PIN confirmation does not match.",
      });
      return;
    }

    users[userIndex] = {
      ...users[userIndex],
      securitySettings: {
        ...(users[userIndex].securitySettings || {}),
        withdrawalPinHash: hashPassword(pin),
      },
    };
  }

  writeUsers(users);
  createNotification(
    userId,
    "Withdrawal PIN updated",
    disable
      ? "Your withdrawal PIN was disabled."
      : "Your withdrawal PIN was updated successfully.",
    "success",
    "account"
  );
  createAuditLog(
    actor,
    "withdrawal_pin_updated",
    "user",
    userId,
    disable ? "Withdrawal PIN disabled" : "Withdrawal PIN updated"
  );

  sendJson(response, 200, {
    success: true,
    message: disable
      ? "Withdrawal PIN disabled successfully."
      : "Withdrawal PIN updated successfully.",
    user: sanitizeUser(users[userIndex]),
  });
}

async function handleUserStatusUpdate(request, response, userId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextStatus = body.status?.trim().toLowerCase();
  const allowedStatuses = ["active", "review", "suspended"];

  if (!allowedStatuses.includes(nextStatus)) {
    sendJson(response, 400, {
      success: false,
      message: "Status must be active, review, or suspended.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    status: nextStatus,
  };

    writeUsers(users);
    createNotification(
      users[userIndex].id,
      "Account status updated",
    `Your account status is now ${nextStatus}.`,
    nextStatus === "active" ? "success" : "warning",
      "account"
    );
    createAuditLog(
      actor,
      "user_status_updated",
      "user",
      userId,
      `${users[userIndex].fullName} marked as ${nextStatus}`
    );

  sendJson(response, 200, {
    success: true,
    message: "User status updated.",
    user: sanitizeUser(users[userIndex]),
  });
}

async function handleUserRoleUpdate(request, response, userId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin"])) {
    sendJson(response, 403, {
      success: false,
      message: "Only admins can change user roles.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextRole = body.role?.trim().toLowerCase();
  const allowedRoles = ["user", "support", "admin"];

  if (!allowedRoles.includes(nextRole)) {
    sendJson(response, 400, {
      success: false,
      message: "Role must be user, support, or admin.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    role: nextRole,
  };

    writeUsers(users);
    createNotification(
      users[userIndex].id,
      "Account role updated",
    `Your CryptoX role is now ${nextRole}.`,
    "info",
      "account"
    );
    createAuditLog(
      actor,
      "user_role_updated",
      "user",
      userId,
      `${users[userIndex].fullName} role changed to ${nextRole}`
    );

  sendJson(response, 200, {
    success: true,
    message: "User role updated.",
    user: sanitizeUser(users[userIndex]),
  });
}

function handleKycSubmissions(request, response, userId) {
  const actor = readActorUser(request);

  if (userId) {
    const canAccessOwn =
      actor && (actor.id === userId || hasRequiredRole(actor, ["admin", "support"]));

    if (!canAccessOwn) {
      sendJson(response, 403, {
        success: false,
        message: "You are not allowed to view this KYC data.",
      });
      return;
    }
  } else if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const submissions = readKycSubmissions()
    .filter((item) => !userId || item.userId === userId)
    .map(sanitizeKycSubmission);

  sendJson(response, 200, {
    success: true,
    count: submissions.length,
    submissions,
  });
}

async function handleCreateKycSubmission(request, response) {
  const body = await parseBody(request);
  const userId = body.userId?.trim();
  const fullName = body.fullName?.trim();
  const email = body.email?.trim().toLowerCase();
  const documentType = body.documentType?.trim();
  const documentNumber = body.documentNumber?.trim();
  const nationalId = body.nationalId?.trim();
  const city = body.city?.trim();
  const address = body.address?.trim();
  const documentFront = body.documentFront?.trim();
  const documentBack = body.documentBack?.trim();
  const selfieDocument = body.selfieDocument?.trim();

  if (
    !userId ||
    !fullName ||
    !email ||
    !documentType ||
    !documentNumber ||
    !nationalId ||
    !city ||
    !address ||
    !documentFront ||
    !documentBack ||
    !selfieDocument
  ) {
    sendJson(response, 400, {
      success: false,
      message: "All KYC fields are required.",
    });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((item) => item.id === userId);

  if (userIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "User not found.",
    });
    return;
  }

  const submissions = readKycSubmissions();
  const existingIndex = submissions.findIndex((item) => item.userId === userId);
  const nextSubmission = {
    id: existingIndex === -1 ? crypto.randomUUID() : submissions[existingIndex].id,
    userId,
    fullName,
    email,
    documentType,
    documentNumber,
    nationalId,
    city,
    address,
    documentFront,
    documentBack,
    selfieDocument,
    status: "pending",
    reviewedAt: null,
    createdAt:
      existingIndex === -1
        ? new Date().toISOString()
        : submissions[existingIndex].createdAt,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex === -1) {
    submissions.unshift(nextSubmission);
  } else {
    submissions[existingIndex] = nextSubmission;
  }

  writeKycSubmissions(submissions);
  users[userIndex] = {
    ...users[userIndex],
    kycStatus: "pending",
  };
  writeUsers(users);
  createNotification(
    userId,
    "KYC submitted",
    "Your identity details were submitted and are now waiting for review.",
    "info",
    "kyc"
  );

  sendJson(response, 201, {
    success: true,
    message: "KYC submitted successfully.",
    submission: sanitizeKycSubmission(nextSubmission),
    user: sanitizeUser(users[userIndex]),
  });
}

async function handleKycStatusUpdate(request, response, submissionId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextStatus = body.status?.trim().toLowerCase();
  const reviewNote = body.reviewNote?.trim() || "";
  const allowedStatuses = ["pending", "approved", "rejected", "review"];

  if (!allowedStatuses.includes(nextStatus)) {
    sendJson(response, 400, {
      success: false,
      message: "Status must be pending, review, approved, or rejected.",
    });
    return;
  }

  const submissions = readKycSubmissions();
  const submissionIndex = submissions.findIndex((item) => item.id === submissionId);

  if (submissionIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "KYC submission not found.",
    });
    return;
  }

    submissions[submissionIndex] = {
      ...submissions[submissionIndex],
      status: nextStatus,
      reviewNote,
      reviewHistory: [
        {
          id: crypto.randomUUID(),
          status: nextStatus,
          note: reviewNote,
          actorName: actor?.fullName || "Support Agent",
          actorRole: actor?.role || "support",
          createdAt: new Date().toISOString(),
        },
        ...(submissions[submissionIndex].reviewHistory || []),
      ],
      reviewedAt: new Date().toISOString(),
    };
    writeKycSubmissions(submissions);

  const users = readUsers();
  const userIndex = users.findIndex(
    (item) => item.id === submissions[submissionIndex].userId
  );
  if (userIndex !== -1) {
    users[userIndex] = {
      ...users[userIndex],
      kycStatus: nextStatus,
    };
    writeUsers(users);
      createNotification(
        users[userIndex].id,
        "KYC status updated",
        `Your verification status is now ${nextStatus}.`,
        nextStatus === "approved" ? "success" : nextStatus === "rejected" ? "warning" : "info",
        "kyc"
      );
    }

    createAuditLog(
      actor,
      "kyc_status_updated",
      "kyc_submission",
      submissionId,
      `${submissions[submissionIndex].fullName} marked as ${nextStatus}${
        reviewNote ? ` (${reviewNote})` : ""
      }`
    );

  sendJson(response, 200, {
    success: true,
    message: "KYC status updated.",
    submission: sanitizeKycSubmission(submissions[submissionIndex]),
    user: userIndex === -1 ? null : sanitizeUser(users[userIndex]),
  });
}

async function handleCreateOffer(request, response) {
  const body = await parseBody(request);
  const merchant = body.merchant?.trim();
  const userId = body.userId?.trim();
  const type = body.type?.trim();
  const asset = body.asset?.trim();
  const price = body.price?.trim() || "Market linked";
  const limits = body.limits?.trim() || "Custom limits";
  const payment = body.payment?.trim() || "Bank transfer";
  const note = body.note?.trim() || "New user-generated offer";

  if (!merchant || !userId || !type || !asset) {
    sendJson(response, 400, {
      success: false,
      message: "Merchant, user, type, and asset are required.",
    });
    return;
  }

  const offers = readOffers();
  const newOffer = {
    id: crypto.randomUUID(),
    merchant,
    userId,
    type,
    asset,
    price,
    limits,
    payment,
    note,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  offers.unshift(newOffer);
  writeOffers(offers);

  sendJson(response, 201, {
    success: true,
    message: "Offer created successfully.",
    offer: sanitizeOffer(newOffer),
  });
}

function handleSupportTickets(request, response, userId) {
  const actor = readActorUser(request);

  if (userId) {
    const canAccessOwn =
      actor && (actor.id === userId || hasRequiredRole(actor, ["admin", "support"]));

    if (!canAccessOwn) {
      sendJson(response, 403, {
        success: false,
        message: "You are not allowed to view these tickets.",
      });
      return;
    }
  } else if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const tickets = readSupportTickets()
    .filter((item) => !userId || item.userId === userId)
    .map(sanitizeSupportTicket);

  sendJson(response, 200, {
    success: true,
    count: tickets.length,
    tickets,
  });
}

async function handleCreateSupportTicket(request, response) {
  const actor = readActorUser(request);
  const body = await parseBody(request);
  const userId = body.userId?.trim();
  const fullName = body.fullName?.trim();
  const email = body.email?.trim().toLowerCase();
  const subject = body.subject?.trim();
  const category = body.category?.trim() || "support";
  const message = body.message?.trim();
  const attachment = body.attachment?.trim() || "";
  const offerId = body.offerId?.trim() || "";
  const priority = body.priority?.trim().toLowerCase() || "normal";

  if (!userId || !fullName || !email || !subject || !message) {
    sendJson(response, 400, {
      success: false,
      message: "User, subject, and message are required.",
    });
    return;
  }

  if (!actor || (actor.id !== userId && !hasRequiredRole(actor, ["admin", "support"]))) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to create this ticket.",
    });
    return;
  }

  const tickets = readSupportTickets();
  const ticket = {
    id: crypto.randomUUID(),
    userId,
    fullName,
    email,
    subject,
      category,
      message,
      attachment,
      offerId,
      priority,
      status: "open",
      messages: [
        {
          id: crypto.randomUUID(),
          sender: fullName,
          authorRole: "user",
          body: message,
          attachment,
          createdAt: new Date().toISOString(),
        },
      ],
    createdAt: new Date().toISOString(),
  };

  tickets.unshift(ticket);
  writeSupportTickets(tickets);
  createNotification(
    userId,
    "Support ticket created",
    `${subject} has been added to the ${category} queue.`,
    "info",
    "support"
  );

  sendJson(response, 201, {
    success: true,
    message: "Support ticket created.",
    ticket: sanitizeSupportTicket(ticket),
  });
}

async function handleSupportTicketStatusUpdate(request, response, ticketId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextStatus = body.status?.trim().toLowerCase();
  const allowedStatuses = ["open", "investigating", "resolved", "closed"];

  if (!allowedStatuses.includes(nextStatus)) {
    sendJson(response, 400, {
      success: false,
      message: "Status must be open, investigating, resolved, or closed.",
    });
    return;
  }

  const tickets = readSupportTickets();
  const ticketIndex = tickets.findIndex((item) => item.id === ticketId);

  if (ticketIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "Support ticket not found.",
    });
    return;
  }

  tickets[ticketIndex] = {
    ...tickets[ticketIndex],
    status: nextStatus,
  };
    writeSupportTickets(tickets);
    createNotification(
      tickets[ticketIndex].userId,
      "Support ticket updated",
    `${tickets[ticketIndex].subject} is now ${nextStatus}.`,
    nextStatus === "resolved" ? "success" : "info",
      "support"
    );
    createAuditLog(
      actor,
      "support_status_updated",
      "support_ticket",
      ticketId,
      `${tickets[ticketIndex].subject} marked as ${nextStatus}`
    );

  sendJson(response, 200, {
    success: true,
    message: "Support ticket updated.",
    ticket: sanitizeSupportTicket(tickets[ticketIndex]),
  });
}

async function handleSupportTicketMessage(request, response, ticketId) {
  const actor = readActorUser(request);
  const body = await parseBody(request);
  const sender = body.sender?.trim();
  const messageBody = body.body?.trim();
  const attachment = body.attachment?.trim() || "";

  if (!sender || !messageBody) {
    sendJson(response, 400, {
      success: false,
      message: "Sender and message body are required.",
    });
    return;
  }

  const tickets = readSupportTickets();
  const ticketIndex = tickets.findIndex((item) => item.id === ticketId);

  if (ticketIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "Support ticket not found.",
    });
    return;
  }

  const ticket = tickets[ticketIndex];
  const isOwner = actor && actor.id === ticket.userId;
  const isSupport = hasRequiredRole(actor, ["admin", "support"]);

  if (!actor || (!isOwner && !isSupport)) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to reply on this ticket.",
    });
    return;
  }

  const normalizedRole = isSupport ? actor.role || "support" : "user";

    const nextMessage = {
      id: crypto.randomUUID(),
      sender,
      authorRole: normalizedRole,
      body: messageBody,
      attachment,
      createdAt: new Date().toISOString(),
    };

  tickets[ticketIndex] = {
    ...tickets[ticketIndex],
    status: isSupport && tickets[ticketIndex].status === "open"
      ? "investigating"
      : tickets[ticketIndex].status,
    messages: [...(tickets[ticketIndex].messages || []), nextMessage],
  };
  writeSupportTickets(tickets);
  createNotification(
    tickets[ticketIndex].userId,
    "Support message added",
    `${sender} replied on your support ticket.`,
    normalizedRole === "user" ? "info" : "success",
    "support"
  );
  createAuditLog(
    actor,
    "support_message_added",
    "support_ticket",
    ticketId,
    `${sender} added a support reply`
  );

  sendJson(response, 200, {
    success: true,
    message: "Support message added.",
    ticket: sanitizeSupportTicket(tickets[ticketIndex]),
  });
}

function handleOffers(response) {
  const offers = readOffers().map(sanitizeOffer);

  sendJson(response, 200, {
    success: true,
    count: offers.length,
    offers,
  });
}

function handleOfferDetail(response, offerId) {
  const offer = readOfferById(offerId);

  if (!offer) {
    sendJson(response, 404, {
      success: false,
      message: "Offer not found.",
    });
    return;
  }

  sendJson(response, 200, {
    success: true,
    offer: sanitizeOffer(offer),
  });
}

function handleWalletRequests(request, response) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const requests = readWalletRequests().map(sanitizeWalletRequest);

  sendJson(response, 200, {
    success: true,
    count: requests.length,
    requests,
  });
}

async function handleCreateWalletRequest(request, response) {
  const body = await parseBody(request);
  const userId = body.userId?.trim();
  const fullName = body.fullName?.trim();
  const kind = body.kind?.trim();
  const asset = body.asset?.trim();
  const amount = body.amount?.trim();
  const method = body.method?.trim() || "";
  const reference = body.reference?.trim() || "";
  const destination = body.destination?.trim() || "";

  if (!userId || !fullName || !kind || !asset || !amount) {
    sendJson(response, 400, {
      success: false,
      message: "User, request type, asset, and amount are required.",
    });
    return;
  }

  const requests = readWalletRequests();
  const newRequest = {
    id: crypto.randomUUID(),
    userId,
    fullName,
    kind,
    asset,
    amount,
    method,
    reference,
    destination,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  requests.unshift(newRequest);
  writeWalletRequests(requests);

  const transactions = readTransactions();
  transactions.unshift({
    id: crypto.randomUUID(),
    userId,
    kind,
    asset,
    amount,
    note:
      kind === "deposit"
        ? `Deposit via ${method || "wallet"}`
        : `Withdrawal to ${destination || "saved destination"}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  writeTransactions(transactions);
  createNotification(
    userId,
    kind === "deposit" ? "Deposit submitted" : "Withdrawal submitted",
    kind === "deposit"
      ? `${amount} ${asset} request is now pending review.`
      : `${amount} ${asset} withdrawal was submitted for review.`,
    "info",
    "wallet"
  );

  sendJson(response, 201, {
    success: true,
    message: "Wallet request submitted successfully.",
    request: sanitizeWalletRequest(newRequest),
  });
}

async function handleWalletRequestStatusUpdate(request, response, requestId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextStatus = body.status?.trim().toLowerCase();
  const allowedStatuses = ["pending", "approved", "rejected"];

  if (!allowedStatuses.includes(nextStatus)) {
    sendJson(response, 400, {
      success: false,
      message: "Status must be pending, approved, or rejected.",
    });
    return;
  }

  const requests = readWalletRequests();
  const requestIndex = requests.findIndex((item) => item.id === requestId);

  if (requestIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "Wallet request not found.",
    });
    return;
  }

  requests[requestIndex] = {
    ...requests[requestIndex],
    status: nextStatus,
  };

    writeWalletRequests(requests);
    createNotification(
      requests[requestIndex].userId,
      "Wallet request updated",
    `${requests[requestIndex].kind} request is now ${nextStatus}.`,
    nextStatus === "approved" ? "success" : nextStatus === "rejected" ? "warning" : "info",
      "wallet"
    );
    createAuditLog(
      actor,
      "wallet_request_updated",
      "wallet_request",
      requestId,
      `${requests[requestIndex].kind} request marked as ${nextStatus}`
    );

  sendJson(response, 200, {
    success: true,
    message: "Wallet request status updated.",
    request: sanitizeWalletRequest(requests[requestIndex]),
  });
}

function handleOrders(response, userId) {
  const orders = readOrders()
    .filter((order) => !userId || order.userId === userId)
    .map(sanitizeOrder);

  sendJson(response, 200, {
    success: true,
    count: orders.length,
    orders,
  });
}

async function handleCreateOrder(request, response) {
  const body = await parseBody(request);
  const userId = body.userId?.trim();
  const fullName = body.fullName?.trim();
  const pair = body.pair?.trim();
  const side = body.side?.trim().toLowerCase();
  const orderType = body.orderType?.trim().toLowerCase() || "limit";
  const price = body.price?.trim();
  const quantity = body.quantity?.trim();

  if (!userId || !fullName || !pair || !side || !price || !quantity) {
    sendJson(response, 400, {
      success: false,
      message: "User, pair, side, price, and quantity are required.",
    });
    return;
  }

  if (!["buy", "sell"].includes(side)) {
    sendJson(response, 400, {
      success: false,
      message: "Side must be buy or sell.",
    });
    return;
  }

  if (!["limit", "market"].includes(orderType)) {
    sendJson(response, 400, {
      success: false,
      message: "Order type must be limit or market.",
    });
    return;
  }

  const total = (Number(price) * Number(quantity)).toFixed(2);
  const orders = readOrders();
  const newOrder = {
    id: crypto.randomUUID(),
    userId,
    fullName,
    pair,
    side,
    orderType,
    price,
    quantity,
    total,
    status: "open",
    createdAt: new Date().toISOString(),
  };

  orders.unshift(newOrder);
  writeOrders(orders);

  const transactions = readTransactions();
  transactions.unshift({
    id: crypto.randomUUID(),
    userId,
    kind: side === "buy" ? "trade-buy" : "trade-sell",
    asset: pair,
    amount: total,
    note: `${orderType} order ${side} ${quantity}`,
    status: "completed",
    createdAt: new Date().toISOString(),
  });
  writeTransactions(transactions);
  createNotification(
    userId,
    `${side === "buy" ? "Buy" : "Sell"} order placed`,
    `${pair} ${orderType} order has been added to your activity.`,
    side === "buy" ? "success" : "warning",
    "trade"
  );

  sendJson(response, 201, {
    success: true,
    message: "Order placed successfully.",
    order: sanitizeOrder(newOrder),
  });
}

function handleTransactions(response, userId) {
  const transactions = readTransactions()
    .filter((transaction) => !userId || transaction.userId === userId)
    .map(sanitizeTransaction);

  sendJson(response, 200, {
    success: true,
    count: transactions.length,
    transactions,
  });
}

function handleNotifications(response, userId) {
  const notifications = readNotifications()
    .filter((item) => !userId || item.userId === userId)
    .map(sanitizeNotification);

  sendJson(response, 200, {
    success: true,
    count: notifications.length,
    notifications,
  });
}

async function handleNotificationReadUpdate(request, response, notificationId) {
  const actor = readActorUser(request);
  const body = await parseBody(request);
  const nextRead = Boolean(body.read);
  const notifications = readNotifications();
  const notificationIndex = notifications.findIndex((item) => item.id === notificationId);

  if (notificationIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "Notification not found.",
    });
    return;
  }

  if (!actor || actor.id !== notifications[notificationIndex].userId) {
    sendJson(response, 403, {
      success: false,
      message: "You are not allowed to update this notification.",
    });
    return;
  }

  notifications[notificationIndex] = {
    ...notifications[notificationIndex],
    read: nextRead,
  };
  writeNotifications(notifications);

  sendJson(response, 200, {
    success: true,
    notification: sanitizeNotification(notifications[notificationIndex]),
  });
}

async function handleNotificationMarkAllRead(request, response) {
  const actor = readActorUser(request);

  if (!actor) {
    sendJson(response, 401, {
      success: false,
      message: "Valid session is required.",
    });
    return;
  }

  const notifications = readNotifications().map((item) =>
    item.userId === actor.id ? { ...item, read: true } : item
  );
  writeNotifications(notifications);

  sendJson(response, 200, {
    success: true,
    notifications: notifications
      .filter((item) => item.userId === actor.id)
      .map(sanitizeNotification),
  });
}

function handleAuditLogs(request, response) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const logs = readAuditLogs().slice(0, 30).map(sanitizeAuditLog);
  sendJson(response, 200, {
    success: true,
    count: logs.length,
    logs,
  });
}

function handleBalances(response, userId) {
  if (!userId) {
    sendJson(response, 400, {
      success: false,
      message: "User id is required.",
    });
    return;
  }

  sendJson(response, 200, {
    success: true,
    balances: buildBalances(userId),
  });
}

function handleMarketSummary(response) {
  sendJson(response, 200, {
    success: true,
    mode: MARKET_DATA_MODE,
    provider: MARKET_DATA_PROVIDER,
    markets: [
      { symbol: "BTC-USDT", price: "68,539.90", change: "+3.45%", trend: "up" },
      { symbol: "ETH-USDT", price: "2,131.77", change: "+5.37%", trend: "up" },
      { symbol: "SOL-USDT", price: "83.32", change: "+3.50%", trend: "up" },
      { symbol: "DOGE-USDT", price: "0.09238", change: "+2.55%", trend: "up" },
    ],
  });
}

function handleMarketCandles(response, symbol, timeframe) {
  if (!symbol) {
    sendJson(response, 400, {
      success: false,
      message: "Symbol is required.",
    });
    return;
  }

  const candles = buildMarketCandles(symbol, timeframe, 42);
  const latest = candles[candles.length - 1];
  const previous = candles[candles.length - 2] || latest;
  const changeValue = previous.close === 0
    ? 0
    : ((latest.close - previous.close) / previous.close) * 100;

    sendJson(response, 200, {
      success: true,
      mode: MARKET_DATA_MODE,
      provider: MARKET_DATA_PROVIDER,
      symbol,
      timeframe: timeframe || "1H",
      lastPrice: latest.close.toFixed(6),
    change: `${changeValue >= 0 ? "+" : ""}${changeValue.toFixed(2)}%`,
    candles,
  });
}

async function handleOrderStatusUpdate(request, response, orderId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextStatus = body.status?.trim().toLowerCase();
  const allowedStatuses = ["open", "filled", "cancelled"];

  if (!allowedStatuses.includes(nextStatus)) {
    sendJson(response, 400, {
      success: false,
      message: "Status must be open, filled, or cancelled.",
    });
    return;
  }

  const orders = readOrders();
  const orderIndex = orders.findIndex((order) => order.id === orderId);

  if (orderIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "Order not found.",
    });
    return;
  }

  orders[orderIndex] = {
    ...orders[orderIndex],
    status: nextStatus,
  };

  writeOrders(orders);
  createNotification(
    orders[orderIndex].userId,
    "Order status updated",
    `${orders[orderIndex].pair} order is now ${nextStatus}.`,
    nextStatus === "filled" ? "success" : nextStatus === "cancelled" ? "warning" : "info",
    "trade"
  );
  createAuditLog(
    actor,
    "order_status_updated",
    "order",
    orderId,
    `${orders[orderIndex].pair} marked as ${nextStatus}`
  );

  sendJson(response, 200, {
    success: true,
    message: "Order status updated.",
    order: sanitizeOrder(orders[orderIndex]),
  });
}

async function handleOfferStatusUpdate(request, response, offerId) {
  const actor = readActorUser(request);

  if (!hasRequiredRole(actor, ["admin", "support"])) {
    sendJson(response, 403, {
      success: false,
      message: "Admin or support access is required.",
    });
    return;
  }

  const body = await parseBody(request);
  const nextStatus = body.status?.trim().toLowerCase();
  const allowedStatuses = ["active", "review", "hidden"];

  if (!allowedStatuses.includes(nextStatus)) {
    sendJson(response, 400, {
      success: false,
      message: "Status must be active, review, or hidden.",
    });
    return;
  }

  const offers = readOffers();
  const offerIndex = offers.findIndex((offer) => offer.id === offerId);

  if (offerIndex === -1) {
    sendJson(response, 404, {
      success: false,
      message: "Offer not found.",
    });
    return;
  }

  offers[offerIndex] = {
    ...offers[offerIndex],
    status: nextStatus,
  };

  writeOffers(offers);
  createNotification(
    offers[offerIndex].userId,
    "Offer review update",
    `${offers[offerIndex].asset} offer is now ${nextStatus}.`,
    nextStatus === "active" ? "success" : nextStatus === "hidden" ? "warning" : "info",
    "p2p"
  );
  createAuditLog(
    actor,
    "offer_status_updated",
    "offer",
    offerId,
    `${offers[offerIndex].asset} offer marked as ${nextStatus}`
  );

  sendJson(response, 200, {
    success: true,
    message: "Offer status updated.",
    offer: sanitizeOffer(offers[offerIndex]),
  });
}

ensureStorage();

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  const pathname = requestUrl.pathname;

  if (request.method === "OPTIONS") {
    sendJson(response, 200, { success: true });
    return;
  }

  try {
      if (request.method === "GET" && pathname.startsWith("/uploads/")) {
        const uploadedFile = readUploadedFile(pathname);

        if (!uploadedFile) {
          sendJson(response, 404, {
            success: false,
            message: "Uploaded file not found.",
          });
          return;
        }

        sendFile(
          response,
          200,
          uploadedFile.mimeType,
          fs.readFileSync(uploadedFile.absolutePath)
        );
        return;
      }

      if (request.method === "GET" && pathname === "/api/health") {
        const postgres = await getPostgresStatus();
        sendJson(response, 200, {
          status: "ok",
          service: "cryptox-backend",
          runtime: getRuntimeConfig(),
          infrastructure: {
            postgres,
          },
        });
        return;
      }

      if (request.method === "POST" && pathname === "/api/uploads/base64") {
        await handleBase64Upload(request, response);
        return;
      }

    if (request.method === "POST" && pathname === "/api/auth/signup") {
      await handleSignup(request, response);
      return;
    }

      if (request.method === "POST" && pathname === "/api/auth/login") {
        await handleLogin(request, response);
        return;
      }

      if (request.method === "POST" && pathname === "/api/auth/google-mobile") {
        await handleGoogleMobileAuth(request, response);
        return;
      }

      if (request.method === "GET" && pathname === "/api/auth/session") {
        handleAuthSession(response, requestUrl.searchParams.get("token"));
        return;
      }

    if (request.method === "POST" && pathname === "/api/auth/logout") {
      await handleLogout(request, response);
      return;
    }

    if (request.method === "GET" && pathname === "/api/users") {
      handleUsers(request, response);
      return;
    }

      if (
        request.method === "PATCH" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/profile")
      ) {
        const userId = pathname.replace("/api/users/", "").replace("/profile", "");
        await handleUserProfileUpdate(request, response, userId);
        return;
      }

      if (
        request.method === "POST" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/security/otp/request")
      ) {
        const userId = pathname
          .replace("/api/users/", "")
          .replace("/security/otp/request", "");
        await handleSecurityOtpRequest(request, response, userId);
        return;
      }

      if (
        request.method === "POST" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/security/otp/verify")
      ) {
        const userId = pathname
          .replace("/api/users/", "")
          .replace("/security/otp/verify", "");
        await handleSecurityOtpVerify(request, response, userId);
        return;
      }

      if (
        request.method === "PATCH" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/security")
      ) {
        const userId = pathname
          .replace("/api/users/", "")
          .replace("/security", "");
        await handleUserSecurityUpdate(request, response, userId);
        return;
      }

      if (
        request.method === "GET" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/sessions")
      ) {
        const userId = pathname
          .replace("/api/users/", "")
          .replace("/sessions", "");
        handleUserSessions(request, response, userId);
        return;
      }

      if (
        request.method === "POST" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/password")
      ) {
        const userId = pathname
          .replace("/api/users/", "")
          .replace("/password", "");
        await handlePasswordChange(request, response, userId);
        return;
      }

      if (
        request.method === "PATCH" &&
        pathname.startsWith("/api/users/") &&
        pathname.endsWith("/withdrawal-pin")
      ) {
        const userId = pathname
          .replace("/api/users/", "")
          .replace("/withdrawal-pin", "");
        await handleWithdrawalPinUpdate(request, response, userId);
        return;
      }

      if (
        request.method === "PATCH" &&
        pathname.startsWith("/api/sessions/") &&
        pathname.endsWith("/revoke")
      ) {
        const sessionToken = pathname
          .replace("/api/sessions/", "")
          .replace("/revoke", "");
        await handleSessionRevoke(request, response, sessionToken);
        return;
      }

      if (
        request.method === "PATCH" &&
      pathname.startsWith("/api/users/") &&
      pathname.endsWith("/status")
    ) {
      const userId = pathname.replace("/api/users/", "").replace("/status", "");
      await handleUserStatusUpdate(request, response, userId);
      return;
    }

    if (
      request.method === "PATCH" &&
      pathname.startsWith("/api/users/") &&
      pathname.endsWith("/role")
    ) {
      const userId = pathname.replace("/api/users/", "").replace("/role", "");
      await handleUserRoleUpdate(request, response, userId);
      return;
    }

    if (request.method === "GET" && pathname === "/api/kyc-submissions") {
      handleKycSubmissions(request, response, requestUrl.searchParams.get("userId"));
      return;
    }

    if (request.method === "POST" && pathname === "/api/kyc-submissions") {
      await handleCreateKycSubmission(request, response);
      return;
    }

    if (
      request.method === "PATCH" &&
      pathname.startsWith("/api/kyc-submissions/") &&
      pathname.endsWith("/status")
    ) {
      const submissionId = pathname
        .replace("/api/kyc-submissions/", "")
        .replace("/status", "");
      await handleKycStatusUpdate(request, response, submissionId);
      return;
    }

    if (request.method === "GET" && pathname === "/api/offers") {
      handleOffers(response);
      return;
    }

    if (request.method === "POST" && pathname === "/api/offers") {
      await handleCreateOffer(request, response);
      return;
    }

    if (
      request.method === "GET" &&
      pathname.startsWith("/api/offers/")
    ) {
      const offerId = pathname.replace("/api/offers/", "");
      handleOfferDetail(response, offerId);
      return;
    }

    if (
      request.method === "PATCH" &&
      pathname.startsWith("/api/offers/") &&
      pathname.endsWith("/status")
    ) {
      const offerId = pathname
        .replace("/api/offers/", "")
        .replace("/status", "");
      await handleOfferStatusUpdate(request, response, offerId);
      return;
    }

    if (request.method === "GET" && pathname === "/api/wallet-requests") {
      handleWalletRequests(request, response);
      return;
    }

    if (request.method === "GET" && pathname === "/api/support-tickets") {
      handleSupportTickets(request, response, requestUrl.searchParams.get("userId"));
      return;
    }

    if (request.method === "POST" && pathname === "/api/support-tickets") {
      await handleCreateSupportTicket(request, response);
      return;
    }

    if (
      request.method === "PATCH" &&
      pathname.startsWith("/api/support-tickets/") &&
      pathname.endsWith("/status")
    ) {
      const ticketId = pathname
        .replace("/api/support-tickets/", "")
        .replace("/status", "");
      await handleSupportTicketStatusUpdate(request, response, ticketId);
      return;
    }

    if (
      request.method === "POST" &&
      pathname.startsWith("/api/support-tickets/") &&
      pathname.endsWith("/messages")
    ) {
      const ticketId = pathname
        .replace("/api/support-tickets/", "")
        .replace("/messages", "");
      await handleSupportTicketMessage(request, response, ticketId);
      return;
    }

    if (request.method === "POST" && pathname === "/api/wallet-requests") {
      await handleCreateWalletRequest(request, response);
      return;
    }

    if (
      request.method === "PATCH" &&
      pathname.startsWith("/api/wallet-requests/") &&
      pathname.endsWith("/status")
    ) {
      const requestId = pathname
        .replace("/api/wallet-requests/", "")
        .replace("/status", "");
      await handleWalletRequestStatusUpdate(request, response, requestId);
      return;
    }

    if (request.method === "GET" && pathname === "/api/orders") {
      handleOrders(response, requestUrl.searchParams.get("userId"));
      return;
    }

    if (request.method === "POST" && pathname === "/api/orders") {
      await handleCreateOrder(request, response);
      return;
    }

    if (
      request.method === "PATCH" &&
      pathname.startsWith("/api/orders/") &&
      pathname.endsWith("/status")
    ) {
      const orderId = pathname.replace("/api/orders/", "").replace("/status", "");
      await handleOrderStatusUpdate(request, response, orderId);
      return;
    }

    if (request.method === "GET" && pathname === "/api/transactions") {
      handleTransactions(response, requestUrl.searchParams.get("userId"));
      return;
    }

      if (request.method === "GET" && pathname === "/api/notifications") {
        handleNotifications(response, requestUrl.searchParams.get("userId"));
        return;
      }

      if (request.method === "GET" && pathname === "/api/audit-logs") {
        handleAuditLogs(request, response);
        return;
      }

      if (
        request.method === "PATCH" &&
        pathname.startsWith("/api/notifications/") &&
        pathname.endsWith("/read")
      ) {
        const notificationId = pathname
          .replace("/api/notifications/", "")
          .replace("/read", "");
        await handleNotificationReadUpdate(request, response, notificationId);
        return;
      }

      if (
        request.method === "POST" &&
        pathname === "/api/notifications/mark-all-read"
      ) {
        await handleNotificationMarkAllRead(request, response);
        return;
      }

      if (request.method === "GET" && pathname === "/api/balances") {
        handleBalances(response, requestUrl.searchParams.get("userId"));
      return;
    }

    if (request.method === "GET" && pathname === "/api/market-summary") {
      handleMarketSummary(response);
      return;
    }

    if (request.method === "GET" && pathname === "/api/market-candles") {
      handleMarketCandles(
        response,
        requestUrl.searchParams.get("symbol"),
        requestUrl.searchParams.get("timeframe")
      );
      return;
    }

    sendJson(response, 200, {
      message: "CryptoX backend is running.",
    });
  } catch (error) {
    sendJson(response, 500, {
      success: false,
      message: error.message || "Internal server error.",
    });
  }
  });
  
async function startServer() {
  if (isPostgresMode()) {
    await hydrateCache();
  }

  server.listen(PORT, () => {
    console.log(`CryptoX backend listening on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("CryptoX backend startup failed:", error.message);
  process.exit(1);
});
