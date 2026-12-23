# Data Dictionary - Twiggy Genie AI

## 1. Restaurant Schema
- `id` (String): Unique restaurant identifier (e.g. `rest_1`).
- `name` (String): Restaurant trading name.
- `city` (String): Operating city (Hyderabad, Chennai).
- `cuisine` (String): Cuisine classifications.
- `rating` (Number): Average user rating (1.0 - 5.0).
- `deliveryTimeMinutes` (Number): Base delivery duration.
- `isOpen` (Boolean): Operating status.
- `lat` / `lng` (Number): Geolocation coordinates for distance-based ETA calculation.
- `menu` (Array): List of menu items.

## 2. Menu Item Schema
- `id` (String): Unique item identifier (e.g. `item_1`).
- `name` (String): Dish name.
- `price` (Number): Price in INR (₹).
- `isVeg` (Boolean): Vegetarian flag.
- `isJain` (Boolean): Jain-compliant flag (root-vegetable free).
- `isEgg` (Boolean): Eggetarian flag.
- `calories` (Number): Caloric content.
- `allergens` (Array of Strings): Allergen tags (e.g. `dairy`, `nuts`, `egg`).
- `spiceLevel` (String): Spice intensity (`none`, `mild`, `medium`, `spicy`, `high`).
- `prepTimeMinutes` (Number): Preparation time.
- `isAvailable` (Boolean): Availability status.

## 3. User Profile Schema
- `userId` (String): Unique user identifier.
- `name` (String): User full name.
- `city` (String): Default search city.
- `address` (String): Delivery address.
- `lat` / `lng` (Number): User location coordinates.
- `diet` (String): Dietary preference (`veg`, `jain`, `eggetarian`, `non-veg`).
- `allergens` (Array of Strings): Excluded allergens.
- `budget` (Number): Maximum item budget constraint in INR.
