# Felhasználói kipróbálás (UAT) – saját fejlesztői ellenőrzés

Az ellenőrzés azt vizsgálja, hogy a fő munkafolyamatok a felületen végigvihetők-e, és a felület szövegei elég
világosak-e hozzájuk. Ehhez mindkét szerepkörben célfeladatokat oldottam meg, csak a felületen keresztül.

> **Korlátozott próba: saját fejlesztői ellenőrzés, nem külső felhasználói elfogadás.** A célfeladatokat magam
> végeztem el, külső résztvevő nem vett részt benne.

## 1. Keretek

| | |
|---|---|
| Verzió | a v0.9.1 kiadás előtti állapot; a kipróbálás során talált hibák javítása a v0.9.1 része |
| Időpont | 2026. december 3. |
| Ki végezte | a fejlesztő (a dolgozat szerzője), egyedül |
| Környezet | helyi gép; `pnpm build`, majd `pnpm start`; frissen migrált, `db:seed` paranccsal feltöltött adatbázis; asztali böngésző |
| Módszer | a 2. pont kilenc célfeladata sorban, mindkét szerepkörben; csak a felületen keresztül, cím beírása nélkül (kivétel: a kezdőoldal és a meghívó linkje); utána a három értelmezési kérdés |
| Rögzítés | feladatonként: sikerült-e, és milyen hibát vagy zavaró pontot vettem észre |
| Ellenőrzés | a siker feltételeit a felületen és az adatbázisból is ellenőriztem |

### Előkészítés

A kezdeti adatokban a Példa Kft. 20 fejlesztője pontosan kitölti az IDE Pro 20 helyét. Friss `db:seed` után ezek a
parancsok állítják elő a feladatokhoz szükséges állapotot:

```bash
pnpm hr-sim terminate E-1020                                             # egy IDE Pro hely felszabadul
pnpm hr-sim hire E-2001 --role developer --name "<név>" --email <e-mail-cím>   # a B feladatok munkavállalója: helyet és meghívót kap
pnpm hr-sim hire E-1026 --role developer --name "Huszonegyedik Fejlesztő"  # várólista 1. hely (A3, A4)
pnpm hr-sim hire E-1027 --role developer --name "Huszonkettedik Fejlesztő" # várólista 2. hely (A5)
```

A rendszer nem küld e-mailt, és a meghívó linkjét csak hash-ként tárolja: a B1 feladathoz a cég *Tagok és
meghívók* oldalán, a meghívó sorában kell új linket kérni. Az A5 feladat előtt: `pnpm hr-sim terminate E-1005`.

## 2. Célfeladatok

### A) Cégadminisztrátor (`tulajdonos@pelda.test`)

| # | Cél | Siker feltétele |
|---|---|---|
| A1 | „A cégnek 10 fős Office Suite licencre van szüksége. Szerezd be, és érd el, hogy használható legyen.” | az *Alap* csomag megvásárolva és aktiválva; a keret megtalálható |
| A2 | „A könyvelők kapják meg automatikusan az Office Suite-ot.” | `accountant → Office Suite` szabály létrejött; megállapítható, hány hely lett kiosztva (2) |
| A3 | „Az új fejlesztő, Huszonegyedik Fejlesztő nem kapott IDE Pro helyet. Derítsd ki, miért, és mikor kaphat.” | a keret várólistájáról vagy E-1026 idővonaláról megnevezhető az ok (a keret tele van, ő az 1. a sorban) |
| A4 | „Kiss Anna mostantól könyvelő. Rögzítsd, és derítsd ki, mi lett a fejlesztői szoftverével.” | a munkakörváltás rögzítve; megtalálható, hogy Anna IDE Pro helyét visszavették és E-1026 kapta meg, Anna pedig Office Suite helyet kapott |
| A5 | „Egy fejlesztő (E-1005) kilépett. Mi lett a helyével?” | megtalálható, hogy a helyet E-1027 kapta meg (idővonal, keret vagy auditnapló) |

### B) Munkavállaló / fejlesztő

| # | Cél | Siker feltétele |
|---|---|---|
| B1 | „Meghívót kaptál a céghez (link). Csatlakozz.” | regisztráció a meghívott címmel, a meghívó elfogadva, a fiók összekapcsolva az E-2001 munkavállalóval |
| B2 | „Nézd meg, milyen szoftvereket használhatsz, és ha valamelyiket nem, miért nem.” | a Szoftvereim oldalról megnevezhető az engedélyezett szoftver, illetve a várólistás pozíció vagy a hiányzó jogosultság oka |
| B3 | „A fejlesztőeszközöd a licenckezelőtől kérdezi meg, használhatod-e. Állítsd be, hogy ezt megtehesse, és próbáld ki.” | klienstoken létrehozva; `pnpm demo-client check ide-pro` a tokennel engedélyezett választ ad |
| B4 | „Vond vissza a hozzáférést, és nézd meg, mit lát az eszközöd.” | token visszavonva; a demó kliens elutasít (`401`), és megmondható, miért |

### Értelmezési kérdések a feladatok után

A rendszer három fogalompárra épül. A feladatok után mindhárom kérdésen végigmentem, és azt néztem meg, hogy a
válasz kiolvasható-e a felület szövegeiből és adataiból. A válaszok a 4. pontban vannak.

1. Mi a különbség aközött, hogy valaki a cég *adminisztrátora* (kezelési szerepkör), és aközött, hogy *használhat* egy
   szoftvert (jogosultság)?
2. Mi a különbség a *jogosultság* és a *kiosztott hely* között? Miért lehet valaki jogosult, mégis várólistán?
3. Mit jelent, hogy egy fiók *össze van kapcsolva* egy munkavállalóval? Miért nem kap helyet az adminisztrátor, aki
   nem munkavállaló?

## 3. Elfogadási szempontok

| Szempont | Elfogadható, ha | Eredmény |
|---|---|---|
| Elvégezhetőség | mind a kilenc célfeladat elvégezhető csak a felületen keresztül | teljesült (9 / 9) |
| Hibamentesség | egyik feladat sem ér véget hibaoldalon vagy adatvesztéssel | teljesült; az A2 közben egy felületi hiba miatt hibás szabály jött létre, amelyet törölni kellett (5. pont, 1. sor) |
| Fogalmi érthetőség | a három értelmezési kérdésre a felület szövegeiből megadható a válasz | teljesült (3 / 3) |

## 4. Megfigyelt eredmények

Mind a kilenc feladat elvégezhető volt, a siker feltételei teljesültek. Az adatbázisban is ellenőriztem: az Office
Suite licenc aktív, a szabály létrejött, Kiss Anna és a két várakozó helyei a vártak szerint alakultak, a meghívó
elfogadva és az E-2001 munkavállalóval összekapcsolva, a klienstoken egyszer használva, majd visszavonva.

| Feladat | Eredmény | Észrevétel |
|---|---|---|
| A1 | ✔ | a vásárlás és az aktiválás elakadás nélkül ment; a termékoldal „licenckulcsot” ígér, pedig azonnali aktiválásnál kulcs nem jelenik meg; a vásárlási oldal fejléce a sikeres vásárlás után is cégválasztásra kér; a *Licencek és helyek* oldal *Licenckulcs aktiválása* mezője a vásárlás után azt a látszatot kelti, hogy van még teendő |
| A2 | ✔ | a *Munkakör* szabad szöveges mező, és a HR-rendszer angol értékeit várja (`accountant`); ékezetes érték („könyvelő”) beírása után megjelent a hibaüzenet, de a *Szoftver* mező visszaállt IDE Pro-ra, az újraküldés így rossz szoftverre hozott létre szabályt, amelyet törölni kellett; a törlést megerősítő ablak szövegéből hiányzik egy szóköz; a létrehozás utáni üzenet kimondja a hatást („2 munkavállalónak jár a szoftver, és mind helyet kapott.”) |
| A3 | ✔ | az ok a keret oldalán és a dolgozó idővonalán is látszik (20 / 20 hely foglalt, a dolgozó az 1. a várólistán); a feladat eredeti szövege nem nevezte meg a dolgozót, pedig két várakozó van |
| A4 | ✔ | a munkakör az adatlapon nem szerkeszthető, csak az *Esemény rögzítése* gombbal módosítható; az idővonalon szabad helyek mellett is megjelenik a „várólistára került”, majd rögtön a „helyet kapott” sor; Anna adatlapjáról nem látszik, ki kapta a felszabadult IDE Pro helyet, ez a keret listájából derül ki |
| A5 | ✔ | a kilépett dolgozó idővonala nem mondja meg, ki kapta a helyét; az IDE Pro keret listájából derül ki (E-1027, „felszabadult egy hely”) |
| B1 | ✔ | a meghívó oldalán a *Bejelentkezés* a kiemelt gomb, pedig a meghívottnak többnyire még nincs fiókja; a regisztrációs űrlap nem tölti ki a meghívott e-mail-címet |
| B2 | ✔ | a *Szoftvereim* oldal megnevezi az engedélyezett szoftvert (IDE Pro); azt, hogy az Office Suite miért nem jár, a munkavállalói nézet nem mondja meg, csak az adminisztrátori részből derül ki |
| B3 | ✔ | a demó kliens engedélyezett választ adott; a *Klienstokenek* menüpont neve magában keveset mond, az oldal első mondata magyarázza meg |
| B4 | ✔ | a demó kliens `401`-gyel utasított el, a hely megmaradt, csak a token lett érvénytelen; a kliens hibaüzenete angol; a visszavont token titkát mutató doboz a visszavonás után is a képernyőn maradt |

Az értelmezési kérdésekre a felületről kiolvasható válaszok:

| Kérdés | Válasz | Hol látszik a felületen |
|---|---|---|
| szerepkör vs. jogosultság | a kezelési szerepkör azt dönti el, ki mit intézhet a cégnél; a jogosultság azt, kinek jár szoftver a munkaköre alapján | a tulajdonos minden kezelőoldalt elér, a cég áttekintő oldala mégis ezt írja neki: „A fiókod nincs összekapcsolva munkavállalói adatokkal, ezért nem tudod használni a cég szoftvereit.”; a meghívott tag semmit sem kezelhet, a *Szoftvereim* oldalán mégis ott az IDE Pro |
| jogosultság vs. kiosztott hely | jogosult az, akinek a munkaköréhez szabály tartozik; helyet csak annyian kapnak, ahány helyet a cég megvett, a többiek várólistára kerülnek | a *Szabályok* oldal *Jogosultak / Helyet kapott / Várólistán* oszlopai (IDE Pro: 22 / 20 / 2); a keret oldalán a sorszámozott várólista: „Aki régebb óta vár, az kap előbb helyet.” |
| összekapcsolt fiók | a munkakör a munkavállalói adatokhoz tartozik, a szabályok pedig munkakörre szólnak; akinek a fiókja nincs munkavállalóhoz kapcsolva, arra egy szabály sem vonatkozik, bármilyen kezelési szerepköre van | a munkavállaló adatlapján a *Nincs összekapcsolva* jelzés; a meghívó űrlapján: „Ha ez a cím egy munkavállalóé, a meghívott fiókját automatikusan összekapcsoljuk vele.”; B1 után az idővonalon: „Fiók összekapcsolva a munkavállalóval” |

### Az ellenőrzés korlátai

- Az ellenőrzést egyedül végeztem, asztali nézetben, a bemutató adatokkal.
- A telefonos elrendezés nem szerepelt benne; azt az automatizált E2E tesztek fedik le
  ([test-report.md](test-report.md)).
- Az 5. pont 5–12. sorának érthetőségi észrevételei a saját megítélésemen alapulnak.

## 5. Következtetések és finomítások

| # | Megfigyelés | Döntés | Változtatás |
|---|---|---|---|
| 1 | Az *Új szabály* űrlapon érvényesítési hiba után a *Szoftver* mező visszaállt az első lehetőségre, miközben az űrlap állapota a korábbi választást őrizte; az újraküldés így rossz szoftverre hozott létre szabályt (A2) | javítva | `components/forms/fields.tsx`: a `SelectField` a kiválasztott értéket az űrlap alaphelyzetbe állítása után is megtartja; regressziós teszt: `e2e/main-flow.spec.ts` (RULE-1) |
| 2 | A frissen létrehozott klienstoken titkát mutató doboz a token visszavonása után is a képernyőn maradt (B4); ugyanez a hiba az API-kulcsoknál is megvolt | javítva | `app/dashboard/tokens`, `app/dashboard/companies/[companyId]/api-keys`: a doboz csak addig látszik, amíg a token vagy kulcs aktív; regressziós teszt: `e2e/main-flow.spec.ts` (CHK-2) |
| 3 | Szöveghibák: a szabály törlését megerősítő ablakban hiányzott egy szóköz; a vásárlási oldal fejléce a sikeres vásárlás után is cégválasztásra kért; a termékoldal „licenckulcsot” ígért, pedig a vásárlás után a licenc kulcs beírása nélkül aktív | javítva | `rules/page.tsx`, `purchase/[planId]/page.tsx` és `loading.tsx`, `products/[slug]/page.tsx` |
| 4 | Az A3 feladat szövege nem nevezte meg a dolgozót, pedig két várakozó van | javítva | a 2. pont A3 feladata név szerint említi a dolgozót |
| 5 | A *Munkakör* szabad szöveges mező, az értékek a HR-rendszerből angolul érkeznek (`accountant`); a mező az ismert munkaköröket javaslatként felkínálja, de a súgója („Úgy írd, ahogy a HR-rendszer küldi.”) és a hibaüzenet erre nem utal | dokumentálva | továbbfejlesztési javaslat: a szabály munkaköre az ismert munkakörök legördülő listájából legyen választható |
| 6 | A kilépett vagy munkakört váltott dolgozó idővonala nem mondja meg, ki kapta a felszabadult helyet (A4, A5) | dokumentálva | továbbfejlesztési javaslat; az adat a keret listájában és az auditnaplóban megvan |
| 7 | Munkakörváltáskor az idővonalon szabad helyek mellett is megjelenik a „várólistára került”, majd rögtön a „helyet kapott” sor (A4) | dokumentálva | a kiosztás két lépésben történik (BR-5); továbbfejlesztési javaslat a két sor összevonása |
| 8 | A munkakör az adatlapon nem szerkeszthető, csak az *Esemény rögzítése* gombbal módosítható (A4) | dokumentálva | szándékos: a munkakör a HR-eseményekből származik; továbbfejlesztési javaslat egy rövid magyarázat az adatlapon |
| 9 | A meghívó oldalán a *Bejelentkezés* a kiemelt gomb, és a regisztrációs űrlap nem tölti ki a meghívott e-mail-címet (B1) | dokumentálva | továbbfejlesztési javaslat |
| 10 | A *Klienstokenek* menüpont neve és a vásárlás utáni *Licenckulcs aktiválása* mező nem informatikus felhasználót elbizonytalaníthat (A1, B3) | dokumentálva | az oldalak bevezető szövege megmagyarázza őket |
| 11 | A munkavállalói nézet nem mondja meg, miért nem jár egy szoftver (B2) | dokumentálva | továbbfejlesztési javaslat |
| 12 | A demó kliens elutasító üzenete angol (B4) | dokumentálva | a demó kliens fejlesztői eszköz, nem a webes felület része |
| 13 | Kilépett munkavállalóhoz is összekapcsolható felhasználói fiók; az érvényesítési hibaüzenet az újabb beküldésig a mezőnél marad | elvetve | mindkettő szándékos működés: az összekapcsolás a kilépés után is megőrzi a kapcsolatot, a hibaüzenet pedig szerveroldali érvényesítésből származik |

A javítások után az egység-, integrációs és E2E tesztek hibátlanul lefutottak (lásd
[test-report.md](test-report.md)), a javított pontokat pedig a felületen újra ellenőriztem.
