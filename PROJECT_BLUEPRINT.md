# Wedding Marketplace Blueprint

## Product Vision

Build a wedding commerce platform for Indian couples where the bride and groom can shop by event, discover vendors, and request custom designs in one place.

## Core User Journeys

### Couple shopping

- Browse bride, groom, and couple-focused categories
- Filter by event such as engagement, sangeet, wedding, and reception
- Save products to a shared wishlist
- Add products to cart and place orders

### Custom design requests

- Upload inspiration images
- Add budget, color, event, and sizing notes
- Send the request to vendors
- Receive quotes, timelines, and design responses

### Service booking

- Explore decorators, makeup artists, photographers, and wedding venues
- Compare packages and request callbacks or quotes

## MVP Scope

### Phase 1

- Authentication
- Product catalog
- Product detail page
- Cart and checkout
- Orders
- Basic admin management

### Phase 2

- Vendor registration
- Vendor dashboard
- Custom design request flow
- Wedding event filters
- Shared couple wishlist
- Reviews and ratings

### Phase 3

- Live chat
- Vendor quotation inbox
- AI recommendations
- Budget planner
- Location-aware discovery

## Suggested Backend Modules

### `catalog`

- Products
- Event-aware categories
- Bride / groom / couple segmentation
- Product filters and discovery metadata

### `accounts`

- User profile
- Couple profile
- Saved addresses
- Shared wishlist ownership

### `vendors`

- Vendor profile
- Vendor services
- Business verification
- Package pricing

### `orders`

- Cart
- Cart items
- Orders
- Order items
- Payment status

### `custom_requests`

- Inspiration uploads
- Budget and timeline preferences
- Vendor quotations
- Approval / rejection status

## Current Foundation

This repo now starts with a catalog API that is already moving in the right direction:

- Bride / groom / couple audience support
- Event-based catalog metadata
- Category-based filtering
- Product vs service listings
- Customizable product flag

That gives the frontend enough structure to grow into a real marketplace instead of staying a static storefront.

## Recommended Build Order

1. Finish auth and user profiles
2. Add cart, checkout, and order models
3. Create vendor profiles and service listings
4. Add custom design requests and quotation flow
5. Add shared wishlist and couple dashboard
