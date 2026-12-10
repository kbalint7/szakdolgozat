# MI-használati napló

Visszakövethető napló a mesterséges intelligenciával végzett fontos feladatokról, döntésekről és
ellenőrzésekről (SPEC §15). Minden feladatot az Anthropic Claude Code eszközével végeztem ágens üzemmódban, a Claude Opus 5, a Claude Opus 5.5
(`claude-opus-5-5`), a Claude Fable 5.1 (`claude-fable-5-1`) és a Claude Fable 5.2 (`claude-fable-5-2`) modellel: az eszköz a
gépemen fájlokat írt, parancsokat és teszteket futtatott, és böngészőben ellenőrizte a felületet. A feladatot és
a kereteket mindig én adtam meg, a követelmények és az üzleti szabályok a saját specifikációmból
(`docs/SPEC.md`) származnak. A „Döntés (szerző)” oszlopban jelölöm, hogy az eredményt elfogadtam, módosítottam vagy elvetettem.

## Feladatok

| Rész | Időszak | Modell | Az MI feladata | Ellenőrzés | Döntés (szerző) |
|---|---|---|---|---|---|
| Újrakezdés friss Next.js alkalmazással, Prettier, shadcn/ui, színtéma | 2026. 08. 04–06. | Claude Opus 5 | a projektváz és az alapbeállítások elkészítése, magyar nyelvű felülettel | típusellenőrzés, lint, build | Elfogadva. Az újrakezdést én döntöttem el, a korábbi kód csak mintaként szolgált. |
| Adatbázisséma | 2026. 08. 08. | Claude Opus 5 | a Drizzle-séma és a migráció megírása a specifikáció adatmodellje alapján | a migráció lefuttatva, a táblák és a részleges indexek átnézve | Elfogadva. |
| Bejelentkezés és regisztráció | 2026. 08. 09. | Claude Opus 5 | Better Auth beállítása, közös jelszószabály a böngészőben és a szerveren, védett útvonalak | böngészős kipróbálás: gyenge jelszó, hibás jelszó, közvetlen API-hívás | Elfogadva. |
| Vezérlőpult, termékek kezelése, katalógus | 2026. 08. 11–15. | Claude Opus 5 | a vezérlőpult elrendezése, a platformadminisztrátor termék- és csomagkezelése, a nyilvános katalógus | böngészős kipróbálás: termék létrehozása, csomag validálása, publikálás | Módosítva: a termékűrlapról kivetettem a fölösleges „publikált” jelölőnégyzetet. |
| Cégek, tagságok, profil | 2026. 08. 16–18. | Claude Opus 5 | cégek és szerepkörök a jogosultsági mátrix szerint, profiloldal | böngészős kipróbálás, másik cég oldala 404 | Elfogadva. |
| Helykiosztás | 2026. 08. 20. | Claude Opus 5 | a kiosztómotor (`planPool`) megírása a specifikáció szabályai (BR-02 – BR-07) alapján | egység- és tulajdonságalapú tesztek | Elfogadva. |
| Vásárlás, kulcsaktiválás, rendelések, kézi kulcsok | 2026. 08. 22–23. | Claude Opus 5 | szimulált vásárlás, licenckulcsok, aktiválás, rendelések az adminfelületen | böngészős kipróbálás; az adatbázisban ellenőrizve, hogy a kulcsok csak hash-ként tárolódnak | Módosítva: a vásárlási oldal elrendezési hibáit én jeleztem, és javíttattam. |
| Szabályok, meghívók | 2026. 08. 26–29. | Claude Opus 5 | szabályok a hatásukkal, meghívók és a tag–munkavállaló összekapcsolás | böngészős kipróbálás, adatbázis-ellenőrzés | Elfogadva. |
| HR-események, munkavállalók, auditnapló, cégek áttekintése | 2026. 08. 30. – 09. 09. | Claude Opus 5 | az eseményfeldolgozás (idempotencia, elavultság, újrapróbálás), munkavállalók és idővonal, beérkező események, auditnapló, áttekintő oldalak | `curl` (401/400/202/200/409/404), a várólista és a kilépés ellenőrzése az adatbázisban | Módosítva: a kézi HR-esemény ablakának hibáját én jeleztem, és javíttattam. |
| Háttérfolyamat (worker) | 2026. 09. 12. | Claude Opus 5 | esedékes események feldolgozása, licenclejárat, helyek egyeztetése | futtatás lejárt licenccel és függőben lévő eseménnyel | Elfogadva. |
| Szoftvereim, API-kulcsok, klienstokenek | 2026. 09. 16–20. | Claude Opus 5 | a felhasználó szoftverei, céges API-kulcsok jogosultságokkal, klienstokenek, az ellenőrzések naplója | böngészős kipróbálás, `curl` | Elfogadva. |
| Kezdeti adatok, Docker | 2026. 09. 26. – 10. 03. | Claude Opus 5.5 | idempotens seed a bemutató adatokkal, Dockerfile és Compose | kétszeri seed üres adatbázison; a teljes stack elindítva | Elfogadva. |
| Katalóguskeresés, értékesítési statisztika | 2026. 10. 07–10. | Claude Opus 5.5 | két opcionális követelmény megvalósítása | kézi ellenőrzés | Elfogadva. |
| Felületi hibák javítása | 2026. 10. 12–13. | Claude Fable 5.1 | a képernyőképeken jelzett megjelenési hibák javítása (idővonal, műveleti menü, betöltési vázak) | böngészős ellenőrzés | Elfogadva. |
| HR-esemény-API, létszám-szinkronizálás, licencellenőrző API | 2026. 10. 14–17. | Claude Opus 5.5 | a nyilvános API-végpontok a specifikáció interfészleírása szerint | `curl`, egység- és integrációs tesztek | Elfogadva. |
| HR-szimulátor, demó kliens, mérőszkriptek | 2026. 10. 18–21. | Claude Opus 5.5 | a két példaprogram, valamint a késleltetés- és terhelésmérés | futtatás a működő alkalmazás ellen | Elfogadva. |
| Egység-, integrációs és E2E tesztek | 2026. 10. 24–27. | Claude Opus 5.5 | a tesztek kódja, köztük az S1–S15 forgatókönyvek az általam megadott elvárt eredményekkel | teljes futtatás; mutációs próba: a keret zárolása nélkül az S4 elbukik | Elfogadva. |
| A felület újratervezése, telefonos elrendezések | 2026. 11. 12–13. | Claude Fable 5.2 | a képernyők megjelenése, elrendezése, betöltési állapotai és felületi szövegei | a design irányát és a követelményeket én adtam meg; képernyőképek alapján jeleztem a hibákat, amíg el nem értük a számomra megfelelő designt; a teljes tesztkészlet | Elfogadva. |
| Dokumentáció | 2026. 10. 13. – 11. 13. | Claude Opus 5.5 | a kód dokumentációja; a dolgozatban az általam kért táblázatok; az ábrák és a képernyőképek | a számok a tesztfuttatások és a mérések kimenetéből; a dokumentáció összevetése a kóddal | Elfogadva. |
| A v0.9.1 kiadás javításai | 2026. 12. 02–08. | Claude Opus 5.5, Claude Fable 5.2 | a platformadminisztrátor kijelölése (`pnpm admin:init`), 404-es válasz a más céghez tartozó oldalakra, a saját kipróbálásban talált hibák javítása, függőségfrissítés; a dokumentáció frissítése, a dolgozat két új ábrája, formai és nyelvi átdolgozása | teljes tesztfuttatás (135 teszt), a mérések újrafuttatása, kézi kipróbálás (`docs/uat.md`) | Elfogadva. |
