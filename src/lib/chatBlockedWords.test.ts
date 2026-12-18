import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildBlockedWordPattern,
  censorChatText,
  censorWithPattern,
  hasBlockedChatWord,
  hasBlockedWord,
  parseBlockedWordList,
} from "./chatBlockedWords";

test("parses one word per line and skips comments and blanks", () => {
  assert.deepEqual(parseBlockedWordList("# note\n\nFoo\nbar # trailing\nfoo\n"), ["foo", "bar"]);
});

test("deletes the whole text when a blocked word matches", () => {
  const pattern = buildBlockedWordPattern(["nigga", "niggers"]);
  assert.equal(censorWithPattern("hey nigga what", pattern), "");
  assert.equal(censorWithPattern("NIGGERS.", pattern), "");
  assert.equal(censorWithPattern("n1gg@ ok", pattern), "");
  assert.equal(censorWithPattern("niiiigga", pattern), "");
  assert.equal(censorWithPattern("n.i.g.g.a", pattern), "");
});

test("detects blocked words with repeats, lookalikes and separators", () => {
  const pattern = buildBlockedWordPattern(["nigga", "niggers"]);
  for (const text of ["nigga", "NIGGERS.", "n1gg@", "niiiigga", "n.i.g.g.a"]) {
    assert.equal(hasBlockedWord(text, pattern), true, text);
  }
  assert.equal(hasBlockedWord("snigger", pattern), false);
});

test("leaves ordinary words alone", () => {
  for (const text of ["snigger", "Niger and Nigeria", "night", "digger", "bigger"]) {
    assert.equal(censorChatText(text), text);
  }
});

test("a custom list deletes the whole text on a whole-word match only", () => {
  const pattern = buildBlockedWordPattern(["darn"]);
  assert.equal(censorWithPattern("darn it", pattern), "");
  assert.equal(censorWithPattern("darnit", pattern), "darnit");
});

test("the list file exists at the repository root", () => {
  const file = path.resolve(process.cwd(), "chatblockedwordlist.txt");
  const source = fs.readFileSync(file, "utf8");
  assert.ok(source.includes("sawyer"));
  assert.equal(hasBlockedChatWord("hey sawyer"), true);
  assert.equal(censorChatText("hey sawyer"), "");
  assert.equal(hasBlockedChatWord("hey racer"), false);
});

test("the /0311/ code skips the blocked check and is hidden from the text", () => {
  assert.equal(hasBlockedChatWord("hey sawyer /0311/"), false);
  assert.equal(censorChatText("hey sawyer /0311/ hello"), "hey sawyer hello");
  assert.equal(censorChatText("hello /0311/ world"), "hello world");
  assert.equal(hasBlockedChatWord("hey sawyer 0311"), true);
  assert.equal(censorChatText("hey sawyer 0311"), "");
});
