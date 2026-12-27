/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as anilist from "../anilist.js";
import type * as groups from "../groups.js";
import type * as helpers from "../helpers.js";
import type * as list_transfer from "../list_transfer.js";
import type * as lists from "../lists.js";
import type * as shared_enums from "../shared/enums.js";
import type * as users from "../users.js";
import type * as validators_list_item from "../validators/list_item.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  anilist: typeof anilist;
  groups: typeof groups;
  helpers: typeof helpers;
  list_transfer: typeof list_transfer;
  lists: typeof lists;
  "shared/enums": typeof shared_enums;
  users: typeof users;
  "validators/list_item": typeof validators_list_item;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
