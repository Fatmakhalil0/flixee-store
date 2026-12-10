# Flixee Store

A front-end-only store page: clothes, makeup, skincare, accessories and shoes, with a cart that adds up but never checks anything out.

## Open it

Double-click `index.html`. It runs straight from the folder, with no build step, no install and no internet connection.

To look at it on your phone, put the folder on GitHub Pages (below) and open the link.

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `flixee-store`, and make it public.
2. Upload everything in this folder to the repository: `index.html`, `styles.css`, `app.js`, `products.js` and the whole `assets` folder. Keep the same names and keep `assets` as a folder.
3. In the repository, open Settings, then Pages.
4. Under Source choose `Deploy from a branch`, pick the `main` branch and the `/ (root)` folder, then Save.
5. Wait a minute or two. The address appears at the top of that same Pages screen, in the form `https://<your-username>.github.io/flixee-store/`.

## Change something

- **Prices, names, notes, codes**: open `products.js`. Every product is one line. Change the number after `price:` and save. The page picks it up on reload.
- **Add a product**: copy a line in `products.js`, give it the next `id`, point `photo` at an image inside `assets`, and save. It appears in its category automatically.
- **Remove a product**: delete its line.
- **Photos**: they live in `assets`, already cropped to 3:4 and resized to 480 by 640 pixels. To use a different photo, replace the file with the same name, or add a new file and point that product's `photo` at it.
- **Colours**: the brand colours are at the top of `styles.css`, in `--dark`, `--dark-deep`, `--pink` and `--white`.
- **Category names**: in `products.js`, in the `SECTIONS` list at the top.

## What it does and does not do

The cart lives in the browser tab. Adding, changing quantities, the subtotal and the Checkout button are all local; Checkout shows a note saying nothing was ordered. There is no server, no payment and no account, so nothing can be bought until a real checkout is connected.

---

Developed by: Eng: Fatma Sobhi Khalil
