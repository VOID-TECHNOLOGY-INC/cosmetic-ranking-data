export interface AmazonProduct {
    asin?: string;
    title?: string;
    url?: string;
    imageUrl?: string;
    price?: {
        amount?: number;
        currency?: string;
        displayAmount?: string;
    };
    rating?: number;
    reviewCount?: number;
}
export interface AmazonSearchResponse {
    searchResult?: {
        items?: AmazonItem[];
        totalResultCount?: number;
    };
    errors?: AmazonError[];
}
export interface AmazonItem {
    asin: string;
    detailPageURL?: string;
    images?: {
        primary?: {
            large?: {
                url?: string;
                height?: number;
                width?: number;
            };
            medium?: {
                url?: string;
                height?: number;
                width?: number;
            };
        };
    };
    itemInfo?: {
        title?: {
            displayValue?: string;
        };
    };
    offers?: {
        listings?: Array<{
            price?: {
                amount?: number;
                currency?: string;
                displayAmount?: string;
            };
        }>;
    };
    customerReviews?: {
        count?: number;
        starRating?: {
            value?: number;
        };
    };
}
export interface AmazonError {
    code?: string;
    message?: string;
}
export interface PAAPIRequestBody {
    Keywords: string;
    SearchIndex?: string;
    Marketplace: string;
    PartnerTag: string;
    PartnerType: string;
    Resources?: string[];
    ItemCount?: number;
}
//# sourceMappingURL=Amazon.d.ts.map