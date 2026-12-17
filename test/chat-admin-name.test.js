import test from "node:test";
import assert from "node:assert/strict";
import {
  isBlockedAdminName,
  normalizeNameForAdminCheck,
} from "../supabase/functions/polytrack-chat/adminName.ts";

test("admin and The Admin are blocked in any capitalization or spacing", () => {
  const blocked = [
    "admin",
    "ADMIN",
    "Admin",
    "The Admin",
    "the admin",
    "THEADMIN",
    "the_admin",
    "t h e a d m i n",
    "a.d.m.i.n",
    "admin!",
    "The-Admin",
    "The Admin!",
    "!admin",
    "The Admin+",
  ];
  for (const name of blocked) {
    assert.equal(isBlockedAdminName(name), true, name);
  }
});

test("look-alike letters and symbols still count as admin", () => {
  const blocked = [
    "4dm1n",
    "@dm1n",
    "adm!n",
    "adm|n",
    "admln",
    "th3@dm1n",
    "adrnin",
    "aclm1n",
    "аdmin", // Cyrillic а
    "Αdmin", // Greek Alpha
    "Ａｄｍｉｎ", // fullwidth
    "admin123",
    "iamadmin",
    "Admin_YT",
  ];
  for (const name of blocked) {
    assert.equal(isBlockedAdminName(name), true, name);
  }
});

test("ordinary names are not treated as admin", () => {
  const allowed = ["Racer", "Racer_123", "badminton", "the racer", "moderator", "Sawyer", "Min"];
  for (const name of allowed) {
    assert.equal(isBlockedAdminName(name), false, name);
  }
  assert.equal(normalizeNameForAdminCheck("  The Admin. "), "theadmin");
});
