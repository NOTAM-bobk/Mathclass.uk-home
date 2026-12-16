import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildBlockedWordPattern,
  censorChatText,
  censorWithPattern,
  maskWord,
  parseBlockedWordList,
} from "./chatBlockedWords";

test("parses one word per line and skips comments and blanks", () => {
  assert.deepEqual(parseBlockedWordList("# note\n\nFoo\nbar # trailing\nfoo\n"), ["foo", "bar"]);
});

test("keeps the first and last letter and stars the rest", () => {
  assert.equal(maskWord("nigga"), "n***a");
  assert.equal(maskWord("ab"), "ab");
});

test("masks blocked words with repeats, lookalikes and separators", () => {
  const pattern = buildBlockedWordPattern(["nigga", "niggers"]);
  assert.equal(censorWithPattern("hey nigga what", pattern), "hey n***a what");
  assert.equal(censorWithPattern("NIGGERS.", pattern), "N*****S.");
  assert.equal(censorWithPattern("n1gg@ ok", pattern), "n***@ ok");
  assert.equal(censorWithPattern("niiiigga", pattern), "n******a");
  assert.equal(censorWithPattern("n.i.g.g.a", pattern), "n*******a");
});

test("leaves ordinary words alone", () => {
  for (const text of ["snigger", "Niger and Nigeria", "night", "digger", "bigger"]) {
    assert.equal(censorChatText(text), text);
  }
});

test("a custom list masks only whole words", () => {
  const pattern = buildBlockedWordPattern(["darn"]);
  assert.equal(censorWithPattern("darn it, darnit", pattern), "d**n it, darnit");
});

test("the list file exists at the repository root", () => {
  const file = path.resolve(process.cwd(), "chatblockedwordlist.txt");
  const source = fs.readFileSync(file, "utf8");
  assert.ok(source.includes("sawyer"));
  assert.equal(censorChatText("hey sawyer"), "hey s****r");
});
