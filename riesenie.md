# Moje riešenie

## 1. Inštruktážne (.md) súbory

Z opencode modelov som si vybral bezplatný DeepSeek.

Nainicializoval som Next.js projekt:
```bash
npx create-next-app@latest .
```
A následne spustil `/init` príkaz v OpenCode, ktorý mi vytvoril počiatočný AGENTS.md súbor. To som bral ako základ a doplňoval som do neho moje inštrukcie. Taktiež som vytvoril 4 `rules`, kde každá sa podrobnejšie venovala svojej oblasti:
- `docs/backend.md`
- `docs/database.md`
- `docs/design.md`
- `docs/frontend.md`

A požadovaný CODE_REVIEW.md som vytvoril ako `skill` a nachádza sa v `.opencode/skills/code-review/SKILL.md`


## 2. Návrh stránky

Stránku som navrhol so 4 podstránkami — **3 so zhodnou funkcionalitou** a **1 adminsistrátorská**.

### 2.1 Admin podstránka

- **Dropdown** (rolldown choice entry) so všetkými komponentami z ostatných stránok, ktoré je možné vypnúť
- **Toggle tlačidlo** vedľa dropdownu na prepínanie stavu komponentu
- **Tabuľka logov** pod ovládacími prvkami

### 2.2 Ostatné podstránky

- 2 vstupné polia (entry) na písanie textu
- Tabuľka zobrazujúca prijaté vstupy z entry polí
- 2 tlačidlá na prepínanie medzi podstránkami
- 1 tlačidlo **Submit** pre entry polia

### 2.3 Navigačný panel

- Ikona štítu (presmerovanie na admin podstránku)
- 3 tlačidlá pre ostatné podstránky
- Nachádza sa na všetkých podstránkach



## 3. Návrh systémov

### 3.1 Blokovací systém

**DB tabuľka `controls`** — popis, ktoré komponenty sú zablokované:

| Stĺpec     | Typ     | Popis                              |
|------------|---------|------------------------------------|
| `key`      | UK      | Unikátny kľúč komponentu           |
| `type`     | string  | Typ komponentu (tlačidlo, pole, tabuľka) |
| `disabled` | bool    | Či je komponent zablokovaný        |


### 3.2 Logovací systém

**DB tabuľka `logs`** — uchovávanie logov vyvolaných ERROR vstupmi:

| Stĺpec       | Typ      | Popis                                              |
|--------------|----------|----------------------------------------------------|
| `id`         | UK       | Unikátny identifikátor                             |
| `createdAt`  | datetime | Čas vytvorenia záznamu                             |
| `type`       | string   | `ERROR` \| `ENTRY_CREATED` \| `CONTROL_ENABLED` \| `CONTROL_DISABLED` |
| `page`       | int      | Stránka, na ktorej log vznikol                     |
| `controlKey` | FK       | Cudzí kľúč z tabuľky `controls`                   |

> **Poznámka:** Relácia medzi `logs` a `controls` je nastavená s `onDelete: Restrict`, aby logy pretrvali aj po prípadnom zmazaní kontrolného záznamu. Tabuľka `controls` je absolútna (vždy plne vyplnená), preto relácia nevadí a umožňuje filtrovanie bez porovnávania reťazcov.


### 3.3 ERROR systém

- Tlačidlá pri `ERROR` vstupe **nie sú zablokované** — iba sa **sčervenajú**
- Detekcia prebieha na **presné slovo** `ERROR`, nie na výskyt podreťazca
- Submit vstupu `ERROR` sa odmietne na **backende**


### 3.4 Odosielanie vstupu

Po stlačení Submit sa texty z entry polí odošlú na BE, kde sa po overení zapíšu do tabuľky `entries`:

| Stĺpec  | Typ    | Popis                    |
|---------|--------|--------------------------|
| `id`    | UK     | Unikátny identifikátor   |
| `page`  | int    | Číslo stránky            |
| `text1` | string | Obsah prvého entry poľa  |
| `text2` | string | Obsah druhého entry poľa |



## 4. Výber technológií



| Vrstva | Technológia              | Dôvod                                                                                   |
|--------|--------------------------|-----------------------------------------------------------------------------------------|
| **FE** | Next.js                  | Zadanie                                                                                 |
| **BE** | Next.js Route Handlers   | Jednotný štýl webu                                                                      |
| **DB** | SQLite + Prisma          | Jednoduchosť                                                                           |

> **Poznámka:** SQLite nepodporuje `Enum` → nahradené stringom s validáciou na aplikačnej vrstve.



## 5. Implementácia

### 5.1 DeepSeek

- Zafarbenie tlačidiel nefungovalo na prvýkrát; opravil to ale hneď na **prvý pokus**
  - Tvrdil, že mu chýbala zatvorka — údajne kvôli rozdeleniu čítania vety z inštrukcie do 2 kontextov 
- Choice picker nebol podľa predstavy, to je ale **moja chyba** — nebol som dostatočne špecifický
  - Po upresnení opravil na niečo blízke mojej predstave
- Okrem týchto dvoch vecí spravil celú stránku dobre a **bez dodatočných opráv**

### 5.2 Gemma 4

- Skúšal som viaceré modely ale žiadny sa mi nepodarilo použiť na implementovanie stránky
- Bez OpenCode som ale bol schopný ich používať v natívnom CLI ale boli naozaj pomalé
- **Vyskúšané modely**:
  - gemma4:e2b-it-qat
  - gemma4:e4b-it-q4_K_M
  - gemma4:12b

