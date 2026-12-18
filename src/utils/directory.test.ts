import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocalBusinessJsonLd,
  buildSlugId,
  buildSocialPostTemplate,
  computeListingRating,
  filterListings,
  validateListingInput,
  validateReviewInput,
} from './directory';
import { SEED_LISTINGS } from '../data/seedListings';
import { ListingFormInput } from '../types/directory';

test('validateListingInput accepts complete education listing and rejects missing classLevel', () => {
  const validInput: ListingFormInput = {
    name: 'دی ایجوکیٹرز اسکول',
    englishName: 'The Educators School Pindi Bhattian',
    primaryCategory: 'education',
    subCategory: 'نجی اسکول',
    area: 'کالج روڈ',
    addressDetail: 'کالج روڈ، نزد گرلز کالج، پنڈی بھٹیاں',
    phone: '0300-1234567',
    hours: 'صبح 8:00 تا دوپہر 1:30',
    specialty: 'انگلش میڈیم تعلیم، کمپیوٹر لیب',
    classLevel: 'پلے گروپ تا میٹرک',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pindi+Bhattian',
    seasonalOffer: 'داخلے جاری ہیں',
  };

  assert.equal(validateListingInput(validInput).valid, true);

  const missingLevel = validateListingInput({ ...validInput, classLevel: '' });
  assert.equal(missingLevel.valid, false);
  assert.ok(missingLevel.errors.classLevel);
});

test('validateListingInput enforces single primary category and valid phone/mapsUrl', () => {
  const badInput: ListingFormInput = {
    name: 'A',
    englishName: '',
    primaryCategory: '',
    subCategory: '',
    area: '',
    addressDetail: 'ab',
    phone: 'abc',
    hours: '',
    specialty: '',
    classLevel: '',
    mapsUrl: 'https://evil-site.example.com/map',
    seasonalOffer: '',
  };

  const res = validateListingInput(badInput);
  assert.equal(res.valid, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.englishName);
  assert.ok(res.errors.primaryCategory);
  assert.ok(res.errors.area);
  assert.ok(res.errors.phone);
  assert.ok(res.errors.mapsUrl);
});

test('filterListings filters by primaryCategory, area, seasonal offers, and bilingual query', () => {
  const eduOnly = filterListings(SEED_LISTINGS, {
    category: 'education',
    area: 'all',
    subCategory: 'all',
    searchQuery: '',
    onlyOffers: false,
  });
  assert.ok(eduOnly.length >= 3);
  assert.ok(eduOnly.every((item) => item.primaryCategory === 'education'));

  const mainBazaar = filterListings(SEED_LISTINGS, {
    category: 'all',
    area: 'مین بازار',
    subCategory: 'all',
    searchQuery: '',
    onlyOffers: false,
  });
  assert.ok(mainBazaar.length >= 2);
  assert.ok(mainBazaar.every((item) => item.area === 'مین بازار'));

  const offersOnly = filterListings(SEED_LISTINGS, {
    category: 'all',
    area: 'all',
    subCategory: 'all',
    searchQuery: '',
    onlyOffers: true,
  });
  assert.ok(offersOnly.every((item) => Boolean(item.seasonalOffer)));

  const englishSearch = filterListings(SEED_LISTINGS, {
    category: 'all',
    area: 'all',
    subCategory: 'all',
    searchQuery: 'THQ Hospital',
    onlyOffers: false,
  });
  assert.equal(englishSearch.length, 1);
  assert.equal(englishSearch[0].id, 'srv-thq-hospital');
});

test('computeListingRating and buildLocalBusinessJsonLd produce valid Schema.org output', () => {
  const reviews = [
    { id: '1', listingId: 'x', authorUid: 'u1', authorName: 'احمد', rating: 5, comment: 'بہترین', createdAtLabel: 'آج' },
    { id: '2', listingId: 'x', authorUid: 'u2', authorName: 'بلال', rating: 4, comment: 'اچھا', createdAtLabel: 'آج' },
  ];
  const rating = computeListingRating(reviews);
  assert.equal(rating.average, 4.5);
  assert.equal(rating.count, 2);

  const schema = buildLocalBusinessJsonLd(SEED_LISTINGS[0], reviews);
  assert.equal(schema['@type'], 'EducationalOrganization');
  assert.ok(JSON.stringify(schema).includes('Pindi Bhattian'));
  assert.ok(JSON.stringify(schema).includes('پنڈی بھٹیاں'));
});

test('validateReviewInput, buildSlugId, and buildSocialPostTemplate behave deterministically', () => {
  assert.equal(validateReviewInput('علی', 5, 'بہت عمدہ سروس').valid, true);
  assert.equal(validateReviewInput('', 6, 'x').valid, false);

  const slug = buildSlugId('Al Madina Bakers');
  assert.match(slug, /^[a-zA-Z0-9_\-]+$/);

  const post = buildSocialPostTemplate('پنڈی بھٹیاں کے ٹاپ 5 بازار', SEED_LISTINGS.slice(0, 3));
  assert.ok(post.includes('#PindiBhattian'));
  assert.ok(post.includes('#پنڈی_بھٹیاں'));
});
