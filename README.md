# CCLicenses example for a Discord bot

A Discord bot in JavaScript that only works with a valid CCLicenses license. Use it if you **sell or rent bots**
that run on your customer's computer or hosting. If you want a bot to manage your licenses, see the
[store bot example](https://github.com/CCObfuscator/CCLicenses-SellerBot-Example).

Requires Node.js 20 or newer. The license code only uses modules included in Node.js.

## Set it up

1. In the CCLicenses console, create an application and generate a license key to test with.
2. Open **Applications > Integration** and copy the values into [`src/config.js`](src/config.js): API address, application name, Owner ID and public key.
3. Run it and enter the test key:

```sh
npm install
cp .env.example .env
npm start
```

Write the Discord token and the license key in `.env`. Whoever runs the bot does this; `src/config.js` is yours.

These values are not secret, but they must be **inside** the program. In a file that the customer
can edit, they could be replaced to point the program to a fake server.

> **Never put the seller key in this program.** It can create and delete licenses. It belongs only on your own server.

## What it does

- Signs every request with a key created for that session, and checks the signature of every answer with the public key of your application. A fake server cannot approve a license.
- Links the license to the computer with CC-HWID, explained below.
- Checks the license again every minute. A ban, a pause or the end of the license stops the program while it is running.
- Keeps working through short connection problems, but does not start without checking the license.
- Sends the hash of the program, so you can reject modified copies.

## CC-HWID: the hardware ID

A single identifier, such as the Windows machine GUID, changes when the system is reinstalled and is easy to edit.
[`src/hardware.js`](src/hardware.js) reads several independent parts instead: system board, motherboard, disks, memory, processor,
graphics card, network card and operating system.

- Each part is hashed together with the name of your application. Serial numbers never leave the computer.
- The server compares the parts. While at least 60% of their weight matches, it is the same computer: a new disk, more memory or a reinstalled system do not need a reset. Each accepted change is remembered and shown in the history of the license.
- Nothing is stored on the computer, so there is nothing to delete to look like a new one.
- It does not need administrator rights.

If you replace almost everything at once, reset the device from the console.

## Before you give it to customers

1. `npm run bundle` creates `dist/bot.js` with everything inside.
2. Protect `dist/bot.js` with [CCObfuscator](https://ccobfuscator.com/). JavaScript can be read by anyone if you do not.
3. Get the hash of the protected file and approve it.
4. Give the customer `bot.js` and `.env.example`. They start it with `node --env-file=.env bot.js`.

If the bot runs in a container, share the identifier of the host with `-v /etc/machine-id:/etc/machine-id:ro`.
Without it, the container can look like another computer when it is created again.

## Program hash

1. Build the final file, the one you give to customers. If you protect or sign it, do that first.
2. Get its hash:

```sh
npm run bundle
node dist/bot.js --hash
```

3. Paste it in **App settings > Program hash** and turn the check on. You can also choose the file there.

`npm run bundle` puts the bot in a single file, `dist/bot.js`, and the hash covers it. Give customers that file, not the `src` folder. Keep the hash of the previous version in the list until your customers have updated.
A modified program can lie about its own hash, so use this together with code protection.

## Certificate pinning (optional)

The answers are already signed, so a fake certificate is not enough to approve a license. Pinning adds
a second barrier: nobody can read the traffic by installing their own certificate. To get the value of a server:

```sh
openssl s_client -connect YOUR-LICENSES-HOST:443 -servername YOUR-LICENSES-HOST </dev/null \
  | openssl x509 -pubkey -noout | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary | base64
```

Add it to `tlsPins` together with a **backup pin**. Certificates are renewed often and their key can
change: with a single pin, every copy of your program would stop working that day.

## Files

| File | What it is |
|---|---|
| [`src/config.js`](src/config.js) | The values of your application |
| [`src/cclicenses.js`](src/cclicenses.js) | Client for the CCLicenses API |
| [`src/guard.js`](src/guard.js) | Signs in and checks again every minute |
| [`src/hardware.js`](src/hardware.js) | CC-HWID hardware ID |
| [`src/program-file.js`](src/program-file.js) | Program hash |
| [`src/index.js`](src/index.js) | The bot, with `/ping` and `/license` |

## Other examples

[C#](https://github.com/CCObfuscator/CCLicenses-CSharp-Example) · [WPF](https://github.com/CCObfuscator/CCLicenses-WPF-Example) · [VB.NET](https://github.com/CCObfuscator/CCLicenses-VBNet-Example) · [C++](https://github.com/CCObfuscator/CCLicenses-Cpp-Example) · [Rust](https://github.com/CCObfuscator/CCLicenses-Rust-Example) · [Go](https://github.com/CCObfuscator/CCLicenses-Go-Example) · [Java and Minecraft plugins](https://github.com/CCObfuscator/CCLicenses-Java-Example) · [Python](https://github.com/CCObfuscator/CCLicenses-Python-Example) · [JavaScript (Node.js)](https://github.com/CCObfuscator/CCLicenses-JavaScript-Example) · [TypeScript](https://github.com/CCObfuscator/CCLicenses-TypeScript-Example) · [React (Electron)](https://github.com/CCObfuscator/CCLicenses-React-Example) · [Vue (Electron)](https://github.com/CCObfuscator/CCLicenses-Vue-Example) · [Unity](https://github.com/CCObfuscator/CCLicenses-Unity-Example) · [PHP](https://github.com/CCObfuscator/CCLicenses-PHP-Example) · [Ruby](https://github.com/CCObfuscator/CCLicenses-Ruby-Example) · [Perl](https://github.com/CCObfuscator/CCLicenses-Perl-Example) · [Lua](https://github.com/CCObfuscator/CCLicenses-Lua-Example) · [Discord bot to sell and manage licenses](https://github.com/CCObfuscator/CCLicenses-SellerBot-Example)

## About

CCLicenses is part of **CCStudios**. To make your program harder to modify, protect it before you publish it with our own tool, [CCObfuscator](https://ccobfuscator.com/), which protects JavaScript files.

License: [MIT](LICENSE). You can use this code in your own commercial programs.
