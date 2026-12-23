# WebP batch results

Sharp encoded 59 source paths into 155 WebP files, including 96 smaller variants. 58 full-size versions saved at least 10%.

| Full-resolution comparison | Bytes |
|---|---:|
| JPG and PNG sources | 9,131,335 |
| All full-size WebP candidates | 2,247,596 |
| Selected versions including unchanged originals | 2,247,581 |
| Potential savings per complete set | 6,883,754 (75.4%) |

Counting each distinct source only once yields 52 images, from 7,092,836 to 2,044,239 bytes. The 15 images referenced by the app alone went from 1,672,683 to 818,256 bytes (51.1% smaller at full size).

Originals were retained. No disk space was reclaimed by deleting originals. The WebP set including responsive variants occupies 5,401,490 bytes. Of these, 68 app files use 2,667,868 bytes. Offline candidates are under optimized-images.

Rows compare the same intrinsic width and height. Savings are against JPG/PNG sources, not earlier AVIF derivatives. Duplicate source paths count separately. Negative percentages mean the candidate grew. The saved-bytes column applies the 10% cutoff. Smaller variants qualify independently.

WebP quality 82, effort 6. Transparent images and logos use lossless encoding. Source links and WebP sizes open the respective files. Rebuild this report with npm run optimize-images.

| Source file | Original bytes | WebP bytes | Reduction | Saved bytes | Quality | Full-size decision |
|---|---:|---:|---:|---:|---|---|
| [Footer.png](Footer.png) | 1,828,836 | [72,294](optimized-images/Footer.png/2172.webp) | 96.0% | 1,756,542 | 82 | Offline asset |
| [public/images/avatar_amit.jpg](public/images/avatar_amit.jpg) | 2,334 | [1,528](optimized-images/public/images/avatar_amit.jpg/96.webp) | 34.5% | 806 | 82 | Offline asset |
| [public/images/avatar_karan.jpg](public/images/avatar_karan.jpg) | 1,675 | [774](optimized-images/public/images/avatar_karan.jpg/96.webp) | 53.8% | 901 | 82 | Offline asset |
| [public/images/avatar_rohan.jpg](public/images/avatar_rohan.jpg) | 2,290 | [1,424](optimized-images/public/images/avatar_rohan.jpg/96.webp) | 37.8% | 866 | 82 | Offline asset |
| [public/images/bonus-guide-1.jpg](public/images/bonus-guide-1.jpg) | 107,130 | [60,952](public/assets/photos/bonus-guide-1-1280.25c3f2354ace.webp) | 43.1% | 46,178 | 82 | App asset |
| [public/images/bonus-guide-2.jpg](public/images/bonus-guide-2.jpg) | 99,412 | [55,618](public/assets/photos/bonus-guide-2-1280.8e5eceaf8559.webp) | 44.1% | 43,794 | 82 | App asset |
| [public/images/bonus-guides-showcase.jpg](public/images/bonus-guides-showcase.jpg) | 141,549 | [84,288](optimized-images/public/images/bonus-guides-showcase.jpg/1280.webp) | 40.5% | 57,261 | 82 | Offline asset |
| [public/images/book_isolated.jpg](public/images/book_isolated.jpg) | 35,481 | [27,648](public/assets/photos/book_isolated-400.26c54d6d2065.webp) | 22.1% | 7,833 | 82 | App asset |
| [public/images/book_mockup_table.jpg](public/images/book_mockup_table.jpg) | 268,467 | [55,110](optimized-images/public/images/book_mockup_table.jpg/1024.webp) | 79.5% | 213,357 | 82 | Offline asset |
| [public/images/book_open_preview.jpg](public/images/book_open_preview.jpg) | 274,482 | [68,730](optimized-images/public/images/book_open_preview.jpg/1024.webp) | 75.0% | 205,752 | 82 | Offline asset |
| [public/images/confidence-formula.jpg](public/images/confidence-formula.jpg) | 113,539 | [84,010](optimized-images/public/images/confidence-formula.jpg/1024.webp) | 26.0% | 29,529 | 82 | Offline asset |
| [public/images/familiar_thinking_man.jpg](public/images/familiar_thinking_man.jpg) | 36,089 | [17,144](public/assets/photos/familiar_thinking_man-1024.0a42b9517271.webp) | 52.5% | 18,945 | 82 | App asset |
| [public/images/footer.png](public/images/footer.png) | 1,828,836 | [72,294](optimized-images/public/images/footer.png/2172.webp) | 96.0% | 1,756,542 | 82 | Offline asset |
| [public/images/full_reference_page.jpg](public/images/full_reference_page.jpg) | 366,989 | [102,876](optimized-images/public/images/full_reference_page.jpg/682.webp) | 72.0% | 264,113 | 82 | Offline asset |
| [public/images/hero_person_cliff_original.jpg](public/images/hero_person_cliff_original.jpg) | 217,426 | [49,966](optimized-images/public/images/hero_person_cliff_original.jpg/1024.webp) | 77.0% | 167,460 | 82 | Offline asset |
| [public/images/hero_person_cliff.jpg](public/images/hero_person_cliff.jpg) | 87,920 | [49,766](optimized-images/public/images/hero_person_cliff.jpg/1024.webp) | 43.4% | 38,154 | 82 | Offline asset |
| [public/images/hero_social_freedom_journey.jpg](public/images/hero_social_freedom_journey.jpg) | 87,920 | [49,766](optimized-images/public/images/hero_social_freedom_journey.jpg/1024.webp) | 43.4% | 38,154 | 82 | Offline asset |
| [public/images/hero-conversation-sketch.jpg](public/images/hero-conversation-sketch.jpg) | 560,682 | [100,674](public/assets/photos/hero-conversation-sketch-1344.e69d24250713.webp) | 82.0% | 460,008 | 82 | App asset |
| [public/images/preview_30day_challenge.jpg](public/images/preview_30day_challenge.jpg) | 20,619 | [16,326](optimized-images/public/images/preview_30day_challenge.jpg/276.webp) | 20.8% | 4,293 | 82 | Offline asset |
| [public/images/preview_confidence_formula.jpg](public/images/preview_confidence_formula.jpg) | 21,513 | [17,366](optimized-images/public/images/preview_confidence_formula.jpg/287.webp) | 19.3% | 4,147 | 82 | Offline asset |
| [public/images/preview_frameworks.jpg](public/images/preview_frameworks.jpg) | 13,194 | [10,698](optimized-images/public/images/preview_frameworks.jpg/194.webp) | 18.9% | 2,496 | 82 | Offline asset |
| [public/images/reader-chat-1.jpg](public/images/reader-chat-1.jpg) | 134,164 | [92,000](public/assets/photos/reader-chat-1-1280.6014028182ff.webp) | 31.4% | 42,164 | 82 | App asset |
| [public/images/reader-chat-2.jpg](public/images/reader-chat-2.jpg) | 109,520 | [73,942](public/assets/photos/reader-chat-2-1169.172c66d52951.webp) | 32.5% | 35,578 | 82 | App asset |
| [public/images/reader-chat-3.jpg](public/images/reader-chat-3.jpg) | 127,398 | [90,646](public/assets/photos/reader-chat-3-1169.3c5959adb702.webp) | 28.8% | 36,752 | 82 | App asset |
| [public/images/sneak_1.jpg](public/images/sneak_1.jpg) | 6,390 | [4,622](optimized-images/public/images/sneak_1.jpg/231.webp) | 27.7% | 1,768 | 82 | Offline asset |
| [public/images/sneak_2.jpg](public/images/sneak_2.jpg) | 4,167 | [2,480](optimized-images/public/images/sneak_2.jpg/225.webp) | 40.5% | 1,687 | 82 | Offline asset |
| [public/images/sneak_3.jpg](public/images/sneak_3.jpg) | 3,621 | [1,986](optimized-images/public/images/sneak_3.jpg/225.webp) | 45.2% | 1,635 | 82 | Offline asset |
| [public/images/sneak_4.jpg](public/images/sneak_4.jpg) | 3,383 | [1,888](optimized-images/public/images/sneak_4.jpg/225.webp) | 44.2% | 1,495 | 82 | Offline asset |
| [public/images/sneak_art_1.jpg](public/images/sneak_art_1.jpg) | 12,159 | [8,316](optimized-images/public/images/sneak_art_1.jpg/480.webp) | 31.6% | 3,843 | 82 | Offline asset |
| [public/images/sneak_art_2.jpg](public/images/sneak_art_2.jpg) | 20,845 | [16,804](optimized-images/public/images/sneak_art_2.jpg/480.webp) | 19.4% | 4,041 | 82 | Offline asset |
| [public/images/sneak_art_3.jpg](public/images/sneak_art_3.jpg) | 14,299 | [10,332](optimized-images/public/images/sneak_art_3.jpg/480.webp) | 27.7% | 3,967 | 82 | Offline asset |
| [public/images/sneak_art_4.jpg](public/images/sneak_art_4.jpg) | 15,429 | [10,720](optimized-images/public/images/sneak_art_4.jpg/480.webp) | 30.5% | 4,709 | 82 | Offline asset |
| [public/images/sneak_peek_1.jpg](public/images/sneak_peek_1.jpg) | 261,170 | [58,562](optimized-images/public/images/sneak_peek_1.jpg/576.webp) | 77.6% | 202,608 | 82 | Offline asset |
| [public/images/social_freedom_freer_you.jpg](public/images/social_freedom_freer_you.jpg) | 28,409 | [16,538](optimized-images/public/images/social_freedom_freer_you.jpg/597.webp) | 41.8% | 11,871 | 82 | Offline asset |
| [public/images/social-freedom-benefits.jpg](public/images/social-freedom-benefits.jpg) | 135,690 | [95,596](public/assets/photos/social-freedom-benefits-1280.773b74d7d0a6.webp) | 29.5% | 40,094 | 82 | App asset |
| [public/images/start-social-freedom.jpg](public/images/start-social-freedom.jpg) | 205,374 | [122,754](public/assets/photos/start-social-freedom-1280.5af3bb4e2a09.webp) | 40.2% | 82,620 | 82 | App asset |
| [public/images/testimonial_avatar_1.jpg](public/images/testimonial_avatar_1.jpg) | 11,593 | [9,802](optimized-images/public/images/testimonial_avatar_1.jpg/256.webp) | 15.4% | 1,791 | 82 | Offline asset |
| [public/images/testimonial_avatar_2.jpg](public/images/testimonial_avatar_2.jpg) | 10,175 | [7,810](optimized-images/public/images/testimonial_avatar_2.jpg/256.webp) | 23.2% | 2,365 | 82 | Offline asset |
| [public/images/testimonial_avatar_3.jpg](public/images/testimonial_avatar_3.jpg) | 6,991 | [4,042](optimized-images/public/images/testimonial_avatar_3.jpg/256.webp) | 42.2% | 2,949 | 82 | Offline asset |
| [public/images/who_afresh_custom.jpg](public/images/who_afresh_custom.jpg) | 32,374 | [22,010](public/assets/photos/who_afresh_custom-469.489deea9646a.webp) | 32.0% | 10,364 | 82 | App asset |
| [public/images/who_afresh_sq.jpg](public/images/who_afresh_sq.jpg) | 32,374 | [22,010](optimized-images/public/images/who_afresh_sq.jpg/469.webp) | 32.0% | 10,364 | 82 | Offline asset |
| [public/images/who_afresh.jpg](public/images/who_afresh.jpg) | 46,863 | [31,468](optimized-images/public/images/who_afresh.jpg/500.webp) | 32.9% | 15,395 | 82 | Offline asset |
| [public/images/who_introverts_custom.jpg](public/images/who_introverts_custom.jpg) | 24,119 | [15,980](public/assets/photos/who_introverts_custom-464.5d26a0e96cac.webp) | 33.7% | 8,139 | 82 | App asset |
| [public/images/who_introverts_sq.jpg](public/images/who_introverts_sq.jpg) | 24,119 | [15,980](optimized-images/public/images/who_introverts_sq.jpg/464.webp) | 33.7% | 8,139 | 82 | Offline asset |
| [public/images/who_introverts.jpg](public/images/who_introverts.jpg) | 270,867 | [55,548](optimized-images/public/images/who_introverts.jpg/1024.webp) | 79.5% | 215,319 | 82 | Offline asset |
| [public/images/who_professionals_custom.jpg](public/images/who_professionals_custom.jpg) | 26,992 | [18,082](public/assets/photos/who_professionals_custom-471.15f14364a645.webp) | 33.0% | 8,910 | 82 | App asset |
| [public/images/who_professionals_sq.jpg](public/images/who_professionals_sq.jpg) | 26,992 | [18,082](optimized-images/public/images/who_professionals_sq.jpg/471.webp) | 33.0% | 8,910 | 82 | Offline asset |
| [public/images/who_professionals.jpg](public/images/who_professionals.jpg) | 299,069 | [61,970](optimized-images/public/images/who_professionals.jpg/1024.webp) | 79.3% | 237,099 | 82 | Offline asset |
| [public/images/who_should_read_ref.jpg](public/images/who_should_read_ref.jpg) | 363,484 | [79,172](optimized-images/public/images/who_should_read_ref.jpg/959.webp) | 78.2% | 284,312 | 82 | Offline asset |
| [public/images/who_students_custom.jpg](public/images/who_students_custom.jpg) | 27,755 | [18,616](public/assets/photos/who_students_custom-452.bd8f00cbe3db.webp) | 32.9% | 9,139 | 82 | App asset |
| [public/images/who_students_sq.jpg](public/images/who_students_sq.jpg) | 27,755 | [18,616](optimized-images/public/images/who_students_sq.jpg/452.webp) | 32.9% | 9,139 | 82 | Offline asset |
| [public/images/who_students.jpg](public/images/who_students.jpg) | 306,475 | [66,750](optimized-images/public/images/who_students.jpg/1024.webp) | 78.2% | 239,725 | 82 | Offline asset |
| [public/logo-dark-bg.png](public/logo-dark-bg.png) | 74,030 | [41,682](optimized-images/public/logo-dark-bg.png/1013.webp) | 43.7% | 32,348 | Lossless | Offline asset |
| [public/logo-trans-dark.png](public/logo-trans-dark.png) | 78,151 | [31,426](optimized-images/public/logo-trans-dark.png/1013.webp) | 59.8% | 46,725 | Lossless | Offline asset |
| [public/logo-trans-light.png](public/logo-trans-light.png) | 62,614 | [25,044](optimized-images/public/logo-trans-light.png/1013.webp) | 60.0% | 37,570 | Lossless | Offline asset |
| [public/logo.png](public/logo.png) | 146,079 | [50,808](optimized-images/public/logo.png/1024.webp) | 65.2% | 95,271 | Lossless | Offline asset |
| [public/mentico-badge-logo.png](public/mentico-badge-logo.png) | 10,503 | [6,594](public/assets/photos/mentico-badge-logo-183.bcf8f1a42b26.webp) | 37.2% | 3,909 | Lossless | App asset |
| [public/mentico-demo-logo.png](public/mentico-demo-logo.png) | 10,503 | [6,594](optimized-images/public/mentico-demo-logo.png/183.webp) | 37.2% | 3,909 | Lossless | Offline asset |
| [src/assets/hero.png](src/assets/hero.png) | 13,057 | [13,072](optimized-images/src/assets/hero.png/343.webp) | -0.1% | 0 | Lossless | Keep original |

## Exclusions

SVGs, existing WebPs, generated output, dependencies and private folders are outside the scan. Icons, metadata assets and animated images are excluded.

- public/favicon-32x32.png
- public/favicon-64x64.png
- public/favicon-m.png
- public/logo-square.png
