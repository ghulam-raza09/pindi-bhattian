import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');

test('Firestore rules enforce default-deny catch-all and rules_version 2', () => {
  assert.match(rules, /rules_version = '2';/);
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});

test('Firestore rules enforce Eight Pillars checks across all collections', () => {
  assert.match(rules, /function isValidId\(id\)/);
  assert.match(rules, /function isValidListing\(data\)/);
  assert.match(rules, /function isValidReview\(data, expectedListingId\)/);
  assert.match(rules, /function isValidPromotionProgress\(data, expectedUserId\)/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/listings\/\$\(listingId\)\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly/);
});
