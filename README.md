# منيو — QR menu for Egyptian restaurants

A working Arabic (RTL) restaurant menu that opens from a QR code. Guests browse the menu, pick items, and send the whole order to the restaurant's WhatsApp. The owner edits categories, items, prices and availability in the browser, and the guest menu picks the changes up immediately, with nothing to reprint.

**Everything in the demo is fictional:** the restaurant name, the menu, the prices and the WhatsApp number.

## What works

- Mobile-first Arabic RTL menu, sticky category chips, per-item descriptions and prices.
- Availability per item ("خلصان النهاردة"): a sold-out item cannot be ordered.
- Quantity steppers and a sticky cart bar with a live total.
- Order sheet: name, table or delivery address, notes, itemised total.
- The order becomes a formatted WhatsApp message and opens in `wa.me` for the restaurant's number.
- Owner panel at `#/admin` (demo PIN `1234`): edit restaurant details, add or remove categories and items, change prices, toggle availability, export a JSON backup, reset the demo data.
- QR page at `#/qr`: renders the menu link as a QR code and prints it.
- Edits are stored in the browser's `localStorage`, so they survive a reload on that device.

## Stack

Plain HTML, CSS and JavaScript. No build step and no framework. The only dependency is a vendored MIT-licensed QR encoder (`qrcode.js`, Kazuhiko Arase). Hosted on GitHub Pages.

## Deliberately not built in v1

- **No server or database.** Menu edits live in one browser's `localStorage`, so they are not shared between devices. A production version needs a small backend or a hosted table, plus an owner login instead of the demo PIN.
- No payments, no delivery tracking, no printer or POS integration.
- The WhatsApp number is a placeholder until the owner sets their own in the owner panel.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## License

MIT
