import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import * as ImagePicker from "expo-image-picker";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

WebBrowser.maybeCompleteAuthSession();

type ScreenKey =
  | "dashboard"
  | "trade"
  | "offers"
  | "wallet"
  | "profile"
  | "notifications";
type AuthMode = "login" | "signup";

type User = {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  role?: string;
  status?: string;
  kycStatus?: string;
  securitySettings?: {
    twoFactorEnabled: boolean;
    loginAlerts: boolean;
    withdrawalLock: boolean;
    withdrawalPinEnabled?: boolean;
    otpVerifiedAt?: string | null;
  };
  createdAt: string;
};

type Session = {
  token: string;
  user: User;
  expiresAt?: string;
};

type Offer = {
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

type Order = {
  id: string;
  userId: string;
  fullName: string;
  pair: string;
  side: "buy" | "sell";
  orderType: "limit" | "market";
  price: string;
  quantity: string;
  total: string;
  status: "open" | "filled" | "cancelled";
  createdAt: string;
};

type Transaction = {
  id: string;
  userId: string;
  kind: string;
  asset: string;
  amount: string;
  note: string;
  status: string;
  createdAt: string;
};

type NotificationItem = {
  id: string;
  userId: string;
  title: string;
  body: string;
  tone: string;
  category: string;
  read: boolean;
  createdAt: string;
};

type BalanceCard = {
  label: string;
  value: string;
  note: string;
};

type BalancesPayload = {
  totalUsdt: string;
  wallets: BalanceCard[];
};

type MarketWidget = {
  symbol: string;
  price: string;
  change: string;
  trend: string;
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

function CoinGlyph({ label }: { label: string }) {
  const value = label.slice(0, 2).toUpperCase();
  return (
    <View style={styles.coinGlyph}>
      <Text style={styles.coinGlyphText}>{value}</Text>
    </View>
  );
}

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://10.133.127.212:4000";
const SESSION_KEY = "cryptox-mobile-session";
const TRADE_PAIRS = ["BTC-USDT", "ETH-USDT", "BNB-USDT", "SOL-USDT"];
const GOOGLE_EXPO_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID;
const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const GOOGLE_ANDROID_EFFECTIVE_CLIENT_ID =
  GOOGLE_ANDROID_CLIENT_ID || GOOGLE_EXPO_CLIENT_ID || "missing-android-client-id";
const GOOGLE_IOS_EFFECTIVE_CLIENT_ID =
  GOOGLE_IOS_CLIENT_ID || GOOGLE_EXPO_CLIENT_ID || "missing-ios-client-id";
const GOOGLE_WEB_EFFECTIVE_CLIENT_ID =
  GOOGLE_WEB_CLIENT_ID || GOOGLE_EXPO_CLIENT_ID || "missing-web-client-id";

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.logoBadge, compact ? styles.logoBadgeCompact : null]}>
      <Text style={styles.logoC}>C</Text>
      <Text style={styles.logoX}>X</Text>
    </View>
  );
}

function getAssetLabel(uri: string) {
  if (!uri) {
    return "No file selected";
  }

  const chunks = uri.split("/");
  return chunks[chunks.length - 1] || "Selected image";
}

function buildImagePayload(asset?: ImagePicker.ImagePickerAsset) {
  if (!asset) {
    return "";
  }

  if (asset.base64) {
    const mimeType = asset.mimeType || "image/jpeg";
    return `data:${mimeType};base64,${asset.base64}`;
  }

  return asset.uri;
}

function isUploadableDataUri(value: string) {
  return value.startsWith("data:image/");
}

export default function App() {
  const [screen, setScreen] = useState<ScreenKey>("dashboard");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [search, setSearch] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [offersError, setOffersError] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsError, setTransactionsError] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsError, setNotificationsError] = useState("");
  const [balances, setBalances] = useState<BalancesPayload | null>(null);
  const [balancesError, setBalancesError] = useState("");
  const [marketWidgets, setMarketWidgets] = useState<MarketWidget[]>([]);
  const [bootLoading, setBootLoading] = useState(true);
  const [walletMessage, setWalletMessage] = useState("");
  const [walletError, setWalletError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [tradeMessage, setTradeMessage] = useState("");
  const [tradeError, setTradeError] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupName, setSignupName] = useState("");
  const [signupMobile, setSignupMobile] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const [depositAmount, setDepositAmount] = useState("");
  const [depositMethod, setDepositMethod] = useState("Bank Transfer");
  const [depositReference, setDepositReference] = useState("");

  const [withdrawAsset, setWithdrawAsset] = useState("PKR");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawDestination, setWithdrawDestination] = useState("");

  const [profileName, setProfileName] = useState("");
  const [profileMobile, setProfileMobile] = useState("");
  const [securityTwoFactor, setSecurityTwoFactor] = useState(false);
  const [securityLoginAlerts, setSecurityLoginAlerts] = useState(true);
  const [securityWithdrawalLock, setSecurityWithdrawalLock] = useState(false);
  const [securityOtpCode, setSecurityOtpCode] = useState("");
  const [securityDemoOtp, setSecurityDemoOtp] = useState("");
  const [securityCurrentPassword, setSecurityCurrentPassword] = useState("");
  const [securityNewPassword, setSecurityNewPassword] = useState("");
  const [securityWithdrawalPin, setSecurityWithdrawalPin] = useState("");
  const [securityConfirmWithdrawalPin, setSecurityConfirmWithdrawalPin] = useState("");
  const [kycDocumentType, setKycDocumentType] = useState("CNIC");
  const [kycDocumentNumber, setKycDocumentNumber] = useState("");
  const [kycNationalId, setKycNationalId] = useState("");
  const [kycCity, setKycCity] = useState("");
  const [kycAddress, setKycAddress] = useState("");
  const [kycDocumentFront, setKycDocumentFront] = useState("");
  const [kycDocumentBack, setKycDocumentBack] = useState("");
  const [kycSelfieDocument, setKycSelfieDocument] = useState("");
  const [kycSubmission, setKycSubmission] = useState<KycSubmission | null>(null);
  const [kycPickerLoading, setKycPickerLoading] = useState("");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportCategory, setSupportCategory] = useState("dispute");
  const [supportMessageBody, setSupportMessageBody] = useState("");
  const [supportAttachment, setSupportAttachment] = useState("");
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [activeSupportTicketId, setActiveSupportTicketId] = useState("");
  const [supportReplyBody, setSupportReplyBody] = useState("");
  const [supportReplyAttachment, setSupportReplyAttachment] = useState("");
  const [tradePair, setTradePair] = useState("BTC-USDT");
  const [tradeSide, setTradeSide] = useState<"buy" | "sell">("buy");
  const [tradeOrderType, setTradeOrderType] = useState<"limit" | "market">(
    "limit"
  );
  const [tradePrice, setTradePrice] = useState("68420.10");
  const [tradeQuantity, setTradeQuantity] = useState("0.050");
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);
  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_EXPO_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_EFFECTIVE_CLIENT_ID,
    iosClientId: GOOGLE_IOS_EFFECTIVE_CLIENT_ID,
    webClientId: GOOGLE_WEB_EFFECTIVE_CLIENT_ID,
  });

  function applyAuthenticatedSession(result: {
    token: string;
    user: User;
    session?: { expiresAt?: string };
  }) {
    setSession({
      token: result.token,
      user: result.user,
      expiresAt: result.session?.expiresAt,
    });
    setLoginEmail("");
    setLoginPassword("");
    setSignupName("");
    setSignupMobile("");
    setSignupEmail("");
    setSignupPassword("");
  }

  const unreadNotificationsCount = notifications.filter(
    (item) => !item.read
  ).length;

  useEffect(() => {
    void AsyncStorage.getItem(SESSION_KEY)
      .then(async (value) => {
        if (!value) {
          return;
        }

        try {
          const parsed = JSON.parse(value) as Session;
          const result = await apiRequest(`/api/auth/session?token=${parsed.token}`);
          setSession({
            token: parsed.token,
            user: result.user,
            expiresAt: result.session?.expiresAt,
          });
        } catch {
          setSession(null);
          await AsyncStorage.removeItem(SESSION_KEY);
        }
      })
      .finally(() => {
        setBootLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!googleResponse) {
      return;
    }

    if (googleResponse.type === "dismiss" || googleResponse.type === "cancel") {
      setGoogleAuthLoading(false);
      return;
    }

    if (googleResponse.type !== "success") {
      setGoogleAuthLoading(false);
      setAuthError("Google sign-in complete nahi ho saka. Dobara try karein.");
      return;
    }

    const accessToken = googleResponse.authentication?.accessToken;

    if (!accessToken) {
      setGoogleAuthLoading(false);
      setAuthError("Google access token nahi mila.");
      return;
    }

    void (async () => {
      try {
        setAuthMessage("");
        setAuthError("");

        const profileResponse = await fetch(
          "https://www.googleapis.com/userinfo/v2/me",
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (!profileResponse.ok) {
          throw new Error("Google profile load nahi ho saki.");
        }

        const profile = (await profileResponse.json()) as {
          email?: string;
          name?: string;
        };

        const result = await apiRequest("/api/auth/google-mobile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: profile.email,
            fullName: profile.name,
          }),
        });

        applyAuthenticatedSession(result);
        setAuthMessage(`Welcome, ${result.user.fullName}.`);
      } catch (error) {
        setAuthError(
          error instanceof Error ? error.message : "Google sign-in failed."
        );
      } finally {
        setGoogleAuthLoading(false);
      }
    })();
  }, [googleResponse]);

  useEffect(() => {
    if (!session) {
      return;
    }

    setProfileName(session.user.fullName);
    setProfileMobile(session.user.mobile);
    setSecurityTwoFactor(Boolean(session.user.securitySettings?.twoFactorEnabled));
    setSecurityLoginAlerts(session.user.securitySettings?.loginAlerts !== false);
    setSecurityWithdrawalLock(Boolean(session.user.securitySettings?.withdrawalLock));

    void apiRequest(`/api/kyc-submissions?userId=${session.user.id}`)
      .then((result) => {
        setKycSubmission(result.submissions[0] || null);
      })
      .catch(() => {
        setKycSubmission(null);
      });

    void apiRequest(`/api/support-tickets?userId=${session.user.id}`)
      .then((result) => {
        setSupportTickets(result.tickets || []);
      })
      .catch(() => {
        setSupportTickets([]);
      });

    void apiRequest("/api/offers")
      .then((result) => {
        setOffers(result.offers);
        setOffersError("");
      })
      .catch((error) => {
        setOffersError(error.message || "Offers could not be loaded.");
      });

    void apiRequest(`/api/orders?userId=${session.user.id}`)
      .then((result) => {
        setOrders(result.orders);
        setOrdersError("");
      })
      .catch((error) => {
        setOrdersError(error.message || "Orders could not be loaded.");
      });

    void apiRequest(`/api/transactions?userId=${session.user.id}`)
      .then((result) => {
        setTransactions(result.transactions);
        setTransactionsError("");
      })
      .catch((error) => {
        setTransactionsError(error.message || "Transactions could not be loaded.");
      });

    void apiRequest(`/api/notifications?userId=${session.user.id}`)
      .then((result) => {
        setNotifications(result.notifications);
        setNotificationsError("");
      })
      .catch((error) => {
        setNotificationsError(error.message || "Notifications could not be loaded.");
      });

    void apiRequest(`/api/balances?userId=${session.user.id}`)
      .then((result) => {
        setBalances(result.balances);
        setBalancesError("");
      })
      .catch((error) => {
        setBalancesError(error.message || "Balances could not be loaded.");
      });

    void apiRequest("/api/market-summary")
      .then((result) => {
        setMarketWidgets(result.markets);
      })
      .catch(() => {
        setMarketWidgets([]);
      });

    void AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }, [session]);

  const filteredOffers = useMemo(() => {
    return offers.filter((offer) => {
      const query = search.toLowerCase();
      return (
        offer.merchant.toLowerCase().includes(query) ||
        offer.note.toLowerCase().includes(query) ||
        offer.type.toLowerCase().includes(query) ||
        offer.asset.toLowerCase().includes(query)
      );
    });
  }, [offers, search]);

  async function apiRequest(path: string, options?: RequestInit) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

      return data;
    }

    async function uploadAssetIfNeeded(
      value: string,
      category: "kyc" | "support"
    ) {
      if (!value || !isUploadableDataUri(value)) {
        return value;
      }

      const result = await apiRequest("/api/uploads/base64", {
        method: "POST",
        body: JSON.stringify({
          dataUri: value,
          category,
        }),
      });

      return result.asset?.url || value;
    }

  async function handleLogin() {
    setAuthLoading(true);
    setAuthMessage("");
    setAuthError("");

    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });

      applyAuthenticatedSession(result);
      setAuthMessage(`Welcome back, ${result.user.fullName}.`);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignup() {
    setAuthLoading(true);
    setAuthMessage("");
    setAuthError("");

    try {
      const result = await apiRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          fullName: signupName,
          mobile: signupMobile,
          email: signupEmail,
          password: signupPassword,
        }),
      });

      applyAuthenticatedSession(result);
      setAuthMessage(`Account created for ${result.user.fullName}.`);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Signup failed.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setAuthMessage("");
    setAuthError("");

    if (!GOOGLE_EXPO_CLIENT_ID && !GOOGLE_ANDROID_CLIENT_ID) {
      setAuthError(
        "Android par Google sign-in ke liye pehle mobile/.env mein kam az kam EXPO ya ANDROID Google client ID add karni hogi."
      );
      return;
    }

    if (!googleRequest) {
      setAuthError("Google auth request abhi ready nahi hui. Dobara try karein.");
      return;
    }

    try {
      setGoogleAuthLoading(true);
      await googlePromptAsync();
    } catch (error) {
      setGoogleAuthLoading(false);
      setAuthError(
        error instanceof Error
          ? error.message
          : "Google sign-in start nahi ho saka."
      );
    }
  }

  function handlePasskeySignIn() {
    setAuthMessage("");
    setAuthError(
      "Real Passkey support ke liye extra native/provider setup chahiye. Expo Go mein simple button se yeh direct kaam nahi karta."
    );
  }

  async function handleDeposit() {
    if (!session) {
      return;
    }

    setWalletMessage("");
    setWalletError("");

    try {
      await apiRequest("/api/wallet-requests", {
        method: "POST",
        body: JSON.stringify({
          userId: session.user.id,
          fullName: session.user.fullName,
          kind: "deposit",
          asset: "PKR",
          amount: depositAmount,
          method: depositMethod,
          reference: depositReference,
          destination: "",
        }),
      });

      setWalletMessage("Deposit request submitted from mobile app.");
      setDepositAmount("");
      setDepositReference("");
      await refreshTransactions(session.user.id);
      await refreshBalances(session.user.id);
      await refreshNotifications(session.user.id);
    } catch (error) {
      setWalletError(
        error instanceof Error ? error.message : "Deposit request failed."
      );
    }
  }

  async function handleWithdraw() {
    if (!session) {
      return;
    }

    setWalletMessage("");
    setWalletError("");

    try {
      await apiRequest("/api/wallet-requests", {
        method: "POST",
        body: JSON.stringify({
          userId: session.user.id,
          fullName: session.user.fullName,
          kind: "withdraw",
          asset: withdrawAsset,
          amount: withdrawAmount,
          method: "",
          reference: "",
          destination: withdrawDestination,
        }),
      });

      setWalletMessage("Withdrawal request submitted from mobile app.");
      setWithdrawAmount("");
      setWithdrawDestination("");
      await refreshTransactions(session.user.id);
      await refreshBalances(session.user.id);
      await refreshNotifications(session.user.id);
    } catch (error) {
      setWalletError(
        error instanceof Error ? error.message : "Withdrawal request failed."
      );
    }
  }

  async function handleProfileSave() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
      const result = await apiRequest(`/api/users/${session.user.id}/profile`, {
        method: "PATCH",
        body: JSON.stringify({
          fullName: profileName,
          mobile: profileMobile,
        }),
      });

      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setProfileMessage("Profile updated on mobile.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Profile update failed."
      );
    }
  }

  async function handleRequestSecurityOtp() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
      const result = await apiRequest(
        `/api/users/${session.user.id}/security/otp/request`,
        {
          method: "POST",
        }
      );
      setSecurityDemoOtp(result.demoCode || "");
      setProfileMessage("Security OTP generated. Demo code is shown for testing.");
      await refreshNotifications(session.user.id);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "OTP request failed."
      );
    }
  }

  async function handleVerifySecurityOtp() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
      const result = await apiRequest(
        `/api/users/${session.user.id}/security/otp/verify`,
        {
          method: "POST",
          body: JSON.stringify({
            otpCode: securityOtpCode,
          }),
        }
      );

      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setSecurityOtpCode("");
      setProfileMessage("OTP verified successfully.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "OTP verification failed."
      );
    }
  }

  async function handleSecuritySave() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
      const result = await apiRequest(`/api/users/${session.user.id}/security`, {
        method: "PATCH",
        body: JSON.stringify({
          twoFactorEnabled: securityTwoFactor,
          loginAlerts: securityLoginAlerts,
          withdrawalLock: securityWithdrawalLock,
        }),
      });

      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setProfileMessage("Security settings updated.");
      await refreshNotifications(session.user.id);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Security settings failed."
      );
    }
  }

  async function handleSecurityPasswordChange() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
      const result = await apiRequest(`/api/users/${session.user.id}/password`, {
        method: "POST",
        body: JSON.stringify({
          currentPassword: securityCurrentPassword,
          newPassword: securityNewPassword,
        }),
      });

      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setSecurityCurrentPassword("");
      setSecurityNewPassword("");
      setProfileMessage("Password updated successfully.");
      await refreshNotifications(session.user.id);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Password update failed."
      );
    }
  }

  async function handleWithdrawalPinSave(disable = false) {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
      const result = await apiRequest(`/api/users/${session.user.id}/withdrawal-pin`, {
        method: "PATCH",
        body: JSON.stringify(
          disable
            ? { disable: true }
            : {
                pin: securityWithdrawalPin,
                confirmPin: securityConfirmWithdrawalPin,
              }
        ),
      });

      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setSecurityWithdrawalPin("");
      setSecurityConfirmWithdrawalPin("");
      setProfileMessage(
        disable ? "Withdrawal PIN disabled." : "Withdrawal PIN updated successfully."
      );
      await refreshNotifications(session.user.id);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Withdrawal PIN update failed."
      );
    }
  }

  async function refreshOrders(userId: string) {
    try {
      const result = await apiRequest(`/api/orders?userId=${userId}`);
      setOrders(result.orders);
      setOrdersError("");
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : "Orders could not be loaded.");
    }
  }

  async function refreshTransactions(userId: string) {
    try {
      const result = await apiRequest(`/api/transactions?userId=${userId}`);
      setTransactions(result.transactions);
      setTransactionsError("");
    } catch (error) {
      setTransactionsError(
        error instanceof Error ? error.message : "Transactions could not be loaded."
      );
    }
  }

  async function refreshBalances(userId: string) {
    try {
      const result = await apiRequest(`/api/balances?userId=${userId}`);
      setBalances(result.balances);
      setBalancesError("");
    } catch (error) {
      setBalancesError(
        error instanceof Error ? error.message : "Balances could not be loaded."
      );
    }
  }

  async function refreshNotifications(userId: string) {
    try {
      const result = await apiRequest(`/api/notifications?userId=${userId}`);
      setNotifications(result.notifications);
      setNotificationsError("");
    } catch (error) {
      setNotificationsError(
        error instanceof Error ? error.message : "Notifications could not be loaded."
      );
    }
  }

  async function handleMarkAllNotificationsRead() {
    if (!session) {
      return;
    }

    try {
      const result = await apiRequest("/api/notifications/mark-all-read", {
        method: "POST",
      });
      setNotifications(result.notifications || []);
    } catch (error) {
      setNotificationsError(
        error instanceof Error ? error.message : "Notifications update failed."
      );
    }
  }

  async function refreshKyc(userId: string) {
    try {
      const result = await apiRequest(`/api/kyc-submissions?userId=${userId}`);
      setKycSubmission(result.submissions[0] || null);
    } catch {
      setKycSubmission(null);
    }
  }

  async function refreshSupportTickets(userId: string) {
    try {
      const result = await apiRequest(`/api/support-tickets?userId=${userId}`);
      setSupportTickets(result.tickets || []);
      if ((result.tickets || []).length > 0) {
        setActiveSupportTicketId((current) => current || result.tickets[0].id);
      }
    } catch {
      setSupportTickets([]);
    }
  }

  async function handleKycSubmit() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
        const [documentFront, documentBack, selfieDocument] = await Promise.all([
          uploadAssetIfNeeded(kycDocumentFront, "kyc"),
          uploadAssetIfNeeded(kycDocumentBack, "kyc"),
          uploadAssetIfNeeded(kycSelfieDocument, "kyc"),
        ]);

        const result = await apiRequest("/api/kyc-submissions", {
          method: "POST",
          body: JSON.stringify({
            userId: session.user.id,
            fullName: profileName,
          email: session.user.email,
          documentType: kycDocumentType,
            documentNumber: kycDocumentNumber,
            nationalId: kycNationalId,
            city: kycCity,
            address: kycAddress,
            documentFront,
            documentBack,
            selfieDocument,
          }),
        });

      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setKycSubmission(result.submission);
      await refreshNotifications(session.user.id);
      setProfileMessage("KYC submitted successfully. Admin review queue mein chali gayi hai.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "KYC submission failed."
      );
    }
  }

  async function handlePickKycImage(
    target: "front" | "back" | "selfie",
    source: "gallery" | "camera"
  ) {
    try {
      setProfileError("");
      setKycPickerLoading(target);

      const permission =
        source === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setProfileError(
          source === "camera"
            ? "Camera permission allow karni hogi taa ke document capture ho sake."
            : "Gallery permission allow karni hogi taa ke document select ho sake."
        );
        return;
      }

      const result =
        source === "camera"
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ["images"],
              allowsEditing: true,
              quality: 0.6,
              base64: true,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ["images"],
              allowsEditing: true,
              quality: 0.6,
              base64: true,
            });

      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }

      const selectedUri = buildImagePayload(result.assets[0]);

      if (target === "front") {
        setKycDocumentFront(selectedUri);
      } else if (target === "back") {
        setKycDocumentBack(selectedUri);
      } else {
        setKycSelfieDocument(selectedUri);
      }
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Image select nahi ho saki."
      );
    } finally {
      setKycPickerLoading("");
    }
  }

  async function handleSupportTicketSubmit() {
    if (!session) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
        const uploadedAttachment = await uploadAssetIfNeeded(
          supportAttachment,
          "support"
        );

        const result = await apiRequest("/api/support-tickets", {
          method: "POST",
          body: JSON.stringify({
            userId: session.user.id,
            fullName: session.user.fullName,
            email: session.user.email,
            subject: supportSubject,
            category: supportCategory,
            message: supportMessageBody,
            attachment: uploadedAttachment,
            offerId: selectedOffer?.id || "",
            priority: supportCategory === "dispute" ? "high" : "normal",
          }),
      });

      setSupportSubject("");
      setSupportMessageBody("");
      setSupportAttachment("");
      setActiveSupportTicketId(result.ticket.id);
      await refreshSupportTickets(session.user.id);
      await refreshNotifications(session.user.id);
      setProfileMessage("Support ticket submit ho gaya. Team review karegi.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Support ticket failed."
      );
    }
  }

  async function handleSupportReplySubmit() {
    if (!session || !activeSupportTicketId || !supportReplyBody.trim()) {
      return;
    }

    setProfileMessage("");
    setProfileError("");

    try {
        const uploadedAttachment = await uploadAssetIfNeeded(
          supportReplyAttachment,
          "support"
        );

        const result = await apiRequest(
          `/api/support-tickets/${activeSupportTicketId}/messages`,
          {
            method: "POST",
              body: JSON.stringify({
                sender: session.user.fullName,
                body: supportReplyBody,
                attachment: uploadedAttachment,
              }),
            }
          );

      setSupportTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === activeSupportTicketId ? result.ticket : ticket
        )
      );
      setSupportReplyBody("");
      setSupportReplyAttachment("");
      await refreshNotifications(session.user.id);
      setProfileMessage("Support reply bhej di gayi.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Support reply failed."
      );
    }
  }

  async function handlePlaceOrder() {
    if (!session) {
      return;
    }

    setTradeMessage("");
    setTradeError("");
    setOrderLoading(true);

    try {
      const result = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          userId: session.user.id,
          fullName: session.user.fullName,
          pair: tradePair,
          side: tradeSide,
          orderType: tradeOrderType,
          price: tradePrice,
          quantity: tradeQuantity,
        }),
      });

      setTradeMessage(
        `${tradeSide === "buy" ? "Buy" : "Sell"} order placed for ${result.order.pair}.`
      );
      setTradeQuantity("0.050");
      await refreshOrders(session.user.id);
      await refreshTransactions(session.user.id);
      await refreshBalances(session.user.id);
      await refreshNotifications(session.user.id);
    } catch (error) {
      setTradeError(
        error instanceof Error ? error.message : "Order placement failed."
      );
    } finally {
      setOrderLoading(false);
    }
  }

  async function handlePickSupportAttachment(kind: "ticket" | "reply") {
    try {
      setProfileError("");
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setProfileError("Gallery permission allow karni hogi taa ke attachment select ho sake.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.6,
        base64: true,
      });

      if (result.canceled) {
        return;
      }

      const payload = buildImagePayload(result.assets?.[0]);
      if (!payload) {
        return;
      }

      if (kind === "ticket") {
        setSupportAttachment(payload);
      } else {
        setSupportReplyAttachment(payload);
      }
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Attachment select nahi ho saki."
      );
    }
  }

  async function handleCancelOrder(orderId: string) {
    if (!session) {
      return;
    }

    setTradeMessage("");
    setTradeError("");

    try {
      const result = await apiRequest(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "cancelled",
        }),
      });

      setOrders((currentOrders) =>
        currentOrders.map((order) => (order.id === orderId ? result.order : order))
      );
      setTradeMessage(`Order for ${result.order.pair} cancelled.`);
      await refreshNotifications(session.user.id);
    } catch (error) {
      setTradeError(
        error instanceof Error ? error.message : "Order cancellation failed."
      );
    }
  }

  async function handleLogout() {
    if (session?.token) {
      try {
        await apiRequest("/api/auth/logout", {
          method: "POST",
          body: JSON.stringify({ token: session.token }),
        });
      } catch {
        // Logout should still clear the local session even if the request fails.
      }
    }
    setSession(null);
    setSelectedOffer(null);
    setOrders([]);
    setTransactions([]);
    setNotifications([]);
    setBalances(null);
    setKycSubmission(null);
    setSupportTickets([]);
    await AsyncStorage.removeItem(SESSION_KEY);
  }

  if (bootLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="dark" />
        <View style={styles.loadingWrap}>
          <ActivityIndicator color="#f7b500" size="large" />
          <Text style={styles.loadingText}>Loading mobile session...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="dark" />
        <KeyboardAvoidingView
          style={styles.flexFill}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.authContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.authTopBar}>
              <Pressable style={styles.authCloseButton}>
                <Text style={styles.authCloseText}>×</Text>
              </Pressable>
            </View>

            <View style={styles.authHero}>
              <View style={styles.authBrandRow}>
                <BrandMark />
                <Text style={styles.authBrandText}>CryptoX</Text>
              </View>
              <Text style={styles.authTitle}>
                {authMode === "login" ? "Log in" : "Create your account"}
              </Text>
              <Text style={styles.authSubtitle}>
                {authMode === "login"
                  ? "Trade, fund, and manage your CryptoX account with a cleaner professional flow."
                  : "Open a secure CryptoX account and unlock wallet, markets, and P2P access."}
              </Text>
            </View>

            <View style={styles.authSheet}>
              <View style={styles.authTabs}>
                <Pressable
                  onPress={() => setAuthMode("login")}
                  style={[
                    styles.authTab,
                    authMode === "login" ? styles.authTabActive : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.authTabText,
                      authMode === "login" ? styles.authTabTextActive : null,
                    ]}
                  >
                    Log in
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setAuthMode("signup")}
                  style={[
                    styles.authTab,
                    authMode === "signup" ? styles.authTabActive : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.authTabText,
                      authMode === "signup" ? styles.authTabTextActive : null,
                    ]}
                  >
                    Sign up
                  </Text>
                </Pressable>
              </View>

              {authMode === "login" ? (
                <View style={styles.authFormWrap}>
                  <Text style={styles.authFieldLabel}>Email or phone number</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Email or phone (without country code)"
                    placeholderTextColor="#9aa3af"
                    value={loginEmail}
                    onChangeText={setLoginEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  <Text style={styles.authFieldLabel}>Password</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Enter your password"
                    placeholderTextColor="#9aa3af"
                    secureTextEntry
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                  />
                  <Pressable
                    style={styles.authPrimaryButton}
                    onPress={handleLogin}
                    disabled={authLoading || googleAuthLoading}
                  >
                    {authLoading ? (
                      <ActivityIndicator color="#111827" />
                    ) : (
                      <Text style={styles.authPrimaryButtonText}>Continue</Text>
                    )}
                  </Pressable>
                </View>
              ) : (
                <View style={styles.authFormWrap}>
                  <Text style={styles.authFieldLabel}>Full name</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Your full name"
                    placeholderTextColor="#9aa3af"
                    value={signupName}
                    onChangeText={setSignupName}
                  />
                  <Text style={styles.authFieldLabel}>Mobile number</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Phone number"
                    placeholderTextColor="#9aa3af"
                    value={signupMobile}
                    onChangeText={setSignupMobile}
                    keyboardType="phone-pad"
                  />
                  <Text style={styles.authFieldLabel}>Email</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Email address"
                    placeholderTextColor="#9aa3af"
                    value={signupEmail}
                    onChangeText={setSignupEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  <Text style={styles.authFieldLabel}>Password</Text>
                  <TextInput
                    style={styles.authInput}
                    placeholder="Create a strong password"
                    placeholderTextColor="#9aa3af"
                    secureTextEntry
                    value={signupPassword}
                    onChangeText={setSignupPassword}
                  />
                  <Pressable
                    style={styles.authPrimaryButton}
                    onPress={handleSignup}
                    disabled={authLoading || googleAuthLoading}
                  >
                    {authLoading ? (
                      <ActivityIndicator color="#111827" />
                    ) : (
                      <Text style={styles.authPrimaryButtonText}>Create account</Text>
                    )}
                  </Pressable>
                </View>
              )}

              <View style={styles.authDividerRow}>
                <View style={styles.authDividerLine} />
                <Text style={styles.authDividerText}>or</Text>
                <View style={styles.authDividerLine} />
              </View>

              <View style={styles.authOptionStack}>
                  <Pressable
                    style={styles.authOptionButton}
                    onPress={handlePasskeySignIn}
                    disabled={authLoading || googleAuthLoading}
                  >
                  <Text style={styles.authOptionIcon}>◎</Text>
                  <Text style={styles.authOptionText}>Continue with Passkey</Text>
                </Pressable>
                  <Pressable
                    style={styles.authOptionButton}
                    onPress={handleGoogleSignIn}
                    disabled={authLoading || googleAuthLoading}
                  >
                  <View style={styles.googleGlyph}>
                    <Text style={[styles.googleGlyphLetter, styles.googleBlue]}>G</Text>
                    <Text style={[styles.googleGlyphLetter, styles.googleRed]}>o</Text>
                    <Text style={[styles.googleGlyphLetter, styles.googleYellow]}>o</Text>
                    <Text style={[styles.googleGlyphLetter, styles.googleBlue]}>g</Text>
                    <Text style={[styles.googleGlyphLetter, styles.googleGreen]}>l</Text>
                    <Text style={[styles.googleGlyphLetter, styles.googleRed]}>e</Text>
                  </View>
                    {googleAuthLoading ? (
                      <ActivityIndicator color="#111827" />
                    ) : (
                      <Text style={styles.authOptionText}>Continue with Google</Text>
                    )}
                  </Pressable>
              </View>

              <View style={styles.authLinkStack}>
                <Pressable onPress={() => setAuthMode(authMode === "login" ? "signup" : "login")}>
                  <Text style={styles.authLinkText}>
                    {authMode === "login" ? "Create a CryptoX Account" : "Already have an account?"}
                  </Text>
                </Pressable>
                <Pressable>
                  <Text style={styles.authLinkText}>Need help?</Text>
                </Pressable>
              </View>
            </View>

            {authMessage ? <Text style={styles.successText}>{authMessage}</Text> : null}
            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flexFill}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.appFrame}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <BrandMark compact />
            <View>
              <Text style={styles.eyebrowDark}>CryptoX</Text>
              <Text style={styles.headerTitle}>{session.user.fullName}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.headerIconButton}
              onPress={() => setScreen("notifications")}
            >
              <Text style={styles.headerIconText}>🔔</Text>
                {unreadNotificationsCount > 0 ? (
                  <View style={styles.headerBadge}>
                    <Text style={styles.headerBadgeText}>
                      {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
                    </Text>
                  </View>
                ) : null}
            </Pressable>
            <Pressable style={styles.logoutButton} onPress={() => void handleLogout()}>
              <Text style={styles.secondaryButtonText}>Logout</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {screen === "dashboard" ? (
            <DashboardScreen
              user={session.user}
              orders={orders}
              transactions={transactions}
              transactionsError={transactionsError}
              notifications={notifications}
              notificationsError={notificationsError}
              balances={balances}
              balancesError={balancesError}
              marketWidgets={marketWidgets}
            />
          ) : null}
          {screen === "trade" ? (
            <TradeScreen
              tradePair={tradePair}
              setTradePair={setTradePair}
              tradeSide={tradeSide}
              setTradeSide={setTradeSide}
              tradeOrderType={tradeOrderType}
              setTradeOrderType={setTradeOrderType}
              tradePrice={tradePrice}
              setTradePrice={setTradePrice}
              tradeQuantity={tradeQuantity}
              setTradeQuantity={setTradeQuantity}
              handlePlaceOrder={handlePlaceOrder}
              orderLoading={orderLoading}
              tradeMessage={tradeMessage}
              tradeError={tradeError}
              orders={orders}
              ordersError={ordersError}
              handleCancelOrder={handleCancelOrder}
            />
          ) : null}
          {screen === "offers" ? (
            <OffersScreen
              filteredOffers={filteredOffers}
              offersError={offersError}
              search={search}
              setSearch={setSearch}
              setSelectedOffer={setSelectedOffer}
            />
          ) : null}
          {screen === "wallet" ? (
            <WalletScreen
              depositAmount={depositAmount}
              depositMethod={depositMethod}
              depositReference={depositReference}
              setDepositAmount={setDepositAmount}
              setDepositMethod={setDepositMethod}
              setDepositReference={setDepositReference}
              withdrawAsset={withdrawAsset}
              withdrawAmount={withdrawAmount}
              withdrawDestination={withdrawDestination}
              setWithdrawAsset={setWithdrawAsset}
              setWithdrawAmount={setWithdrawAmount}
              setWithdrawDestination={setWithdrawDestination}
              handleDeposit={handleDeposit}
              handleWithdraw={handleWithdraw}
              walletMessage={walletMessage}
              walletError={walletError}
              transactions={transactions}
              transactionsError={transactionsError}
              balances={balances}
              balancesError={balancesError}
            />
          ) : null}
          {screen === "profile" ? (
            <ProfileScreen
              user={session.user}
              sessionExpiresAt={session.expiresAt}
                profileName={profileName}
                profileMobile={profileMobile}
                setProfileName={setProfileName}
                setProfileMobile={setProfileMobile}
                handleProfileSave={handleProfileSave}
                securityTwoFactor={securityTwoFactor}
                setSecurityTwoFactor={setSecurityTwoFactor}
                securityLoginAlerts={securityLoginAlerts}
                setSecurityLoginAlerts={setSecurityLoginAlerts}
                securityWithdrawalLock={securityWithdrawalLock}
                setSecurityWithdrawalLock={setSecurityWithdrawalLock}
                securityOtpCode={securityOtpCode}
                setSecurityOtpCode={setSecurityOtpCode}
                securityDemoOtp={securityDemoOtp}
                securityCurrentPassword={securityCurrentPassword}
                setSecurityCurrentPassword={setSecurityCurrentPassword}
                securityNewPassword={securityNewPassword}
                setSecurityNewPassword={setSecurityNewPassword}
                securityWithdrawalPin={securityWithdrawalPin}
                setSecurityWithdrawalPin={setSecurityWithdrawalPin}
                securityConfirmWithdrawalPin={securityConfirmWithdrawalPin}
                setSecurityConfirmWithdrawalPin={setSecurityConfirmWithdrawalPin}
                handleRequestSecurityOtp={handleRequestSecurityOtp}
                handleVerifySecurityOtp={handleVerifySecurityOtp}
                handleSecuritySave={handleSecuritySave}
                handleSecurityPasswordChange={handleSecurityPasswordChange}
                handleWithdrawalPinSave={handleWithdrawalPinSave}
                kycDocumentType={kycDocumentType}
              setKycDocumentType={setKycDocumentType}
              kycDocumentNumber={kycDocumentNumber}
              setKycDocumentNumber={setKycDocumentNumber}
              kycNationalId={kycNationalId}
              setKycNationalId={setKycNationalId}
              kycCity={kycCity}
              setKycCity={setKycCity}
              kycAddress={kycAddress}
              setKycAddress={setKycAddress}
              kycDocumentFront={kycDocumentFront}
              kycDocumentBack={kycDocumentBack}
              kycSelfieDocument={kycSelfieDocument}
              handlePickKycFrontGallery={() => handlePickKycImage("front", "gallery")}
              handlePickKycFrontCamera={() => handlePickKycImage("front", "camera")}
              handlePickKycBackGallery={() => handlePickKycImage("back", "gallery")}
              handlePickKycBackCamera={() => handlePickKycImage("back", "camera")}
              handlePickKycSelfieGallery={() => handlePickKycImage("selfie", "gallery")}
              handlePickKycSelfieCamera={() => handlePickKycImage("selfie", "camera")}
              kycPickerLoading={kycPickerLoading}
              kycSubmission={kycSubmission}
              handleKycSubmit={handleKycSubmit}
              supportSubject={supportSubject}
              setSupportSubject={setSupportSubject}
                supportCategory={supportCategory}
                setSupportCategory={setSupportCategory}
                supportMessageBody={supportMessageBody}
                setSupportMessageBody={setSupportMessageBody}
                supportAttachment={supportAttachment}
                handlePickSupportAttachment={() => handlePickSupportAttachment("ticket")}
                supportTickets={supportTickets}
                activeSupportTicketId={activeSupportTicketId}
                setActiveSupportTicketId={setActiveSupportTicketId}
                supportReplyBody={supportReplyBody}
                setSupportReplyBody={setSupportReplyBody}
                supportReplyAttachment={supportReplyAttachment}
                handlePickSupportReplyAttachment={() =>
                  handlePickSupportAttachment("reply")
                }
                handleSupportTicketSubmit={handleSupportTicketSubmit}
                handleSupportReplySubmit={handleSupportReplySubmit}
              profileMessage={profileMessage}
              profileError={profileError}
            />
          ) : null}
          {screen === "notifications" ? (
              <NotificationsScreen
                notifications={notifications}
                notificationsError={notificationsError}
                onMarkAllRead={handleMarkAllNotificationsRead}
              />
          ) : null}
        </ScrollView>

        <View style={styles.bottomBar}>
          {[
            ["dashboard", "Home", "O"],
            ["trade", "Trade", "T"],
            ["offers", "Markets", "M"],
            ["wallet", "Assets", "A"],
            ["profile", "Profile", "P"],
          ].map(([key, label, icon]) => {
            const active = screen === key;
            return (
              <Pressable
                key={key}
                onPress={() => setScreen(key as ScreenKey)}
                style={[styles.navItem, active ? styles.navItemActive : null]}
              >
                <View style={[styles.navIcon, active ? styles.navIconActive : null]}>
                  <Text
                    style={[
                      styles.navIconText,
                      active ? styles.navIconTextActive : null,
                    ]}
                  >
                    {icon}
                  </Text>
                </View>
                <Text style={[styles.navText, active ? styles.navTextActive : null]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {selectedOffer ? (
          <TradeDetailScreen
            offer={selectedOffer}
            closeTrade={() => setSelectedOffer(null)}
          />
        ) : null}
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DashboardScreen({
  user,
  orders,
  transactions,
  transactionsError,
  notifications,
  notificationsError,
  balances,
  balancesError,
  marketWidgets,
}: {
  user: User;
  orders: Order[];
  transactions: Transaction[];
  transactionsError: string;
  notifications: NotificationItem[];
  notificationsError: string;
  balances: BalancesPayload | null;
  balancesError: string;
  marketWidgets: MarketWidget[];
}) {
  const fallbackBalances = [
    { label: "PKR Wallet", value: "Rs 245,000", note: "Available balance" },
    { label: "USDT Wallet", value: "1,840.25", note: "Ready for trades" },
    { label: "Escrow", value: "320.00 USDT", note: "Locked in active trades" },
  ];
  const portfolio = [
    { asset: "BTC", amount: "0.2841", value: "$19,438" },
    { asset: "ETH", amount: "1.7200", value: "$5,884" },
    { asset: "USDT", amount: "12,840.00", value: "$12,840" },
  ];
  const openOrders = orders.filter((order) => order.status === "open").length;
  const filledOrders = orders.filter((order) => order.status === "filled").length;
  const marketSnapshot = marketWidgets.length > 0 ? marketWidgets : [
    { pair: "BTC", price: "68,539.90", change: "+3.45%" },
    { pair: "ETH", price: "2,131.77", change: "+5.37%" },
    { pair: "SOL", price: "83.32", change: "+3.50%" },
  ];

  return (
    <View style={styles.screenStack}>
      <View style={styles.searchShell}>
        <Text style={styles.searchShellText}>ETH hot search</Text>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.eyebrowDark}>Overview</Text>
            <Text style={styles.heroTitle}>
              {balances?.totalUsdt ? `${balances.totalUsdt} USDT` : "14.01 USDT"}
            </Text>
            <Text style={styles.heroBody}>Est. total value for {user.fullName}</Text>
          </View>
          <Pressable style={styles.primaryMiniButton}>
            <Text style={styles.primaryMiniButtonText}>Add Funds</Text>
          </Pressable>
        </View>
        <Text style={styles.pnlText}>Today's PNL +0.00144963 USDT (+0.01%)</Text>
      </View>

      <View style={styles.miniPromoCard}>
        <View>
          <Text style={styles.cardLabel}>Trading countdown</Text>
          <Text style={styles.offerMerchant}>BZUSDT</Text>
        </View>
        <View style={styles.headerActionCluster}>
          <View style={styles.notificationBubble}>
            <Text style={styles.notificationBubbleText}>{notifications.length}</Text>
          </View>
          <Pressable style={styles.ghostButtonSmall}>
            <Text style={styles.ghostButtonSmallText}>Trade</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.actionRow}>
        {["Add Funds", "Send", "Transfer"].map((label, index) => (
          <Pressable
            key={label}
            style={[
              styles.quickAction,
              index === 0 ? styles.quickActionPrimary : null,
            ]}
          >
            <Text
              style={[
                styles.quickActionText,
                index === 0 ? styles.quickActionTextPrimary : null,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTabActive}>Crypto</Text>
          <Text style={styles.inlineTab}>Account</Text>
        </View>
        {(balances?.wallets || fallbackBalances).map((item, index) => (
          <View key={`${item.label}-${index}`} style={styles.assetRow}>
            <View>
              <Text style={styles.offerMerchant}>{item.label}</Text>
              <Text style={styles.cardNote}>{item.note}</Text>
            </View>
            <Text style={styles.assetValue}>{item.value}</Text>
          </View>
        ))}
        {balancesError ? <Text style={styles.errorText}>{balancesError}</Text> : null}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Execution summary</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.cardLabel}>Open orders</Text>
            <Text style={styles.summaryValue}>{openOrders}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.cardLabel}>Filled orders</Text>
            <Text style={styles.summaryValue}>{filledOrders}</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTab}>Favorites</Text>
          <Text style={styles.inlineTabActive}>Hot</Text>
          <Text style={styles.inlineTab}>Gainers</Text>
        </View>
        {marketSnapshot.map((item) => (
          <View key={"pair" in item ? item.pair : item.symbol} style={styles.marketRow}>
            <View style={styles.historyLeft}>
              <CoinGlyph label={"pair" in item ? item.pair : item.symbol} />
              <Text style={styles.marketName}>{"pair" in item ? item.pair : item.symbol}</Text>
            </View>
            <View style={styles.marketValueWrap}>
              <Text style={styles.marketPrice}>{item.price}</Text>
            </View>
            <View style={styles.marketChangeBadge}>
              <Text style={styles.marketChangeText}>{item.change}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        {notificationsError ? <Text style={styles.errorText}>{notificationsError}</Text> : null}
        {notifications.slice(0, 3).map((item) => (
          <View key={item.id} style={styles.historyRow}>
            <View style={styles.historyLeft}>
              <CoinGlyph label={item.title} />
              <View>
                <Text style={styles.offerMerchant}>{item.title}</Text>
                <Text style={styles.cardNote}>{item.body}</Text>
              </View>
            </View>
            <Text style={styles.cardNote}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Recent activity</Text>
        {transactionsError ? <Text style={styles.errorText}>{transactionsError}</Text> : null}
        {transactions.slice(0, 4).map((item) => (
          <View key={item.id} style={styles.historyRow}>
            <View style={styles.historyLeft}>
              <CoinGlyph label={item.asset} />
              <View>
                <Text style={styles.offerMerchant}>{item.asset}</Text>
                <Text style={styles.cardNote}>{item.note}</Text>
              </View>
            </View>
            <View style={styles.historyRight}>
              <Text style={styles.historyAmount}>{item.amount}</Text>
              <Text style={styles.cardNote}>{item.status}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function NotificationsScreen({
  notifications,
  notificationsError,
  onMarkAllRead,
}: {
  notifications: NotificationItem[];
  notificationsError: string;
  onMarkAllRead: () => void;
}) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredNotifications =
    activeCategory === "all"
      ? notifications
      : notifications.filter((item) => item.category === activeCategory);

  const categories = ["all", "trade", "wallet", "kyc", "support", "p2p", "account"];

  return (
    <View style={styles.screenStack}>
      <View style={styles.heroCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.eyebrowDark}>Notifications</Text>
            <Text style={styles.heroTitle}>Alert center</Text>
            <Text style={styles.heroBody}>
              Wallet, trade, KYC aur support updates aik jagah.
            </Text>
          </View>
          <View style={styles.notificationHeroIcon}>
            <Text style={styles.notificationHeroIconText}>🔔</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {categories.map((category) => (
              <Pressable
                key={category}
                onPress={() => setActiveCategory(category)}
                style={[
                  styles.chip,
                  activeCategory === category ? styles.chipActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    activeCategory === category ? styles.chipTextActive : null,
                  ]}
                >
                  {category === "all" ? "All" : category}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

        <View style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Latest alerts</Text>
            <Pressable style={styles.ghostButtonSmall} onPress={onMarkAllRead}>
              <Text style={styles.ghostButtonSmallText}>Mark all read</Text>
            </Pressable>
          </View>
          {notificationsError ? <Text style={styles.errorText}>{notificationsError}</Text> : null}
          {filteredNotifications.map((item) => (
            <View key={item.id} style={styles.notificationCard}>
              <View style={styles.rowBetween}>
                <View style={styles.historyLeft}>
                  <CoinGlyph label={item.category} />
                  <View>
                    <Text style={styles.offerMerchant}>{item.title}</Text>
                    <Text style={styles.cardNote}>{item.body}</Text>
                  </View>
                </View>
                <View style={styles.notificationMeta}>
                  {!item.read ? <View style={styles.unreadDot} /> : null}
                  <Text style={styles.notificationCategory}>{item.category}</Text>
                  <Text style={styles.cardNote}>
                    {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>
        ))}
        {filteredNotifications.length === 0 ? (
          <Text style={styles.cardNote}>Is category mein abhi koi notification nahi hai.</Text>
        ) : null}
      </View>
    </View>
  );
}

function OffersScreen({
  filteredOffers,
  offersError,
  search,
  setSearch,
  setSelectedOffer,
}: {
  filteredOffers: Offer[];
  offersError: string;
  search: string;
  setSearch: (value: string) => void;
  setSelectedOffer: (offer: Offer) => void;
}) {
  return (
    <View style={styles.screenStack}>
      <View style={styles.sectionCard}>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTab}>Favorites</Text>
          <Text style={styles.inlineTabActive}>Hot</Text>
          <Text style={styles.inlineTab}>New</Text>
          <Text style={styles.inlineTab}>Gainers</Text>
        </View>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTabActive}>Crypto</Text>
          <Text style={styles.inlineTab}>Futures</Text>
        </View>
        <TextInput
          placeholder="Search asset or merchant"
          placeholderTextColor="#7c8da3"
          style={styles.input}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {offersError ? <Text style={styles.errorText}>{offersError}</Text> : null}

      {filteredOffers.map((offer) => (
        <View key={offer.id} style={styles.offerCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.offerMerchant}>{offer.asset}</Text>
              <Text style={styles.cardNote}>{offer.merchant}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{offer.status}</Text>
            </View>
          </View>
          <View style={styles.offerMarketRow}>
            <View>
              <Text style={styles.cardLabel}>Last price</Text>
              <Text style={styles.offerPrice}>
                {offer.price === "Market linked" ? offer.price : `Rs ${offer.price}`}
              </Text>
            </View>
            <View style={styles.marketChangeBadge}>
              <Text style={styles.marketChangeText}>
                {offer.type.toLowerCase() === "buy" ? "+2.15%" : "+3.45%"}
              </Text>
            </View>
          </View>
          <Text style={styles.cardNote}>Payment: {offer.payment}</Text>
          <Text style={styles.cardNote}>Limits: {offer.limits}</Text>
          <View style={styles.offerActionRow}>
            <Pressable
              style={styles.ghostButton}
              onPress={() => setSelectedOffer(offer)}
            >
              <Text style={styles.ghostButtonText}>Details</Text>
            </Pressable>
            <Pressable
              style={styles.primaryCompactButton}
              onPress={() => setSelectedOffer(offer)}
            >
              <Text style={styles.primaryCompactButtonText}>Trade</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

function TradeScreen(props: {
  tradePair: string;
  setTradePair: (value: string) => void;
  tradeSide: "buy" | "sell";
  setTradeSide: (value: "buy" | "sell") => void;
  tradeOrderType: "limit" | "market";
  setTradeOrderType: (value: "limit" | "market") => void;
  tradePrice: string;
  setTradePrice: (value: string) => void;
  tradeQuantity: string;
  setTradeQuantity: (value: string) => void;
  handlePlaceOrder: () => void;
  orderLoading: boolean;
  tradeMessage: string;
  tradeError: string;
  orders: Order[];
  ordersError: string;
  handleCancelOrder: (orderId: string) => void;
}) {
  const estimatedTotal =
    Number(props.tradePrice || "0") * Number(props.tradeQuantity || "0");

  return (
    <View style={styles.screenStack}>
      <View style={styles.heroCard}>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTab}>Convert</Text>
          <Text style={styles.inlineTab}>Spot</Text>
          <Text style={styles.inlineTabActive}>Trade</Text>
          <Text style={styles.inlineTab}>Futures</Text>
        </View>
        <Text style={styles.tradePairTitle}>{props.tradePair}</Text>
        <Text style={styles.tradePairMeta}>Compact execution panel with mobile-first spacing</Text>
        <View style={styles.tradeStatusRow}>
          <Text style={styles.tradeStatusPill}>Isolated</Text>
          <Text style={styles.tradeStatusPill}>10x</Text>
          <Text style={styles.tradeStatusPill}>Funding -0.00187%</Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Order entry</Text>
          <Text style={styles.cardNote}>Avbl 0.23 USDT</Text>
        </View>
        <View style={styles.chipRow}>
          {TRADE_PAIRS.map((pair) => (
            <Pressable
              key={pair}
              onPress={() => props.setTradePair(pair)}
              style={[
                styles.chip,
                props.tradePair === pair ? styles.chipActive : null,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  props.tradePair === pair ? styles.chipTextActive : null,
                ]}
              >
                {pair}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.segmentRow}>
          {(["buy", "sell"] as const).map((side) => (
            <Pressable
              key={side}
              onPress={() => props.setTradeSide(side)}
              style={[
                styles.segmentButton,
                props.tradeSide === side
                  ? side === "buy"
                    ? styles.buySegmentActive
                    : styles.sellSegmentActive
                  : null,
              ]}
            >
              <Text style={styles.segmentText}>{side.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.segmentRow}>
          {(["limit", "market"] as const).map((kind) => (
            <Pressable
              key={kind}
              onPress={() => props.setTradeOrderType(kind)}
              style={[
                styles.segmentButton,
                props.tradeOrderType === kind ? styles.orderTypeActive : null,
              ]}
            >
              <Text style={styles.segmentText}>{kind.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Price"
          placeholderTextColor="#7c8da3"
          keyboardType="decimal-pad"
          value={props.tradePrice}
          onChangeText={props.setTradePrice}
        />
        <TextInput
          style={styles.input}
          placeholder="Quantity"
          placeholderTextColor="#7c8da3"
          keyboardType="decimal-pad"
          value={props.tradeQuantity}
          onChangeText={props.setTradeQuantity}
        />

        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>Estimated total</Text>
          <Text style={styles.summaryValue}>{estimatedTotal.toFixed(2)} USDT</Text>
        </View>

        <View style={styles.sliderTrack}>
          <View style={styles.sliderFill} />
        </View>

        <View style={styles.miniOrderBook}>
          <View style={styles.orderBookColumn}>
            <Text style={styles.cardLabel}>Price</Text>
            <Text style={styles.orderBookRed}>83.32</Text>
            <Text style={styles.orderBookRed}>83.31</Text>
            <Text style={styles.orderBookRed}>83.30</Text>
          </View>
          <View style={styles.orderBookColumn}>
            <Text style={styles.cardLabel}>Amount</Text>
            <Text style={styles.cardNote}>177.78K</Text>
            <Text style={styles.cardNote}>221.29K</Text>
            <Text style={styles.cardNote}>300.09K</Text>
          </View>
        </View>

        <Pressable style={styles.primaryButton} onPress={props.handlePlaceOrder}>
          {props.orderLoading ? (
            <ActivityIndicator color="#08111b" />
          ) : (
            <Text style={styles.primaryButtonText}>Place order</Text>
          )}
        </Pressable>
      </View>

      {props.tradeMessage ? (
        <Text style={styles.successText}>{props.tradeMessage}</Text>
      ) : null}
      {props.tradeError ? <Text style={styles.errorText}>{props.tradeError}</Text> : null}
      {props.ordersError ? <Text style={styles.errorText}>{props.ordersError}</Text> : null}

      <View style={styles.sectionCard}>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTabActive}>Open Orders</Text>
          <Text style={styles.inlineTab}>History</Text>
        </View>
        {props.orders.length === 0 ? (
          <Text style={styles.cardNote}>No orders placed yet from mobile.</Text>
        ) : (
          props.orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.offerType}>
                    {order.side} {order.pair}
                  </Text>
                  <Text style={styles.offerMerchant}>
                    {order.quantity} @ {order.price}
                  </Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{order.status}</Text>
                </View>
              </View>
              <Text style={styles.cardNote}>
                Type: {order.orderType} | Total: {order.total} USDT
              </Text>
              <Text style={styles.cardNote}>
                {new Date(order.createdAt).toLocaleString()}
              </Text>
              {order.status === "open" ? (
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => props.handleCancelOrder(order.id)}
                >
                  <Text style={styles.secondaryButtonText}>Cancel order</Text>
                </Pressable>
              ) : null}
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function TradeDetailScreen({
  offer,
  closeTrade,
}: {
  offer: Offer;
  closeTrade: () => void;
}) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "1",
      sender: "Seller",
      body: "Please confirm your payment method before sending funds.",
    },
    {
      id: "2",
      sender: "System",
      body: "Escrow will remain locked until seller confirms receipt.",
    },
  ]);

  function sendMessage() {
    if (!message.trim()) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: String(Date.now()),
        sender: "You",
        body: message.trim(),
      },
    ]);
    setMessage("");
  }

  return (
    <View style={styles.tradeOverlay}>
      <View style={styles.tradeModal}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.eyebrow}>Trade detail</Text>
            <Text style={styles.sectionTitle}>
              {offer.type} {offer.asset}
            </Text>
          </View>
          <Pressable style={styles.closeButton} onPress={closeTrade}>
            <Text style={styles.secondaryButtonText}>Close</Text>
          </Pressable>
        </View>
        <Text style={styles.cardNote}>{offer.merchant}</Text>
        <Text style={styles.offerPrice}>
          {offer.price === "Market linked" ? offer.price : `Rs ${offer.price}`}
        </Text>
        <Text style={styles.cardNote}>Limits: {offer.limits}</Text>
        <Text style={styles.cardNote}>Payment: {offer.payment}</Text>
        <View style={styles.messageStack}>
          {messages.map((item) => (
            <View key={item.id} style={styles.messageBubble}>
              <Text style={styles.messageSender}>{item.sender}</Text>
              <Text style={styles.messageBody}>{item.body}</Text>
            </View>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="Write a message"
          placeholderTextColor="#7c8da3"
          value={message}
          onChangeText={setMessage}
        />
        <Pressable style={styles.primaryButton} onPress={sendMessage}>
          <Text style={styles.primaryButtonText}>Send message</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={closeTrade}>
          <Text style={styles.secondaryButtonText}>Back to offers</Text>
        </Pressable>
      </View>
    </View>
  );
}

function WalletScreen(props: {
  depositAmount: string;
  depositMethod: string;
  depositReference: string;
  setDepositAmount: (value: string) => void;
  setDepositMethod: (value: string) => void;
  setDepositReference: (value: string) => void;
  withdrawAsset: string;
  withdrawAmount: string;
  withdrawDestination: string;
  setWithdrawAsset: (value: string) => void;
  setWithdrawAmount: (value: string) => void;
  setWithdrawDestination: (value: string) => void;
  handleDeposit: () => void;
  handleWithdraw: () => void;
  walletMessage: string;
  walletError: string;
  transactions: Transaction[];
  transactionsError: string;
  balances: BalancesPayload | null;
  balancesError: string;
}) {
  return (
    <View style={styles.screenStack}>
      <View style={styles.heroCard}>
        <View style={styles.inlineTabs}>
          <Text style={styles.inlineTabActive}>Overview</Text>
          <Text style={styles.inlineTab}>Spot</Text>
          <Text style={styles.inlineTab}>Funding</Text>
        </View>
        <Text style={styles.heroTitle}>14.01 USDT</Text>
        <Text style={styles.heroBody}>Clean assets page with quick wallet actions</Text>
      </View>

      <View style={styles.actionRow}>
        {["Add Funds", "Send", "Transfer"].map((label, index) => (
          <Pressable
            key={label}
            style={[
              styles.quickAction,
              index === 0 ? styles.quickActionPrimary : null,
            ]}
          >
            <Text
              style={[
                styles.quickActionText,
                index === 0 ? styles.quickActionTextPrimary : null,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.assetRow}>
          <View>
            <View style={styles.assetTitleRow}>
              <CoinGlyph label="USDT" />
              <View>
                <Text style={styles.offerMerchant}>USDT</Text>
                <Text style={styles.cardNote}>TetherUS</Text>
              </View>
            </View>
          </View>
            <View style={styles.assetActionsWrap}>
            <Text style={styles.assetValue}>
              {props.balances?.totalUsdt || "14.01341149"}
            </Text>
            <View style={styles.assetButtonRow}>
              <Pressable style={styles.ghostButtonSmall}>
                <Text style={styles.ghostButtonSmallText}>Earn</Text>
              </Pressable>
              <Pressable style={styles.ghostButtonSmall}>
                <Text style={styles.ghostButtonSmallText}>Trade</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Deposit</Text>
        <TextInput
          style={styles.input}
          placeholder="Amount"
          placeholderTextColor="#7c8da3"
          value={props.depositAmount}
          onChangeText={props.setDepositAmount}
        />
        <TextInput
          style={styles.input}
          placeholder="Method"
          placeholderTextColor="#7c8da3"
          value={props.depositMethod}
          onChangeText={props.setDepositMethod}
        />
        <TextInput
          style={styles.input}
          placeholder="Reference"
          placeholderTextColor="#7c8da3"
          value={props.depositReference}
          onChangeText={props.setDepositReference}
        />
        <Pressable style={styles.primaryButton} onPress={props.handleDeposit}>
          <Text style={styles.primaryButtonText}>Submit deposit</Text>
        </Pressable>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Withdraw</Text>
        <TextInput
          style={styles.input}
          placeholder="Asset"
          placeholderTextColor="#7c8da3"
          value={props.withdrawAsset}
          onChangeText={props.setWithdrawAsset}
        />
        <TextInput
          style={styles.input}
          placeholder="Amount"
          placeholderTextColor="#7c8da3"
          value={props.withdrawAmount}
          onChangeText={props.setWithdrawAmount}
        />
        <TextInput
          style={styles.input}
          placeholder="Destination"
          placeholderTextColor="#7c8da3"
          value={props.withdrawDestination}
          onChangeText={props.setWithdrawDestination}
        />
        <Pressable style={styles.primaryButton} onPress={props.handleWithdraw}>
          <Text style={styles.primaryButtonText}>Submit withdrawal</Text>
        </Pressable>
      </View>

      {props.walletMessage ? (
        <Text style={styles.successText}>{props.walletMessage}</Text>
      ) : null}
      {props.walletError ? <Text style={styles.errorText}>{props.walletError}</Text> : null}
      {props.balancesError ? <Text style={styles.errorText}>{props.balancesError}</Text> : null}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Transaction history</Text>
        {props.transactionsError ? (
          <Text style={styles.errorText}>{props.transactionsError}</Text>
        ) : null}
        {props.transactions.length === 0 ? (
          <Text style={styles.cardNote}>No transaction history yet.</Text>
        ) : (
          props.transactions.slice(0, 6).map((item) => (
            <View key={item.id} style={styles.historyRow}>
              <View style={styles.historyLeft}>
                <CoinGlyph label={item.asset} />
                <View>
                  <Text style={styles.offerMerchant}>{item.asset}</Text>
                  <Text style={styles.cardNote}>{item.note}</Text>
                </View>
              </View>
              <View style={styles.historyRight}>
                <Text style={styles.historyAmount}>{item.amount}</Text>
                <Text style={styles.cardNote}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function ProfileScreen(props: {
  user: User;
  sessionExpiresAt?: string;
  profileName: string;
  profileMobile: string;
  setProfileName: (value: string) => void;
  setProfileMobile: (value: string) => void;
  handleProfileSave: () => void;
  securityTwoFactor: boolean;
  setSecurityTwoFactor: (value: boolean) => void;
  securityLoginAlerts: boolean;
  setSecurityLoginAlerts: (value: boolean) => void;
  securityWithdrawalLock: boolean;
  setSecurityWithdrawalLock: (value: boolean) => void;
  securityOtpCode: string;
  setSecurityOtpCode: (value: string) => void;
  securityDemoOtp: string;
  securityCurrentPassword: string;
  setSecurityCurrentPassword: (value: string) => void;
  securityNewPassword: string;
  setSecurityNewPassword: (value: string) => void;
  securityWithdrawalPin: string;
  setSecurityWithdrawalPin: (value: string) => void;
  securityConfirmWithdrawalPin: string;
  setSecurityConfirmWithdrawalPin: (value: string) => void;
  handleRequestSecurityOtp: () => void;
  handleVerifySecurityOtp: () => void;
  handleSecuritySave: () => void;
  handleSecurityPasswordChange: () => void;
  handleWithdrawalPinSave: (disable?: boolean) => void;
  kycDocumentType: string;
  setKycDocumentType: (value: string) => void;
  kycDocumentNumber: string;
  setKycDocumentNumber: (value: string) => void;
  kycNationalId: string;
  setKycNationalId: (value: string) => void;
  kycCity: string;
  setKycCity: (value: string) => void;
  kycAddress: string;
  setKycAddress: (value: string) => void;
  kycDocumentFront: string;
  kycDocumentBack: string;
  kycSelfieDocument: string;
  handlePickKycFrontGallery: () => void;
  handlePickKycFrontCamera: () => void;
  handlePickKycBackGallery: () => void;
  handlePickKycBackCamera: () => void;
  handlePickKycSelfieGallery: () => void;
  handlePickKycSelfieCamera: () => void;
  kycPickerLoading: string;
  kycSubmission: KycSubmission | null;
  handleKycSubmit: () => void;
  supportSubject: string;
  setSupportSubject: (value: string) => void;
  supportCategory: string;
  setSupportCategory: (value: string) => void;
  supportMessageBody: string;
  setSupportMessageBody: (value: string) => void;
  supportAttachment: string;
  handlePickSupportAttachment: () => void;
  supportTickets: SupportTicket[];
  activeSupportTicketId: string;
  setActiveSupportTicketId: (value: string) => void;
  supportReplyBody: string;
  setSupportReplyBody: (value: string) => void;
  supportReplyAttachment: string;
  handlePickSupportReplyAttachment: () => void;
  handleSupportTicketSubmit: () => void;
  handleSupportReplySubmit: () => void;
  profileMessage: string;
  profileError: string;
}) {
  const activeTicket =
    props.supportTickets.find((ticket) => ticket.id === props.activeSupportTicketId) ||
    props.supportTickets[0];

  return (
    <View style={styles.screenStack}>
      <View style={styles.sectionCard}>
        <Text style={styles.eyebrow}>Profile</Text>
        <Text style={styles.sectionTitle}>Identity and trust settings</Text>
        <TextInput
          style={styles.input}
          placeholder="Full name"
          placeholderTextColor="#7c8da3"
          value={props.profileName}
          onChangeText={props.setProfileName}
        />
        <TextInput
          style={styles.input}
          placeholder="Mobile"
          placeholderTextColor="#7c8da3"
          value={props.profileMobile}
          onChangeText={props.setProfileMobile}
        />
        <View style={styles.profileRow}>
          <Text style={styles.cardLabel}>Email</Text>
          <Text style={styles.profileValue}>{props.user.email}</Text>
        </View>
        <View style={styles.profileRow}>
          <Text style={styles.cardLabel}>Account status</Text>
          <Text style={styles.profileValue}>{props.user.status || "active"}</Text>
        </View>
        <View style={styles.profileRow}>
          <Text style={styles.cardLabel}>KYC status</Text>
          <Text style={styles.profileValue}>{props.user.kycStatus || "not_submitted"}</Text>
        </View>
        <View style={styles.profileRow}>
          <Text style={styles.cardLabel}>Role</Text>
          <Text style={styles.profileValue}>{props.user.role || "user"}</Text>
        </View>
        <View style={styles.profileRow}>
          <Text style={styles.cardLabel}>Session expires</Text>
          <Text style={styles.profileValue}>
            {props.sessionExpiresAt
              ? new Date(props.sessionExpiresAt).toLocaleString()
              : "Not available"}
          </Text>
        </View>
        <Pressable style={styles.primaryButton} onPress={props.handleProfileSave}>
          <Text style={styles.primaryButtonText}>Save profile</Text>
        </Pressable>
      </View>

        <View style={styles.sectionCard}>
          <Text style={styles.eyebrow}>KYC</Text>
          <Text style={styles.sectionTitle}>Verification submission</Text>
        <TextInput
          style={styles.input}
          placeholder="Document type"
          placeholderTextColor="#7c8da3"
          value={props.kycDocumentType}
          onChangeText={props.setKycDocumentType}
        />
        <TextInput
          style={styles.input}
          placeholder="Document number"
          placeholderTextColor="#7c8da3"
          value={props.kycDocumentNumber}
          onChangeText={props.setKycDocumentNumber}
        />
        <TextInput
          style={styles.input}
          placeholder="National ID"
          placeholderTextColor="#7c8da3"
          value={props.kycNationalId}
          onChangeText={props.setKycNationalId}
        />
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor="#7c8da3"
            value={props.kycCity}
          onChangeText={props.setKycCity}
        />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Address"
            placeholderTextColor="#7c8da3"
            value={props.kycAddress}
            onChangeText={props.setKycAddress}
            multiline
          />
          {[
            [
              "front",
              "Front document",
              props.kycDocumentFront,
              props.handlePickKycFrontGallery,
              props.handlePickKycFrontCamera,
            ],
            [
              "back",
              "Back document",
              props.kycDocumentBack,
              props.handlePickKycBackGallery,
              props.handlePickKycBackCamera,
            ],
            [
              "selfie",
              "Selfie with document",
              props.kycSelfieDocument,
              props.handlePickKycSelfieGallery,
              props.handlePickKycSelfieCamera,
            ],
          ].map(([key, label, uri, onGalleryPress, onCameraPress]) => (
            <View key={String(key)} style={styles.pickerCard}>
              <View style={styles.rowBetween}>
                <View style={styles.pickerCopy}>
                  <Text style={styles.cardLabel}>{label as string}</Text>
                  <Text style={styles.cardNote}>{getAssetLabel(uri as string)}</Text>
                </View>
                <View style={styles.pickerActionColumn}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={onGalleryPress as () => void}
                  >
                    {props.kycPickerLoading === key ? (
                      <ActivityIndicator color="#111827" />
                    ) : (
                      <Text style={styles.secondaryButtonText}>
                        {(uri as string) ? "Gallery" : "Choose"}
                      </Text>
                    )}
                  </Pressable>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={onCameraPress as () => void}
                  >
                    <Text style={styles.secondaryButtonText}>Camera</Text>
                  </Pressable>
                </View>
              </View>
              {(uri as string) ? (
                <Image
                  source={{ uri: uri as string }}
                  style={styles.pickerPreview}
                  resizeMode="cover"
                />
              ) : null}
            </View>
          ))}
          <Text style={styles.cardNote}>
            Gallery se clear photos choose karein. CNIC edges aur text readable honay chahiye.
          </Text>
        {props.kycSubmission ? (
          <View style={styles.kycStatusCard}>
            <Text style={styles.cardLabel}>Latest review</Text>
            <Text style={styles.offerMerchant}>{props.kycSubmission.status}</Text>
            <Text style={styles.cardNote}>
              {props.kycSubmission.documentType} • {props.kycSubmission.city}
            </Text>
            <Text style={styles.cardNote}>
              {props.kycSubmission.documentFront} / {props.kycSubmission.documentBack}
            </Text>
          </View>
        ) : null}
          <Pressable style={styles.primaryButton} onPress={props.handleKycSubmit}>
            <Text style={styles.primaryButtonText}>Submit KYC</Text>
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.eyebrow}>Security</Text>
          <Text style={styles.sectionTitle}>Protection controls</Text>
          {[
            [
              "Two-factor style protection",
              "Require OTP before enabling stronger security.",
              props.securityTwoFactor,
              props.setSecurityTwoFactor,
            ],
            [
              "Login alerts",
              "Get notified when your account activity changes.",
              props.securityLoginAlerts,
              props.setSecurityLoginAlerts,
            ],
            [
              "Withdrawal lock",
              "Add extra confirmation before balance movement.",
              props.securityWithdrawalLock,
              props.setSecurityWithdrawalLock,
            ],
          ].map(([title, copy, enabled, onChange]) => (
            <View key={title as string} style={styles.securityCard}>
              <View style={styles.securityCopy}>
                <Text style={styles.offerMerchant}>{title as string}</Text>
                <Text style={styles.cardNote}>{copy as string}</Text>
              </View>
              <Pressable
                style={[
                  styles.securityToggle,
                  enabled ? styles.securityToggleActive : null,
                ]}
                onPress={() => (onChange as (value: boolean) => void)(!(enabled as boolean))}
              >
                <Text
                  style={[
                    styles.securityToggleText,
                    enabled ? styles.securityToggleTextActive : null,
                  ]}
                >
                  {enabled ? "On" : "Off"}
                </Text>
              </Pressable>
            </View>
          ))}
          <View style={styles.pickerCard}>
            <Text style={styles.cardLabel}>Security OTP</Text>
            <Text style={styles.cardNote}>
              Local testing ke liye demo OTP app mein show hoti hai. Real app mein yeh SMS ya email se aayegi.
            </Text>
            <View style={styles.securityActionRow}>
              <Pressable style={styles.secondaryButton} onPress={props.handleRequestSecurityOtp}>
                <Text style={styles.secondaryButtonText}>Request OTP</Text>
              </Pressable>
              <Pressable style={styles.primaryCompactButton} onPress={props.handleVerifySecurityOtp}>
                <Text style={styles.primaryCompactButtonText}>Verify OTP</Text>
              </Pressable>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#7c8da3"
              keyboardType="number-pad"
              value={props.securityOtpCode}
              onChangeText={props.setSecurityOtpCode}
            />
            {props.securityDemoOtp ? (
              <View style={styles.otpCard}>
                <Text style={styles.cardLabel}>Demo OTP</Text>
                <Text style={styles.sectionTitle}>{props.securityDemoOtp}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.pickerCard}>
            <Text style={styles.cardLabel}>Change password</Text>
            <TextInput
              style={styles.input}
              placeholder="Current password"
              placeholderTextColor="#7c8da3"
              secureTextEntry
              value={props.securityCurrentPassword}
              onChangeText={props.setSecurityCurrentPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="New password"
              placeholderTextColor="#7c8da3"
              secureTextEntry
              value={props.securityNewPassword}
              onChangeText={props.setSecurityNewPassword}
            />
            <Pressable style={styles.secondaryButton} onPress={props.handleSecurityPasswordChange}>
              <Text style={styles.secondaryButtonText}>Update password</Text>
            </Pressable>
          </View>
          <View style={styles.pickerCard}>
            <Text style={styles.cardLabel}>Withdrawal PIN</Text>
            <Text style={styles.cardNote}>
              OTP verify karne ke baad 4 se 6 digit ka PIN set karein.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="New withdrawal PIN"
              placeholderTextColor="#7c8da3"
              keyboardType="number-pad"
              value={props.securityWithdrawalPin}
              onChangeText={props.setSecurityWithdrawalPin}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm withdrawal PIN"
              placeholderTextColor="#7c8da3"
              keyboardType="number-pad"
              value={props.securityConfirmWithdrawalPin}
              onChangeText={props.setSecurityConfirmWithdrawalPin}
            />
            <View style={styles.securityActionRow}>
              <Pressable style={styles.primaryCompactButton} onPress={() => props.handleWithdrawalPinSave(false)}>
                <Text style={styles.primaryCompactButtonText}>Save PIN</Text>
              </Pressable>
              <Pressable style={styles.secondaryButton} onPress={() => props.handleWithdrawalPinSave(true)}>
                <Text style={styles.secondaryButtonText}>Disable PIN</Text>
              </Pressable>
            </View>
            <Text style={styles.cardNote}>
              PIN active: {props.user.securitySettings?.withdrawalPinEnabled ? "Yes" : "No"}
            </Text>
          </View>
          <Pressable style={styles.primaryButton} onPress={props.handleSecuritySave}>
            <Text style={styles.primaryButtonText}>Save security settings</Text>
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.eyebrow}>Support</Text>
        <Text style={styles.sectionTitle}>Dispute and help center</Text>
        <TextInput
          style={styles.input}
          placeholder="Subject"
          placeholderTextColor="#7c8da3"
          value={props.supportSubject}
          onChangeText={props.setSupportSubject}
        />
        <TextInput
          style={styles.input}
          placeholder="Category"
          placeholderTextColor="#7c8da3"
          value={props.supportCategory}
          onChangeText={props.setSupportCategory}
        />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the issue or dispute"
            placeholderTextColor="#7c8da3"
            value={props.supportMessageBody}
            onChangeText={props.setSupportMessageBody}
            multiline
          />
          <View style={styles.pickerCard}>
            <View style={styles.rowBetween}>
              <View style={styles.pickerCopy}>
                <Text style={styles.cardLabel}>Ticket attachment</Text>
                <Text style={styles.cardNote}>{getAssetLabel(props.supportAttachment)}</Text>
              </View>
              <Pressable style={styles.secondaryButton} onPress={props.handlePickSupportAttachment}>
                <Text style={styles.secondaryButtonText}>
                  {props.supportAttachment ? "Change" : "Attach"}
                </Text>
              </Pressable>
            </View>
            {props.supportAttachment ? (
              <Image
                source={{ uri: props.supportAttachment }}
                style={styles.pickerPreview}
                resizeMode="cover"
              />
            ) : null}
          </View>
          <Pressable style={styles.primaryButton} onPress={props.handleSupportTicketSubmit}>
            <Text style={styles.primaryButtonText}>Submit ticket</Text>
          </Pressable>
        <View style={styles.ticketList}>
          {props.supportTickets.slice(0, 3).map((ticket) => (
            <Pressable
              key={ticket.id}
              style={[
                styles.ticketCard,
                props.activeSupportTicketId === ticket.id ? styles.ticketCardActive : null,
              ]}
              onPress={() => props.setActiveSupportTicketId(ticket.id)}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.offerMerchant}>{ticket.subject}</Text>
                <Text style={styles.statusText}>{ticket.status}</Text>
              </View>
              <Text style={styles.cardNote}>
                {ticket.category} • {ticket.priority}
              </Text>
            </Pressable>
          ))}
          {props.supportTickets.length === 0 ? (
            <Text style={styles.cardNote}>No tickets submitted yet.</Text>
          ) : null}
        </View>
        {activeTicket ? (
          <View style={styles.ticketThreadCard}>
            <Text style={styles.sectionTitle}>Ticket thread</Text>
              {activeTicket.messages.slice(-4).map((message) => (
                <View key={message.id} style={styles.messageBubble}>
                  <Text style={styles.messageSender}>
                    {message.sender} • {message.authorRole}
                  </Text>
                  <Text style={styles.messageBody}>{message.body}</Text>
                  {message.attachment ? (
                    <Image
                      source={{ uri: message.attachment }}
                      style={styles.messageAttachment}
                      resizeMode="cover"
                    />
                  ) : null}
                </View>
              ))}
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Reply to this ticket"
                placeholderTextColor="#7c8da3"
                value={props.supportReplyBody}
                onChangeText={props.setSupportReplyBody}
                multiline
              />
              <View style={styles.pickerCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.pickerCopy}>
                    <Text style={styles.cardLabel}>Reply attachment</Text>
                    <Text style={styles.cardNote}>
                      {getAssetLabel(props.supportReplyAttachment)}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={props.handlePickSupportReplyAttachment}
                  >
                    <Text style={styles.secondaryButtonText}>
                      {props.supportReplyAttachment ? "Change" : "Attach"}
                    </Text>
                  </Pressable>
                </View>
                {props.supportReplyAttachment ? (
                  <Image
                    source={{ uri: props.supportReplyAttachment }}
                    style={styles.pickerPreview}
                    resizeMode="cover"
                  />
                ) : null}
              </View>
              <Pressable style={styles.primaryButton} onPress={props.handleSupportReplySubmit}>
                <Text style={styles.primaryButtonText}>Send reply</Text>
              </Pressable>
          </View>
        ) : null}
      </View>

      {props.profileMessage ? (
        <Text style={styles.successText}>{props.profileMessage}</Text>
      ) : null}
      {props.profileError ? (
        <Text style={styles.errorText}>{props.profileError}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f4f6f8",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  flexFill: {
    flex: 1,
  },
  appFrame: {
    flex: 1,
    backgroundColor: "#f4f6f8",
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: "#5c6b7a",
    fontSize: 14,
  },
  authContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 48,
    gap: 18,
    backgroundColor: "#ffffff",
  },
  authTopBar: {
    alignItems: "flex-start",
  },
  authCloseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  authCloseText: {
    color: "#111827",
    fontSize: 30,
    lineHeight: 32,
    fontWeight: "400",
  },
  searchShell: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  searchShellText: {
    color: "#8b93a1",
    fontSize: 13,
    fontWeight: "600",
  },
  authHero: {
    paddingTop: 8,
    gap: 12,
  },
  authBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  authBrandText: {
    color: "#111827",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  authTitle: {
    color: "#111827",
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  authSubtitle: {
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 20,
  },
  authTabs: {
    flexDirection: "row",
    gap: 8,
    padding: 4,
    borderRadius: 18,
    backgroundColor: "#f5f6f8",
  },
  authTab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "transparent",
    alignItems: "center",
  },
  authTabActive: {
    backgroundColor: "#ffffff",
  },
  authTabText: {
    color: "#6b7280",
    fontWeight: "700",
    fontSize: 13,
  },
  authTabTextActive: {
    color: "#111827",
  },
  authSheet: {
    borderRadius: 28,
    backgroundColor: "#ffffff",
    gap: 18,
  },
  authFormWrap: {
    gap: 10,
  },
  authFieldLabel: {
    marginTop: 2,
    color: "#6b7280",
    fontSize: 12,
    fontWeight: "700",
  },
  authInput: {
    borderRadius: 18,
    backgroundColor: "#f5f5f5",
    color: "#111827",
    paddingHorizontal: 18,
    paddingVertical: 18,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#efefef",
  },
  authPrimaryButton: {
    marginTop: 12,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    backgroundColor: "#f7c51c",
  },
  authPrimaryButtonText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
  },
  authDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  authDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#eceef2",
  },
  authDividerText: {
    color: "#6b7280",
    fontSize: 13,
  },
  authOptionStack: {
    gap: 12,
  },
  authOptionButton: {
    minHeight: 62,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e6e8eb",
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  authOptionIcon: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "700",
  },
  authOptionText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
  },
  authLinkStack: {
    paddingTop: 10,
    gap: 18,
  },
  authLinkText: {
    color: "#d99b00",
    fontSize: 15,
    fontWeight: "700",
  },
  googleGlyph: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  googleGlyphLetter: {
    fontSize: 16,
    fontWeight: "800",
  },
  googleBlue: {
    color: "#4285F4",
  },
  googleRed: {
    color: "#DB4437",
  },
  googleYellow: {
    color: "#F4B400",
  },
  googleGreen: {
    color: "#0F9D58",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: "#f4f6f8",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  eyebrow: {
    color: "#8bd3ff",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 2,
    fontWeight: "700",
  },
  eyebrowDark: {
    color: "#6b7280",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.6,
    fontWeight: "700",
  },
  headerTitle: {
    marginTop: 2,
    color: "#111827",
    fontSize: 18,
    fontWeight: "700",
  },
  headerIconButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  headerIconText: {
    fontSize: 18,
  },
  headerBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#f7b500",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  headerBadgeText: {
    color: "#111827",
    fontSize: 10,
    fontWeight: "800",
  },
  logoutButton: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#ffffff",
  },
  tradeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "flex-end",
    padding: 14,
  },
  tradeModal: {
    maxHeight: "82%",
    borderRadius: 24,
    padding: 18,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
    gap: 12,
  },
  closeButton: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#f7f8fa",
  },
  secondaryButton: {
    borderRadius: 18,
    paddingVertical: 13,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#f2f4f7",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 120,
    gap: 16,
  },
  screenStack: {
    gap: 16,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  miniPromoCard: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerActionCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  notificationBubble: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  notificationBubbleText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "800",
  },
  notificationHeroIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff4cc",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationHeroIconText: {
    fontSize: 24,
  },
  notificationCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e7ebf0",
    backgroundColor: "#f7f8fa",
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
  },
  notificationMeta: {
    alignItems: "flex-end",
    gap: 6,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#f59e0b",
  },
  notificationCategory: {
    color: "#f59e0b",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  heroTitle: {
    marginTop: 8,
    color: "#111827",
    fontSize: 24,
    fontWeight: "800",
  },
  heroBody: {
    marginTop: 12,
    color: "#5f6b7a",
    fontSize: 13,
    lineHeight: 20,
  },
  grid: {
    gap: 12,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#f7f8fa",
  },
  chipActive: {
    backgroundColor: "#f7b500",
    borderColor: "#f7b500",
  },
  chipText: {
    color: "#5c6b7a",
    fontSize: 11,
    fontWeight: "700",
  },
  chipTextActive: {
    color: "#111827",
  },
  segmentRow: {
    flexDirection: "row",
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 11,
    alignItems: "center",
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e4e8ee",
  },
  buySegmentActive: {
    backgroundColor: "#1fbf75",
    borderColor: "#1fbf75",
  },
  sellSegmentActive: {
    backgroundColor: "#ef5a6f",
    borderColor: "#ef5a6f",
  },
  orderTypeActive: {
    backgroundColor: "#edf6ff",
    borderColor: "#8bd3ff",
  },
  segmentText: {
    color: "#111827",
    fontSize: 11,
    fontWeight: "800",
  },
  balanceCard: {
    borderRadius: 20,
    padding: 18,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  assetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  assetValue: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "800",
  },
  assetActionsWrap: {
    alignItems: "flex-end",
    gap: 10,
  },
  assetTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  assetButtonRow: {
    flexDirection: "row",
    gap: 8,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickAction: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#ebedf0",
  },
  quickActionPrimary: {
    backgroundColor: "#f7b500",
  },
  quickActionText: {
    color: "#5a6472",
    fontSize: 12,
    fontWeight: "700",
  },
  quickActionTextPrimary: {
    color: "#111827",
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  cardLabel: {
    color: "#6b7280",
    fontSize: 12,
  },
  cardValue: {
    marginTop: 10,
    color: "#111827",
    fontSize: 26,
    fontWeight: "800",
  },
  cardNote: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 12,
    lineHeight: 18,
  },
  sectionCard: {
    borderRadius: 20,
    padding: 18,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
    gap: 14,
  },
  sectionTitle: {
    color: "#111827",
    fontSize: 21,
    fontWeight: "700",
  },
  inlineTabs: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  inlineTab: {
    color: "#8b93a1",
    fontSize: 13,
    fontWeight: "600",
  },
  inlineTabActive: {
    color: "#111827",
    fontSize: 13,
    fontWeight: "800",
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#f7f8fa",
    color: "#111827",
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 13,
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: "top",
  },
  pickerCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#f7f8fa",
    padding: 12,
    gap: 12,
  },
  pickerCopy: {
    flex: 1,
    paddingRight: 10,
  },
  pickerActionColumn: {
    gap: 8,
    minWidth: 92,
  },
  securityCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e4e8ee",
    backgroundColor: "#f7f8fa",
    padding: 14,
  },
  securityCopy: {
    flex: 1,
  },
  securityToggle: {
    minWidth: 68,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#ffffff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  securityToggleActive: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  securityToggleText: {
    color: "#111827",
    fontSize: 12,
    fontWeight: "700",
  },
  securityToggleTextActive: {
    color: "#ffffff",
  },
  securityActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  otpCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#fde68a",
    backgroundColor: "#fffbeb",
    padding: 12,
  },
  pickerPreview: {
    width: "100%",
    height: 138,
    borderRadius: 14,
    backgroundColor: "#e5e7eb",
  },
  messageAttachment: {
    marginTop: 10,
    width: "100%",
    height: 124,
    borderRadius: 12,
    backgroundColor: "#e5e7eb",
  },
  summaryCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  summaryValue: {
    marginTop: 8,
    color: "#f7b500",
    fontSize: 20,
    fontWeight: "800",
  },
  pnlText: {
    marginTop: 12,
    color: "#18a06b",
    fontSize: 12,
    fontWeight: "600",
  },
  primaryMiniButton: {
    borderRadius: 12,
    backgroundColor: "#f7b500",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  primaryMiniButtonText: {
    color: "#111827",
    fontSize: 12,
    fontWeight: "800",
  },
  tradePairTitle: {
    marginTop: 10,
    color: "#111827",
    fontSize: 22,
    fontWeight: "800",
  },
  tradePairMeta: {
    marginTop: 6,
    color: "#18a06b",
    fontSize: 12,
    fontWeight: "600",
  },
  tradeStatusRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  tradeStatusPill: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "#f3f5f7",
    color: "#4b5563",
    fontSize: 11,
    fontWeight: "700",
  },
  miniOrderBook: {
    flexDirection: "row",
    gap: 16,
    borderRadius: 16,
    padding: 12,
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  orderBookColumn: {
    flex: 1,
    gap: 6,
  },
  orderBookRed: {
    color: "#d95063",
    fontSize: 13,
    fontWeight: "700",
  },
  sliderTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#eceff3",
    overflow: "hidden",
  },
  sliderFill: {
    width: "58%",
    height: "100%",
    backgroundColor: "#f7b500",
  },
  offerCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7ebf0",
    gap: 12,
  },
  offerMarketRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  offerActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  ghostButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#f3f5f7",
    borderWidth: 1,
    borderColor: "#e5e9ef",
  },
  ghostButtonText: {
    color: "#4b5563",
    fontSize: 12,
    fontWeight: "700",
  },
  ghostButtonSmall: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    alignItems: "center",
    backgroundColor: "#f3f5f7",
    borderWidth: 1,
    borderColor: "#e5e9ef",
  },
  ghostButtonSmallText: {
    color: "#4b5563",
    fontSize: 11,
    fontWeight: "700",
  },
  primaryCompactButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#f7b500",
  },
  primaryCompactButtonText: {
    color: "#111827",
    fontSize: 12,
    fontWeight: "800",
  },
  orderCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e7ebf0",
    gap: 8,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  offerType: {
    color: "#0f87ff",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "700",
  },
  offerMerchant: {
    marginTop: 6,
    color: "#111827",
    fontSize: 16,
    fontWeight: "700",
  },
  offerPrice: {
    color: "#f7b500",
    fontSize: 24,
    fontWeight: "800",
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#ecfdf3",
    borderWidth: 1,
    borderColor: "#bfe9d0",
  },
  statusText: {
    color: "#1a8f56",
    fontSize: 10,
    textTransform: "capitalize",
    fontWeight: "700",
  },
  marketRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#edf0f4",
  },
  marketName: {
    flex: 1,
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
  },
  marketValueWrap: {
    width: 96,
    alignItems: "flex-end",
  },
  marketPrice: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
  },
  marketChangeBadge: {
    marginLeft: 10,
    minWidth: 74,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
    backgroundColor: "#25c276",
  },
  marketChangeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "800",
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#edf0f4",
  },
  historyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  historyRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  historyAmount: {
    color: "#111827",
    fontSize: 13,
    fontWeight: "800",
  },
  primaryButton: {
    marginTop: 4,
    backgroundColor: "#f7b500",
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#111827",
    fontWeight: "800",
    fontSize: 14,
  },
  secondaryButtonText: {
    color: "#374151",
    fontWeight: "700",
    fontSize: 13,
  },
  profileRow: {
    borderRadius: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#edf0f4",
  },
  profileValue: {
    marginTop: 8,
    color: "#111827",
    fontSize: 16,
    fontWeight: "700",
  },
  kycStatusCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e7ebf0",
    backgroundColor: "#f7f8fa",
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 6,
  },
  ticketList: {
    gap: 10,
  },
  ticketCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e7ebf0",
    backgroundColor: "#f7f8fa",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
  },
  ticketCardActive: {
    borderColor: "#f7b500",
    backgroundColor: "#fff9e8",
  },
  ticketThreadCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e7ebf0",
    backgroundColor: "#ffffff",
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  successText: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(62, 207, 142, 0.25)",
    backgroundColor: "rgba(62, 207, 142, 0.12)",
    color: "#9ff6cf",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
  },
  errorText: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 99, 132, 0.25)",
    backgroundColor: "rgba(255, 99, 132, 0.12)",
    color: "#ffc0cb",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
  },
  messageStack: {
    gap: 10,
  },
  messageBubble: {
    borderRadius: 18,
    padding: 14,
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  messageSender: {
    color: "#0f87ff",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  messageBody: {
    color: "#111827",
    fontSize: 13,
    lineHeight: 19,
  },
  bottomBar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 18,
    flexDirection: "row",
    gap: 6,
    padding: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.98)",
    borderWidth: 1,
    borderColor: "#e7ebf0",
  },
  navItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: "center",
    gap: 4,
  },
  navItemActive: {
    backgroundColor: "#f7b500",
  },
  navIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#eef1f4",
    alignItems: "center",
    justifyContent: "center",
  },
  navIconActive: {
    backgroundColor: "#ffffff",
  },
  navIconText: {
    color: "#6b7280",
    fontSize: 10,
    fontWeight: "800",
  },
  navIconTextActive: {
    color: "#111827",
  },
  navText: {
    color: "#6b7280",
    fontSize: 10,
    fontWeight: "700",
  },
  navTextActive: {
    color: "#111827",
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#24ceff",
    backgroundColor: "#0c1c2b",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  logoBadgeCompact: {
    width: 44,
    height: 44,
    borderRadius: 14,
  },
  coinGlyph: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#eef6ff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d8ebff",
  },
  coinGlyphText: {
    color: "#0f87ff",
    fontSize: 11,
    fontWeight: "800",
  },
  logoC: {
    color: "#24ceff",
    fontSize: 20,
    fontWeight: "800",
  },
  logoX: {
    color: "#1484ff",
    fontSize: 20,
    fontWeight: "800",
  },
});
