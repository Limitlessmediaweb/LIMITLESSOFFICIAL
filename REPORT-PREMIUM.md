# LIMITLESS PREMIUM, home nuova «Ora blu» – 24/12/2026

Stato: finita in anteprima. Main, dominio e produzione non sono stati toccati.

## 1. Cosa ho fatto
- **Apertura.** Una via italiana all'ora blu, costruita in 3D da zero. Il titolare scrive il nome della sua attività e l'insegna si accende con quel nome. Un solo invito: analisi gratuita su WhatsApp.
- **Da lì la pagina parla di lui**: nome e settore passano nel sito d'esempio, nel gestionale, nell'insegna finale e nel messaggio WhatsApp già scritto. Settori: ristorante, B&B, cantina, officina, negozio.
- **Prima e dopo** da trascinare: un sito vecchio e uno nuovo, con il suo nome, per ognuno dei 5 settori. Sotto, 4 siti dimostrativi veri da aprire.
- **Controllo dal vivo**: scrive il suo indirizzo, il nostro server apre la pagina e accende una finestra per ogni cosa che funziona (9 controlli). Poi spiega cosa sistemare.
- **HUB da provare**: tocchi Inizio, Fatto o Problema sul telefono e lo schermo dell'ufficio cambia. Dati inventati e dichiarati.
- Video, come lavoriamo in 4 passi, 7 domande vere, chiusura con contatti.
- Privacy aggiornata per il controllo del sito, immagine nuova quando il link viene condiviso, tablet sistemato.
- Partenza: branch `brand-22-12`, per non perdere il lavoro già fatto su testi, pagine interne e accessibilità. La home è tutta nuova.

## 2. Link e file
- **Anteprima online** (chiede il tuo accesso a Vercel): https://limitlessofficial-git-premium-24-12-limitlessmediaweb.vercel.app
- **Link già vestiti, da provare**: aggiungi in fondo `/?nome=Trattoria%20da%20Piero&tipo=ristorante` (tipi: ristorante, bnb, cantina, officina, negozio).
- Codice: `C:\Users\ricca\Desktop\SITI WEB\limitless-premium-24-12`, branch `premium-24-12`. In locale: `npm run build`, poi `npx next start -p 3510`.
- Contact sheet: `screenshots\premium\` (1440, 390, settori). Schermate singole e render: `LIMITLESS\SESSIONI-22-12\LIMITLESS-PREMIUM\`.

### Controlli (sulla build di produzione in locale)
| | Ieri | Oggi |
|---|---|---|
| Lighthouse mobile home, prestazioni | 88 | **91** |
| Accessibilità | 100 | 100 |
| Best practices | – | 100 |
| Peso misurato da Lighthouse | – | 539 KB |

- **Il 91 va letto bene.** Lighthouse gira senza scheda grafica, quindi misura la versione ferma dell'insegna (stesse luci, niente acqua in movimento). Con la scheda grafica e la scena dal vivo ho visto 71-74: il blocco più lungo (circa 1 secondo) è codice di Lighthouse stesso. In una prova a parte, con processore rallentato 4 volte, il sito ha avuto due sole pause lunghe, da 133 e 66 ms.
- SEO 69: l'unica voce che manca è il «non indicizzare», voluto finché il sito è in anteprima.
- Build senza errori, console pulita, 47 link su 47 funzionanti, nessuna violazione di accessibilità (axe) sulle pagine provate, 106 prove su 106 per il controllo del sito, nessuno scorrimento laterale da 320 a 1920.

## 3. Cosa non è finito o è andato storto
- **Voto di velocità di Google**: è pronto ma spento, serve una chiave gratuita. Senza chiave la pagina dice che lo mettiamo nell'analisi completa. Con Google vero non l'ho mai visto funzionare, solo con dati di prova.
- **Anteprima online non aperta da me**: chiede il login. Vercel segnala la build riuscita; i controlli sono sulla copia locale.
- **Nessuna prova su un telefono vero**: ho usato lo schermo simulato di Chrome. Safari e iPhone non sono stati provati.
- **Video HERO-3D non usato**: alle 3:56 non c'erano né un video finito né un voto.
- **Pagine interne**: hanno colori e carattere nuovi, ma restano più semplici della home. `/reparto` ha ancora il suo stile nero e lime.
- **Scansione di sicurezza HawkScan non fatta**: sul PC mancano programma e chiave. Il controllo del sito ha le sue protezioni, provate (indirizzi interni, rimandi, pagine ostili).
- Il limite di 8 controlli al minuto è semplice: se il sito riceve molto traffico va reso più robusto.

## 4. Cosa mi serve da te
1. **Aprila dal tuo telefono** (meglio se iPhone), scrivi il nome di un'attività vera e dimmi sì o no.
2. **Chiave gratuita Google PageSpeed**, da mettere su Vercel come `PAGESPEED_API_KEY`.
3. **Una tua foto vera** per la chiusura («Ti risponde Riccardo»). Adesso c'è solo il nome.
4. **Permesso scritto** di almeno un cliente, se vuoi mostrare un lavoro reale. Ora è tutto dichiarato inventato.
5. **Conferma di due frasi**: «Confermi con metà dell'importo» e «due giri di modifiche sono compresi». Le ho prese dai testi già sul sito.

## 5. Cosa propongo dopo
- **Usare i link già vestiti nei messaggi ai lead**: il titolare apre e trova la sua insegna accesa. Partirei con 10 attività e conterei quante rispondono. Prima però il sito va messo online: l'anteprima chiede il login, un lead non la vede.
- Un video verticale di 10 secondi dell'insegna che si accende, da mandare insieme al link.
- Se dici sì: portare lo stesso livello su Servizi, Lavori e HUB, poi andare in produzione.

**Voto severo.** L'apertura con il proprio nome è il passo che ieri mancava: è la parte per cui un titolare può dire «lo voglio». Le parti più normali sono i 4 passi e le domande. Il giudizio vero lo dà un titolare con il telefono in mano.

Email: non inviata. In questa sessione Gmail non è autorizzato né per l'invio né per le bozze, e sul PC non ho trovato uno script che mandi email (quelli esistenti scrivono solo in LIMITLESS OS). Il report è in LIMITLESS OS, dove la riga finale parla per errore di una bozza in Gmail: non c'è.
