# Deploy to binaraprabhanga.is-a.dev

Site address used in the page tags: `https://binaraprabhanga.is-a.dev/`. If you pick a different name, search and replace `binaraprabhanga.is-a.dev` in index.html.

## 1. Host the site on GitHub Pages (free)
1. Create a public repo named `YOUR-GITHUB-USERNAME.github.io`, or any repo name.
2. Upload everything in this folder (index.html, style.css, sections.css, app.js, beats.js, robots.txt, .nojekyll, assets/).
3. Repo Settings > Pages > Deploy from branch > `main` / root. Wait for the green check.
4. Check `https://YOUR-GITHUB-USERNAME.github.io/` loads.

## 2. Register the name on is-a.dev
1. Fork https://github.com/is-a-dev/register.
2. In your fork create `domains/binaraprabhanga.json` with:

```json
{
  "owner": {
    "username": "YOUR-GITHUB-USERNAME"
  },
  "records": {
    "CNAME": "YOUR-GITHUB-USERNAME.github.io"
  }
}
```

3. Check the JSON is valid, commit, and open a pull request to is-a-dev/register.
4. Keep their PR template. Add your site link and a screenshot. Write the description yourself (they reject AI-written requests).
5. Do not ping the maintainers; it lowers priority. Answer any change requests.

## 3. After the PR is merged
1. Repo Settings > Pages > Custom domain: `binaraprabhanga.is-a.dev`, Save, then tick Enforce HTTPS once it is offered (can take some minutes).
2. Open `https://binaraprabhanga.is-a.dev/`.

The root name is for developer portfolios, so this site fits. Do not use it for anything commercial.
