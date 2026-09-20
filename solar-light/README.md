# Bhumi Sales & Services

A responsive two-page solar website for Bhumi Sales & Services. It is ready for GitHub and Vercel.

## Run locally

Open `index.html` in a browser, or use any static-file server. The separate four-step proposal form is `quotation.html`.

## Make it yours

Business details from the supplied brochure are in `index.html`. Review them before publishing, especially the warranty terms, service areas, financing availability and performance claims.

- Phone: `+91 97666 91925`
- Email: `bhumisalesandservices@gmail.com`
- Location: Nagpur, Maharashtra
- Brochure claims: 650+ projects across Vidarbha and finance through most nationalised banks

The home page contact form validates the fields and opens the visitor’s email app with a prepared message. The visitor must press **Send** in their email app. To accept submissions without an email app, connect a form service or Vercel serverless function later.

The quotation page walks visitors through project details, pricing, repeatable component rows and a printable proposal. Its sample assumptions are centralized in `quotation.js` under `PROPOSAL_SETTINGS`. They are based on the supplied June 2026 proposal's 6 kW, ₹4,10,000, 8,760 kWh/year, 168 tonnes lifetime CO₂ offset and 270 equivalent trees example; they are **not current approved rates**. Replace them before using the page for live sales. Customers can edit the tax-inclusive basic cost, select either a central or state subsidy, enter its amount, and add other charges. Payback before and after the selected subsidy is shown separately. All figures remain indicative until reviewed by Bhumi Sales & Services.

Payment terms and the seven terms and conditions shown in the final step were adapted from the supplied proposal PDF. Its expired validity date and named customer's details are deliberately not reused. The website does not send or store proposal data; the visitor can print or save the final view from their browser.

The customer-story carousel contains clearly labelled placeholders. Replace those cards with approved real customer reviews before representing them as testimonials.

The component step uses the supplied dropdown lists for solar-panel and inverter brands, DC and AC cable options, and 16 sq mm aluminium earthing cable. Each category supports additional rows and quantities.

## Deploy to Vercel

1. Create a new GitHub repository and upload the contents of this `solar-light` folder.
2. In Vercel, choose **Add New → Project**, import the repository, and click **Deploy**.
3. Vercel detects this as a static site; no build command or environment variables are required.

You can also deploy by dragging this folder into Vercel’s dashboard.
