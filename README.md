<p align="center"><img src="icons/logo.png" width="600" alt="Matteverset: MATTE stiger og VERSET faller over et trøtt grønt romvesen"></p>

Øvingsapp i matematikk og statistikk for emner ved OsloMet. Matteverset er foreløpig uautorisert: den er ikke laget, godkjent eller støttet av OsloMet. Den er likevel nyttig til egen øving ved siden av undervisningen.

**Alfaversjon.** Appen kan inneholde feil. Meld alle feil til **phil_antrop** på Discord.

**English is coming soon.** Innholdet er foreløpig kun på norsk.

## Emner

| Emne | Temaer i appen |
|---|---|
| Grunnmur | logikk, tallregning, algebra, ligninger, funksjoner, trigonometri |
| MEK1000 | lineær algebra, komplekse tall, grenseverdier, kontinuitet, derivasjon, integrasjon, differensialligninger |
| MEK2000 | rekker, Fourierrekker, funksjoner av flere variable, egenverdier, differensligninger, systemer av differensialligninger, deler av interpolasjon og optimering |
| MEK2200 | sannsynlighet og statistikk |
| MATTE3000 | vektorkalkulus: kurver, felt, multiple integraler, flateintegraler |
| MATTE4000 | ordinære differensialligninger, Laplacetransformasjon, Fourier, partielle differensialligninger |

Appen dekker ikke nødvendigvis hele pensum i et emne. Emneplan og forelesninger gjelder.

## Funksjon

- Temaene vises som et stjernekart. Du velger selv hva du vil øve på.
- På en del lange oppgaver kan appen hjelpe deg å finne linjen der utregningen gikk galt.
- Appen installeres fra nettleseren og virker uten nett etter første gangs åpning.
- Fremdriften lagres bare på din egen enhet. Det kreves ingen konto.

**Nødvendig utstyr**: i teorien ingen, appen inneholder notatmuligheter, men skrivebok og penn kan være av stor nytte.

## Installer

Adresse: **https://roscins.github.io/matteverset/**

Engelske menynavn står i parentes. Navnene kan variere litt mellom versjoner.

### iPhone (Safari)
1. Åpne lenken i **Safari**.
2. Trykk **sidemenyen** og så **Del** (Share), eller Del-knappen direkte.
3. Bla ned og velg **Legg til på Hjem-skjerm** (Add to Home Screen).
4. La **Åpne som nettapp** (Open as Web App) være på, hvis valget vises. Trykk **Legg til**.
5. Åpne Matteverset fra det nye ikonet mens du har nett, og vent til stjernekartet vises. Etter det virker den uten nett.

### Android (Chrome)
1. Åpne lenken i **Chrome**.
2. Trykk menyen **⋮** til høyre for adresselinjen.
3. Velg **Legg til på startskjermen** eller **Installer app** (Add to Home screen / Install app), og trykk **Installer**.
4. Åpne appen fra ikonet én gang med nett.

### Windows (Chrome eller Edge)
- **Chrome:** åpne lenken og trykk installer-ikonet til høyre i adresselinjen, eller **⋮ → Cast, lagre og del → Installer siden som app** (Cast, save and share → Install page as app).
- **Edge:** godta forslaget om å installere, eller **… → Flere verktøy → Apper → Installer dette nettstedet som en app** (More tools → Apps → Install this site as an app).

### Mac
- **Safari** (krever macOS Sonoma 14 eller nyere): åpne lenken, velg **Arkiv → Legg til i Dock** (File → Add to Dock), og trykk **Legg til**.
- **Chrome:** åpne lenken og velg **⋮ → Cast, lagre og del → Installer siden som app**.

Fremdriften deles ikke mellom nettlesere eller enheter. På iPhone og Mac kan den installerte appen også ha sitt eget lager, atskilt fra Safari. Installer derfor først, og bruk appen fra ikonet. Skal du flytte fremdrift, se nederst.

## Oppdateringer
Nye versjoner lastes ned når du åpner appen med nett, og vises neste gang du åpner den (lukk appen helt først).

## Ta vare på fremdriften
Sletter du nettleserdata eller appen, forsvinner fremdriften. Ta en kopi under **Innstillinger → Sikkerhetskopi → Kopier fremdrift**, og lagre teksten et trygt sted. Bruk **Lim inn fremdrift** for å hente den tilbake, også på en annen enhet.

## Teknisk
Offline-først PWA (progressive web app) på GitHub Pages. En service worker lagrer appen på enheten. En ny bygget versjon som pushes til `main`, lastes ned neste gang appen åpnes med nett.
