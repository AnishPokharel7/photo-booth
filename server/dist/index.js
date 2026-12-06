"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSupabaseBrowserClient = exports.createSupabaseServerClient = exports.getSupabaseAdmin = exports.env = exports.startServer = exports.app = void 0;
var app_1 = require("./app");
Object.defineProperty(exports, "app", { enumerable: true, get: function () { return __importDefault(app_1).default; } });
var server_1 = require("./server");
Object.defineProperty(exports, "startServer", { enumerable: true, get: function () { return server_1.startServer; } });
var env_1 = require("./config/env");
Object.defineProperty(exports, "env", { enumerable: true, get: function () { return env_1.env; } });
var supabase_1 = require("./config/supabase");
Object.defineProperty(exports, "getSupabaseAdmin", { enumerable: true, get: function () { return supabase_1.getSupabaseAdmin; } });
var supabase_2 = require("./config/supabase");
Object.defineProperty(exports, "createSupabaseServerClient", { enumerable: true, get: function () { return supabase_2.createSupabaseServerClient; } });
var supabase_3 = require("./config/supabase");
Object.defineProperty(exports, "createSupabaseBrowserClient", { enumerable: true, get: function () { return supabase_3.createSupabaseBrowserClient; } });
//# sourceMappingURL=index.js.map