export type PrimaryCategory = 'education' | 'shops' | 'services';

export interface DirectoryListing {
  id: string;
  name: string;
  englishName: string;
  primaryCategory: PrimaryCategory;
  subCategory: string;
  area: string;
  addressDetail: string;
  phone: string;
  hours: string;
  specialty: string;
  classLevel?: string;
  mapsUrl?: string;
  seasonalOffer?: string;
  isFeatured: boolean;
  verified: boolean;
  ownerUid: string;
  source?: 'seed' | 'firestore' | 'local';
}

export interface ListingReview {
  id: string;
  listingId: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAtLabel: string;
}

export interface ListingFormInput {
  name: string;
  englishName: string;
  primaryCategory: PrimaryCategory | '';
  subCategory: string;
  area: string;
  addressDetail: string;
  phone: string;
  hours: string;
  specialty: string;
  classLevel: string;
  mapsUrl: string;
  seasonalOffer: string;
}

export interface FilterCriteria {
  category: PrimaryCategory | 'all';
  area: string;
  subCategory: string;
  searchQuery: string;
  onlyOffers: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface PromotionTask {
  id: string;
  dayRange: string;
  week: number;
  pillar: string;
  title: string;
  description: string;
}
