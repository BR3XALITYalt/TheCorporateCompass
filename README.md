# The Corporate Compass

A static, client-side quiz that plots a business philosophy on two axes:

- **Ethical ↔ Exploitative**
- **Profit-oriented ↔ People-oriented**

Answer 30 statements, get a quadrant and coordinates, then share or compare results with friends.

## Built with Jekyll

The site uses GitHub Pages' built-in Jekyll build. There is no JavaScript framework, backend, database, or external runtime dependency.

### Run locally

Install Ruby and Jekyll, then run:

```sh
gem install bundler jekyll
jekyll serve
```

Open the local URL printed by Jekyll, usually `http://127.0.0.1:4000/TheCorporateCompass/`.

## Publish with GitHub Pages

1. Open the repository's **Settings**.
2. Select **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. GitHub Pages will build the site with Jekyll and publish it at the repository's Pages URL.

The repository's `_config.yml` sets the GitHub Pages `baseurl`. If you use a custom domain or a different project path, update `url` and `baseurl` accordingly.

## Results and share links

All scoring happens in the browser. A result link stores a URL-safe Base64 encoding of the versioned result JSON in the URL fragment. Fragments are not sent as part of the HTTP request to the host.

A result ID (for example, `CC-7F29A1B2`) is a short label, not a server lookup key. To share a result, send its full share link or export its JSON.

Comparison links contain both complete results, so a comparison can be reconstructed without a backend or account.

## Files

- `AGENTS.md` - project instructions and anti-slop quality checks
- `DESIGN.md` - visual direction for the site
- `_config.yml` - Jekyll site configuration
- `_layouts/default.html` - shared page layout
- `index.html` - homepage content and Jekyll front matter
- `styles.css` - responsive styling
- `app.js` - questionnaire, scoring, encoding, results, and comparisons

## Notes

This is a thought experiment about business philosophy, not a factual audit, certification, or assessment of a real company's conduct. The result describes the answers entered by the participant.

The project is licensed under the MIT License.
