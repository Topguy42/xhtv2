<div align="center">
  
  <img src="https://github.com/DogeNetwork/dogeub/blob/main/public/logo.svg" width="322" />
  <br />

  [![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/I3I81MF4CH) ![](https://dcbadge.limes.pink/api/server/https://discord.gg/unblocking?compact=true)

  
</div>

# 

A versatile, "internet hub"; The point of this project is to eliminate the need to search multiple websites for different things by packing together tools, apps, as well as entertainment and private browsing, all in one place. This is particularly useful for people who are lazy and want a "hub" that includes everything that they need to enjoy the internet.


Many of our tools, apps, entertainment, etc. is requested through our Discord community or added through pull requests. We recommend making PRs to help out and contribute!


> [!CAUTION]
> Although this is an "internet hub", we do **not** include illegal, piracy, or copyright-infringing tools or apps.

> ⭐ Star this repository if you are forking it, or find it useful!

---

### Development & Building

dogeub can be easily deployed as a web application. Use the commands below to run it for production, or for developing.

#### Deploying to Cloudflare (no Node.js server):

```bash
npm i
npm run deploy
```

The Worker in `worker/` serves the built site, the `/wisp/` WebSocket tunnel (via Cloudflare TCP sockets), and the small proxy routes. Node is only needed at build time.

Preview locally with `npm run cf:dev`.

#### Development:

```bash
npm i
npm run dev
```

---

### Contributors / Developers

[![Contributors](https://contrib.rocks/image?repo=xorynix/dogeub)](https://github.com/xorynix/dogeub/graphs/contributors)

> Want to be on this list? Contribute to this project!

---




## Star History

<a href="https://www.star-history.com/?repos=xorynix%2Fdogeub&type=timeline&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=xorynix/dogeub&type=timeline&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=xorynix/dogeub&type=timeline&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=xorynix/dogeub&type=timeline&legend=top-left" />
 </picture>
</a>




Thanks to these libraries for making the project possible:

- [MercuryWorkshop/wisp-server-node](https://github.com/MercuryWorkshop/wisp-server-node)
- [MercuryWorkshop/scramjet](https://github.com/MercuryWorkshop/scramjet)
- [titaniumnetwork-dev/Ultraviolet](https://github.com/titaniumnetwork-dev/Ultraviolet)
- [lucide-icons/lucide](https://github.com/lucide-icons/lucide)
- [pmndrs/zustand](https://github.com/pmndrs/zustand)
- [Stuk/jszip](https://github.com/Stuk/jszip)
  
## License

This project is licensed under the **AGPLv3** license.
See the [LICENSE](LICENSE) file for more details.
