# Dataset Analysis - Twiggy Genie AI

## Overview
The Twiggy dataset contains multi-city restaurant catalogs, itemized menus with strict dietary tagging (Veg, Jain, Egg, Non-Veg), allergen profiling (dairy, nuts, peanuts, shellfish), and user preference profiles.

## Validation & Integrity Checks
- All menu items are validated for positive pricing and valid allergen arrays.
- Geolocation coordinates are verified for accurate ETA calculation using the Haversine formula.
- Dietary flags are cross-referenced to prevent allergen cross-contamination and budget overruns.
