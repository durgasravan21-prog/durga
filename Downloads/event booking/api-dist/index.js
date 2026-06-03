var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/const.ts
var COOKIE_NAME, ONE_YEAR_MS, AXIOS_TIMEOUT_MS, UNAUTHED_ERR_MSG, NOT_ADMIN_ERR_MSG;
var init_const = __esm({
  "shared/const.ts"() {
    "use strict";
    COOKIE_NAME = "app_session_id";
    ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
    AXIOS_TIMEOUT_MS = 3e4;
    UNAUTHED_ERR_MSG = "Please login (10001)";
    NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
  }
});

// server/db.ts
import { createClient } from "@supabase/supabase-js";
function getSupabase() {
  if (!supabase) {
    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false }
    });
  }
  return supabase;
}
async function upsertUser(user) {
  const sb = getSupabase();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { data: existing } = await sb.from("users").select("id").eq("openId", user.openId).limit(1).single();
  if (existing) {
    const updateSet = {
      updatedAt: now,
      lastSignedIn: user.lastSignedIn || now
    };
    if (user.name !== void 0) updateSet.name = user.name;
    if (user.email !== void 0) updateSet.email = user.email;
    if (user.phone !== void 0) updateSet.phone = user.phone;
    if (user.role !== void 0) updateSet.role = user.role;
    if (user.loginMethod !== void 0) updateSet.loginMethod = user.loginMethod;
    await sb.from("users").update(updateSet).eq("openId", user.openId);
  } else {
    const ADMIN_EMAILS2 = ["durgasravan21@gmail.com", "challagollasridevi@gmail.com"];
    const role = user.role || (ADMIN_EMAILS2.includes(user.email || "") ? "admin" : "user");
    await sb.from("users").insert({
      openId: user.openId,
      name: user.name || null,
      email: user.email || null,
      phone: user.phone || null,
      passwordHash: user.passwordHash || null,
      otpCode: user.otpCode || null,
      otpExpiresAt: user.otpExpiresAt || null,
      isVerified: user.isVerified ?? false,
      loginMethod: user.loginMethod || null,
      role,
      createdAt: now,
      updatedAt: now,
      lastSignedIn: user.lastSignedIn || now
    });
  }
}
async function getUserByOpenId(openId) {
  const sb = getSupabase();
  const { data } = await sb.from("users").select("*").eq("openId", openId).limit(1).single();
  return data || void 0;
}
async function getUserByEmail(email) {
  const sb = getSupabase();
  const { data } = await sb.from("users").select("*").eq("email", email).limit(1).single();
  return data || void 0;
}
async function insertUser(user) {
  const sb = getSupabase();
  const { data, error } = await sb.from("users").insert(user).select("*").single();
  if (error) throw new Error(error.message);
  return data;
}
async function updateUser(id, data) {
  const sb = getSupabase();
  const { error } = await sb.from("users").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}
async function getAllUsers() {
  const sb = getSupabase();
  const { data } = await sb.from("users").select("*").order("createdAt", { ascending: false });
  return data || [];
}
async function getPublishedEvents() {
  const sb = getSupabase();
  const { data } = await sb.from("events").select("*").eq("status", "published").order("date", { ascending: false });
  return data || [];
}
async function getEventById(id) {
  const sb = getSupabase();
  const { data } = await sb.from("events").select("*").eq("id", id).limit(1).single();
  return data || void 0;
}
async function getEventsByAdmin(adminId) {
  const sb = getSupabase();
  const { data } = await sb.from("events").select("*").order("date", { ascending: false });
  return data || [];
}
async function searchEvents(query, genre) {
  const sb = getSupabase();
  let q = sb.from("events").select("*").eq("status", "published");
  if (query) {
    q = q.or(`name.ilike.%${query}%,venue.ilike.%${query}%,city.ilike.%${query}%`);
  }
  if (genre) {
    q = q.ilike("genre", `%${genre}%`);
  }
  const { data } = await q.order("date", { ascending: false });
  return data || [];
}
async function insertEvent(event) {
  const sb = getSupabase();
  const { data, error } = await sb.from("events").insert(event).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}
async function updateEvent(id, data) {
  const sb = getSupabase();
  const { error } = await sb.from("events").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}
async function deleteEvent(id) {
  const sb = getSupabase();
  const { error } = await sb.from("events").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
async function getBookingById(id) {
  const sb = getSupabase();
  const { data } = await sb.from("bookings").select("*").eq("id", id).limit(1).single();
  return data || void 0;
}
async function getBookingByBookingId(bookingId) {
  const sb = getSupabase();
  const { data } = await sb.from("bookings").select("*").eq("bookingId", bookingId).limit(1).single();
  return data || void 0;
}
async function getUserBookings(userId) {
  const sb = getSupabase();
  const { data } = await sb.from("bookings").select("*").eq("userId", userId).order("createdAt", { ascending: false });
  return data || [];
}
async function getEventBookings(eventId) {
  const sb = getSupabase();
  const { data } = await sb.from("bookings").select("*").eq("eventId", eventId).order("createdAt", { ascending: false });
  return data || [];
}
async function insertBooking(booking) {
  const sb = getSupabase();
  const { data, error } = await sb.from("bookings").insert(booking).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}
async function updateBooking(id, data) {
  const sb = getSupabase();
  const { error } = await sb.from("bookings").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}
async function getTicketById(id) {
  const sb = getSupabase();
  const { data } = await sb.from("tickets").select("*").eq("id", id).limit(1).single();
  return data || void 0;
}
async function getTicketByTicketId(ticketId) {
  const sb = getSupabase();
  const { data } = await sb.from("tickets").select("*").eq("ticketId", ticketId).limit(1).single();
  return data || void 0;
}
async function getPromoCodeByCode(code) {
  const sb = getSupabase();
  const { data } = await sb.from("promo_codes").select("*").eq("code", code).limit(1).single();
  return data || void 0;
}
async function getAllPromoCodes() {
  const sb = getSupabase();
  const { data } = await sb.from("promo_codes").select("*").order("created_at", { ascending: false });
  return data || [];
}
async function insertPromoCode(promoData) {
  const sb = getSupabase();
  const { data, error } = await sb.from("promo_codes").insert(promoData).select("*").single();
  if (error) throw new Error(error.message);
  return data;
}
async function incrementPromoCodeUsage(id) {
  const sb = getSupabase();
  const { data: promo } = await sb.from("promo_codes").select("uses").eq("id", id).single();
  if (!promo) return;
  const { error } = await sb.from("promo_codes").update({ uses: (promo.uses || 0) + 1 }).eq("id", id);
  if (error) throw new Error(error.message);
}
async function getBookingTickets(bookingId) {
  const sb = getSupabase();
  const { data } = await sb.from("tickets").select("*").eq("bookingId", bookingId);
  return data || [];
}
async function insertTicket(ticket) {
  const sb = getSupabase();
  const { error } = await sb.from("tickets").insert(ticket);
  if (error) throw new Error(error.message);
}
async function updateTicket(id, data) {
  const sb = getSupabase();
  const { error } = await sb.from("tickets").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}
async function getBookingParticipants(bookingId) {
  const sb = getSupabase();
  const { data } = await sb.from("participants").select("*").eq("bookingId", bookingId);
  return data || [];
}
async function insertParticipant(participant) {
  const sb = getSupabase();
  const { data, error } = await sb.from("participants").insert(participant).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}
async function getEventTicketCategories(eventId) {
  const sb = getSupabase();
  const { data } = await sb.from("ticketCategories").select("*").eq("eventId", eventId);
  return data || [];
}
async function getTicketCategoryById(id) {
  const sb = getSupabase();
  const { data } = await sb.from("ticketCategories").select("*").eq("id", id).limit(1).single();
  return data || void 0;
}
async function insertTicketCategory(category) {
  const sb = getSupabase();
  const { data, error } = await sb.from("ticketCategories").insert(category).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}
async function updateTicketCategory(id, data) {
  const sb = getSupabase();
  const { error } = await sb.from("ticketCategories").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}
async function deleteTicketCategory(id) {
  const sb = getSupabase();
  const { error } = await sb.from("ticketCategories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
async function getUserPayments(userId) {
  const sb = getSupabase();
  const { data } = await sb.from("payments").select("*").eq("userId", userId).order("createdAt", { ascending: false });
  return data || [];
}
async function insertPayment(payment) {
  const sb = getSupabase();
  const { data, error } = await sb.from("payments").insert(payment).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}
async function getEventScans(eventId) {
  const sb = getSupabase();
  const { data } = await sb.from("scans").select("*").eq("eventId", eventId).order("scannedAt", { ascending: false });
  return data || [];
}
async function insertScan(scan) {
  const sb = getSupabase();
  const { error } = await sb.from("scans").insert(scan);
  if (error) throw new Error(error.message);
}
var SUPABASE_URL, SUPABASE_SERVICE_KEY, supabase;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    SUPABASE_URL = process.env.SUPABASE_URL || "https://cohfyzvxnbnowswqgeoo.supabase.co";
    SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || "";
    supabase = null;
  }
});

// shared/_core/errors.ts
var HttpError, ForbiddenError;
var init_errors = __esm({
  "shared/_core/errors.ts"() {
    "use strict";
    HttpError = class extends Error {
      constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = "HttpError";
      }
    };
    ForbiddenError = (msg) => new HttpError(403, msg);
  }
});

// server/_core/env.ts
var ENV;
var init_env = __esm({
  "server/_core/env.ts"() {
    "use strict";
    ENV = {
      appId: process.env.VITE_APP_ID ?? "",
      cookieSecret: process.env.JWT_SECRET ?? "",
      databaseUrl: process.env.DATABASE_URL ?? "",
      oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
      ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
      isProduction: process.env.NODE_ENV === "production",
      forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
      forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
      razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
      razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
      resendApiKey: process.env.RESEND_API_KEY ?? ""
    };
  }
});

// server/_core/sdk.ts
var sdk_exports = {};
__export(sdk_exports, {
  sdk: () => sdk
});
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
function buildCronUser(userInfo) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    id: -1,
    openId: userInfo.openId,
    name: userInfo.name || "Manus Scheduled Task",
    email: null,
    loginMethod: null,
    role: "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
    taskUid: userInfo.taskUid ?? void 0,
    isCron: true
  };
}
var isNonEmptyString, EXCHANGE_TOKEN_PATH, GET_USER_INFO_PATH, GET_USER_INFO_WITH_JWT_PATH, OAuthService, createOAuthHttpClient, SDKServer, CRON_OPEN_ID_PREFIX, sdk;
var init_sdk = __esm({
  "server/_core/sdk.ts"() {
    "use strict";
    init_const();
    init_errors();
    init_db();
    init_env();
    isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
    EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
    GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
    GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
    OAuthService = class {
      constructor(client) {
        this.client = client;
        console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
        if (!ENV.oAuthServerUrl) {
          console.error(
            "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
          );
        }
      }
      decodeState(state) {
        const redirectUri = atob(state);
        return redirectUri;
      }
      async getTokenByCode(code, state) {
        const payload = {
          clientId: ENV.appId,
          grantType: "authorization_code",
          code,
          redirectUri: this.decodeState(state)
        };
        const { data } = await this.client.post(
          EXCHANGE_TOKEN_PATH,
          payload
        );
        return data;
      }
      async getUserInfoByToken(token) {
        const { data } = await this.client.post(
          GET_USER_INFO_PATH,
          {
            accessToken: token.accessToken
          }
        );
        return data;
      }
    };
    createOAuthHttpClient = () => axios.create({
      baseURL: ENV.oAuthServerUrl,
      timeout: AXIOS_TIMEOUT_MS
    });
    SDKServer = class {
      client;
      oauthService;
      constructor(client = createOAuthHttpClient()) {
        this.client = client;
        this.oauthService = new OAuthService(this.client);
      }
      deriveLoginMethod(platforms, fallback) {
        if (fallback && fallback.length > 0) return fallback;
        if (!Array.isArray(platforms) || platforms.length === 0) return null;
        const set = new Set(
          platforms.filter((p) => typeof p === "string")
        );
        if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
        if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
        if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
        if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
          return "microsoft";
        if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
        const first = Array.from(set)[0];
        return first ? first.toLowerCase() : null;
      }
      /**
       * Exchange OAuth authorization code for access token
       * @example
       * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
       */
      async exchangeCodeForToken(code, state) {
        return this.oauthService.getTokenByCode(code, state);
      }
      /**
       * Get user information using access token
       * @example
       * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
       */
      async getUserInfo(accessToken) {
        const data = await this.oauthService.getUserInfoByToken({
          accessToken
        });
        const loginMethod = this.deriveLoginMethod(
          data?.platforms,
          data?.platform ?? data.platform ?? null
        );
        return {
          ...data,
          platform: loginMethod,
          loginMethod
        };
      }
      parseCookies(cookieHeader) {
        if (!cookieHeader) {
          return /* @__PURE__ */ new Map();
        }
        const parsed = parseCookieHeader(cookieHeader);
        return new Map(Object.entries(parsed));
      }
      getSessionSecret() {
        const secret = ENV.cookieSecret;
        return new TextEncoder().encode(secret);
      }
      /**
       * Create a session token for a Manus user openId
       * @example
       * const sessionToken = await sdk.createSessionToken(userInfo.openId);
       */
      async createSessionToken(openId, options = {}) {
        return this.signSession(
          {
            openId,
            appId: ENV.appId,
            name: options.name || ""
          },
          options
        );
      }
      async signSession(payload, options = {}) {
        const issuedAt = Date.now();
        const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
        const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
        const secretKey = this.getSessionSecret();
        return new SignJWT({
          openId: payload.openId,
          appId: payload.appId,
          name: payload.name
        }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
      }
      async verifySession(cookieValue) {
        if (!cookieValue) {
          console.warn("[Auth] Missing session cookie");
          return null;
        }
        try {
          const secretKey = this.getSessionSecret();
          const { payload } = await jwtVerify(cookieValue, secretKey, {
            algorithms: ["HS256"]
          });
          const { openId, appId, name } = payload;
          if (!isNonEmptyString(openId)) {
            console.warn("[Auth] Session payload missing required fields (openId)");
            return null;
          }
          return {
            openId,
            appId,
            name
          };
        } catch (error) {
          console.warn("[Auth] Session verification failed", String(error));
          return null;
        }
      }
      async getUserInfoWithJwt(jwtToken) {
        const payload = {
          jwtToken,
          projectId: ENV.appId
        };
        const { data } = await this.client.post(
          GET_USER_INFO_WITH_JWT_PATH,
          payload
        );
        const loginMethod = this.deriveLoginMethod(
          data?.platforms,
          data?.platform ?? data.platform ?? null
        );
        return {
          ...data,
          platform: loginMethod,
          loginMethod
        };
      }
      async authenticateRequest(req) {
        const cookies = this.parseCookies(req.headers.cookie);
        const sessionCookie = cookies.get(COOKIE_NAME);
        const session = await this.verifySession(sessionCookie);
        if (!session) {
          throw ForbiddenError("Invalid session cookie");
        }
        if (session.openId.startsWith(CRON_OPEN_ID_PREFIX)) {
          const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
          const taskUid = userInfo.taskUid ?? null;
          if (!taskUid) {
            throw ForbiddenError("Cron session missing task_uid");
          }
          return buildCronUser(userInfo);
        }
        const sessionUserId = session.openId;
        const signedInAt = (/* @__PURE__ */ new Date()).toISOString();
        let user = await getUserByOpenId(sessionUserId);
        if (!user && sessionUserId.startsWith("dev_")) {
          const isAdmin = sessionUserId === "dev_admin_001";
          const now = (/* @__PURE__ */ new Date()).toISOString();
          return {
            id: isAdmin ? -1 : -2,
            openId: sessionUserId,
            name: session.name || (isAdmin ? "Admin User" : "Demo User"),
            email: isAdmin ? "admin@pulse.dev" : "demo@pulse.dev",
            phone: null,
            loginMethod: "dev",
            role: isAdmin ? "admin" : "user",
            createdAt: now,
            updatedAt: now,
            lastSignedIn: now
          };
        }
        if (!user) {
          try {
            const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
            await upsertUser({
              openId: userInfo.openId,
              name: userInfo.name || null,
              email: userInfo.email ?? null,
              loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
              lastSignedIn: signedInAt
            });
            user = await getUserByOpenId(userInfo.openId);
          } catch (error) {
            console.error("[Auth] Failed to sync user from OAuth:", error);
            throw ForbiddenError("Failed to sync user info");
          }
        }
        if (!user) {
          throw ForbiddenError("User not found");
        }
        await upsertUser({
          openId: user.openId,
          lastSignedIn: signedInAt
        });
        return user;
      }
    };
    CRON_OPEN_ID_PREFIX = "cron_";
    sdk = new SDKServer();
  }
});

// server/firebase-service-account.json
var firebase_service_account_default;
var init_firebase_service_account = __esm({
  "server/firebase-service-account.json"() {
    firebase_service_account_default = {
      type: "service_account",
      project_id: "pulse-events-cc136",
      private_key_id: "592d047c7fa01f3f3f207c59cb0fc7e7f7a5463e",
      private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDP+JRqOHDqNNOt\np00cqxEXmD7UzUO0t2tjmOEZz+6cInBeEpCVROTC2lf4+9aT5Q24JRfvM4DJjrfS\n8gXvENEDVgqhVnKEJ+e3XIBbhwLlctwKVMs24b/rOZ2/TkZG91hFk+vz/hMjKiid\nodUmspJ7QUjVjijOnoVvt4oUvTN9666hq9y/fP93z1AuVVxzzJc4LuNrYAgKggl4\nfc6AxoJc4c5i7hzeaOIjV70gxxBVWDZpgc8QV+ixWAEebaOj+4PCPTEY4oTRIlrs\n9pKrtBkCAy4T5TvFkIvjGvnHVxiPUz4LZK8T0kCErKlceSmCFgnhXpR6vbKPnQyb\nU1/kUazHAgMBAAECggEAPBi++nrY1jTxvkqME+6y/7h035V5LS2bkKpK0eSuNNwW\n0HhY42mHGW9y4HYVqaMU9dNyOSMO4i+lmwVpBY48d9RTOg/7A4lsgiXuyYQYKCmq\nwCmEl5Vgmh6KIRADatpq3aBDHLyc1xqFphdvusD7ZzaUT3HHBP313TSSaC/MQ2Rj\n/btO6z+d2tk0hL3vBDT8P2NMIpvM++XrgwPFgjMCofQUifMfrBjfs+JubQocyA/Z\nQPzwusS8UHb4XMLzCx42gMItfAxDGTsusJv1RFgzWSVZ1qCX/dp45TKBYIQYz51i\nzvJ7xSF29jAsmLwA2QQR3I5zwuHso+oVlHnyv4LOIQKBgQD0VLFVQiwJFKHTr94m\nqm00pRLDH88MXQ1Lj/DpvKLj053DaBnjZ8XaUJqWVsBeZD9M6T7WCdlmseIqOSOg\njECUAlxOO1VXqNhRPwJS1hVJP0whGITfRQiw912wzSnFWrRxMPdi/jrLybL9mu6I\njHDBHhvnYug8bg4y0JmZ1SXtWQKBgQDZ51WTijR6o6Sq8R4TuEk8nJQW6kQgXnIg\nmkrB6u2eMuCgWd0Y5WTuuVLX6A4vtYCaVFpqmxbI3nWjlfLu3oGEnxM5Igk6Kxjc\nc6gXfkaLZXyj+dtIpuNOcspO9yEPWaEemrawaytrpq7oKxSR6fscQPHV3yvmkwQ/\nAWzQVxCHHwKBgFNulDuD5BuZswThOh/D9JSUhcqhkwcqwz55QY/fPVREz8uJQcXY\nisRY3+DUcM4Kt17hCvb12AnsVkmKx3KsUeT4xWJlemf7nRppRLbaqdwgRDPM9ppz\nLVuYrKKR/GCK77DzQpbIL3WlQ3y8KhXwtxQK3wZtTNZN0oVhnAHeuhvJAoGAVJeM\nD0Td7qZMrNgCFyG5vMAEdYjofbBsmd+MGg/7wyh5L4bzYFDdiBeF46+AomDR1hfd\nKfmfNMe335O8xaK3oSaoLcvazSwh8KMtpEEvXbo+UuISkPfI0pGZnGIwAWeINvtU\n5NQV/SquSA9BYwv0ohlMSPzkbBSy10rUVWUXU30CgYA4LN66OnD3Er3+ev4VgkuI\nwzhbWanT2AJYk9+L6sPQOZD91gTs613cm4HTDpBridIgTxC4lCvmb4YtwTwqTO3G\nabWs9lOzBl5QY3FHsJUEqcR8F3l/TobQW2vPRul4ayf8Fq85ayv89SuIdcQs9ljl\nkWJpLJmi0W+JXZ8B2/dNyA==\n-----END PRIVATE KEY-----\n",
      client_email: "firebase-adminsdk-fbsvc@pulse-events-cc136.iam.gserviceaccount.com",
      client_id: "114570108404997366226",
      auth_uri: "https://accounts.google.com/o/oauth2/auth",
      token_uri: "https://oauth2.googleapis.com/token",
      auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
      client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40pulse-events-cc136.iam.gserviceaccount.com",
      universe_domain: "googleapis.com"
    };
  }
});

// server/firebaseAdmin.ts
var firebaseAdmin_exports = {};
__export(firebaseAdmin_exports, {
  auth: () => auth
});
import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
var app, auth;
var init_firebaseAdmin = __esm({
  "server/firebaseAdmin.ts"() {
    "use strict";
    init_firebase_service_account();
    try {
      if (getApps().length === 0) {
        app = initializeApp({
          credential: cert(firebase_service_account_default)
        });
        console.log("[Firebase Admin] Initialized successfully via bundled JSON");
      } else {
        app = getApp();
      }
    } catch (error) {
      if (!error.message?.includes("already exists")) {
        console.error("[Firebase Admin] Failed to initialize", error);
      }
    }
    auth = getAuth(app);
  }
});

// server/_core/email.ts
var email_exports = {};
__export(email_exports, {
  sendAllTicketEmails: () => sendAllTicketEmails,
  sendTicketEmail: () => sendTicketEmail
});
async function sendTicketEmail(data) {
  if (!ENV.resendApiKey) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping email for", data.recipientEmail);
    return false;
  }
  const dateFormatted = new Date(data.eventDate).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
    <!-- Header -->
    <div style="text-align:center;padding:24px;background:linear-gradient(135deg,#7c3aed,#3b82f6);border-radius:16px 16px 0 0;">
      <h1 style="color:#fff;margin:0;font-size:28px;letter-spacing:2px;">\u{1F3B5} PULSE EVENTS</h1>
      <p style="color:#e0d4f7;margin:8px 0 0;font-size:14px;">Your Ticket Confirmation</p>
    </div>

    <!-- Body -->
    <div style="background:#1a1a2e;padding:32px 24px;border-left:1px solid #7c3aed33;border-right:1px solid #7c3aed33;">
      <p style="color:#e0e0e0;font-size:16px;margin:0 0 24px;">Hi <strong style="color:#a78bfa;">${data.recipientName}</strong>,</p>
      <p style="color:#b0b0b0;font-size:14px;margin:0 0 24px;">
        Your booking has been confirmed! Here are your ticket details:
      </p>

      <!-- Ticket Card -->
      <div style="background:#0f0f23;border:1px solid #7c3aed55;border-radius:12px;padding:20px;margin:0 0 24px;">
        <h2 style="color:#a78bfa;margin:0 0 16px;font-size:20px;">\u{1F3B6} ${data.eventName}</h2>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">\u{1F4C5} Date</td>
            <td style="padding:8px 0;color:#e0e0e0;font-size:13px;text-align:right;">${dateFormatted}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">\u{1F4CD} Venue</td>
            <td style="padding:8px 0;color:#e0e0e0;font-size:13px;text-align:right;">${data.eventVenue}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">\u{1F39F}\uFE0F Ticket ID</td>
            <td style="padding:8px 0;color:#a78bfa;font-size:13px;text-align:right;font-family:monospace;">${data.ticketId}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">\u{1F4CB} Booking ID</td>
            <td style="padding:8px 0;color:#a78bfa;font-size:13px;text-align:right;font-family:monospace;">${data.bookingId}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">\u{1F3F7}\uFE0F Category</td>
            <td style="padding:8px 0;color:#e0e0e0;font-size:13px;text-align:right;">${data.ticketCategory}</td>
          </tr>
        </table>
      </div>

      <!-- Instructions -->
      <div style="background:#0f0f23;border:1px solid #3b82f655;border-radius:12px;padding:16px;margin:0 0 24px;">
        <p style="color:#60a5fa;font-size:14px;font-weight:bold;margin:0 0 8px;">\u{1F4F1} How to use your ticket:</p>
        <ol style="color:#b0b0b0;font-size:13px;margin:0;padding-left:20px;line-height:1.8;">
          <li>Log in to <strong style="color:#a78bfa;">pulse-events-jet.vercel.app</strong></li>
          <li>Go to <strong style="color:#a78bfa;">Dashboard \u2192 My Tickets</strong></li>
          <li>Show the <strong style="color:#a78bfa;">QR Code</strong> at the venue entrance</li>
        </ol>
      </div>

      <p style="color:#888;font-size:12px;text-align:center;margin:0;">
        \u26A0\uFE0F This ticket is non-transferable and non-refundable. Each ticket can only be used once.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#0f0f23;padding:20px 24px;border-radius:0 0 16px 16px;border:1px solid #7c3aed22;border-top:none;text-align:center;">
      <p style="color:#666;font-size:12px;margin:0;">
        \xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} PULSE Events. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ENV.resendApiKey}`
      },
      body: JSON.stringify({
        from: "PULSE Events <onboarding@resend.dev>",
        to: [data.recipientEmail],
        subject: `\u{1F39F}\uFE0F Your Ticket for ${data.eventName} \u2014 ${data.ticketId}`,
        html: htmlContent
      })
    });
    if (!response.ok) {
      const errText = await response.text();
      console.error("[Email] Failed to send:", errText);
      return false;
    }
    console.log(`[Email] Ticket sent to ${data.recipientEmail} for ticket ${data.ticketId}`);
    return true;
  } catch (error) {
    console.error("[Email] Error sending ticket email:", error);
    return false;
  }
}
async function sendAllTicketEmails(params) {
  let sentCount = 0;
  for (const participant of params.participants) {
    const success = await sendTicketEmail({
      recipientEmail: participant.email,
      recipientName: participant.fullName,
      eventName: params.eventName,
      eventDate: params.eventDate,
      eventVenue: params.eventVenue,
      ticketId: participant.ticketId,
      bookingId: params.bookingId,
      ticketCategory: params.ticketCategory,
      qrCode: participant.qrCode
    });
    if (success) sentCount++;
  }
  return sentCount;
}
var init_email = __esm({
  "server/_core/email.ts"() {
    "use strict";
    init_env();
  }
});

// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// server/_core/oauth.ts
init_const();
init_db();

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// server/_core/oauth.ts
init_sdk();
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app3) {
  app3.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: (/* @__PURE__ */ new Date()).toISOString()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/_core/storageProxy.ts
init_env();
function registerStorageProxy(app3) {
  app3.get("/manus-storage/*", async (req, res) => {
    const key = req.params[0];
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }
    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/"
      );
      forgeUrl.searchParams.set("path", key);
      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` }
      });
      if (!forgeResp.ok) {
        const body = await forgeResp.text().catch(() => "");
        console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }
      const { url } = await forgeResp.json();
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }
      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch (err) {
      console.error("[StorageProxy] failed:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}

// server/routers.ts
init_const();

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
init_env();
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
init_const();
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
init_db();
import { z as z2 } from "zod";
import { nanoid } from "nanoid";
import { TRPCError as TRPCError3 } from "@trpc/server";
var ADMIN_EMAILS = ["durgasravan21@gmail.com", "challagollasridevi@gmail.com"];
var adminProcedure2 = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError3({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    }),
    register: publicProcedure.input(z2.object({
      name: z2.string().min(2),
      email: z2.string().email(),
      phone: z2.string().min(10),
      password: z2.string().min(6)
    })).mutation(async ({ input }) => {
      const existingUser = await getUserByEmail(input.email);
      if (existingUser) throw new Error("Email already registered");
      const bcrypt = await import("bcryptjs");
      const passwordHash = await bcrypt.hash(input.password, 10);
      const otpCode = Math.floor(1e5 + Math.random() * 9e5).toString();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1e3).toISOString();
      const openId = `local_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      const role = ADMIN_EMAILS.includes(input.email) ? "admin" : "user";
      await insertUser({
        openId,
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash,
        otpCode,
        otpExpiresAt,
        isVerified: false,
        loginMethod: "local",
        role,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        lastSignedIn: (/* @__PURE__ */ new Date()).toISOString()
      });
      console.log(`

=== \u{1F510} OTP FOR ${input.email}: ${otpCode} ===

`);
      try {
        const fs2 = await import("fs");
        const path2 = await import("path");
        fs2.writeFileSync(path2.join(process.cwd(), "temp_otp.txt"), `OTP for ${input.email}: ${otpCode}
`);
      } catch (e) {
        console.error("Failed to write temp_otp.txt", e);
      }
      return { success: true, email: input.email };
    }),
    verifyOtp: publicProcedure.input(z2.object({
      email: z2.string().email(),
      otp: z2.string().length(6)
    })).mutation(async ({ ctx, input }) => {
      const user = await getUserByEmail(input.email);
      if (!user) throw new Error("User not found");
      if (user.isVerified) throw new Error("User is already verified");
      if (user.otpCode !== input.otp) throw new Error("Invalid OTP");
      if (!user.otpExpiresAt || new Date(user.otpExpiresAt) < /* @__PURE__ */ new Date()) {
        throw new Error("OTP has expired");
      }
      await updateUser(user.id, { isVerified: true, otpCode: null, otpExpiresAt: null });
      const { sdk: sdk2 } = await Promise.resolve().then(() => (init_sdk(), sdk_exports));
      const token = await sdk2.createSessionToken(user.openId, { name: user.name || "User" });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: 1e3 * 60 * 60 * 24 * 30
      });
      return { success: true };
    }),
    login: publicProcedure.input(z2.object({
      email: z2.string().email(),
      password: z2.string()
    })).mutation(async ({ ctx, input }) => {
      let user = await getUserByEmail(input.email);
      if (!user && input.email === "testuser@pulse.com" && input.password === "testpassword123") {
        const bcrypt2 = await import("bcryptjs");
        const passwordHash = await bcrypt2.hash(input.password, 10);
        const openId = `local_test_${Date.now()}`;
        const now = (/* @__PURE__ */ new Date()).toISOString();
        await insertUser({
          openId,
          name: "Test User",
          email: input.email,
          phone: "+919999999999",
          passwordHash,
          isVerified: true,
          loginMethod: "local",
          role: "user",
          createdAt: now,
          updatedAt: now,
          lastSignedIn: now
        });
        user = await getUserByEmail(input.email);
      }
      if (!user || !user.passwordHash) {
        throw new Error("Invalid email or password");
      }
      const bcrypt = await import("bcryptjs");
      const isValid = await bcrypt.compare(input.password, user.passwordHash);
      if (!isValid) {
        throw new Error("Invalid email or password");
      }
      if (!user.isVerified) {
        throw new Error("Please verify your email first");
      }
      const { sdk: sdk2 } = await Promise.resolve().then(() => (init_sdk(), sdk_exports));
      const token = await sdk2.createSessionToken(user.openId, { name: user.name || "User" });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: 1e3 * 60 * 60 * 24 * 30
      });
      return { success: true, role: user.role };
    }),
    // Firebase Login (Google Sign-In)
    firebaseLogin: publicProcedure.input(z2.object({
      idToken: z2.string()
    })).mutation(async ({ ctx, input }) => {
      const { auth: auth2 } = await Promise.resolve().then(() => (init_firebaseAdmin(), firebaseAdmin_exports));
      try {
        const decodedToken = await auth2.verifyIdToken(input.idToken);
        const email = decodedToken.email;
        const name = decodedToken.name || "User";
        const openId = decodedToken.uid;
        if (!email) throw new Error("Email not found in Firebase token");
        let user = await getUserByEmail(email);
        if (!user) {
          const role = ADMIN_EMAILS.includes(email) ? "admin" : "user";
          await insertUser({
            openId,
            email,
            name,
            role,
            isVerified: true,
            loginMethod: "google",
            createdAt: (/* @__PURE__ */ new Date()).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
            lastSignedIn: (/* @__PURE__ */ new Date()).toISOString()
          });
          user = await getUserByEmail(email);
        } else {
          await updateUser(user.id, { lastSignedIn: (/* @__PURE__ */ new Date()).toISOString() });
        }
        if (!user) {
          throw new Error("Failed to create or retrieve user");
        }
        const { sdk: sdk2 } = await Promise.resolve().then(() => (init_sdk(), sdk_exports));
        const token = await sdk2.createSessionToken(user.openId, { name: user.name || "User" });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, {
          ...cookieOptions,
          maxAge: 1e3 * 60 * 60 * 24 * 30
        });
        return { success: true, role: user.role };
      } catch (error) {
        console.error("Firebase Auth Error:", error);
        throw new TRPCError3({ code: "UNAUTHORIZED", message: "Authentication failed: " + (error.message || error) });
      }
    })
  }),
  // User routes
  users: router({
    list: adminProcedure2.query(async () => {
      return getAllUsers();
    }),
    updateProfile: protectedProcedure.input(z2.object({
      name: z2.string().optional(),
      email: z2.string().email().optional(),
      phone: z2.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const updateData = {};
      if (input.name !== void 0) updateData.name = input.name;
      if (input.email !== void 0) updateData.email = input.email;
      if (input.phone !== void 0) updateData.phone = input.phone;
      if (Object.keys(updateData).length === 0) return { success: true };
      await updateUser(ctx.user.id, updateData);
      return { success: true };
    })
  }),
  // Event routes
  events: router({
    list: publicProcedure.query(async () => {
      return getPublishedEvents();
    }),
    getById: publicProcedure.input(z2.number()).query(async ({ input }) => {
      const event = await getEventById(input);
      if (!event) {
        throw new TRPCError3({ code: "NOT_FOUND", message: "Event not found" });
      }
      return event;
    }),
    search: publicProcedure.input(z2.object({
      query: z2.string().optional(),
      genre: z2.string().optional()
    })).query(async ({ input }) => {
      return searchEvents(input.query || "", input.genre);
    }),
    adminList: adminProcedure2.query(async ({ ctx }) => {
      return getEventsByAdmin(ctx.user.id);
    }),
    create: adminProcedure2.input(z2.object({
      name: z2.string().min(1),
      description: z2.string().optional(),
      venue: z2.string().min(1),
      city: z2.string().optional(),
      date: z2.date(),
      startTime: z2.string().optional(),
      endTime: z2.string().optional(),
      capacity: z2.number().int().positive(),
      genre: z2.string().optional(),
      highlights: z2.string().optional(),
      bannerImage: z2.string().optional(),
      galleryImages: z2.string().optional(),
      paymentScannerImage: z2.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const result = await insertEvent({
        ...input,
        adminId: ctx.user.id,
        date: input.date.toISOString(),
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { id: result.id };
    }),
    update: adminProcedure2.input(z2.object({
      id: z2.number(),
      name: z2.string().optional(),
      description: z2.string().optional(),
      venue: z2.string().optional(),
      city: z2.string().optional(),
      date: z2.date().optional(),
      startTime: z2.string().optional(),
      endTime: z2.string().optional(),
      capacity: z2.number().int().positive().optional(),
      genre: z2.string().optional(),
      highlights: z2.string().optional(),
      status: z2.enum(["draft", "published", "archived"]).optional(),
      bannerImage: z2.string().optional(),
      galleryImages: z2.string().optional(),
      paymentScannerImage: z2.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const event = await getEventById(input.id);
      if (!event) throw new TRPCError3({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN" });
      const { id, date, ...updateData } = input;
      const finalUpdateData = { ...updateData, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
      if (date) {
        finalUpdateData.date = date.toISOString();
      }
      await updateEvent(id, finalUpdateData);
      return { success: true };
    }),
    delete: adminProcedure2.input(z2.number()).mutation(async ({ ctx, input }) => {
      const event = await getEventById(input);
      if (!event) throw new TRPCError3({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN" });
      await deleteEvent(input);
      return { success: true };
    }),
    generateContent: adminProcedure2.input(z2.object({
      eventId: z2.number(),
      eventName: z2.string(),
      eventType: z2.string(),
      eventDescription: z2.string()
    })).mutation(async ({ ctx, input }) => {
      const event = await getEventById(input.eventId);
      if (!event) throw new TRPCError3({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN" });
      const name = input.eventName;
      const type = input.eventType || "event";
      const desc = input.eventDescription || `An amazing ${type} experience`;
      const venue = event.venue || "the venue";
      const city = event.city || "";
      const dateStr = event.date ? new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "soon";
      const generatedContent = {
        summary: `Get ready for ${name} \u2014 the most exciting ${type} event${city ? ` in ${city}` : ""}! ${desc}. Join us on ${dateStr} at ${venue} for an unforgettable experience that you won't want to miss.`,
        highlights: [
          `\u{1F3B5} Experience the best of ${type} with top-tier performances and entertainment`,
          `\u{1F4CD} Premium venue at ${venue}${city ? `, ${city}` : ""} with world-class facilities`,
          `\u{1F39F}\uFE0F Multiple ticket categories to suit every budget \u2014 grab yours before they sell out!`,
          `\u{1F4F8} Create memories that last a lifetime with photo opportunities and exclusive moments`
        ],
        socialMedia: `\u{1F525} ${name} is HERE! \u{1F525}

${desc}

\u{1F4C5} ${dateStr}
\u{1F4CD} ${venue}${city ? `, ${city}` : ""}

\u{1F39F}\uFE0F Tickets available now \u2014 limited seats!

#${name.replace(/\s+/g, "")} #${type.replace(/\s+/g, "")} #LiveEvent #BookNow`,
        seoDescription: `${name} \u2014 ${desc}. Join us on ${dateStr} at ${venue}${city ? `, ${city}` : ""}. Book your tickets now for the ultimate ${type} experience. Limited availability!`
      };
      await updateEvent(input.eventId, {
        aiGeneratedContent: JSON.stringify(generatedContent)
      });
      return generatedContent;
    })
  }),
  // Ticket category routes
  ticketCategories: router({
    getByEvent: publicProcedure.input(z2.number()).query(async ({ input }) => {
      return getEventTicketCategories(input);
    }),
    create: adminProcedure2.input(z2.object({
      eventId: z2.number(),
      name: z2.string(),
      description: z2.string().optional(),
      price: z2.number().positive(),
      quantity: z2.number().int().positive(),
      saleStartDate: z2.date().optional(),
      saleEndDate: z2.date().optional()
    })).mutation(async ({ ctx, input }) => {
      const event = await getEventById(input.eventId);
      if (!event) throw new TRPCError3({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN" });
      const result = await insertTicketCategory({
        eventId: input.eventId,
        name: input.name,
        description: input.description || null,
        price: input.price.toString(),
        quantity: input.quantity,
        capacity: input.quantity,
        quantitySold: 0,
        saleStartDate: input.saleStartDate ? input.saleStartDate.toISOString() : null,
        saleEndDate: input.saleEndDate ? input.saleEndDate.toISOString() : null,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { id: result.id };
    }),
    update: adminProcedure2.input(z2.object({
      id: z2.number(),
      name: z2.string().optional(),
      description: z2.string().optional(),
      price: z2.number().positive().optional(),
      quantity: z2.number().int().positive().optional(),
      saleStartDate: z2.date().optional(),
      saleEndDate: z2.date().optional()
    })).mutation(async ({ input }) => {
      const { id, price, ...rest } = input;
      const finalData = { ...rest, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
      if (price !== void 0) finalData.price = price.toString();
      await updateTicketCategory(id, finalData);
      return { success: true };
    }),
    delete: adminProcedure2.input(z2.number()).mutation(async ({ input }) => {
      await deleteTicketCategory(input);
      return { success: true };
    })
  }),
  // Booking routes
  bookings: router({
    myBookings: protectedProcedure.query(async ({ ctx }) => {
      return getUserBookings(ctx.user.id);
    }),
    create: protectedProcedure.input(z2.object({
      eventId: z2.number(),
      ticketCategoryId: z2.number(),
      quantity: z2.number().int().min(1).max(6),
      participants: z2.array(z2.object({
        fullName: z2.string(),
        email: z2.string().email(),
        phone: z2.string(),
        registrationId: z2.string().regex(/^(122|123|124|125|126|127)/, "Registration ID must start with 122, 123, 124, 125, 126, or 127"),
        stream: z2.string().min(1, "Stream is required")
      })).min(1),
      promoCode: z2.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const event = await getEventById(input.eventId);
      if (!event) throw new TRPCError3({ code: "NOT_FOUND", message: "Event not found" });
      const category = await getTicketCategoryById(input.ticketCategoryId);
      if (!category) throw new TRPCError3({ code: "NOT_FOUND", message: "Ticket category not found" });
      if (category.eventId !== input.eventId)
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Invalid ticket category for event" });
      if ((category.quantity || 0) - (category.quantitySold || 0) < input.quantity)
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Not enough tickets available" });
      const bookingId = `BK-${nanoid(12)}`;
      let basePrice = parseFloat(category.price?.toString() || "0") * input.quantity;
      let discountApplied = 0;
      let finalPrice = basePrice;
      let appliedPromoId = null;
      if (input.promoCode) {
        const promo = await getPromoCodeByCode(input.promoCode);
        if (promo) {
          const hasMaxUses = promo.max_uses !== null && promo.max_uses !== void 0;
          if (!hasMaxUses || promo.uses < promo.max_uses) {
            discountApplied = Math.round(basePrice * promo.discount_percentage / 100);
            finalPrice = basePrice - discountApplied;
            appliedPromoId = promo.id;
          } else {
            throw new TRPCError3({ code: "BAD_REQUEST", message: "Promo code limit reached" });
          }
        } else {
          throw new TRPCError3({ code: "BAD_REQUEST", message: "Invalid promo code" });
        }
      }
      const totalPrice = finalPrice.toString();
      const bookingResult = await insertBooking({
        bookingId,
        userId: ctx.user.id,
        eventId: input.eventId,
        ticketCategoryId: input.ticketCategoryId,
        quantity: input.quantity,
        totalPrice,
        status: "pending",
        paymentStatus: "pending",
        promoCodeId: appliedPromoId || null,
        discountAmount: discountApplied.toString(),
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      const bookingDbId = bookingResult.id;
      for (let i = 0; i < input.participants.length; i++) {
        const participant = input.participants[i];
        const participantResult = await insertParticipant({
          bookingId: bookingDbId,
          fullName: participant.fullName,
          email: participant.email,
          phone: participant.phone,
          registrationId: participant.registrationId || null,
          stream: participant.stream || null,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      await updateTicketCategory(input.ticketCategoryId, {
        quantitySold: (category.quantitySold || 0) + input.quantity
      });
      if (appliedPromoId) {
        await incrementPromoCodeUsage(appliedPromoId);
      }
      return {
        bookingId,
        bookingDbId,
        totalPrice
      };
    }),
    submitPaymentScreenshot: protectedProcedure.input(z2.object({
      bookingId: z2.string(),
      screenshotData: z2.string()
    })).mutation(async ({ ctx, input }) => {
      const booking = await getBookingByBookingId(input.bookingId);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND", message: "Booking not found" });
      if (booking.userId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN", message: "Not authorized" });
      await updateBooking(booking.id, {
        paymentScreenshot: input.screenshotData,
        paymentStatus: "pending_verification",
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { success: true };
    }),
    getPendingBookings: adminProcedure2.query(async ({ ctx }) => {
      const events = await getEventsByAdmin(ctx.user.id);
      let pending = [];
      for (const event of events) {
        const bookings = await getEventBookings(event.id);
        const pendingForEvent = bookings.filter((b) => b.status === "pending_verification");
        pending.push(...pendingForEvent.map((b) => ({ ...b, eventName: event.name })));
      }
      return pending.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }),
    approveBooking: adminProcedure2.input(z2.object({
      bookingId: z2.string()
    })).mutation(async ({ input }) => {
      const booking = await getBookingByBookingId(input.bookingId);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND", message: "Booking not found" });
      await updateBooking(booking.id, {
        status: "confirmed",
        paymentStatus: "completed",
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      const participantsList = await getBookingParticipants(booking.id);
      const ticketsList = [];
      for (const p of participantsList) {
        const ticketId = `TK-${nanoid(12)}`;
        const qrData = JSON.stringify({
          ticketId,
          bookingId: booking.bookingId,
          eventId: booking.eventId,
          participantId: p.id
        });
        const ticketResult = await insertTicket({
          ticketId,
          bookingId: booking.id,
          participantId: p.id,
          eventId: booking.eventId,
          qrCode: qrData,
          status: "valid",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
        ticketsList.push({ ...ticketResult, qrCode: qrData, ticketId });
      }
      try {
        const { sendAllTicketEmails: sendAllTicketEmails2 } = await Promise.resolve().then(() => (init_email(), email_exports));
        const event = await getEventById(booking.eventId);
        const category = booking.ticketCategoryId ? await getTicketCategoryById(booking.ticketCategoryId) : null;
        if (event && ticketsList.length > 0 && participantsList.length > 0) {
          const participantsWithTickets = participantsList.map((p, i) => ({
            fullName: p.fullName || p.name || "Attendee",
            email: p.email,
            ticketId: ticketsList[i]?.ticketId || `TK-unknown`,
            qrCode: ticketsList[i]?.qrCode || ""
          }));
          sendAllTicketEmails2({
            bookingId: booking.bookingId,
            eventName: event.name,
            eventDate: event.date,
            eventVenue: event.venue,
            ticketCategory: category?.name || "Standard",
            participants: participantsWithTickets
          }).catch(console.error);
        }
      } catch (emailError) {
        console.error("[Email] Error in email sending:", emailError);
      }
      return { success: true };
    }),
    rejectBooking: adminProcedure2.input(z2.object({
      bookingId: z2.string()
    })).mutation(async ({ input }) => {
      const booking = await getBookingByBookingId(input.bookingId);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND", message: "Booking not found" });
      await updateBooking(booking.id, {
        status: "cancelled",
        paymentStatus: "rejected",
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { success: true };
    }),
    adminList: adminProcedure2.input(z2.object({ eventId: z2.number().optional() }).optional()).query(async ({ input }) => {
      if (input?.eventId) {
        return getEventBookings(input.eventId);
      }
      return [];
    }),
    adminExportBookings: adminProcedure2.input(z2.object({ eventId: z2.number() })).query(async ({ input }) => {
      const bookings = await getEventBookings(input.eventId);
      const exportData = [];
      for (const booking of bookings) {
        const participants = await getBookingParticipants(booking.id);
        for (const p of participants) {
          exportData.push({
            BookingID: booking.bookingId,
            Status: booking.status,
            BookingDate: new Date(booking.createdAt).toLocaleDateString(),
            TotalPrice: booking.totalPrice,
            FullName: p.fullName,
            Email: p.email,
            Phone: p.phone,
            RegistrationID: p.registrationId || "",
            Stream: p.stream || ""
          });
        }
      }
      return exportData;
    }),
    getById: protectedProcedure.input(z2.number()).query(async ({ ctx, input }) => {
      const booking = await getBookingById(input);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND" });
      if (booking.userId !== ctx.user.id && ctx.user.role !== "admin")
        throw new TRPCError3({ code: "FORBIDDEN" });
      return booking;
    }),
    uploadPaymentScreenshot: publicProcedure.input(z2.object({
      bookingId: z2.string(),
      screenshotUrl: z2.string()
    })).mutation(async ({ input }) => {
      const booking = await getBookingByBookingId(input.bookingId);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND", message: "Booking not found" });
      await updateBooking(booking.id, {
        paymentScreenshot: input.screenshotUrl,
        status: "pending_verification",
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { success: true };
    }),
    getByBookingId: publicProcedure.input(z2.string()).query(async ({ input }) => {
      const booking = await getBookingByBookingId(input);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND" });
      const event = await getEventById(booking.eventId);
      const ticketsList = await getBookingTickets(booking.id);
      const participantsList = await getBookingParticipants(booking.id);
      const category = booking.ticketCategoryId ? await getTicketCategoryById(booking.ticketCategoryId) : null;
      return {
        ...booking,
        event,
        tickets: ticketsList,
        participants: participantsList,
        category
      };
    }),
    updateStatus: adminProcedure2.input(z2.object({
      bookingId: z2.number(),
      status: z2.enum(["pending", "confirmed", "cancelled", "refunded"])
    })).mutation(async ({ input }) => {
      await updateBooking(input.bookingId, { status: input.status });
      return { success: true };
    })
  }),
  // Ticket routes
  tickets: router({
    myTickets: protectedProcedure.query(async ({ ctx }) => {
      const bookings = await getUserBookings(ctx.user.id);
      const allTickets = [];
      for (const booking of bookings) {
        if (booking.status === "confirmed") {
          const tickets = await getBookingTickets(booking.id);
          allTickets.push(...tickets);
        }
      }
      return allTickets;
    }),
    getById: publicProcedure.input(z2.string()).query(async ({ input }) => {
      const ticket = await getTicketByTicketId(input);
      if (!ticket) throw new TRPCError3({ code: "NOT_FOUND" });
      return ticket;
    }),
    markAsUsed: adminProcedure2.input(z2.object({
      ticketId: z2.string(),
      scannerName: z2.string()
    })).mutation(async ({ input }) => {
      const ticket = await getTicketByTicketId(input.ticketId);
      if (!ticket) throw new TRPCError3({ code: "NOT_FOUND" });
      if (ticket.status === "used")
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Ticket already used" });
      await updateTicket(ticket.id, {
        status: "used",
        usedAt: (/* @__PURE__ */ new Date()).toISOString(),
        usedBy: input.scannerName
      });
      await insertScan({
        ticketId: ticket.id,
        eventId: ticket.eventId,
        scannedAt: (/* @__PURE__ */ new Date()).toISOString(),
        scannedBy: input.scannerName,
        status: "valid",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { success: true };
    }),
    getTodayScans: adminProcedure2.query(async ({ ctx }) => {
      const allEvents = await getEventsByAdmin(ctx.user.id);
      let allScans = [];
      const today = /* @__PURE__ */ new Date();
      today.setHours(0, 0, 0, 0);
      for (const event of allEvents) {
        const eventScans = await getEventScans(event.id);
        const todayScans = eventScans.filter((s) => new Date(s.scannedAt) >= today);
        for (const scan of todayScans) {
          const ticket = await getTicketById(scan.ticketId);
          let participantName = "Unknown";
          if (ticket && ticket.bookingId) {
            const participants = await getBookingParticipants(ticket.bookingId);
            const p = participants.find((p2) => p2.id === ticket.participantId);
            if (p) participantName = p.fullName || p.email || "Unknown";
          }
          allScans.push({
            ...scan,
            ticketCode: ticket?.ticketId || "Unknown",
            participantName,
            eventName: event.name
          });
        }
      }
      return allScans.sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());
    })
  }),
  // Payment routes
  payments: router({
    myPayments: protectedProcedure.query(async ({ ctx }) => {
      return getUserPayments(ctx.user.id);
    }),
    create: protectedProcedure.input(z2.object({
      bookingId: z2.number(),
      amount: z2.number().positive(),
      paymentMethod: z2.string()
    })).mutation(async ({ ctx, input }) => {
      const booking = await getBookingById(input.bookingId);
      if (!booking) throw new TRPCError3({ code: "NOT_FOUND" });
      if (booking.userId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN" });
      const result = await insertPayment({
        bookingId: input.bookingId,
        userId: ctx.user.id,
        amount: input.amount.toString(),
        provider: "mock",
        status: "completed",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      await updateBooking(input.bookingId, {
        paymentStatus: "completed",
        status: "confirmed"
      });
      return { paymentId: result.id };
    })
  }),
  // Analytics routes
  analytics: router({
    getEventStats: adminProcedure2.input(z2.number()).query(async ({ ctx, input }) => {
      const event = await getEventById(input);
      if (!event) throw new TRPCError3({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError3({ code: "FORBIDDEN" });
      const bookings = await getEventBookings(input);
      const scans = await getEventScans(input);
      const totalRevenue = bookings.reduce((sum, b) => sum + parseFloat(b.totalPrice?.toString() || "0"), 0);
      const totalTicketsSold = bookings.reduce((sum, b) => sum + (b.quantity || 0), 0);
      const totalCheckIns = scans.length;
      return {
        totalRevenue,
        totalTicketsSold,
        totalCheckIns,
        totalBookings: bookings.length,
        bookingsByStatus: {
          confirmed: bookings.filter((b) => b.status === "confirmed").length,
          pending: bookings.filter((b) => b.status === "pending").length,
          cancelled: bookings.filter((b) => b.status === "cancelled").length
        }
      };
    }),
    getOverallStats: adminProcedure2.query(async ({ ctx }) => {
      const allEvents = await getEventsByAdmin(ctx.user.id);
      let totalRevenue = 0;
      let totalTicketsSold = 0;
      let totalCheckIns = 0;
      let totalBookingsCount = 0;
      for (const event of allEvents) {
        const eventBookings = await getEventBookings(event.id);
        const eventScans = await getEventScans(event.id);
        const confirmedBookings = eventBookings.filter((b) => b.status === "confirmed" || b.paymentStatus === "completed");
        totalRevenue += confirmedBookings.reduce((sum, b) => sum + parseFloat(b.totalPrice?.toString() || "0"), 0);
        totalTicketsSold += confirmedBookings.reduce((sum, b) => sum + (b.quantity || 0), 0);
        totalCheckIns += eventScans.length;
        totalBookingsCount += confirmedBookings.length;
      }
      return {
        totalEvents: allEvents.length,
        totalRevenue,
        totalTicketsSold,
        totalCheckIns,
        totalBookings: totalBookingsCount
      };
    })
  }),
  promoCodes: router({
    getAll: adminProcedure2.query(async () => {
      return getAllPromoCodes();
    }),
    create: adminProcedure2.input(z2.object({
      code: z2.string().min(3),
      discount_percentage: z2.number().min(1).max(100),
      max_uses: z2.number().nullable().optional()
    })).mutation(async ({ input }) => {
      return insertPromoCode({
        ...input,
        uses: 0,
        created_at: (/* @__PURE__ */ new Date()).toISOString()
      });
    }),
    validate: protectedProcedure.input(z2.object({ code: z2.string() })).mutation(async ({ input }) => {
      const promo = await getPromoCodeByCode(input.code);
      if (!promo) throw new TRPCError3({ code: "NOT_FOUND", message: "Invalid promo code" });
      const hasMaxUses = promo.max_uses !== null && promo.max_uses !== void 0;
      if (hasMaxUses && promo.uses >= promo.max_uses) {
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Promo code limit reached" });
      }
      return promo;
    })
  })
});

// server/_core/context.ts
init_sdk();
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs from "fs";
import { nanoid as nanoid2 } from "nanoid";
import path from "path";
async function setupVite(app3, server) {
  const viteMod = "vite";
  const { createServer: createViteServer } = await import(viteMod);
  const viteConfigMod = "../../vite.config";
  const { default: viteConfig } = await import(viteConfigMod);
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app3.use(vite.middlewares);
  app3.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid2()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app3) {
  const distPath = process.env.NODE_ENV === "development" ? path.resolve(import.meta.dirname, "../..", "dist", "public") : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app3.use(express.static(distPath));
  app3.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

// server/_core/index.ts
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3e3) {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}
var app2 = express2();
app2.use(express2.json({ limit: "50mb" }));
app2.use(express2.urlencoded({ limit: "50mb", extended: true }));
registerStorageProxy(app2);
registerOAuthRoutes(app2);
app2.use(
  ["/api/trpc", "/trpc", "/index.js/trpc"],
  createExpressMiddleware({
    router: appRouter,
    createContext
  })
);
async function startServer() {
  const server = createServer(app2);
  if (process.env.NODE_ENV === "development") {
    await setupVite(app2, server);
    const preferredPort = parseInt(process.env.PORT || "3000");
    const port = await findAvailablePort(preferredPort);
    if (port !== preferredPort) {
      console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
    }
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}/`);
    });
  } else {
    serveStatic(app2);
  }
}
if (process.env.NODE_ENV === "development") {
  startServer().catch(console.error);
}
var index_default = app2;
export {
  index_default as default
};
