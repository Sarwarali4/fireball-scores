# Publish Fireball on Cloudflare Workers

Extract the ZIP. Open PowerShell in the folder containing `wrangler.toml`.

```powershell
npx wrangler login
npx wrangler deploy
```

Open the HTTPS URL printed by Wrangler. The Worker serves the site and its same-origin score feeds. To use your own domain, add it under **Workers & Pages → fireball-scores → Settings → Domains & Routes → Add → Custom Domain**. The domain should already be in your Cloudflare account.

The public feeds work without a key. If you have an API-Sports plan for a public website, add your key as a Worker secret after the first deploy.

```powershell
npx wrangler secret put APISPORTS_KEY
```

Wrangler prompts for the value. A second key is optional under `APISPORTS_KEY_2`. Check your provider's terms for public display and monetization of scores, stats and logos.

# Connect Google AdSense

1. In AdSense, open **Sites → New site** and add the live domain you intend to monetize.
2. Copy your supplied AdSense code. Open `public/index.html` and paste the code at the AdSense comment inside `<head>`. For Auto ads, turn on **Auto ads** for that domain in AdSense.
3. Copy the exact ads.txt line provided by your AdSense account into a new `public/ads.txt` file. After deployment, check that the line is visible on your domain at `/ads.txt`.
4. Run `npx wrangler deploy` again. Go back to AdSense, verify the site and request review. Ads can serve after the site has passed review and is marked **Ready**. If applicable, configure consent in **Privacy & messaging** for your visitors.

- [Cloudflare deployment guide](https://developers.cloudflare.com/workers/get-started/guide/)
- [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Connect a site to AdSense](https://support.google.com/adsense/answer/7584263)
- [Google's ads.txt guide](https://support.google.com/adsense/answer/12171612)
- [Google's publisher consent requirements](https://support.google.com/adsense/answer/13554116)

## Preview on Windows

Run `Start-Fireball.cmd` and open [Scores & Fixtures](http://127.0.0.1:8765/#scores). The local launcher uses Node.js 20 or newer.
