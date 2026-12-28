# MASA Elimu Kwa Neema website

Plain web pages. No server, no monthly fee on GitHub Pages.

## Put this version online (GitHub Desktop)

1. Right-click the downloaded zip and choose **Extract All**.
2. In GitHub Desktop, choose **Repository**, then **Show in Explorer**.
3. Delete everything in that folder **except** the folder called `.git` (it may be hidden; leave it).
4. Copy everything inside the unzipped `masa-site` folder into it, folders included.
5. In GitHub Desktop, type a short note under **Summary**, press **Commit to main**, then **Push origin**.
6. Wait a few minutes, open the live link and press Ctrl + Shift + R.

Do not drag the files into the github.com page: that loses the folders.

Before uploading: check that parents have agreed to every photo and video of their child. A public repository can be seen by anyone, and removed files stay in its history.

## Change words, events, photos and questions

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Pick this repository and branch `main`.
3. Open **Website content**, make the change, press **Save**.

Events, reports, partners, stories and extra photos stay hidden until you add something.

Headlines and section text are in `build.py`, with English and Kiswahili side by side. Polish is in `words_pl.py`. After editing it, run `python3 build.py` and upload the changed files. The county figures are in `data/counties.json`.

## Turn on online giving (later)

Online giving is off. The Donate page takes no money; the visitor picks M-Pesa, card or PayPal and sends that choice to you by WhatsApp or email.

1. Confirm that the Paystack account is MASA's own, activated, and pays into MASA's bank account.
2. Paste the **public** key (`pk_...`) or the two payment page links in Settings. Never put a secret key (`sk_...`) anywhere in this website.
3. Switch on **Online giving is open**.
4. For PayPal, paste MASA's own PayPal donation link in Settings. Paystack does not take PayPal.
5. Give a small real amount by each method and check that it arrives before telling anyone.

## Make the message forms send by themselves

Get a free access key at https://web3forms.com with MASA's email, and paste it in Settings. Until then, the forms open the visitor's email app and tell them the message is not sent yet.

## Credits

- Map outlines: @svg-maps/kenya, CC BY 4.0.
- Poverty figures: KNBS, The Kenya Poverty Report 2022, Table 4.4.
- School figures: KIPPRA Policy Briefs 45/2023-2024 (Kilifi) and 77/2023-2024 (Nairobi).
- Fonts: Young Serif and Atkinson Hyperlegible, SIL Open Font License.
