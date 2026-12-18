import {
  DirectoryListing,
  FilterCriteria,
  ListingFormInput,
  ListingReview,
  PrimaryCategory,
  ValidationResult,
} from '../types/directory';

export const CATEGORY_LABELS: Record<PrimaryCategory, { ur: string; en: string }> = {
  education: { ur: 'تعلیم', en: 'Education' },
  shops: { ur: 'مشہور دکانیں و بازار', en: 'Popular Shops' },
  services: { ur: 'ضروری خدمات', en: 'Essential Services' },
};

export function validateListingInput(input: ListingFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  const name = input.name.trim();
  const englishName = input.englishName.trim();
  const subCategory = input.subCategory.trim();
  const area = input.area.trim();
  const addressDetail = input.addressDetail.trim();
  const phone = input.phone.trim();
  const hours = input.hours.trim();
  const specialty = input.specialty.trim();
  const mapsUrl = input.mapsUrl.trim();

  if (name.length < 2 || name.length > 120) {
    errors.name = 'ادارے یا دکان کا نام کم از کم 2 حروف پر مشتمل ہونا ضروری ہے۔';
  }

  if (englishName.length < 2 || englishName.length > 120) {
    errors.englishName = 'انگریزی نام (SEO کے لیے) درج کریں، مثلاً Al-Madina Bakers۔';
  }

  if (
    input.primaryCategory !== 'education' &&
    input.primaryCategory !== 'shops' &&
    input.primaryCategory !== 'services'
  ) {
    errors.primaryCategory = 'براہِ کرم صرف ایک بنیادی کیٹیگری منتخب کریں۔';
  }

  if (subCategory.length < 2 || subCategory.length > 60) {
    errors.subCategory = 'ذیلی قسم (مثلاً اسکول، کالج، کپڑا، میڈیکل اسٹور) منتخب کریں۔';
  }

  if (area.length < 2 || area.length > 80) {
    errors.area = 'محلہ، چوک یا روڈ کا نام لازمی درج کریں۔';
  }

  if (addressDetail.length < 4 || addressDetail.length > 240) {
    errors.addressDetail = 'مکمل پتہ یا قریبی مشہور نشان درج کریں۔';
  }

  if (!/^[0-9+\-\s()]{5,30}$/.test(phone)) {
    errors.phone = 'درست فون یا موبائل نمبر درج کریں (مثلاً 0300-1234567)۔';
  }

  if (hours.length < 3 || hours.length > 80) {
    errors.hours = 'کھلنے اور بند ہونے کے اوقات درج کریں۔';
  }

  if (specialty.length < 2 || specialty.length > 300) {
    errors.specialty = 'خاص اشیاء، خدمات یا تعلیمی تفصیل درج کریں۔';
  }

  if (input.primaryCategory === 'education' && input.classLevel.trim().length < 2) {
    errors.classLevel = 'تعلیمی اداروں کے لیے کلاس یا ڈگری لیول لکھنا ضروری ہے۔';
  }

  if (mapsUrl && !/^https?:\/\/(www\.)?(google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(mapsUrl)) {
    errors.mapsUrl = 'درست گوگل میپس لنک درج کریں (https://maps.app.goo.gl/... یا https://www.google.com/maps/...)۔';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateReviewInput(authorName: string, rating: number, comment: string): ValidationResult {
  const errors: Record<string, string> = {};
  if (authorName.trim().length < 2 || authorName.trim().length > 80) {
    errors.authorName = 'اپنا نام درج کریں (کم از کم 2 حروف)۔';
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    errors.rating = '1 سے 5 کے درمیان ریٹنگ منتخب کریں۔';
  }
  if (comment.trim().length < 3 || comment.trim().length > 500) {
    errors.comment = 'اپنی رائے کم از کم 3 حروف میں تحریر کریں۔';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterListings(listings: DirectoryListing[], criteria: FilterCriteria): DirectoryListing[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return listings.filter((item) => {
    if (criteria.category !== 'all' && item.primaryCategory !== criteria.category) {
      return false;
    }

    if (criteria.area && criteria.area !== 'all' && item.area !== criteria.area) {
      return false;
    }

    if (criteria.subCategory && criteria.subCategory !== 'all' && item.subCategory !== criteria.subCategory) {
      return false;
    }

    if (criteria.onlyOffers && (!item.seasonalOffer || item.seasonalOffer.trim().length === 0)) {
      return false;
    }

    if (query.length > 0) {
      const haystack = [
        item.name,
        item.englishName,
        item.subCategory,
        item.area,
        item.addressDetail,
        item.specialty,
        item.classLevel ?? '',
        item.seasonalOffer ?? '',
        'pindi bhattian',
        'پنڈی بھٹیاں',
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

export function computeListingRating(reviews: ListingReview[]): { average: number; count: number } {
  if (reviews.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}

export function buildSlugId(name: string): string {
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const stamp = Date.now().toString(36);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${ascii || 'pb-listing'}-${stamp}-${suffix}`;
}

export function buildLocalBusinessJsonLd(
  listing: DirectoryListing,
  reviews: ListingReview[]
): Record<string, unknown> {
  const ratingStats = computeListingRating(reviews);
  const schemaType =
    listing.primaryCategory === 'education'
      ? 'EducationalOrganization'
      : listing.primaryCategory === 'services'
        ? listing.subCategory.includes('ہسپتال')
          ? 'Hospital'
          : listing.subCategory.includes('بینک')
            ? 'BankOrCreditUnion'
            : 'CivicStructure'
        : 'LocalBusiness';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: `${listing.name} | ${listing.englishName}`,
    alternateName: listing.englishName,
    description: `${listing.specialty} — ${listing.area}، پنڈی بھٹیاں (Pindi Bhattian)`,
    telephone: listing.phone,
    openingHours: listing.hours,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${listing.addressDetail} (${listing.area})`,
      addressLocality: 'Pindi Bhattian',
      addressRegion: 'Punjab',
      addressCountry: 'PK',
    },
    areaServed: ['Pindi Bhattian', 'پنڈی بھٹیاں', listing.area],
    keywords: `Pindi Bhattian, پنڈی بھٹیاں, ${listing.subCategory}, ${listing.area}`,
  };

  if (listing.mapsUrl) {
    schema.hasMap = listing.mapsUrl;
  }

  if (ratingStats.count > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: ratingStats.average,
      reviewCount: ratingStats.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

export function buildSocialPostTemplate(
  title: string,
  items: DirectoryListing[]
): string {
  const topFive = items.slice(0, 5);
  const lines = topFive.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (${item.area})\n   رابطہ: ${item.phone} | اوقات: ${item.hours}`
  );

  return [
    `📌 ${title} — پنڈی بھٹیاں گائیڈ (Pindi Bhattian)`,
    '',
    ...lines,
    '',
    '📍 مزید تصدیق شدہ دکانیں، اسکول اور ضروری خدمات دیکھنے یا اپنا کاروبار مفت شامل کرنے کے لیے پنڈی بھٹیاں گائیڈ وزٹ کریں!',
    '#PindiBhattian #پنڈی_بھٹیاں #LocalGuide #MainBazaar',
  ].join('\n');
}
