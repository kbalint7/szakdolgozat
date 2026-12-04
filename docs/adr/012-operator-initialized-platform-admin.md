# ADR-012: Az első platformadminisztrátort az üzemeltető jelöli ki

- Állapot: elfogadva
- Dátum: 2026-12-02

## Kontextus

A platformadminisztrátor kezeli a katalógust, kulcsot adhat ki, és minden céget lát. Az első ilyen fióknak
telepítéskor kell létrejönnie, korábban azonban csak a bemutató adatokat betöltő seed szkript hozta létre,
ismert demójelszóval. Felmerült, hogy az elsőként regisztráló fiók automatikusan platformadminisztrátor legyen,
mert jellemzően a telepítő regisztrál elsőként.

## Döntés

A nyilvános regisztráció soha nem ad platformadminisztrátori jogot (`isPlatformAdmin`: `input: false` a
Better Auth beállításában). Az első platformadminisztrátort az üzemeltető jelöli ki a szerveren:

1. a saját fiókját a szokásos módon regisztrálja a `/register` oldalon, a saját jelszavával;
2. a szerveren lefuttatja a `pnpm admin:init --email <cím>` parancsot (Dockerben: `docker compose exec app …`).

A parancs egy tranzakcióban, advisory lockkal sorosítva ellenőrzi, hogy még nincs platformadminisztrátor, és
az inicializálás sem futott még le, majd előlépteti a fiókot, és `platform_admin.initialized` bejegyzést ír az
auditnaplóba. Ez a bejegyzés véglegesen lezárja a parancsot: akkor sem nyílik meg újra, ha később nem marad
platformadminisztrátor. A seed szkript nem fut le olyan adatbázison, amelyet így inicializáltak, vagy
amelyben a demó adminon kívül más platformadminisztrátor van, így a demójelszavak nem kerülhetnek éles
telepítésbe.

## Megfontolt alternatívák

- **Az elsőként regisztráló fiók lesz a platformadminisztrátor**: az érkezési sorrend nem bizonyítja, hogy a
  regisztráló a telepítő. Ha a regisztráció már elérhető a hálózaton, más is megelőzheti, és két párhuzamos
  regisztráció versenyhelyzetet okoz.
- **Környezeti változóban megadott e-mail-cím** (pl. `PLATFORM_ADMIN_EMAIL`): az első bejelentkezéskor
  automatikusan előléptetne, de a jog a változó minden későbbi értékére is megadható lenne, és a regisztráció és
  a változó beállítása közötti időben bárki regisztrálhat azzal a címmel (az e-mail-címek nincsenek
  megerősítve, AUTH-5).

## Következmények

- A jogot ellenőrzött, csak szerverhozzáféréssel elvégezhető művelet adja, nem időbeli elsőség (a legkisebb
  jogosultság és az alapértelmezett tiltás elve).
- A jelszó soha nem halad át a parancssoron vagy a környezeti változókon.
- További platformadminisztrátor kijelölésére nincs felület; erre a dolgozat keretein belül nincs szükség,
  és az üzemeltető adatbázis-hozzáféréssel elvégezheti.
- Bemutató adatbázisban a seed által létrehozott demó admin már lezárja a parancsot.
