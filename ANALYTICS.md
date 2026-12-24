# Mentico GA4 verification

The React app loads `GTM-NBZMQQ7L` asynchronously after the visitor allows Google Analytics. The published container already includes `G-MXRLLT5220`. Keep a single loader and destination. Adding a second GA4 configuration, Firebase Analytics startup or page-view tag can double count visits.

Google runs in an empty same-origin frame at `/assets/measurement-v1.html`. Its automatic listeners do not observe the checkout form, private download links or React Router history. Custom scripts can still access the parent document, so review any new container tags. As an extra precaution, turn off automatic history page views in the GA4 stream. The app supplies page views and safe route metadata explicitly. See [Google's page-view guide](https://developers.google.com/analytics/devguides/collection/ga4/views).

## Verify with Tag Assistant

1. Use a preview with the matching frontend and verification API, or the deployed site at `https://mentico.co.in/`. Install the **Google Tag Assistant Chrome extension** and give it access to the site. [Google requires the extension to debug iframe tags](https://support.google.com/tagassistant/answer/10039345?hl=en). Use a clean browser profile and dummy data. Never paste a private download link into Tag Assistant.
2. In Chrome DevTools, open Network and enable Preserve log. Before opting in or after declining, confirm the site makes no requests for the Google container or GA4 collection. Other services, including Clarity and Vercel Analytics, are separate.
3. Open [Tag Assistant](https://tagassistant.google.com/), add the site URL and click **Connect**. Choose **Allow** on the site, using **Google Analytics settings** in the footer if necessary. Retry the connection if the tag was blocked while consent was pending. Select the measurement frame and check the destination is `G-MXRLLT5220`. Analytics storage should be granted and advertising consent should remain denied.
4. Check the events below. Count events sent to the destination, since several events can share a network request. Inspect `g/collect` in Network as a second check. The frame URL should never be counted as a page.
5. Decline in the footer, navigate and reload. Confirm that Google measurement stops and stays off.

| Interaction | Expected GA4 result |
| --- | --- |
| Open Home, navigate to the course page, then use Back | One `page_view` per visit, including the return home. No extra view for an anchor or query change. |
| Click Get The Course | One `get_the_course_click` with `cta_location=hero`. |
| Choose a plan card or change a plan radio | One `select_item` with item ID `pdf` or `pdf_mentor` per choice. |
| Submit a valid checkout | One `begin_checkout` with the selected item, INR and rupee value. |
| Cancel Razorpay, fail verification or visit the library directly | No `purchase`. |
| Complete a verified payment | One `purchase` with a stable transaction ID, currency INR and the server-confirmed amount in rupees. Refreshing the library or retrying confirmation must not repeat it. |

For payment checks, use Razorpay test mode on a preview and a separate test analytics destination, or intercept collection requests locally. Test purchases sent to the production stream can affect revenue reports. Check that no names, contact details, tokens, payment IDs, signatures, URL queries or fragments appear in the Google event payloads.

## Coverage and limits

Run `npm test`, `npm run build` and `npm run lint` after changes. Repeat the browser checks whenever the Google container is republished.

Purchase tracking runs in the browser after the server confirms capture. Declined consent, blocked scripts, closing the tab before confirmation or webhook-only fulfillment can leave an order out of GA4. Use Razorpay for financial reconciliation. Browser storage and Web Locks suppress retries where available. The same order always has the same GA4 transaction ID across devices.
