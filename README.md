# MASA Elimu Kwa Neema website

Plain web pages with a team dashboard. No server, no monthly fee on GitHub Pages.

## Put a new version online (GitHub Desktop)

1. In GitHub Desktop press **Fetch origin**, then **Pull origin** if it appears. This brings down what the dashboard saved.
2. Right-click the downloaded zip and choose **Extract All**.
3. In GitHub Desktop choose **Repository**, then **Show in Explorer**.
4. Copy everything inside the unzipped `masa-site` folder into it, and choose **Replace the files**. Do not delete anything first: photos added from the dashboard live there.
5. Type a short note under **Summary**, press **Commit to main**, then **Push origin**.

Once the dashboard is in use, a new version must be built from the latest `data/content.json`, or what the team saved would be undone.

Before uploading: check that parents have agreed to every photo and video of their child. A public repository can be seen by anyone, and removed files stay in its history.

## The team dashboard

It is at the website address followed by `/admin/`. It saves words, events, stories, photos, figures and contacts into this repository, and the site shows them a minute or two later. Kiswahili and Polish are filled in by MyMemory, a free translation service, and can be corrected by hand.

Set up once, by the owner of the GitHub account:

1. Make a **private** repository called `masa-records`, with **Add a README** ticked. Gifts and people to call back are kept there.
2. Make a key: GitHub, your picture, **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens**, **Generate new token**. Name it after the person who will use it. Choose an expiry (one year is sensible). Under **Repository access** pick **Only select repositories**: the website repository and `masa-records`. Under **Permissions** set **Contents** to **Read and write**. Generate and copy it.
3. That person opens `/admin/`, pastes the key and signs in.

One key per person, so that one can be cancelled without the others. A key is as powerful as a password: send it privately and delete the message afterwards.

## Visitor counting

Make a free account at https://www.goatcounter.com, make an API key with **Read statistics**, and type the account's short name and the key into the dashboard under **Visitors**. Visitors are asked first; nothing is counted without a yes. For Kenyan counties, add `KE` in GoatCounter's settings under the countries whose region is collected.

## Words that are not in the dashboard

Other headings and text are in `build.py`, with English and Kiswahili side by side. Polish is in `words_pl.py`. After editing, run `python3 build.py` and upload the changed files. The county figures are in `data/counties.json`.

## Turn on online giving (later)

Online giving is off. The Donate page takes no money; the visitor picks M-Pesa or card and sends that choice to you by WhatsApp or email.

1. Confirm that the Paystack account is MASA's own, activated, and pays into MASA's bank account.
2. Paste the **public** key (`pk_...`) or the two payment page links into `settings` in `data/content.json`. Never put a secret key (`sk_...`) anywhere in this website.
3. Set `giving_open` to `true` there.
4. Give a small real amount by each method and check that it arrives before telling anyone.

## Make the message forms send by themselves

Get a free access key at https://web3forms.com with MASA's email, and paste it into `web3forms_key` in `data/content.json`. Until then, the forms open the visitor's email app and tell them the message is not sent yet.

## Credits

- Map outlines: @svg-maps/kenya, CC BY 4.0.
- Poverty figures: KNBS, The Kenya Poverty Report 2022, Table 4.4.
- School figures: KIPPRA Policy Briefs 45/2023-2024 (Kilifi) and 77/2023-2024 (Nairobi).
- Fonts: Young Serif and Atkinson Hyperlegible, SIL Open Font License.
