# Put the site online for free

**Recommended: Vercel.** It recognises Astro by itself, gives you an HTTPS address, and publishes again each time you push to GitHub. Its free Hobby plan is for personal, non-commercial sites, which suits a portfolio.

You need a GitHub account and Git installed.

## 1. Test it first

In the project folder:

```bash
npm install
npm test
```

All tests should pass.

## 2. Put the code on GitHub

1. Open https://github.com/new
2. Name the repository `portfolio`. Leave "Add a README" and the other options off, then create it.
3. In the project folder, run these commands with your own GitHub username:

```bash
git init
git add .
git commit -m "Portfolio website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/portfolio.git
git push -u origin main
```

If Git asks who you are, run these once and repeat the commit:

```bash
git config --global user.name "Akshay Kadam"
git config --global user.email "akshaykadam7608@gmail.com"
```

When it asks for a password, GitHub needs a browser sign-in or a personal access token, not your account password.

## 3. Connect GitHub to Vercel

1. Open https://vercel.com/signup and continue with GitHub. Choose the free Hobby plan.
2. On the dashboard, add a new project and import your `portfolio` repository. If it is not in the list, give Vercel access to it when asked.
3. Vercel detects Astro. Leave the build settings as they are.
4. Select **Deploy**.

## 4. Get your public address

When the build ends, Vercel shows your address, such as `https://portfolio-yourname.vercel.app`. You can change the first part in the project's settings, under Domains.

Search and social links use this address automatically, so there is nothing to edit.

## 5. Check the live site

- Open it on your phone and your computer.
- Download the resume from the button.
- Paste the address into a LinkedIn draft to see the preview picture.
- Add the address to your LinkedIn profile and your resume.

## Update it later

```bash
git add .
git commit -m "Describe the change"
git push
```

Vercel publishes the new version by itself.

## Other free hosts

**Netlify:** import the same repository. Use `npm run build` as the build command and `dist` as the publish folder. Add an environment variable `SITE_URL` with your Netlify address.

**GitHub Pages:** works only if the repository is named `YOUR-USERNAME.github.io`, because the site expects to be at the root of its address. Set `SITE_URL` to that address in the build workflow.

## If something goes wrong

| Problem | Fix |
|---|---|
| Vercel says the Node.js version is too old | In the project's settings, choose Node.js 22 or newer, then deploy again |
| `git push` says "rejected" | The GitHub repository was not empty. Create a new empty one and push there |
| The LinkedIn preview is old | LinkedIn keeps a copy. Refresh it with its Post Inspector tool |
