# Google Knowledge Panel Guide (from Matheus)

Reference playbook shared by Matheus (`matheus.wiki`) for establishing a Google Knowledge Panel for a personal brand/researcher identity.

## 7-Step Playbook

1. **Personal site on your own domain**
   Make a personal site on your own domain with your full name as the page title. You can use GitHub Pages (or Vercel) to set it up for free and then buy a custom domain (e.g., `matheus.wiki`).

2. **Add `Person` structured data (JSON-LD) to your homepage `<head>`**
   Add a JSON-LD `<script type="application/ld+json">` tag in the `<head>` that tells Google who you are. Include:
   - `"@type"` set to `"Person"`
   - `"name"` with your full name, plus `"alternateName"` for the short version people search
   - `"url"` for your site and `"image"` for a clear headshot
   - `"jobTitle"` and `"affiliation"` (your school or company)
   - `"sameAs"` with a list of links to every profile that is you (LinkedIn, GitHub, Google Scholar, ORCID, X, Instagram)

   > `sameAs` is important because it is how Google connects all your profiles to one person.

3. **Validate structured data**
   Check it with [Google's Rich Results Test](https://search.google.com/test/rich-results) and the [Schema.org Validator](https://validator.schema.org/) so there are no errors.

4. **Google Search Console & indexing**
   Add your site to Google Search Console, submit the sitemap (`/sitemap.xml`), and request indexing on the homepage.

5. **Cross-profile consistency & backlinks**
   Use the exact same name and the same photo on every profile you listed in `sameAs`, and link back to your site from each one. If you publish research, make a Google Scholar profile and an ORCID.

6. **Earn third-party mentions**
   Get written about. School news, department spotlights, award pages, and talks all count, because Google trusts outside sources more than your own pages. Send your wins to your department — they are always happy to showcase their students.

7. **Claim the Knowledge Panel**
   Once the panel shows up, search your name while signed in and click **"Claim this knowledge panel"**. Google verifies you through one of your linked accounts and then you can suggest edits.

---

## Repo Execution Tracker

| Step | Scope | Status | Reference |
| --- | --- | --- | --- |
| 1 | Personal site on own domain with full name in page title | Done / Ongoing (domain setup) | Stories 1, 7 |
| **2** | **`Person` JSON-LD structured data in `<head>`** | **Planned NOW** | **Story 16 (`AgileSpec/stories/story16/`)** |
| **3** | **Validate with Rich Results Test & Schema.org Validator** | **Planned NOW** | **Story 16 (`AgileSpec/stories/story16/`)** |
| 4 | Google Search Console + sitemap submission + indexing | Later (manual ops) | `/sitemap.xml` already generated in Story 7 |
| 5 | Consistent name, photo, and backlinks across `sameAs` profiles | Later (manual ops) | — |
| 6 | Third-party press / department spotlights / talks | Later (manual ops) | — |
| 7 | Claim Google Knowledge Panel | Later (manual ops) | — |
