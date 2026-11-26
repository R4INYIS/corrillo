/* Corrillo — service worker: guarda la app para jugar sin conexión.
   Al cambiar archivos, sube el número de VERSION para que los móviles descarguen la versión nueva. */
const VERSION = 'corrillo-v25';
const FILES = [
  "./",
  "index.html",
  "abrir.html",
  "js/core/actualizaciones.js",
  "manifest.webmanifest",
  "css/styles.css",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "js/content/cifras.js",
  "js/content/deduccion.js",
  "js/content/nuevos.js",
  "js/content/palabras.js",
  "js/content/preguntas.js",
  "js/content/universidad.js",
  "js/core/core.js",
  "js/core/library.js",
  "js/core/rules.js",
  "js/core/experience.js",
  "js/core/catalogue.js",
  "js/content/social.js",
  "js/content/identities.js",
  "js/content/revision.js",
  "js/content/referencias.js",
  "js/content/curacion-cifras.js",
  "js/content/curacion-precios.js",
  "js/content/ampliacion-cifras.js",
  "js/content/mazos-cifras.js",
  "js/games/ampliaciones.js",
  "js/games/azar.js",
  "js/games/cifras.js",
  "js/games/espia.js",
  "js/games/fiesta.js",
  "js/games/impostor.js",
  "js/games/lobos.js",
  "js/games/mentiroso.js",
  "js/games/nuevos.js",
  "js/games/puntos.js",
  "js/games/rapidez.js",
  "js/games/tarjetas.js",
  "js/games/verdadreto.js",
  "js/content/ampliacion.js",
  "js/content/ampliacion2.js",
  "js/content/creditos.js",
  "img/cifras/a380.jpg",
  "img/cifras/akashi-kaikyo.jpg",
  "img/cifras/avlo.jpg",
  "img/cifras/belugaxl.jpg",
  "img/cifras/golden-gate.jpg",
  "img/cifras/london-eye.jpg",
  "img/cifras/oceanografic.jpg",
  "img/cifras/oceanario-lisboa.jpg",
  "img/cifras/san-mames.jpg",
  "img/cifras/shambhala.jpg",
  "img/cifras/volkswagen-id-buzz.jpg",
  "img/cifras/disneyland-paris-castillo.jpg",
  "img/cifras/lego-coliseo-frontal-elevada.jpg",
  "img/cifras/gateway-arch.jpg",
  "img/cifras/ferry-ollis.jpg",
  "img/cifras/boeing-747-8.jpg",
  "img/cifras/torre-cn.jpg",
  "img/cifras/icon-of-the-seas.jpg",
  "img/cifras/lego-halcon-milenario.jpg",
  "img/cifras/lego-titanic.jpg",
  "img/cifras/palais-garnier.jpg",
  "img/cifras/madison-square-garden.jpg",
  "img/cifras/airbus-a321xlr.jpg",
  "img/precios/activision.jpg",
  "img/precios/alaska.jpg",
  "img/precios/android.jpg",
  "img/precios/apolo.jpg",
  "img/precios/avatar.jpg",
  "img/precios/banana.jpg",
  "img/precios/blairwitch.jpg",
  "img/precios/bugatti.jpg",
  "img/precios/burj.jpg",
  "img/precios/codice.jpg",
  "img/precios/cristiano.jpg",
  "img/precios/ds.jpg",
  "img/precios/endgame.jpg",
  "img/precios/ferrari.jpg",
  "img/precios/fox.jpg",
  "img/precios/gameboy.jpg",
  "img/precios/girasoles.jpg",
  "img/precios/grito.jpg",
  "img/precios/gta.jpg",
  "img/precios/instagram.jpg",
  "img/precios/ipad.jpg",
  "img/precios/iphone1.jpg",
  "img/precios/iphone15.jpg",
  "img/precios/ipod.jpg",
  "img/precios/iss.jpg",
  "img/precios/jugadores.jpg",
  "img/precios/linkedin.jpg",
  "img/precios/lirios.jpg",
  "img/precios/lucasfilm.jpg",
  "img/precios/luisiana.jpg",
  "img/precios/macintosh.jpg",
  "img/precios/manhattan.jpg",
  "img/precios/maradona.jpg",
  "img/precios/marvel.jpg",
  "img/precios/mbappe.jpg",
  "img/precios/megadrive.jpg",
  "img/precios/mercedes.jpg",
  "img/precios/meules.jpg",
  "img/precios/minecraft.jpg",
  "img/precios/modelt.jpg",
  "img/precios/n64.jpg",
  "img/precios/neymar.jpg",
  "img/precios/paypal.jpg",
  "img/precios/pixar.jpg",
  "img/precios/pizza.jpg",
  "img/precios/ps1.jpg",
  "img/precios/ps2.jpg",
  "img/precios/ps5.jpg",
  "img/precios/raspberry.jpg",
  "img/precios/salvator.jpg",
  "img/precios/kodak-1888.jpg",
  "img/precios/retiro-barcas.jpg",
  "img/precios/sagrada-familia.jpg",
  "img/precios/swatch.jpg",
  "img/precios/skype.jpg",
  "img/precios/snes.jpg",
  "img/precios/steamdeck.jpg",
  "img/precios/sue.jpg",
  "img/precios/superbowl.jpg",
  "img/precios/switch.jpg",
  "img/precios/tesla3.jpg",
  "img/precios/titanic.jpg",
  "img/precios/twitch.jpg",
  "img/precios/twitter.jpg",
  "img/precios/virgin.jpg",
  "img/precios/visionpro.jpg",
  "img/precios/webb.jpg",
  "img/precios/wholefoods.jpg",
  "img/precios/wii.jpg",
  "img/precios/youtube.jpg"
];

const APP_URLS = new Set(FILES.map((path) => new URL(path, self.registration.scope).href));
const ESSENTIAL = FILES.filter((path) => !path.startsWith('img/'));
const OPTIONAL = FILES.filter((path) => path.startsWith('img/'));
/* Generado por node tools/offline.cjs después de editar recursos. */
const INTEGRITY = {
  "./": "sha256-EHoggyfZ4WaDEESZDnhdplq1li1GLqZdJaxu9uiF0Mg=",
  "index.html": "sha256-EHoggyfZ4WaDEESZDnhdplq1li1GLqZdJaxu9uiF0Mg=",
  "abrir.html": "sha256-+ElV7z3ez1nLKmI8yS91Bs7V1xeVN0kryY6otpM9uIM=",
  "js/core/actualizaciones.js": "sha256-EIGQT4kvj+Y2x/DnHO0pJgCa5NetQbre4ch70MdL92Y=",
  "manifest.webmanifest": "sha256-rQd3xTjpWDTuvkO/KkpFVtvkBhxMFczAWCMzBYgLWtw=",
  "css/styles.css": "sha256-tQbS3JbZ5olp8kqg7rL+LzBjNbCplFSpTHo3hhjiTrM=",
  "icons/icon-180.png": "sha256-7NL2kBa4CWKtv8L35rNpMPxxCSdw178zMpvWkXnzY/I=",
  "icons/icon-192.png": "sha256-tEHnsWQXPrbclcY7lUIqZ8tpFPVi6bccDT23tkXJ25o=",
  "icons/icon-512.png": "sha256-z7wRuppsYXmF5Z5llnTWQQpLsRyQFRWeGs04eHemuFM=",
  "icons/icon.svg": "sha256-mmAYnde8wPW6cWH9sM8cg9LPvmglIrDt521nKNr8Xa8=",
  "js/content/cifras.js": "sha256-LDGWxAzhJSMuHy0dkKTlm3P+/LuvumIOgFCyoQAhBT8=",
  "js/content/deduccion.js": "sha256-h5frgVEjiiJfnqVeGxDh3tu0kVzzuYvyDF05xljjyXc=",
  "js/content/nuevos.js": "sha256-Nb0VzS3P7a7p05LlcMCd7fKY3YA4pp27Ui0GVEgs6Zs=",
  "js/content/palabras.js": "sha256-tOXG/JBFnAkc47/fJhgjesZWkmyupplpmvTkap+JouQ=",
  "js/content/preguntas.js": "sha256-wZcEgwSl+vZzcxqPYlqVpA1L61lXsouFQYBPxPtuIrM=",
  "js/content/universidad.js": "sha256-Mg6zxZEddgaDQ1IkgKmboepHRgumlY8jTKYYcycv5f0=",
  "js/core/core.js": "sha256-Dy0jWIKIRqZx14MpdSGIACJTvk3dqYNieLAAf4Lbfwg=",
  "js/core/library.js": "sha256-RZ+qUJmkVxxp5m5WbY9hr0ui4ux/4Cuu8dKAzTr7nvc=",
  "js/core/rules.js": "sha256-g4sPPuDAYyrgw3Yy5eE14MVk/apvLpCny3Cl98TlYOE=",
  "js/core/experience.js": "sha256-ebj0GLaCAdESuT7vq8U6sWdyucB9JKDtv5N8m+vbayk=",
  "js/core/catalogue.js": "sha256-4h+dFyMf6AWBLMEcAkoGpkqH5wkXe7iq2JHRMpTrSwE=",
  "js/content/social.js": "sha256-GmzraREFmszORdQMmfh2FYWoRB4TuoJkzrX31m/jLLE=",
  "js/content/identities.js": "sha256-B/cYOIaUerT9mfg0cbUglDJZ6ejX9xuG9t2H06ptBPg=",
  "js/content/revision.js": "sha256-k5ZA8909zMr4jBQB0OtXF3+23q1tBfdB9NrOZFPPKW4=",
  "js/content/referencias.js": "sha256-HZ4u7PjjNjUurGYQla9LsuGnBiyI4+dwXcL5ZkgUWGY=",
  "js/content/curacion-cifras.js": "sha256-czs3+Goq9CBlbsrnfZgh0i7/HvUT6ww4KwWN5iLL9ig=",
  "js/content/curacion-precios.js": "sha256-JA39vbTAE+0hPdFutvSaWDI4fc+zNFGijUXUml1YPhg=",
  "js/content/ampliacion-cifras.js": "sha256-FiyBv+v3DLOgQ/0hcGc3JDZDFSYcWnMN9e8c6FhO3hI=",
  "js/content/mazos-cifras.js": "sha256-pmRViOW263izfadGW9x7xogxIYDn30VcoiHGDieqkmg=",
  "js/games/ampliaciones.js": "sha256-uBfvoZOOxMSvuVyk9QYjA5uW83SYHkfsiYimBpn87is=",
  "js/games/azar.js": "sha256-jznz+nZq+0F3+H9sBXrQoy+nzMPARd3IVCWlUDYjAeM=",
  "js/games/cifras.js": "sha256-euffHyqDDSdOy7E9R+Z9aVwjOGHtW7Pdw7IAKK8oLe0=",
  "js/games/espia.js": "sha256-6E5b+Z81WHsiMiUFggZH+rbGtD3UxgJbZIMEq8ky+sY=",
  "js/games/fiesta.js": "sha256-/yj4twGj3XHmlHSV/hz3607bLxuKCAPJ4fh8dzaLIdM=",
  "js/games/impostor.js": "sha256-LxCUDazwsciJw5WoMdQDPK4fQc+p4y2i5Yc82trOOiM=",
  "js/games/lobos.js": "sha256-qkqcpwwgcc3SJ5yn75TBnSjbRLciIWT/g2Rvh+bEryQ=",
  "js/games/mentiroso.js": "sha256-jC0smJbgsH+yrSRe74hkr5F0S/IWoIHgPoIzpNDrtzA=",
  "js/games/nuevos.js": "sha256-BFg+hZttYq54jKd2a39Nbdj0ZoWq849YNnphjRQ7xsE=",
  "js/games/puntos.js": "sha256-VYsh3WBQYJOGMU+tLQ8vFGjLm57qkPfG5Sce/tuP5YM=",
  "js/games/rapidez.js": "sha256-/XukFSLAw2XSuUFC9kEn6eKcMw488eLkTpRcK+1eVg4=",
  "js/games/tarjetas.js": "sha256-i0tpEk5qF5XwtrTPa6Q698ShGVJrVsxPCoC7uFvxeF0=",
  "js/games/verdadreto.js": "sha256-0wzEZkcUBCED0ffhWotHj67pwBlHlMG9J2yu1za7jPs=",
  "js/content/ampliacion.js": "sha256-AM/vaUMJt6dXCkjPK8wVj6zUQoR8jAZumYot8rSbyJo=",
  "js/content/ampliacion2.js": "sha256-NpJPp1vKYkfl1XVW3x6W8S0Z+0Dn9GmPKk8JnSWzqQc=",
  "js/content/creditos.js": "sha256-DBy+voo611pNsiRvJrL0V9kpLF9eKaWkNOIkslsdP+Y=",
  "img/cifras/a380.jpg": "sha256-VgtDALwyTOJ/r4LLi0rfI7y04zzqbYmIgqKKbcWJuws=",
  "img/cifras/akashi-kaikyo.jpg": "sha256-fTRam+bMZfkFO7+Y7Qa2QXB9ywCIyZCSmVkbw7aRj4Q=",
  "img/cifras/avlo.jpg": "sha256-stQ350E2BgDVNYlWtORPqMrjbSkb+40IxSosfvDJ5vM=",
  "img/cifras/belugaxl.jpg": "sha256-FV/pI5mNQBESBPYqed4rYz34iZ/U/8iu6wZNSuCdKkY=",
  "img/cifras/golden-gate.jpg": "sha256-lfHIuzammI1fS1vuIdj5PCMeBAC1MHNjiFwlY6cjbsg=",
  "img/cifras/london-eye.jpg": "sha256-hd6Jki4ocW4s3gr+/hTGqHy+J9yVrj+G9ToApanEB3k=",
  "img/cifras/oceanografic.jpg": "sha256-aRxWYDWUhduPKThKWZbSPvI6Dls7Rwk4CNEbtolhmxc=",
  "img/cifras/oceanario-lisboa.jpg": "sha256-rK2K8S3pgR8kglZ9C+4r9P4ed6DkkrmdvL2KNJLUUJY=",
  "img/cifras/san-mames.jpg": "sha256-r8/ZxOZ2xXEkFBE3BvOgwcSaBG9Z5+pgkZvACS5lscU=",
  "img/cifras/shambhala.jpg": "sha256-gSbeVkgZ6VrGFoLeSZ6mxXLk7u4IakPI5n6hRmkvrbc=",
  "img/cifras/volkswagen-id-buzz.jpg": "sha256-onUfMPqVGJQRKQSm52Yhte3+rSmuQU4GbDr2CjKAHYE=",
  "img/cifras/disneyland-paris-castillo.jpg": "sha256-ysNHBwy6Dhb+8At9xUztcpeZVfQ7k5pQYsbY2AEvHVw=",
  "img/cifras/lego-coliseo-frontal-elevada.jpg": "sha256-VlazSrGsemMHVVuX1teqeC6RV38dloqpo62h1VJRVL0=",
  "img/cifras/gateway-arch.jpg": "sha256-ODgNNYxjW9Kaiq0RThqtGxtxQkRwdDV/b0JUdK8OzeY=",
  "img/cifras/ferry-ollis.jpg": "sha256-UsT9ZtIOxz4o29TMSRfj3uMm3vSvK7jL48NNjeOeCUM=",
  "img/cifras/boeing-747-8.jpg": "sha256-YvIUkMJiVfof99l5kfZWU9XSm38l7RL2AyIOZtqJ6II=",
  "img/cifras/torre-cn.jpg": "sha256-fUmk7Xnh0at4sf9jkHaHL00QmQdn50ZAPCUWf5UJv3M=",
  "img/cifras/icon-of-the-seas.jpg": "sha256-2FmJ4s/lE6Fm+ML0xDLyz5RIxG6j2lyPn+UEMHqVKRw=",
  "img/cifras/lego-halcon-milenario.jpg": "sha256-zh6Zil2CBXOGJQeiG/rYUeaL8GW64NZZygGLJRnBjLg=",
  "img/cifras/lego-titanic.jpg": "sha256-xdFjDGIUpGjhTSSoANlCjBgyLVK4FQ7sFSf6pHPXelo=",
  "img/cifras/palais-garnier.jpg": "sha256-YBl6NyPvmYHkShF28rF6l32UAXvlJBiciRYvCsmNGDA=",
  "img/cifras/madison-square-garden.jpg": "sha256-erxGtLYniBWG3ekuFgXGwYgnVyYbG1FnEbE1zxa7sCg=",
  "img/cifras/airbus-a321xlr.jpg": "sha256-wPxvbjO7aIb4O7dIZBbWqWLt00dSj1GJtZYZ/bpkm0Q=",
  "img/precios/activision.jpg": "sha256-QPnj7td+CybB/KhSzFRbjONVvNYrBIX3uhVsLzIMZt4=",
  "img/precios/alaska.jpg": "sha256-14l5HRMUzRV6Mo4D7wcqZK+mCOCqoj+WrCJCoJznF0c=",
  "img/precios/android.jpg": "sha256-Oc6miy8sS4EcSkQPnKuc/EkYDYeNqgpRFXEQvATVfCU=",
  "img/precios/apolo.jpg": "sha256-EK/K95LIVCf93AqurRy3LMN7unPDWtlw2RZs/s/Ftyw=",
  "img/precios/avatar.jpg": "sha256-cfVKYjhbPBhW2vuR2HQeSY07u6Xz0mLajIl0eqSxyQU=",
  "img/precios/banana.jpg": "sha256-OREpXUypu48NFxMJGH0/rwK6zS8LAhT8j9oOJEC1AXw=",
  "img/precios/blairwitch.jpg": "sha256-LKQQsrgzeC1yfhtGZnHBSjoG6q7n/OmH7uuRWasI8u4=",
  "img/precios/bugatti.jpg": "sha256-m/DcSx96IDbHm8F29zcj2os5mtqIvb3buFNFGrvoUis=",
  "img/precios/burj.jpg": "sha256-JZSd6REevcAieOYR1Xl/KlrNcHedjZ6i8HRVdoIGGfI=",
  "img/precios/codice.jpg": "sha256-WvgsaHSPz0xdzQyfgrbK40RmyERJ17FNx+zCbvCZZPI=",
  "img/precios/cristiano.jpg": "sha256-nSMfEs7Kfz+vgVtGBS0Tsz+QpQh5Lm50AZDkrNtccx8=",
  "img/precios/ds.jpg": "sha256-UXhh2WASRLM28VHtxkJOTfqdcaFhRhPb9n2+cXaE8mc=",
  "img/precios/endgame.jpg": "sha256-yBm4MyV7F2HBlXrquoPIiJSbvBAoJuopPXT9hOptXaM=",
  "img/precios/ferrari.jpg": "sha256-bKo3ifUaVuqngwA+csBgno3a14pGQB4E4yd0+/7GHMU=",
  "img/precios/fox.jpg": "sha256-jLSs58SP9WpvIZ+3B9laQVYwfIgKaq31M56/AuM896Y=",
  "img/precios/gameboy.jpg": "sha256-aXv8S2fFQ1E3ArcTrnj3Q4oF+ZuTDuQQJcCDvyT1wVk=",
  "img/precios/girasoles.jpg": "sha256-91rK0qmfqSAZGL85fWXGdAcQDKIRQakTM8PWLYk3Xac=",
  "img/precios/grito.jpg": "sha256-+M+gkHLPLowoZnRxv4Sh7+EJgPazXRZoagDRJvNCESQ=",
  "img/precios/gta.jpg": "sha256-nkdtV2LaeguEylGc+egluB2aPlcR2E5ZpOPC0dnbwZI=",
  "img/precios/instagram.jpg": "sha256-SHL3AYwCLirlZXmWye6Gn9x4AqA+a5A7CJJEf0H9yuE=",
  "img/precios/ipad.jpg": "sha256-LRwSVGeZB5M1Ro86oOdjfpaQ2UFDmkVtOhRUq2FOnCw=",
  "img/precios/iphone1.jpg": "sha256-EicyAk/lZY19lwnE+vArhZXUMsEAWIfMt6csznxGi9w=",
  "img/precios/iphone15.jpg": "sha256-sUu0zc6xF8OU33scopThaAe08CvNBx/uz+qLAc1MvbE=",
  "img/precios/ipod.jpg": "sha256-/llT6RSQaLSP8v8wyzUqDY4cQjFZ1/6eE4Mw/6abZag=",
  "img/precios/iss.jpg": "sha256-b+yhs/n4YdKSC6gK5JeqXgmvdSX92AWS6jxekjfQ7pA=",
  "img/precios/jugadores.jpg": "sha256-KauVMiFebnF/SJLXEAptU60W1xdJh+RGtMhQv6OP3v0=",
  "img/precios/linkedin.jpg": "sha256-yxv2iLmA4MtiwRRZLreP9BfOtt41cz078kN40wBytNs=",
  "img/precios/lirios.jpg": "sha256-CxyJ1HaKnmJibkiutXOYISjXhHTe9Vv4oMNzMAdu6Tc=",
  "img/precios/lucasfilm.jpg": "sha256-kY6hkMEYnlUk0T3rAj1ePTOL3nMW8YEgf/tMYkUZRwg=",
  "img/precios/luisiana.jpg": "sha256-2Axf3SgF++1AL0nnS6U8KkchHGqTffpTXGGH2/XvJyM=",
  "img/precios/macintosh.jpg": "sha256-1O0up1j2PeVe8A7HjmpNzqOg0QdsJHUZbxxLZ2PbDt0=",
  "img/precios/manhattan.jpg": "sha256-yP9eYPe+xofslICG2PmuIHhfLgu+DVd+dBGynmnrcNw=",
  "img/precios/maradona.jpg": "sha256-6ESnX2EP8XqdEVU/1QL7dtbzx3jSAIfAUDojI/voNb4=",
  "img/precios/marvel.jpg": "sha256-M+JE6YH2tXGrI4a5iNvn7GGMQk/4X/TPtCmXj3z/hUE=",
  "img/precios/mbappe.jpg": "sha256-bRAK42HJXB4129rTjmWAcDkrFpszKGM6QxayPtivQZc=",
  "img/precios/megadrive.jpg": "sha256-7e9G27cqgvBYuhK+UwzctlFIYHL747a8MRdTpknCGkQ=",
  "img/precios/mercedes.jpg": "sha256-YAnaTgYu6m1dzSADmtlr4442zezL8kZnTv1RvOnu2uU=",
  "img/precios/meules.jpg": "sha256-ZqSosklC9z8WenaTwOrrkmeRSatIYy/Psao1/nyxzo8=",
  "img/precios/minecraft.jpg": "sha256-dAZPGm9FCtHWHcrWoLtpsDR/nJsGf9F2rXfA7mK+0Ek=",
  "img/precios/modelt.jpg": "sha256-VLNkOvbdqT+meCHAl8pRnoYcklpBLhYA5BHvnwSwU/k=",
  "img/precios/n64.jpg": "sha256-UeuRvLbzVum317+nM2xn5mnV/iQ69QcqVOx8ZTbLF+A=",
  "img/precios/neymar.jpg": "sha256-DqfVb7bfi3iunqqemhcwNorNXova8D4GR3Fdffpf4gI=",
  "img/precios/paypal.jpg": "sha256-u+MpJLVzBgamBux1NKsT6wyIgRt/uMowbZHJ4IKTO/8=",
  "img/precios/pixar.jpg": "sha256-RnYpohalJLNn/IQY/cZoKzodxPBqdjYcnojLjxNthjA=",
  "img/precios/pizza.jpg": "sha256-WXdOuQNRnu23luMWkerXuMfPCWGi0sQe7s0/2jXnNHU=",
  "img/precios/ps1.jpg": "sha256-wV6oYw5Efo4XE+tq3d+k/DdtelAV2f4uXVdMrkWorLM=",
  "img/precios/ps2.jpg": "sha256-xjCLzwPNG8BmDUjFOKYP61zrN9XRXjSNsFU60iRpoOQ=",
  "img/precios/ps5.jpg": "sha256-oQeg87gXiv7uZKIeNL54DrgnElEt8xf/Kf+mfjwU78A=",
  "img/precios/raspberry.jpg": "sha256-IuafGvv+d7Pe0aAYSqSUAvsmCd8IB7jSjCiPp1UWU1U=",
  "img/precios/salvator.jpg": "sha256-ReOxnXsFH/QuixN1q2+v5rCnRgc67D9eMg4Di98VyHw=",
  "img/precios/kodak-1888.jpg": "sha256-yHMeTFv/y0hU4WjxoP6rkgHMuMNQZhM3zanUYbJmN9k=",
  "img/precios/retiro-barcas.jpg": "sha256-42RCFgXsbS822sYh3+FycP49Lnm5ybx6OJ9fAU/xde4=",
  "img/precios/sagrada-familia.jpg": "sha256-9L4pOEEtXa61mGR6jCMXSS73AOw2i3yoSQrvNpsFF/s=",
  "img/precios/swatch.jpg": "sha256-oSEtQZ0vENpZLOlx2TJMHZFjUA8dtA+gCcunURxxL8g=",
  "img/precios/skype.jpg": "sha256-hZkQFjiAEVIZcQkONtPESfYZZ1YBTLRXa1aX3QuvBCs=",
  "img/precios/snes.jpg": "sha256-7Z3tvB0OMqWJoC9MygX0JOGC5im7SxgLW3ZnSF9rQ70=",
  "img/precios/steamdeck.jpg": "sha256-pJmHUOED7bKC03XVPk10fS8tbkzaWMFtSyEmZpktjuw=",
  "img/precios/sue.jpg": "sha256-jeGgb1FhPhAOZUs6OiaZv/wxUgnGHKY61DkWX6ymBIY=",
  "img/precios/superbowl.jpg": "sha256-/eHAAkq4+OYZ9ZQiR4NIoVj5uzU8qQB6AMLpTTWzEgA=",
  "img/precios/switch.jpg": "sha256-2/Eheruy6Q8rmqEjc7sbNtDpAhSxuD3qB0449nqoU2Q=",
  "img/precios/tesla3.jpg": "sha256-LBN7qviMNXrL9K5ExXs7kZI52PzDmXAXH68LaFuDJGo=",
  "img/precios/titanic.jpg": "sha256-k0XhWs/yLIkFvXn8RxBO3tKRgWpYQQHTjwrxB/oD8ng=",
  "img/precios/twitch.jpg": "sha256-a7VwY8UCqJwaVKuFR8EwYfQ8MS9wzuXAyfZRrTpq6Ng=",
  "img/precios/twitter.jpg": "sha256-RKAZMiGK7/G5O68A8T7+9NkAg9irOrnJj3gZV1sl9n8=",
  "img/precios/virgin.jpg": "sha256-O03cTrdlC/Y2NDRDT6CHt8wkUWtEXH8CnIOmSMHwrI0=",
  "img/precios/visionpro.jpg": "sha256-A9mVX9YDe8urYmRh5DlflMSk4Gqr6xCiv7JreLQ9zpI=",
  "img/precios/webb.jpg": "sha256-J1ljC0C9TKex5QtEWpeZ7Nw5dufmvcNNfPVTfP8Q6i4=",
  "img/precios/wholefoods.jpg": "sha256-wKNqUbGU/mfDmqmhPr/qQ0lzBLUDKmM0F6tSTgN4RlA=",
  "img/precios/wii.jpg": "sha256-LjUZ1E7qThQS10SHYKx3wkueEP9u/qwnTQjHSEERmqc=",
  "img/precios/youtube.jpg": "sha256-Tpx6EkkuaaO5hdbxe5fq0Qhj8scA8YCyz17ZZNlkfHY="
};
const resource = (path) => new Request(new URL(path, self.registration.scope).href, { cache: 'reload', integrity: INTEGRITY[path] || '' });
const snapshotURL = new URL('.corrillo-snapshot', self.registration.scope).href;
const releaseCaches = async () => (await caches.keys()).filter((key) => key.startsWith('corrillo-v'));
const readSnapshot = async (release) => (await caches.match(snapshotURL, { cacheName: release }))?.json();
const writeSnapshot = async (value) => (await caches.open(VERSION)).put(snapshotURL, new Response(JSON.stringify(value)));
const appWindows = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
  .filter((client) => client.url.startsWith(self.registration.scope));
let currentSnapshot;
const getSnapshot = () => currentSnapshot ||= readSnapshot(VERSION);

async function installRelease() {
  const cache = await caches.open(VERSION);
  await cache.addAll(ESSENTIAL.map(resource));
  const earlier = (await releaseCaches()).filter((key) => key !== VERSION);
  const versions = await Promise.all(earlier.map(async (key) => ({ key, snapshot: await readSnapshot(key) })));
  const active = versions.reverse().find((entry) => entry.snapshot?.active);
  // La v16 y la v17 solo conservaban su caché activa y, mientras esperaban, la siguiente.
  const previous = active?.key || earlier[0] || null;
  const priorPins = active?.snapshot.pins || {};
  const pins = Object.fromEntries((await appWindows()).flatMap(({ id }) => {
    const release = priorPins[id] || previous;
    return release ? [[id, release]] : [];
  }));
  await writeSnapshot({ active: false, previous, pins });
  await self.skipWaiting();
}
self.addEventListener('install', (e) => e.waitUntil(installRelease().catch(async (error) => { await caches.delete(VERSION); throw error; })));
async function status(client) {
  const cache = await caches.open(VERSION);
  const present = await Promise.all(OPTIONAL.map((file) => cache.match(new URL(file, self.registration.scope).href)));
  if (client) client.postMessage({ type: 'OFFLINE_STATUS', version: VERSION, images: present.filter(Boolean).length, total: OPTIONAL.length });
}
let warming = null;
async function warm(client) {
  if (!warming) warming = (async () => {
    const cache = await caches.open(VERSION), queue = OPTIONAL.slice();
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const file = queue.pop(), url = new URL(file, self.registration.scope).href;
        if (await cache.match(url)) continue;
        try { const response = await fetch(resource(file)); if (response.ok) await cache.put(url, response); } catch (ignored) {}
      }
    }));
  })().finally(() => { warming = null; });
  await warming; await status(client);
}
self.addEventListener('message', (e) => {
  if (!e.data) return;
  if (e.data.type === 'CHECK_CLIENT_VERSION' && e.source) e.waitUntil(getSnapshot().then((snapshot) => {
    if (snapshot?.pins[e.source.id]) e.source.postMessage({ type: 'RELOAD_WHEN_IDLE' });
  }));
  if (e.data.type === 'OFFLINE_STATUS') e.waitUntil(status(e.source));
  if (e.data.type === 'WARM_IMAGES') e.waitUntil(warm(e.source));
});
async function activateRelease() {
  const prepared = await getSnapshot();
  const pins = Object.fromEntries((await appWindows()).flatMap(({ id }) => {
    const release = prepared.pins[id] || prepared.previous;
    return release ? [[id, release]] : [];
  }));
  const snapshot = { active: true, previous: prepared.previous, pins };
  currentSnapshot = Promise.resolve(snapshot);
  await writeSnapshot(snapshot);
  const inUse = new Set([VERSION, ...Object.values(pins)]);
  await Promise.all((await releaseCaches()).filter((key) => !inUse.has(key)).map((key) => caches.delete(key)));
  await self.clients.claim();
}
self.addEventListener('activate', (e) => e.waitUntil(activateRelease()));
/* Solo archivos de esta app. Una respuesta HTTP de error nunca sustituye una copia buena. */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  url.search = ''; url.hash = '';
  const navigation = e.request.mode === 'navigate';
  const bundled = APP_URLS.has(url.href);
  if (!url.href.startsWith(self.registration.scope) || (!bundled && navigation)) return;
  e.respondWith((async () => {
    // Una pestaña que ya cargó la app conserva sus archivos hasta su próxima navegación.
    const pinned = !navigation && (await getSnapshot())?.pins[e.clientId];
    const cache = await caches.open(pinned || VERSION);
    const fallback = async () => (await cache.match(url.href)) || (navigation ? await cache.match(new URL('index.html', self.registration.scope).href) : null);
    const saved = await fallback();
    if (saved) return saved;
    if (!bundled) return fetch(e.request);
    if (pinned) return Response.error();
    const path = FILES.find((file) => new URL(file, self.registration.scope).href === url.href);
    /* Un script ausente nunca se sustituye por el de otra publicación. */
    if (ESSENTIAL.includes(path)) return Response.error();
    try {
      const response = await fetch(resource(path));
      if (!response.ok) return (await fallback()) || response;
      try { await cache.put(url.href, response.clone()); } catch (ignored) { /* Sin espacio: se conserva la respuesta de red. */ }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});
