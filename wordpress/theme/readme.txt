=== NYMO Rehabilitation ===

The NYMO Rehabilitation website as a WordPress theme.

== Install ==

1. Appearance > Themes > Add New Theme > Upload Theme: choose nymo-rehabilitation-theme.zip,
   Install Now, then Activate. Do not rename the zip or the folder inside it.
2. Settings > Permalinks: choose "Post name" and save.
3. Settings > General: set "Book a Demo enquiries go to" (empty = the administration email).
4. Settings > Reading: untick "Discourage search engines" when the site is ready to go live.

The whole site, at its usual addresses (/pricing/, /book-a-demo/ ...), now comes from this theme.
WordPress posts, pages and page builders are not shown on the front end. wp-admin is unchanged.

== Book a Demo ==

Each request is emailed and also kept under Enquiries in wp-admin. If emails do not arrive,
check the hosting's email settings or install an SMTP plugin; the enquiries are still saved.

== Sales sheet ==

Each request is also sent to the sales sheet through a webhook (Settings > General > Sales sheet
webhook). If that fails, the saved enquiry and the email say so. Keep the address private.

== Phone and email codes ==

The form checks that the phone number and email address are written correctly. It then emails a
code to prove the address is real: this is on from the start, so send yourself a test request.
Codes to phones (text, WhatsApp or phone call) need a Twilio account: Settings > NYMO verification.

== Changing the site ==

Page text, photos and layout live in the NYMO Rehabilitation Next.js project. Change them there,
run `npm run build:wp`, and upload the new zip (Appearance > Themes > Add New Theme >
Upload Theme > Replace current with uploaded).
