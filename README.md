# SAI multi-page website

Open `index.html` in a browser. Keep the other HTML files, scripts, stylesheet, and `assets` folder together.

- Features and Install open their own pages.
- Pricing opens a comparison dialog with a link to `pricing.html`.
- The header stays visible while scrolling on every page.

Edit `config.js` to change the plan names and prices or connect the installer, login, and signup destinations. Plan selection adds the plan ID as a `plan` query parameter to the signup URL. Until destinations are connected, the site displays a preview message.

The login, sign-up and password-reset windows are interface previews. They include field validation, password visibility and account switching. They do not send or store credentials. Set `loginUrl`, `signupUrl`, `resetUrl` and optionally `googleUrl` to link to your existing account service. When an account URL is set, its window offers a link to that service.

The plans are named Free, Plus, and Pro for this preview. No billing interval is shown because one was not specified. The Pro price is marked as approximate.
