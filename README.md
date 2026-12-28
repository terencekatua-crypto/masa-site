# MASA Elimu Kwa Neema website

Plain web pages. No server, no monthly fee on GitHub Pages.

## Put this version online (GitHub)

1. Unzip the folder on your computer.
2. Open your repository on github.com, choose **Add file**, then **Upload files**.
3. Open the unzipped folder, select everything inside it and drag it in (folders too).
4. Press **Commit changes**. The live link updates in a few minutes.

On a Mac, press Cmd + Shift + . in Finder to see the files whose names start with a dot, so they are uploaded too.

Before uploading: check that parents have agreed to every photo and video of their child. A public repository can be seen by anyone, and removed files stay in its history.

## Change words, events, photos and questions

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Pick this repository and branch `main`.
3. Open **Website content**, make the change, press **Save**.

Events, reports, partners, stories and extra photos stay hidden until you add something.

Headlines and section text are in `build.py`. After editing it, run `python3 build.py` and upload the changed files. The county figures are in `data/counties.json`.

## Turn on online giving (later)

Online giving is off. The Donate page takes no money and sends your visitor to WhatsApp or email.

1. Confirm that the Paystack account is MASA's own, activated, and pays into MASA's bank account.
2. Paste the **public** key (`pk_...`) or the two payment page links in Settings. Never put a secret key (`sk_...`) anywhere in this website.
3. Switch on **Online giving is open**.
4. Give a small real amount and check that it arrives before telling anyone.

## Make the message forms send by themselves

Get a free access key at https://web3forms.com with MASA's email, and paste it in Settings. Until then, the forms open the visitor's email app and tell them the message is not sent yet.

## Credits

- Map outlines: @svg-maps/kenya, CC BY 4.0.
- Poverty figures: KNBS, The Kenya Poverty Report 2022, Table 4.4.
- School figures: KIPPRA Policy Brief 45/2023-2024.
- Fonts: Young Serif and Atkinson Hyperlegible, SIL Open Font License.
