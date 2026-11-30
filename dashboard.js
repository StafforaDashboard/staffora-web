
async function ensureWebhookSetup(gid) {
  try {
    if (!gid || !window.API) return;
    const r = await (window.API.webhookSetup
      ? window.API.webhookSetup(gid)
      : window.API.get('/api/guilds/' + gid + '/ingame/webhook-setup'));
    if (!r || !r.ok) return;
    state.settings = state.settings || {};
    if (r.secret) state.settings.ingameWebhookSecret = r.secret;
    state._webhookUrl = r.url;
    state._webhookSecret = r.secret || '';
    state._webhookDetected = r.detected;
    paintWebhookCard();
  } catch (e) { console.warn('webhook-setup', e); }
}
function paintWebhookCard() {
  const panel = document.getElementById('settingsPanel');
  const old = document.getElementById('webhook-setup-info');
  if (old) old.remove();
  if (!panel || !state._webhookUrl || !['ic', 'icmod', 'dizzy'].includes(state.currentCat)) return;
  const grid = panel.querySelector('.settings-grid') || panel;
  const el = document.createElement('article');
  el.id = 'webhook-setup-info';
  el.className = 'settings-card glass live-block';
  el.innerHTML = '<div class="card-head"><div><h3>Ingame-Webhook</h3><p>Sende player_join, player_leave und player_heartbeat an diese URL. Danach ist das Tracking automatisch aktiv.</p></div></div>' +
    '<div class="card-body">' +
    '<div class="setting-row"><span>URL</span><div class="mp-row"><input readonly value="' + escapeHtml(state._webhookUrl) + '"><button type="button" class="btn btn-sm" data-copy="url">Kopieren</button></div></div>' +
    (state._webhookSecret ? '<div class="setting-row"><span>Secret</span><div class="mp-row"><input readonly value="' + escapeHtml(state._webhookSecret) + '"><button type="button" class="btn btn-sm" data-copy="secret">Kopieren</button></div></div>' : '') +
    '<div class="setting-row"><span>Status</span><span>' + (state._webhookDetected ? 'Erkannt und aktiv' : 'Wartet auf das erste Event') + '</span></div></div>';
  el.querySelectorAll('[data-copy]').forEach(b => {
    b.onclick = async () => {
      const v = b.dataset.copy === 'secret' ? state._webhookSecret : state._webhookUrl;
      try { await navigator.clipboard.writeText(v); toast('Kopiert', 'ok'); } catch (_) { toast('Kopieren nicht möglich – bitte markieren und mit Strg+C kopieren', 'err'); }
    };
  });
  grid.appendChild(el);
}

const C=[
['home','Dashboard','Server, Module und Aktivität'],
['ranglaufbahn','Ranglaufbahn','Laufbahnen & Rechtegruppen'],
['embeds','Embeds','Nachrichten im Staffora-Layout'],
['teamsperre','Teamsperre','Bewerbungen sperren'],
['testphase','Testphase','Erinnerungen und Rolle danach'],
['temprollen','Temp-Rollen','Rollen auf Zeit'],
['autoroles','Auto-Rollen','Rollen beim Beitritt'],
['honeypot','Honeypot','Falle für Bots und Raider'],
['rollenpanel','Self-Roles','Rollen selbst holen: Menü, Buttons, Reaktionen'],
['permrollen','Perm-Rollen','Rollen bleiben beim Wiederbeitritt'],
['privatvc','Private Sprachkanäle','Eigener Sprachkanal mit Steuerung'],
['serverstats','Server-Statistik','Zahlen als Kanalnamen'],
['geburtstage','Geburtstage','Gratulieren und Rolle für den Tag'],
['einladungen','Einladungen','Wer hat wen eingeladen'],
['starboard','Starboard','Beliebte Nachrichten sammeln'],
['youtube','YouTube','Neue Videos automatisch posten'],
['spiele','Spiele','Zahlenspiel, Tic-Tac-Toe und mehr'],
['social','Social-Media','Live-Pings und neue Beiträge'],
['allgemein','Allgemein','Sprache und Grunddaten'],
['module','Module','Alle Module einzeln an/aus'],
['tickets','Tickets','Ticket-Arten, Panel, Fragen, Rechte'],
['warteraum','Warteraum','Voice-Support, Musik, Join2Create'],
['admincall','Admin Call','Panel, Fragen, Logs'],
['offices','Büros','Jedes Büro mit Warteraum und Bereitschaft'],
['applications','Bewerbungen','Mehrere Bewerbungen, Fragen, Blacklist'],
['teamlist','Teamliste','Rollen und Panel'],
['team','Teamverwaltung','Invite, Kick, Warns, Suspend, Logs'],
['duty','Duty & Clock','Duty-Panel, Rolle, Zeittracking'],
['abmeldung','Abmeldung','Dauer, Gründe, Rollen, Bestätigung'],
['feedback','Feedback','Panel, Log, Sticky'],
['complaints','Beschwerden','Team-Beschwerden über ein Panel'],
['tasks','Aufgaben','Panel, Manager, Permissions'],
['database','Database','Panel und Manager'],
['factions','Fraktionen','Announce, Log, Verwaltung'],
['houses','Häuser','Hausliste, Häuser verwalten, Kauf-Buttons'],
['icnames','IC-Namen','Eintragen, Suchen, Löschung nach Teamkick'],
['moderation','Moderation','Logs und Command-Permissions'],
['sanktionen','Sperren & Unban','Discord- und Ingame-Bans, Anträge'],
['records','Strafregister','Gründe und Maßnahmen'],
['automod','AutoMod','Links, Großbuchstaben, Wörter'],
['security','Security','Anti-Nuke, Anti-Raid, Externe Apps'],
['welcome','Welcome / Leave','Eigene Nachrichten und Kanäle'],
['medien','Bilder & Medien','Bilder, GIFs, Musik und Ansagen'],
['zugriff','Dashboard-Zugriff','Rollen und Personen mit Rechten'],
['teamdash','Team-Dashboard','Eigener Bereich für dein Team'],
['botprofil','Bot-Profil','Name, Bild, Banner und Bio nur hier (Premium)'],
['premium','Plan & Premium','Free, Premium, Custom Bot, Partner'],
['custombot','Custom Bot','Eigener Bot mit eigenem Token'],
['verify','Verify','Gate, Rollen, Panel'],
['interview','Interview','Fragen und Punkte'],
['suggest','Suggest','Kanal und Rechte'],
['giveaway','Giveaway','Kanal und Rechte'],
['xp','XP','Quellen und Uprank'],
['rp','RP','Announce, Embed, Server-Stats'],
['partner','Partner','Kanal, Manager, Fragen'],
['ausweis','Ausweis','Kanal, Request, Annahme, Custom'],
['fly','Fly & Nametag','Anfragen, Staff-Kanal, Logs'],
['unban','Ban Appeal','Fragen, Log, Annahme'],
['dizzy','Dizzy Control','Roblox-Link und Sticky'],
['ic','IC Panel','Zugriff und Logs'],
['icmod','IC Moderation','Warn / Kick / Ban Panel + Log'],
['sticky','Sticky','Nachricht bleibt unten im Kanal'],
['logview','Log-Verlauf','Alle Logs und Fehler des Servers'],
['logs','Logs','Zentrale Log-Kanäle'],
['stats','Statistiken','Mitglieder, Tickets und Team'],
['staffteam','Staffora Team','Zugriffsanfragen für diesen Server']
];
/* Navigation in vier Gruppen. [Seite, Name] = einzelne Seite · [Name, Symbol, [Seiten]] = ausklappbarer Bereich */
const NAV=[
['Übersicht', [['home','Dashboard'],['stats','Statistiken']]],
['Konfiguration', [['allgemein','Allgemein'],['Design','palette',['embeds','sticky','welcome','medien']],['module','Module'],['Rollen & Rechte','key',['ranglaufbahn','rollenpanel','permrollen','temprollen','autoroles']]]],
['Systeme', [
  ['Tickets & Support','headset',['tickets','warteraum','admincall','offices','feedback','complaints']],
  ['Bewerbungen','clipboard',['applications','interview','teamsperre','testphase']],
  ['Teamverwaltung','users',['teamdash','team','teamlist','duty','abmeldung','tasks','xp','database']],
  ['Moderation','shield',['moderation','records','automod','honeypot','icmod']],
  ['Roleplay','flag',['rp','factions','houses','icnames','ausweis','fly','dizzy','ic']],
  ['Unban','ban',['sanktionen','unban']],
  ['Community','chat',['verify','suggest','giveaway','partner','privatvc','serverstats','geburtstage','einladungen','starboard','youtube','social','spiele']]
]],
['Verwaltung', [['staffteam','Staffora Team'],['Premium','zap',['premium','botprofil','custombot']],['Servereinstellungen','sliders',['logview','logs','security','zugriff']]]]
];
/* Seiten je Bereich: Pfadanzeige, Modul-Karten der Startseite, „welche Gruppe ist offen“ */
const GROUPS=[];
NAV.forEach(([g, items]) => {
  const singles = [];
  items.forEach(it => { if (it.length === 3) GROUPS.push([it[0], it[2]]); else singles.push(it[0]); });
  if (singles.length) GROUPS.push([g, singles]);
});
const F=(title,desc,items)=>[title,desc,'fields',items];
const R=(title,desc,items)=>[title,desc,'roles',items];
const S=(title,desc,items)=>[title,desc,'switches',items];
const B=(title,desc,items)=>[title,desc,'buttons',items];
const L=(title,desc,items)=>[title,desc,'listedit',items];
const K=(title,desc,coll)=>[title,desc,'collection',[coll]]; // Karten-Liste mit „… erstellen“ (siehe COLL)

const templates={
stats:[],
staffteam:[],
home:[],
sanktionen:[],
medien:[],
zugriff:[],
premium:[],
custombot:[],
teamdash:[
  S('Modul','Das Team-Dashboard ist ein eigener Bereich für dein Team unter /team/ der Website: Beiträge der Leitung, Teamliste mit Rängen, Dienst, Abwesenheiten, Verwarnungen und „Mein Bereich“ mit dem Fortschritt zum nächsten Rang. Wer in der Ranglaufbahn eine Rolle hat, kommt automatisch hinein.',['Team-Dashboard']),
  R('Zusätzlicher Zugang','Diese Rollen kommen auch ohne Rang ins Team-Dashboard (nur ansehen). Was jemand ändern darf (befördern, verwarnen, Beiträge schreiben …), legst du in der Ranglaufbahn bei den Permissions fest.',['Team-Dashboard Zugriff'])
],
botprofil:[],
ranglaufbahn:[
  S('Modul','Die Ranglaufbahn gilt für /team, /uprank, /downrank, Bewerbungen, Interviews, Tickets und Activity Checks.',['Teamverwaltung'])
],
teamsperre:[
  S('Modul','',['Teamsperre']),
  F('Rolle & Log','Wer diese Rolle hat, kann sich nicht für das Team bewerben. Die Bewerbungs-Blacklist-Rolle zählt ebenfalls.',['Teamsperre-Rolle||select','Teamsperre-Log|teamsperre-logs|select']),
],
testphase:[
  S('Modul','',['Testphase']),
  F('Rollen','',['Testphase-Rolle||select','Rolle nach Testphase||select']),
  F('Dauer & Erinnerungen','Erinnerungen in Tagen vor dem Ende, z. B. 3,1. Bei Auto-Pass wird die Rolle danach nach Ablauf automatisch vergeben.',['Testphase Dauer (Tage)|14','Testphase Erinnerungen (Tage)|3,1','Testphase Auto-Pass|An|enum']),
  F('Kanäle','',['Testphase-Log|testphase-logs|select','Testphase-Erinnerungs-Kanal|testphase|select']),
  R('Entscheider','Admins dürfen immer.',['Testphase Manager'])
],
autoroles:[
  S('Auto-Rollen','',['Auto-Rollen aktiv','Auto-Rolle: Bots überspringen']),
  R('Rollen','',['Auto-Rolle']),
  F('Verzögerung','',['Auto-Rolle Verzögerung (Sekunden)|0'])
],
temprollen:[
  S('Modul','',['Temp-Rollen']),
  F('Log','',['Temp-Log|temprollen-logs|select']),
],
embeds:[
  S('Modul','Schaltet die Embed-Seite und den Slash-Command /say an oder aus.',['Embeds & Say']),
  K('Nachrichten','Beliebig viele Nachrichten im Staffora-Layout, jede mit Titel, Text, Farbe, Feldern, Bildern und Buttons. Der Staffora-Platzhalter bleibt immer unten.','embedMessages'),
  F('Schnell-Embed','Eine einzelne einfache Nachricht im Staffora-Layout. Emoji-Platzhalter: {check} {warn} {online} {ticket}.',['Embed-Titel||text','Embed-Text||area','Embed-Farbe|#8b5cf6','Embed-Kanal||select']),
  B('Senden','',['Embed senden'])
],
honeypot:[
  S('Modul','',['Honeypot']),
  F('Falle','Wer hier schreibt (kein Staff), wird bestraft.',['Honeypot-Kanal||select','Honeypot Strafe|Ban|enum','Honeypot Timeout Minuten|1440','Honeypot DM|An|enum','Honeypot-Log|honeypot-logs|select']),
  R('Ausnahmen','',['Honeypot Ausnahme-Rolle']),
  B('Hinweis','Sendet die Warnnachricht in den Honeypot-Kanal.',['Honeypot-Hinweis senden'])
],
rollenpanel:[
  S('Modul','',['Rollen-Panel']),
  K('Self-Roles-Panels','Mitglieder holen sich Rollen selbst – per Auswahlmenü, Buttons oder Reaktion. Erst ein Panel erstellen, Rollen wählen, dann senden. Erneutes Senden ersetzt die alte Nachricht.','selfRolePanels')
],
permrollen:[
  S('Modul','Perm-Rollen: Wer den Server verlässt und wieder beitritt, bekommt diese Rollen zurück.',['Perm-Rollen']),
  S('Verhalten','Aus = nur die unten gewählten Rollen werden gemerkt.',['Alle sicheren Rollen merken']),
  R('Rollen','Diese Rollen werden beim Verlassen gemerkt und beim Wiederbeitritt zurückgegeben. Rollen mit Admin-/Mod-Rechten werden aus Sicherheitsgründen nie automatisch zurückgegeben.',['Perm-Rollen Rollen']),
  F('Einstellungen','',['Perm-Rollen merken (Tage)|0','Perm-Rollen-Log|perm-rollen-log|select'])
],
privatvc:[
  S('Modul','Wer den Beitritts-Kanal betritt, bekommt einen eigenen Sprachkanal. Im Kanal-Chat steuert der Besitzer: sperren mit Wartebereich und Beitrittsanfragen, Limit, Name, Besitzer abgeben, rauswerfen und sperren. Leere Kanäle werden gelöscht.',['Private Sprachkanäle']),
  F('Kanäle','Der Bot braucht „Kanäle verwalten“ und „Mitglieder verschieben“. Ohne Kategorie landen die Kanäle in der Kategorie des Beitritts-Kanals.',['Privat-VC Beitritts-Voice||select','Privat-VC Kategorie||select']),
  F('Namen & Qualität','Platzhalter: %DISPLAY_NAME%, %USERNAME%, %USER_GLOBAL_NAME%. Die Bitrate wird auf das Maximum deines Boost-Levels begrenzt.',['Privat-VC Name|🔊 %DISPLAY_NAME%','Privat-VC Wartebereich-Name|⏳ Warten · %DISPLAY_NAME%','Privat-VC Bitrate (kbps)|64']),
  R('Dauerhafter Zugang','Diese Rollen kommen in jeden privaten Kanal, können ihn steuern und werden nie gesperrt – gedacht für Moderation.',['Privat-VC Zugriff'])
],
serverstats:[
  S('Modul','Sprachkanäle, deren Name eine Zahl zeigt – zum Beispiel Mitglieder oder offene Tickets. Beitreten kann niemand. Discord erlaubt nur wenige Umbenennungen, deshalb aktualisieren sich die Zahlen höchstens alle 5 Minuten.',['Server-Statistik'])
],
social:[
  S('Modul','Der Bot prüft Twitch und YouTube alle 2 Minuten auf Live-Streams und Feeds alle 10 Minuten auf neue Beiträge. Gepostet wird nur Neues, nie Altes.',['Social-Media']),
  K('Benachrichtigungen','Je Eintrag eine Quelle mit Discord-Kanal, Ping-Rolle und Text.','socialFeeds')
],
spiele:[
  S('Modul','Mitglieder spielen mit /spiel: Zahlenspiel im Kanal, Tic-Tac-Toe und Schere, Stein, Papier gegen andere, Würfel und Münze. Spielstände laufen nur kurz im Speicher und enden von selbst.',['Spiele']),
  S('Spiele','Jedes Spiel lässt sich einzeln abschalten.',['Zahlenspiel','Tic-Tac-Toe','Schere, Stein, Papier','Würfel & Münze']),
  F('Zahlenspiel','Die gesuchte Zahl liegt zwischen 1 und diesem Wert. Wer beim Start keinen Wert angibt, bekommt diesen.',['Zahlenspiel Maximum|100']),
  F('Kanal','Leer = Spiele laufen in jedem Kanal. Mit Auswahl nur dort.',['Spiele-Kanal||select'])
],
geburtstage:[
  S('Modul','Mitglieder tragen mit /geburtstag setzen ihren Geburtstag ein. Am Tag gratuliert der Bot einmal zur eingestellten Uhrzeit (Zeitzone unter Allgemein) und gibt bis zum Folgetag die Rolle.',['Geburtstage']),
  F('Gratulation','Platzhalter: %USER% (Erwähnung), %NAME%, %AGE% (nur wenn das Jahr eingetragen ist), %SERVER%.',['Geburtstags-Kanal|geburtstage|select','Geburtstags-Nachricht|Alles Gute zum Geburtstag, %USER%! 🎂','Geburtstags-Uhrzeit|9']),
  F('Rolle','Optional. Rollen mit Admin-/Mod-Rechten werden nie vergeben.',['Geburtstags-Rolle|Geburtstagskind|select'])
],
einladungen:[
  S('Modul','Zählt, wer wen eingeladen hat – Beitritte, Abgänge und die Rangliste (/einladungen). Der Bot braucht dafür „Server verwalten“. Gezählt wird ab dem Einschalten.',['Einladungs-Tracking']),
  F('Log','Platzhalter: %USER%, %INVITER%, %INVITES% (Einladungen des Einladenden), %CODE%, %SERVER%.',['Einladungs-Log|einladungen|select','Einladungs-Nachricht|%USER% ist beigetreten – eingeladen von %INVITER% (%INVITES% Einladungen).'])
],
starboard:[
  S('Modul','Nachrichten mit genug Reaktionen des eingestellten Emojis landen im Starboard-Kanal – mit Text, Bild und Link zur Nachricht.',['Starboard']),
  F('Starboard','Emoji: ein normales Emoji wie ⭐ oder ein Server-Emoji als <:name:id>.',['Starboard-Kanal|starboard|select','Starboard-Emoji|⭐','Starboard-Mindestanzahl|3']),
  S('Verhalten','Aus = die eigene Reaktion der Person, die geschrieben hat, zählt nicht.',['Eigene Sterne zählen'])
],
youtube:[
  S('Modul','Der Bot prüft alle 10 Minuten die YouTube-Kanäle und postet neue Videos. Kein API-Key nötig. Beim ersten Abruf merkt er sich nur die vorhandenen Videos.',['YouTube-Benachrichtigungen']),
  K('YouTube-Kanäle','Je YouTube-Kanal ein Eintrag mit Discord-Kanal, Ping-Rolle und Text.','ytFeeds')
],
allgemein:[
  F('Grunddaten','Sprache, Zeitzone und der Name in den Titeln der Panels und Protokolle (leer oder „Staffora“ = Staffora Bot).',['Sprache|de|select','System-Name|Staffora Bot','Zeitzone|Europe/Berlin','Log-Kanal|system-logs|select'])
],
module:[
  S('Module','Aus = Feature läuft nicht, die Kategorie wird ausgeblendet und die zugehörigen Slash-Commands verschwinden vom Server.',['Tickets','Warteraum','Admin Call','Büros','Duty','Bewerbungen','Teamverwaltung','Security','AutoMod','XP','Verify','Welcome/Leave','Partner','Fraktionen','Ausweis','Fly & Nametag','Sticky','Feedback','Aufgaben','Database','Abmeldung','Giveaway','Suggest','Interview','IC Panel','IC Moderation','Embeds & Say','Status & RP'])
],
tickets:[
  S('Modul','Tickets an/aus.',['Tickets']),
  K('Ticket-Panels','Erst ein Panel erstellen, dann öffnest du es und stellst Kanal, Titel, Text und Kategorien ein. Jedes Panel kann in einen eigenen Kanal.','ticketPanels'),
  K('Kategorien','Die Themen, aus denen Mitglieder beim Öffnen wählen. Jede Kategorie hat eigene Rollen, Discord-Kategorie und Texte.','ticketTypes'),
  K('Snippets','Vorbereitete Antworten für das Team. Im Ticket mit /snippet auswählen und senden.','ticketSnippets'),
  F('Allgemein','Log, Support-Rolle und Sperre für alle Tickets.',['Ticket-Log|ticket-logs|select','Support-Rolle|Support|select','Ticket-Blacklist-Rolle|Ticket-Blacklist|select']),
  F('Ticket-KI','Antwortet im Ticket auf Fragen der Person, die es geöffnet hat. Aus = die KI schreibt nie. Sobald das Team das Ticket übernimmt, hält sie sich raus. Der API-Key steht in der Bot-Konfiguration (.env). Pro Kategorie lässt sich die KI zusätzlich abschalten.',['Ticket-KI|Aus|enum']),
  F('Limits','',['Ticket-Limit pro User|3','Ticket-Limit Fenster Stunden|24']),
  F('Standard-Panel','Nur nötig, wenn du oben kein eigenes Panel erstellst: Dieses Panel wird mit „Ticket-Panel senden“ verschickt.',['Ticket-Panel-Kanal|tickets|select','Ticket-Kategorie|Support|select','Ticket-Panel-Titel|Erstelle hier ein Ticket','Ticket-Panel-Text|Klicke auf den Button, um ein Ticket zu öffnen.']),
  B('Panel','',['Ticket-Panel senden'])
],
warteraum:[
  S('Modul','',['Warteraum']),
  K('Warteraum','Erst den Warteraum (Voice-Kanal) erstellen, dann erscheinen die weiteren Einstellungen: Support-Modus, Übernahme, Support-VCs und Musik.','warteraumList'),
  F('Support-Modus','',['Support-VC Modus|Bestehende Channels|enum']),
  F('Übernahme & Support-VCs','Der Support-Fall mit dem Übernehmen-Button erscheint im Übernahme-Kanal. Feste Support-VCs gelten bei „Bestehende Channels“.',['Übernahme-Kanal|support-alerts|select','Support-VC Kategorie|Support VC|select']),
  R('Support VCs','Mehrere feste Support-VCs und XP-Räume.',['Feste Support-VCs','Support-Räume mit XP']),
  F('Musik','Preset oder eigene Datei. „Musik wiederholen“ An = Dauerschleife, Aus = einmal abspielen, dann verlässt der Bot den Kanal.',['Warteraum-Musik|An|enum','Musik wiederholen|An|enum','Musik-Preset|DE|enum']),
  F('Logs','',['Warteraum Claim-Log|warteraum-claim-logs|select'])
],
admincall:[
  S('Modul','',['Admin Call']),
  F('Panel & Log','',['Admin-Call-Panel|admin-call|select','Admin-Call-Log|admin-call-logs|select','Admin-Call Support-Rolle|Admin|select','Admin-Call Blacklist-Rolle|']),
  B('Panel','',['Admin-Call-Panel senden'])
],
offices:[
  S('Modul','',['Büros']),
  F('Auswahl','Büros mit gleicher Kategorie werden im Warteraum zusammengefasst. Ohne Kategorien sehen Mitglieder direkt alle Büros.',['Kategorien mehrfach wählbar|An|enum']),
  K('Büros','Erst ein Büro erstellen, dann öffnest du es und stellst Warteraum, Rolle und Büro-VC ein. Mehr als 25 Büros werden automatisch auf mehrere Auswahlmenüs verteilt.','officesList'),
  F('Log','',['Büro-Log|office-logs|select'])
],
applications:[
  S('Modul','',['Bewerbungen']),
  F('Panel & Log','',['Bewerbungs-Panel|applications|select','Bewerbungs-Log|application-logs|select','Bewerbungs-Blacklist-Rolle|']),
  K('Bewerbungs-Arten','Jede Art hat eigene Fragen, Log-Kanal und Rollen. Erst eine Art erstellen, dann öffnest du sie und stellst alles ein.','bewerbungTypes'),
  B('Panel','',['Bewerbungs-Panel senden'])
],
teamlist:[
  F('Teamliste','Titel und Kanal (kein Auto-Timer).',[
    'Teamliste-Kanal|teamlist|select',
    'Teamliste-Titel|Teamliste'
  ]),
  R('Rollen in der Liste','Reihenfolge = Discord-Hierarchie.',['Teamliste-Rollen']),
  B('Panel','',['Teamliste senden'])
],
team:[
  S('Modul','',['Teamverwaltung']),
  F('Logs','',['Team-Log|team-logs|select']),
  R('Rechte','Wer einladen und kicken darf. Warnen und Sperren richten sich nach der Ranglaufbahn.',['Team Invite Rolle','Team Kick Rolle']),
  F('Warns bis Kick','',['Team-Warns bis Auto-Kick|3'])
],
duty:[
  S('Modul','',['Duty']),
  F('Panel','Titel, Text und Kanal (GalaxyBot-Style Support-Bereitschaft).',[
    'Duty-Panel|duty|select',
    'Duty-Panel-Titel|Support-Bereitschaft',
    'Duty-Panel-Text|Trete die Supportbereitschaft an, um Benachrichtigungen zu neuen Support Fällen zu erhalten und diese übernehmen zu können. Nutze dafür den unteren Button.',
    'Duty-Rolle|On Duty|select'
  ]),
  F('Übernehmen nur mit Bereitschaft','Wenn An: nur User im Dienst können Tickets/Support übernehmen.',[
    'Duty Pflicht für Übernehmen|Aus|enum'
  ]),
  B('Panel','',['Duty-Panel senden'])
],
abmeldung:[
  S('Modul','',['Abmeldung']),
  F('Panel & Log','',['Abmelde-Panel|abmeldung|select','Abmelde-Log|abmeldung-logs|select','Abmeldung muss bestätigt werden|An|enum']),
  F('Panel-Text','Überschrift und Text des Panels. Leer = Standardtext.',['Abmelde-Panel Titel|Abmeldung','Abmelde-Panel Text||area']),
  F('Dauer','Mitglieder geben die Dauer frei ein, z. B. 12h, 3d oder 2w. Hier legst du die Grenzen fest.',['Mindestdauer (Stunden)|1','Maximaldauer (Tage)|90']),
  L('Abmelde-Gründe','Ein Grund pro Zeile. Mitglieder wählen einen davon. Ohne Einträge gibt es nur das Freitext-Feld.',['abmeldenReasons']),
  F('Freitext','Zusätzliches optionales Textfeld im Formular.',['Freitext erlauben|An|enum']),
  R('Rollen','Rollen, die für die Zeit der Abmeldung entfernt bzw. vergeben werden (ohne Auswahl: Staff-Rollen). Der Manager darf Anfragen annehmen oder ablehnen.',['Abmelde-Rolle entfernen','Abmelde-Rolle geben','Abmelde-Manager']),
  F('Nickname','Wird dem Namen vorangestellt, solange jemand abgemeldet ist.',['Abmelde-Nickname-Präfix|Abgemeldet']),
  B('Panel','',['Abmelde-Panel senden'])
],
feedback:[
  S('Modul','',['Feedback']),
  F('Panel & Log','',['Feedback-Kanal|feedback|select','Feedback-Log|feedback-logs|select']),
  B('Panel','',['Feedback-Panel senden'])
],
complaints:[
  S('Beschwerden','',['Beschwerden aktiv']),
  F('Panel','',['Beschwerde-Kanal|beschwerden|select','Beschwerde-Panel-Titel|Team-Beschwerde','Beschwerde-Panel-Text||area']),
  F('Tickets','',['Beschwerde-Kategorie||select']),
  R('Rollen','',['Beschwerde Support-Rolle']),
  B('Panel','',['Beschwerde-Panel senden'])
],
tasks:[
  S('Modul','',['Aufgaben']),
  F('Panel','',['Aufgaben-Panel|tasks|select']),
  R('Rechte','',['Aufgaben Manager','Aufgaben Claim']),
  B('Panel','',['Aufgaben-Panel senden'])
],
database:[
  S('Modul','',['Database']),
  F('Panel & Log','',['Database-Panel|database|select','Database-Log|database-logs|select']),
  R('Rechte','',['Database Manager']),
  F('Typen','Custom-Einträge über Panel: Teamsperre, Perm-Ban, Note, Custom + sticky Rollen.',[]),
  B('Panel','',['Database-Panel senden'])
],
factions:[
  S('Modul','',['Fraktionen']),
  F('Kanäle','',['Fraktions-Announce|faction-announce|select','Fraktions-Log|faction-logs|select']),
  R('Rechte','',['Frak Manager']),
  L('Fraktions-Bewerbungsfragen','',['factionAppQuestions'])
],
houses:[
  S('Modul','Hausliste mit Kauf-Buttons für freie Häuser. Die Häuser selbst verwaltest du weiter unten unter „Häuser verwalten“.',['Häuser']),
  F('Hausliste','Das Panel aktualisiert sich automatisch, sobald du unten ein Haus änderst.',['Hausliste-Kanal|houses|select','Hausliste Titel|Hausliste','Hausliste Text||area']),
  R('Rechte','',['Haus Manager']),
  B('Panel','',['Hausliste senden'])
],
icnames:[
  S('Modul','Mitglieder tragen ihren IC-Namen über ein Panel ein, das Team sucht ihn. Gelöscht wird er nur automatisch, wenn jemand aus dem Team gekickt wurde.',['IC-Namen']),
  F('Panel','',['IC-Namen-Panel-Kanal|ic-namen|select','IC-Namen-Panel Titel|IC-Name','IC-Namen-Panel Text||area']),
  F('Regeln','Nach einem Teamkick wird der IC-Name nach dieser Zeit gelöscht. Wird die Person vorher wieder aufgenommen, bleibt er erhalten. Team-Mitglieder und Admins dürfen immer suchen.',['Löschung nach Teamkick (Stunden)|24','Namen selbst ändern|An|enum','Team darf suchen|An|enum']),
  F('Log','Eintragen, Ändern, geplante Löschung, Abbruch und Löschung.',['IC-Namen-Log|ic-namen-logs|select']),
  R('Zusätzliche Such-Rollen','',['IC-Namen Suche Rollen']),
  B('Panel','',['IC-Namen-Panel senden'])
],
moderation:[
  F('Logs','',['Mod-Log|mod-logs|select']),
  R('Command Rechte','',['Ban Rolle','Kick Rolle','Timeout Rolle','Warn Rolle','Softban Rolle'])
],
records:[
  L('Strafgründe','Format: VDM | 1:warn,2:kick,3:ban',['modReasons']),
  F('Log','',['Strafregister-Log|records-logs|select'])
],
stats:[
  F('Stats','',['Stats Tickets|An|enum','Stats Support|An|enum','Stats Duty|An|enum'])
],
security:[
  S('Module','',['Security','Anti-Nuke','Anti-Raid']),
  F('Allgemein','Limits, Zeitfenster, Strafen und deren Dauer stellst du in den Regel-Karten oben ein.',[
    'Security-Log|security-logs|select',
    'Quarantäne-Rolle||select',
    'Externe Apps deaktivieren|An|enum'
  ]),
  R('Whitelist','',['Security Whitelist Rolle']),
  S('Ghost-Ping-Schutz','',['Ghost-Ping-Schutz aktiv','Ghost-Ping im Kanal melden','Ghost-Ping im Security-Log melden']),
  F('Ghost-Ping','',['Ghost-Ping Zeitfenster Sekunden|600','Ghost-Ping Aktion|Nur melden|enum','Ghost-Ping Limit|3']),
  F('Join Guard','Wörter für die Regel „Verbotener Name“ (Anti-Raid: Beitritte), mit Komma getrennt. Groß-/Kleinschreibung und Sonderzeichen spielen keine Rolle.',[
    'Raid Verbotene Namen'
  ])
],
welcome:[
  S('Nachrichten','',['Welcome-Nachricht aktiv','Leave-Nachricht aktiv']),
  F('Kanäle','',['Welcome-Kanal|welcome|select','Leave-Kanal|leave|select']),
  F('Texte','Platzhalter: {user} (Erwähnung) {userName} {userId} {server} {memberCount}',['Welcome Titel|Willkommen!','Welcome Text||area','Leave Titel|Tschüss','Leave Text||area','Welcome Ping|An|enum'])
],
verify:[
  S('Modul','',['Verify']),
  F('Panel & Rollen','',['Verify-Kanal|verify|select']),
  R('Rollen','',['Verify Rolle geben','Unverified Rolle']),
  S('Beitritt','',['Unverified bei Beitritt vergeben']),
  B('Panel','',['Verify-Panel senden'])
],
interview:[
  S('Modul','',['Interview']),
  L('Fragen','',['interviewQuestions']),
  F('Punkte','',['Interview Punkte Richtig|2','Interview Punkte Fast|1','Interview Punkte Falsch|0'])
],
automod:[
  S('Modul','',['AutoMod']),
  S('Filter','Welche Regeln greifen und wie hart, stellst du in der Karte „AutoMod: Regeln“ ein.',['AutoMod Filter aktiv']),
  F('Verbotene Wörter','',['AutoMod Verbotene Wörter||area']),
  R('Ausnahmen','',['AutoMod Ausnahme-Rollen']),
  F('Log','',['AutoMod-Log||select'])
],
suggest:[
  S('Modul','',['Suggest']),
  F('Kanal','',['Suggest-Kanal|suggestions|select','Suggest-Log|suggestions-log|select']),
  S('Ablauf','Diskussions-Thread je Vorschlag, Begründung beim Annehmen oder Ablehnen, Nachricht an den Ersteller.',['Suggest Diskussions-Thread','Suggest Thread nach Entscheidung löschen','Suggest Begründung abfragen','Suggest Ersteller per DM informieren','Suggest Anonym erlauben','Suggest Eigene Stimme erlauben']),
  R('Rechte','',['Suggest Einreichen Rolle','Suggest Annehmen Rolle']),
  L('Kategorien','z.B. Ingame, Discord, Team — Hinzufügen drücken',['suggestCategories'])
],
giveaway:[
  S('Modul','',['Giveaway']),
  F('Kanal','',['Giveaway-Kanal|giveaways|select']),
  R('Rechte','',['Giveaway Rolle'])
],
xp:[
  S('Modul','XP gibt es nur für Staff und nur für Staff-Aufgaben.',['XP']),
  K('XP-Gruppen','Erst eine Gruppe erstellen (z. B. Supporter mit allen Support-Rollen, Highteam mit allen Highteam-Rollen), dann öffnest du sie und stellst Zeitraum und Top-Zahl ein. Ohne Gruppen zählt die ganze Ranglaufbahn als eine Gruppe.','xpGroups'),
  F('Uprank & Kanäle','Wenn der Zeitraum einer Gruppe endet, bekommen die Besten einen Uprank in der Ranglaufbahn.',['XP Auto-Uprank|An|enum','XP Auswertungs-Kanal|xp-uprank|select','XP Rangliste Kanal|xp|select']),
  F('XP für Staff-Aufgaben','XP pro erledigter Aufgabe. 0 = diese Aufgabe gibt keine XP.',['XP Ticket übernehmen|15|text','XP Ticket schließen|8|text','XP Aufgabe übernehmen|12|text','XP Admin Call übernehmen|20|text','XP Warteraum übernehmen|15|text','XP Bewerbung bearbeiten|10|text','XP Interview führen|10|text','XP Anträge prüfen|4|text','XP Moderation|5|text','XP Team-Verwaltung|6|text']),
  F('Level & Level-Up','Aus allen gesammelten XP entsteht das Level (Level 1 bei der Basis, Level 2 bei 3× Basis, Level 3 bei 6× Basis …). Beim Aufstieg erscheint eine Nachricht im Staffora-Design, ohne dass jemand gepingt wird. Ohne eigenen Kanal wird nichts gepostet.',['XP Level-Up Nachrichten|An|enum','XP Level-Up Kanal|xp-levelup|select','XP Level-Basis|100|text']),
  F('Missbrauchsschutz','Verhindert XP-Farming: gleiche Aufgabe nur alle paar Sekunden, und pro Person nur bis zum Tageslimit (24 Stunden). 0 schaltet die jeweilige Sperre aus. Manuell im Dashboard vergebene XP sind ausgenommen.',['XP Cooldown (Sekunden)|15|text','XP Tageslimit|2500|text']),
  R('Von XP ausgeschlossene Rollen','Mitglieder mit einer dieser Rollen bekommen keine XP.',['XP Ausgeschlossene Rollen']),
  R('Von XP ausgeschlossene Support-Räume','Zeit in diesen Voice-Kanälen zählt nicht für Support-Voice-XP.',['XP Ausgeschlossene Voice-Kanäle']),
  F('Dienst & Support-Voice','Dienstzeit zählt beim Ausstempeln, Support-Voice beim Verlassen der Räume unter „Support-Räume mit XP“ (Warteraum-Seite).',['XP Dienst pro Stunde|10|text','XP Support-Voice pro Minute|2|text']),
  F('Feedback','XP für den bewerteten Staff je Sterne. Negative Werte ziehen XP ab.',['XP Feedback 1 Stern|-15|text','XP Feedback 2 Sterne|-5|text','XP Feedback 3 Sterne|8|text','XP Feedback 4 Sterne|15|text','XP Feedback 5 Sterne|25|text']),
  B('Panel','',['XP-Rangliste senden'])
],
rp:[
  S('Modul','Schaltet /rp-start, /rp-stop und /stats ein oder aus.',['Status & RP']),
  F('Server-Status-Panel','Das Panel zeigt Titel, Text, Owner, Spieler, Code und Online/Offline. Online/Offline und die Spielerzahl steuert das Team: /rp-start stellt auf Online, /rp-stop setzt die Spieler auf 0 und zeigt Offline, /stats players setzt die Spielerzahl.',[
    'Status-Panel Kanal|server-stats|select',
    'Status-Panel Titel|Server Stats',
    'Status-Panel Text||area',
    'Status-Panel Owner|',
    'Status-Panel Max Spieler|',
    'Server Code|'
  ]),
  R('Wer darf die Spielerzahl setzen?','Leer lassen = jedes Teammitglied der Ranglaufbahn (und Admins). Mit Auswahl nur diese Rollen (und Admins).',['Stats-Rollen']),
  F('RP-Ankündigung','Kanal für die Ankündigung bei /rp-start und /rp-stop, beim Dashboard-Knopf und beim Zeitplan. Ohne Kanal wird nichts gesendet.',['RP Announce|rp-announce|select']),
  F('Start-Nachricht','Leer = Standardtext. {code} wird durch den Servercode ersetzt.',['RP Start Titel|','RP Start Text||area']),
  F('Stopp-Nachricht','Leer = Standardtext.',['RP Stop Titel|','RP Stop Text||area']),
  F('Ping','Mit „Aus“ wird bei der Ankündigung niemand erwähnt, auch wenn unten Rollen eingestellt sind.',['RP Ping aktiv|An|enum']),
  R('Ping-Rollen','Diese Rollen werden bei Start bzw. Stopp erwähnt. Leer = kein Ping.',['RP Ping-Rolle (Start)','RP Ping-Rolle (Stopp)']),
  R('Wer darf /rp-start und /rp-stop?','Leer lassen = Staff und Admins. Mit Auswahl nur diese Rollen (und Admins).',['RP Manager']),
  F('Zeitplan (optional)','Kündigt automatisch zur Uhrzeit an (HH:MM, 24 Stunden). Leer = kein Zeitplan. Zeitzone: Minuten Unterschied zu UTC, z. B. 120 für Sommerzeit in Deutschland.',['RP Start-Zeit|','RP Stop-Zeit|','RP Zeitzone (Minuten zu UTC)|0']),
  B('Panel','Sendet das Panel einmal in den Stats-Kanal. Danach aktualisiert es sich selbst.',['Stats-Panel senden'])
],
partner:[
  S('Modul','',['Partner']),
  F('Kanal','',['Partner-Kanal|partners|select']),
  R('Rechte','',['Partner Manager']),
  B('Panel','',['Panel senden'])
],
ausweis:[
  S('Modul','',['Ausweis']),
  F('Kanäle','',['Ausweis-Kanal|ausweis|select','Ausweis-Log|ausweis-logs|select','Ausweis Request-Kanal|ausweis-request|select']),
  F('Antrag','Aus = Ausweise werden ohne Prüfung sofort ausgestellt. Einzelne Arten lassen sich unten bei „Ausweis-Arten“ auch einzeln auf „ohne Prüfung“ stellen.',['Antrag erforderlich|An|enum']),
  R('Rechte','Annehmen: prüft und entscheidet über Anträge. Beantragen: nur Personen mit einer dieser Rollen dürfen überhaupt einen Ausweis beantragen (leer = alle).',['Ausweis Annehmen Rolle','Ausweis Beantragen Rolle']),
  K('Ausweis-Arten','Jede Art hat eigene Felder (höchstens 5). Der Personalausweis bleibt immer erhalten.','ausweisTypes'),
  B('Panel','',['Ausweis-Panel senden'])
],
unban:[
  S('Modul','',['Appeals aktiv']),
  F('Appeal','',['Unban-Log|unban-logs|select','Appeals aktiv|An|enum','Nur bei aktivem Ban|An|enum']),
  L('Unban-Fragen','',['unbanQuestions']),
  R('Rechte','',['Unban Annehmen Rolle'])
],
sticky:[
  S('Modul','',['Sticky']),
  L('Sticky-Nachrichten','Pro Kanal eine Nachricht, die nach jeder neuen Nachricht wieder ganz unten steht. Änderungen übernimmt der Bot innerhalb von 2 Minuten. Höchstens 10 Kanäle.',['stickyList'])
],
fly:[
  S('Modul','',['Fly & Nametag']),
  F('Kanäle','Anfragekanal = hier steht das Panel. Staff-Kanal = dort bearbeitet das Team die Anfragen. Abschluss-Kanal = fertige Anfragen.',['Fly-Anfragekanal|fly-nametag|select','Fly-Staff-Kanal|fly-staff|select','Fly-Abschluss-Kanal|fly-erledigt|select','Fly-Log|fly-logs|select']),
  R('Rechte','Diese Rollen dürfen Anfragen übernehmen, abschließen oder ablehnen.',['Fly Staff-Rolle']),
  F('Panel-Text','',['Fly-Panel-Titel|Fly & Nametag','Fly-Panel-Text|Wähle dein Modell und trage deinen IC-Namen ein.']),
  B('Panel','',['Fly-Panel senden'])
],
dizzy:[
  S('Modul','',['Modul aktiv']),
  F('Kanal','',['Dizzy Control Kanal|dizzy|select','Dizzy Log|dizzy-logs|select']),
  B('Panel','',['Sticky senden'])
],
ic:[
  S('Modul','',['IC Panel']),
  R('Zugriff','',['IC Panel Zugriff']),
  F('Log','',['IC Log|ic-logs|select'])
],
icmod:[
  S('Modul','',['IC Moderation']),
  F('Panel & Log','Discord-Panel für Warn/Kick/Tempban/Permban (sync mit IC).',['IC-Mod Panel|ic-mod|select','IC-Mod Log|ic-mod-logs|select']),
  R('Rechte','',['IC Mod-Rolle','IC Log Remove Rolle']),
  B('Panel','',['IC-Mod-Panel senden'])
],
logview:[],
logs:[
  S('Modul','',['Audit-Log']),
  F('Audit-Log','Sammelt Aufnahmen, Beförderungen, Teamkicks, Rollen- und Namensänderungen sowie Admin-Aktionen mit Akteur, Person und Zeit in einem Kanal. Ohne Kanal ist der Audit-Log aus.',['Audit-Log-Kanal|audit-logs|select','Rollenänderungen loggen|An|enum','Namensänderungen loggen|An|enum','Admin-Aktionen loggen|An|enum']),
  F('Zentrale Logs','',['Log-Kanal|system-logs|select','Mod-Log|mod-logs|select','Ticket-Log|ticket-logs|select','Security-Log|security-logs|select'])
]
};

const KEY_MAP = {
  "Teamliste-Titel":"teamlistTitle","Team-Log":"teamLogChannelId","Team-Warns bis Auto-Kick":"teamWarnKickAt","Duty-Panel-Titel":"dutyPanelTitle","Duty-Panel-Text":"dutyPanelText","Duty Pflicht für Übernehmen":"requireDutyToClaim",
  "Database-Log":"databaseLogChannelId","Security Timeout Minuten":"securityTimeoutMinutes","Quarantäne-Rolle":"securityQuarantineRoleId","Interview Punkte Richtig":"interviewPointsCorrect","Interview Punkte Fast":"interviewPointsAlmost","Interview Punkte Falsch":"interviewPointsWrong",
  "Suggest Einreichen Rolle":"suggestSubmitRoleIds","XP Uprank Kanal":"xpAnnounceChannelId","Server-Stats Kanal":"serverStatsChannelId","RP Announce":"rpAnnounceChannelId","Unban-Log":"unbanRequestChannelId",
  "Dizzy Control Kanal":"ingameDizzyChannelId","Dizzy Log":"dizzyLogChannelId","Stats Tickets":"statsShowTickets","Stats Support":"statsShowSupport","Stats Duty":"statsShowDuty",
  "Audit-Log-Kanal":"auditLogChannelId","Rollenänderungen loggen":"auditLogRoles","Namensänderungen loggen":"auditLogNicknames","Admin-Aktionen loggen":"auditLogAdmin","Alle Rollen loggen":"auditLogAllRoles",
  "Teamsperre-Rolle":"teamsperreRoleId","Teamsperre-Log":"teamsperreLogChannelId",
  "Testphase-Rolle":"testphaseRoleId","Rolle nach Testphase":"testphasePassRoleId","Testphase Dauer (Tage)":"testphaseDays","Testphase Erinnerungen (Tage)":"testphaseReminderDays","Testphase Auto-Pass":"testphaseAutoPass","Testphase-Log":"testphaseLogChannelId","Testphase-Erinnerungs-Kanal":"testphaseNotifyChannelId","Testphase Manager":"testphaseManagerRoleIds",
  "Temp-Log":"tempRoleLogChannelId","Embed-Titel":"embedTitle","Embed-Text":"embedText","Embed-Farbe":"embedColor","Embed-Kanal":"embedChannelId",
  "Zahlenspiel":"gamesNumberOn","Tic-Tac-Toe":"gamesTttOn","Schere, Stein, Papier":"gamesRpsOn","Würfel & Münze":"gamesDiceOn","Zahlenspiel Maximum":"gamesNumberMax","Spiele-Kanal":"gamesChannelId",
  "Honeypot-Kanal":"honeypotChannelId","Honeypot Strafe":"honeypotStrafe","Honeypot Timeout Minuten":"honeypotTimeoutMin","Honeypot DM":"honeypotDm","Honeypot-Log":"honeypotLogChannelId","Honeypot Ausnahme-Rolle":"honeypotIgnoreRoleIds",
  "Auswahl-Panel-Kanal":"rolePanelChannelId","Rollen-Panel Titel":"rolePanelTitle","Rollen-Panel Text":"rolePanelText","Rollen-Panel Modus":"rolePanelModus","Rollen-Panel Rollen":"rolePanelRoleIds","Alle sicheren Rollen merken":"permRolesAll","Perm-Rollen Rollen":"permRoleIds","Perm-Rollen merken (Tage)":"permRolesDays","Perm-Rollen-Log":"permRolesLogChannelId","Privat-VC Beitritts-Voice":"pvHubChannelId","Privat-VC Kategorie":"pvCategoryId","Privat-VC Name":"pvName","Privat-VC Wartebereich-Name":"pvWaitName","Privat-VC Bitrate (kbps)":"pvBitrate","Privat-VC Zugriff":"pvAccessRoleIds","Team-Dashboard Zugriff":"teamDashRoleIds","Geburtstags-Kanal":"bdayChannelId","Geburtstags-Rolle":"bdayRoleId","Geburtstags-Nachricht":"bdayMessage","Geburtstags-Uhrzeit":"bdayHour","Einladungs-Log":"inviteLogChannelId","Einladungs-Nachricht":"inviteMessage","Starboard-Kanal":"starboardChannelId","Starboard-Emoji":"starboardEmoji","Starboard-Mindestanzahl":"starboardMin","Eigene Sterne zählen":"starboardSelf",

  "Stats Titel":"serverStatsTitle","Status-Panel Kanal":"serverStatsChannelId","Status-Panel Titel":"serverStatsTitle","Status-Panel Text":"serverStatsDescription","Status-Panel Owner":"serverStatsOwner","Status-Panel Max Spieler":"serverStatsMaxPlayers","Stats-Rollen":"statsManageRoleIds","Server Name":"serverStatsServerName","Server Online":"serverStatsOnline",
  "Players":"serverStatsPlayers","Max Players":"serverStatsMaxPlayers","Owner Roblox":"serverStatsOwnerRoblox",
  "Ingame Webhook Log":"ingameWebhookChannelId",
  "Suggest Kategorien":"suggestCategories","Suggest-Log":"suggestLogChannelId","Suggest Diskussions-Thread":"suggestThreads","Suggest Thread nach Entscheidung löschen":"suggestThreadDelete","Suggest Begründung abfragen":"suggestReasons","Suggest Ersteller per DM informieren":"suggestNotifyUser","Suggest Anonym erlauben":"suggestAnonymous","Suggest Eigene Stimme erlauben":"suggestSelfVote",
  "Nuke Channel Delete":"nukeChannelDeleteEnabled","Nuke Channel Delete Limit":"nukeChannelDeleteLimit","Nuke Channel Delete Aktion":"nukeChannelDeleteAction",
  "Nuke Channel Create":"nukeChannelCreateEnabled","Nuke Channel Create Limit":"nukeChannelCreateLimit","Nuke Channel Create Aktion":"nukeChannelCreateAction",
  "Nuke Role Delete":"nukeRoleDeleteEnabled","Nuke Role Delete Limit":"nukeRoleDeleteLimit","Nuke Role Delete Aktion":"nukeRoleDeleteAction",
  "Nuke Role Create":"nukeRoleCreateEnabled","Nuke Role Create Limit":"nukeRoleCreateLimit","Nuke Role Create Aktion":"nukeRoleCreateAction",
  "Nuke Ban":"nukeBanEnabled","Nuke Ban Limit":"nukeBanLimit","Nuke Ban Aktion":"nukeBanAction",
  "Nuke Kick":"nukeKickEnabled","Nuke Kick Limit":"nukeKickLimit","Nuke Kick Aktion":"nukeKickAction",
  "Nuke Webhook":"nukeWebhookEnabled","Nuke Webhook Limit":"nukeWebhookLimit","Nuke Webhook Aktion":"nukeWebhookAction",
  "Nuke Bot Add":"nukeBotAddEnabled","Nuke Bot Add Limit":"nukeBotAddLimit","Nuke Bot Add Aktion":"nukeBotAddAction",
  "Nuke Integration":"nukeIntegrationEnabled","Nuke Integration Limit":"nukeIntegrationLimit","Nuke Integration Aktion":"nukeIntegrationAction",
  "Nuke Guild Update":"nukeGuildUpdateEnabled","Nuke Guild Update Limit":"nukeGuildUpdateLimit","Nuke Guild Update Aktion":"nukeGuildUpdateAction",
  "Raid Join Wave":"raidJoinEnabled","Raid Join Limit":"raidJoinLimit","Raid Join Fenster":"raidJoinWindowSec","Raid Join Aktion":"raidJoinAction",
  "Raid Account Age":"raidAccountAgeEnabled","Raid Kein Avatar":"raidNoAvatarEnabled","Raid Kein Avatar Aktion":"raidNoAvatarAction","Raid Verbotene Namen":"raidBadNames","Raid Verbotene Namen Aktion":"raidBadNamesAction","Raid Min Account Tage":"raidMinAccountDays","Raid Account Age Aktion":"raidAccountAgeAction",
  "Raid Message Spam":"raidSpamEnabled","Raid Spam Limit":"raidSpamLimit","Raid Spam Fenster":"raidSpamWindowSec","Raid Spam Aktion":"raidSpamAction",
  "Raid Mention Spam":"raidMentionEnabled","Raid Mention Limit":"raidMentionLimit","Raid Mention Aktion":"raidMentionAction",
  "Raid Lockdown":"raidLockdownEnabled","Anti-Nuke Fenster Sekunden":"antiNukeWindowSec",

  "Channel löschen":"antiNukeChannelDeleteAction","Channel erstellen":"antiNukeChannelCreateAction",
  "Rolle löschen":"antiNukeRoleDeleteAction","Rolle erstellen":"antiNukeRoleCreateAction",
  "Mass Ban":"antiNukeBanAction","Mass Kick":"antiNukeKickAction",
  "Webhook erstellen":"antiNukeWebhookAction","Bot hinzufügen":"antiNukeBotAddAction",
  "Integration hinzufügen":"antiNukeIntegrationAction",
  "Join-Spam":"antiRaidJoinAction","Message-Spam":"antiRaidSpamAction",
  "Mention-Spam":"antiRaidMentionAction","Emoji-Spam":"antiRaidEmojiAction",
  "Security Standard-Aktion":"antiNukeAction",

  "Frak Manager":"factionManagerRoleIds","Haus Manager":"houseManagerRoleIds","Hausliste Titel":"hauslistePanelTitle","Hausliste Text":"hauslistePanelText",
  "IC-Namen-Panel-Kanal":"icNamePanelChannelId","IC-Namen-Panel Titel":"icNamePanelTitle","IC-Namen-Panel Text":"icNamePanelText","Löschung nach Teamkick (Stunden)":"icNameRemoveHours","Namen selbst ändern":"icNameSelfChange","Team darf suchen":"icNameSearchTeam","IC-Namen-Log":"icNameLogChannelId","IC-Namen Suche Rollen":"icNameSearchRoleIds",
  "IC-Mod Panel":"icModPanelChannelId","IC-Mod Log":"icModLogChannelId",
  "IC Log Remove Rolle":"modPanelRemoveRoleIds","IC Moderation":"icModeration",
  "Aufgaben Manager":"tasksManagerRoleIds","Aufgaben Claim":"tasksClaimRoleIds",
  "Teamliste-Rollen":"teamlistRoleIds","Team Invite Rolle":"teamInviteRoleIds","Team Kick Rolle":"teamKickRoleIds",
  "Ban Rolle":"banRoleIds","Kick Rolle":"kickRoleIds","Timeout Rolle":"timeoutRoleIds",
  "Warn Rolle":"warnRoleIds","Softban Rolle":"softbanRoleIds","Security Whitelist Rolle":"securityWhitelistRoleIds","Ghost-Ping-Schutz aktiv":"ghostPingEnabled","Ghost-Ping im Kanal melden":"ghostPingNotify","Ghost-Ping im Security-Log melden":"ghostPingLog","Ghost-Ping Zeitfenster Sekunden":"ghostPingMaxAgeSec","Ghost-Ping Aktion":"ghostPingAction","Ghost-Ping Limit":"ghostPingLimit",
  "Verify Rolle geben":"verifyRoleIds","Unverified Rolle":"unverifiedRoleIds","Suggest Annehmen Rolle":"suggestReviewRoleIds",
  "Giveaway Rolle":"giveawayRoleIds","Ausweis Annehmen Rolle":"ausweisStaffRoleIds","Ausweis Beantragen Rolle":"ausweisApplyRoleIds","Unban Annehmen Rolle":"unbanAcceptRoleIds",
  "Büro-Log":"officeLogChannelId","Fly-Anfragekanal":"flyNametagChannelId","Fly-Staff-Kanal":"flyNametagStaffChannelId","Fly-Abschluss-Kanal":"flyNametagCompletedChannelId","Fly-Log":"flyNametagLogChannelId","Fly Staff-Rolle":"flyNametagStaffRoleIds","Fly-Panel-Titel":"flyNametagPanelTitle","Fly-Panel-Text":"flyNametagPanelText","Strafregister-Log":"recordsLogChannelId",
  "Sprache":"language","Kategorien mehrfach wählbar":"officeCategoryMulti","System-Name":"systemName","Log-Kanal":"logChannelId","Zeitzone":"timezone",
  "Admin-Rolle":"adminRoleIds","Staff-Rolle":"staffRoleIds","Mod-Rolle":"modRoleIds",
  "IC Panel Zugriff":"ingameAccessRoleIds","IC Access Rolle":"ingameAccessRoleIds","IC Mod-Rolle":"ingameModRoleIds","IC Log":"ingameLogChannelId",
  "Database Manager":"databaseManagerRoleIds","Partner Manager":"partnerManagerRoleIds","HighTeam":"highTeamRoleIds",
  "Ticket-Panel-Titel":"ticketPanelTitle","Ticket-Panel-Text":"ticketPanelText","Ticket-Panel-Kanal":"ticketPanelChannelId","Ticket-Log":"ticketLogChannelId","Ticket-Kategorie":"ticketCategoryId",
  "Support-Rolle":"ticketSupportRoleIds","Ticket-Blacklist-Rolle":"ticketBlacklistRoleIds",
  "Ticket-Limit pro User":"ticketLimitPerUser","Ticket-Limit Fenster Stunden":"ticketLimitWindowHours",
  "Warteraum Voice":"warteraumVoiceChannelId","Übernahme-Kanal":"supportTextChannelId",
  "Warteraum-Musik":"warteraumMusicEnabled","Musik wiederholen":"warteraumMusicRepeat","Musik-Preset":"warteraumMusicPreset",
  "Support-VC Kategorie":"supportVcCategoryId",
  "Support-VC Modus":"supportVcMode","Feste Support-VCs":"supportFixedVoiceIds","Support-Räume mit XP":"supportXpVoiceIds",
  "Warteraum Claim-Log":"warteraumClaimLogChannelId",
  "Admin-Call-Panel":"adminCallPanelChannelId","Admin-Call-Log":"adminCallLogChannelId",
  "Admin-Call Support-Rolle":"adminCallSupportRoleIds","Admin-Call Blacklist-Rolle":"adminCallBlacklistRoleIds",
  "Büro-Warteraum":"officeWaitingChannelId","Büro-Bereitschafts-Rolle":"officePingRoleIds",
  "Bewerbungs-Panel":"bewerbungPanelChannelId","Bewerbungs-Log":"appLogChannelId","Rolle bei Annahme":"applicationAcceptRoleIds",
  "Bewerbungs-Blacklist-Rolle":"applicationBlacklistRoleIds",
  "Teamliste-Kanal":"teamlistChannelId","Rollen in Teamliste":"teamlistRoleIds",
  "Duty-Panel":"dutyPanelChannelId","Duty-Rolle":"dutyRoleIds","Clock-Log":"clockLogChannelId",
  "Rollen bei Invite":"teamInviteRoleIds","Rollen bei Kick entfernen":"teamKickRoleIds",
  "Team Invite/Kick Log":"teamLogChannelId","Team-Warns bis Kick":"teamWarnsUntilKick",
  "Abmelde-Panel":"abmeldungPanelChannelId","Abmelden-Panel":"abmeldenPanelChannelId","Abmelde-Log":"abmeldungLogChannelId",
  "Abmeldung muss bestätigt werden":"abmeldungRequireApproval","Abmelde-Panel Titel":"abmeldenPanelTitle","Abmelde-Panel Text":"abmeldenPanelText","Mindestdauer (Stunden)":"abmeldenMinHours","Maximaldauer (Tage)":"abmeldenMaxDays","Freitext erlauben":"abmeldenFreeText","Abmelde-Rolle entfernen":"abmeldenRoleIds","Abmelde-Rolle geben":"abmeldenGiveRoleIds","Abmelde-Manager":"abmeldenManagerRoleIds","Abmelde-Nickname-Präfix":"abmeldenNickPrefix",
  "Feedback-Kanal":"feedbackChannelId","Feedback-Log":"feedbackLogChannelId",
  "Activity-Check-Kanal":"activityCheckChannelId","Activity-Check Dauer":"activityCheckDurationMin","Activity-Check Text":"activityCheckText",
  "Aufgaben-Panel":"tasksPanelChannelId","Aufgaben-Log":"tasksLogChannelId",
  "Aufgaben-Manager":"tasksManagerRoleIds","Aufgaben Claim-Rolle":"tasksClaimRoleIds",
  "Database-Panel":"databasePanelChannelId",
  "Fraktions-Announce":"factionAnnounceChannelId","Fraktions-Log":"factionLogChannelId","Fraktions-Warns bis Kick":"factionWarnsUntilKick",
  "Hausliste-Kanal":"hauslisteChannelId","Häuser auf Ausweis anzeigen":"ausweisShowHouses",
  "Mod-Log":"modLogChannelId",
  "Warn Permission":"permWarnRoleIds","Kick Permission":"permKickRoleIds","Ban Permission":"permBanRoleIds",
  "Timeout Permission":"permTimeoutRoleIds","Softban Permission":"permSoftbanRoleIds","Note Permission":"permNoteRoleIds",
  "AutoMod Filter aktiv":"autoModEnabled","AutoMod Links löschen":"autoModDeleteLinks","AutoMod Max. Großbuchstaben (%)":"autoModMaxCaps","AutoMod Verbotene Wörter":"autoModWords","AutoMod Ausnahme-Rollen":"autoModIgnoreRoleIds",
  "AutoMod-Log":"autoModLogChannelId","Strafregister-Log":"recordsLogChannelId","Security-Log":"securityLogChannelId",
  "Externe Apps deaktivieren":"securityDisableExternalApps","Externe-Apps Rolle":"securityExternalAppsRoleIds",
  "Anti-Nuke":"antiNukeEnabled","Anti-Raid":"antiRaidEnabled","Backup Whitelist-Rolle":"backupWhitelistRoleIds",
  "Welcome-Kanal":"welcomeChannelId","Leave-Kanal":"leaveChannelId","Auto-Rolle":"autoRoleIds","Beschwerden aktiv":"complaintEnabled","Beschwerde-Kanal":"complaintPanelChannelId","Beschwerde-Panel-Titel":"complaintPanelTitle","Beschwerde-Panel-Text":"complaintPanelText","Beschwerde-Kategorie":"complaintCategoryId","Beschwerde Support-Rolle":"complaintSupportRoleIds","Auto-Rollen aktiv":"autoRolesEnabled","Auto-Rolle: Bots überspringen":"autoRoleSkipBots","Auto-Rolle Verzögerung (Sekunden)":"autoRoleDelaySec","Welcome-Nachricht aktiv":"welcomeEnabled","Leave-Nachricht aktiv":"leaveEnabled","Unverified bei Beitritt vergeben":"verifyAutoUnverified",
  "Welcome Titel":"welcomeTitle","Welcome Text":"welcomeText","Welcome Ping":"welcomePing",
  "Leave Titel":"leaveTitle","Leave Text":"leaveText",
  "Verify-Kanal":"verifyChannelId","Verify-Rolle":"verifyRoleIds","Unverified-Rolle":"unverifiedRoleId",
  "Interview-Log":"interviewLogChannelId","Interview Min. Punkte":"interviewMinPoints",
  "Suggest-Kanal":"suggestChannelId","Suggest Manager":"suggestManagerRoleIds",
  "Giveaway-Kanal":"giveawayChannelId","Giveaway Manager":"giveawayManagerRoleIds",
  "Partner-Kanal":"partnerChannelId","Partner-Log":"partnerLogChannelId","Boost-Kanal":"boostChannelId",
  "XP Uprank Announce":"xpUprankChannelId","XP für Uprank":"xpUprankThreshold",
  "RP-Announce-Kanal":"rpAnnounceChannelId","RP Start Titel":"rpStartTitle","RP Start Text":"rpStartText",
  "RP Stop Titel":"rpStopTitle","RP Ping aktiv":"rpPingEnabled","RP Ping-Rolle (Start)":"rpPingRoleIds","RP Ping-Rolle (Stopp)":"rpStopPingRoleIds","RP Manager":"rpManagerRoleIds","RP Start-Zeit":"rpScheduleStart","RP Stop-Zeit":"rpScheduleStop","RP Zeitzone (Minuten zu UTC)":"rpScheduleUtcOffsetMin","RP Stop Text":"rpStopText",
  "Stats-Panel-Kanal":"serverStatsChannelId","Stats-Kanal":"teamStatsChannelId","Server Code":"serverStatsCode","Server Name":"serverStatsServerName",
  "Ausweis-Kanal":"ausweisChannelId","Ausweis-Log":"ausweisLogChannelId","Ausweis Request-Kanal":"ausweisRequestChannelId","Antrag erforderlich":"ausweisRequireApplication",
  "Ausweis Annehmen":"ausweisStaffRoleIds","Max. Zusatz-Ausweise":"ausweisMaxExtra",
  "Appeals aktiv":"unbanRequestEnabled","Nur bei aktivem Ban":"unbanRequireActiveBan","Appeal-Log":"unbanRequestChannelId",
  "Appeal Manager":"unbanManagerRoleIds",
  "Dizzy-Control-Kanal":"ingameDizzyChannelId","Dizzy-Log-Kanal":"ingameDizzyLogChannelId",
  "Ticket-KI":"aiAssistEnabled","XP Ticket übernehmen":"xpTicketClaim",
  "XP Auto-Uprank":"xpAutoUprank","XP Auswertungs-Kanal":"xpAnnounceChannelId","XP Rangliste Kanal":"xpUprankChannelId",
  "XP Ticket schließen":"xpTicketClose","XP Aufgabe übernehmen":"xpTaskClaim","XP Admin Call übernehmen":"xpAdminCallClaim","XP Warteraum übernehmen":"xpWarteraumClaim",
  "XP Bewerbung bearbeiten":"xpApplication","XP Interview führen":"xpInterview","XP Anträge prüfen":"xpReview","XP Moderation":"xpModAction","XP Team-Verwaltung":"xpTeamAction",
  "XP Level-Up Nachrichten":"xpLevelUpEnabled","XP Level-Up Kanal":"xpLevelUpChannelId","XP Level-Basis":"xpLevelBase","XP Cooldown (Sekunden)":"xpCooldownSec","XP Tageslimit":"xpDailyCap",
  "XP Ausgeschlossene Rollen":"xpExcludedRoleIds","XP Ausgeschlossene Voice-Kanäle":"xpExcludedChannelIds",
  "XP Dienst pro Stunde":"xpPerDutyHour","XP Support-Voice pro Minute":"xpPerVcMinute",
  "XP Feedback 1 Stern":"xpFeedbackStar1","XP Feedback 2 Sterne":"xpFeedbackStar2","XP Feedback 3 Sterne":"xpFeedbackStar3","XP Feedback 4 Sterne":"xpFeedbackStar4","XP Feedback 5 Sterne":"xpFeedbackStar5"
};

const MODULE_MAP = {
  "Embeds & Say":"embedBuilder","Status & RP":"statusPanel",
  "Spiele":"games","Social-Media":"social","Häuser":"houses","IC-Namen":"icNames","Teamsperre":"teamsperre","Testphase":"testphase","Temp-Rollen":"tempRoles","Honeypot":"honeypot","Rollen-Panel":"rolePanel","Perm-Rollen":"permRoles","Private Sprachkanäle":"privateVoice","Server-Statistik":"statChannels","Team-Dashboard":"teamDashboard","Geburtstage":"birthdays","Einladungs-Tracking":"inviteTracker","Starboard":"starboard","YouTube-Benachrichtigungen":"youtube",
  "Tickets":"tickets","Warteraum":"warteraum","Admin Call":"adminCall","Büros":"offices","Duty":"duty",
  "Bewerbungen":"applications","Teamverwaltung":"team","Security":"security","AutoMod":"automod","XP":"xp",
  "Verify":"verify","Welcome/Leave":"welcomeLeave","Audit-Log":"auditLog","Partner":"partner","Fraktionen":"factions","Ausweis":"ausweis","Fly & Nametag":"flyNametag","Sticky":"sticky",
  "Feedback":"feedback","Aufgaben":"tasks","Database":"database","Abmeldung":"abmeldung","Giveaway":"giveaway",
  "Suggest":"suggest","Interview":"interview","IC Panel":"icPanel","IC Moderation":"icModeration","Security Kick":"securityActionKick","Security Ban":"securityActionBan","Security Timeout":"securityActionTimeout","Security Warn":"securityActionWarn","Security Nachricht löschen":"securityActionDeleteMsg","Bots entfernen":"securityRemoveBots","Webhooks entfernen":"securityRemoveWebhooks","Integrationen entfernen":"securityRemoveIntegrations","Modul aktiv":"dizzy","XP aktiv":"xp",
};

const PANEL_CHANNEL = {
  "embed":"embedChannelId","honeypot":"honeypotChannelId","rollenpanel":"rolePanelChannelId",
  "tickets":"ticketPanelChannelId","ticket":"ticketPanelChannelId",
  "adminCall":"adminCallPanelChannelId","admincall":"adminCallPanelChannelId","admin_call":"adminCallPanelChannelId",
  "applications":"bewerbungPanelChannelId","bewerbung":"bewerbungPanelChannelId","app":"bewerbungPanelChannelId",
  "duty":"dutyPanelChannelId","online_admin":"dutyPanelChannelId",
  "feedback":"feedbackChannelId","complaint":"complaintPanelChannelId","tasks":"tasksPanelChannelId",
  "database":"databasePanelChannelId","teamlist":"teamlistChannelId","team_list":"teamlistChannelId",
  "abmeldung":"abmeldungPanelChannelId","abmelden":"abmeldungPanelChannelId","abmeldenPanel":"abmeldenPanelChannelId",
  "verify":"verifyChannelId","hausliste":"hauslisteChannelId","ic_names":"icNamePanelChannelId",
  "serverStats":"serverStatsChannelId","server_stats":"serverStatsChannelId","stats":"serverStatsChannelId",
  "ausweis":"ausweisChannelId","fly":"flyNametagChannelId","dizzySticky":"ingameDizzyChannelId",
  "icMod":"icModPanelChannelId","modpanel":"icModPanelChannelId",
  "partner":"partnerChannelId","suggest":"suggestChannelId","giveaway":"giveawayChannelId",
  "xp_panel":"xpUprankChannelId","interview":"interviewPanelChannelId","fraktionsliste":"fraktionslistePanelChannelId"
};
const PANEL_MAP = {
  "Embed senden":"embed","Honeypot-Hinweis senden":"honeypot","Rollen-Panel senden":"rollenpanel",
  "Ticket-Panel senden":"tickets","XP-Rangliste senden":"xp_panel","Admin-Call-Panel senden":"adminCall","Bewerbungs-Panel senden":"applications",
  "Sticky senden":"dizzySticky","Stats-Panel senden":"serverStats","Duty-Panel senden":"duty",
  "Feedback-Panel senden":"feedback","Aufgaben-Panel senden":"tasks","Database-Panel senden":"database",
  "Teamliste senden":"teamlist","Abmelde-Panel senden":"abmelden","Verify-Panel senden":"verify","Beschwerde-Panel senden":"complaint",
  "Hausliste senden":"hausliste","IC-Namen-Panel senden":"ic_names","Ausweis-Panel senden":"ausweis","Fly-Panel senden":"fly","Panel senden":"applications","IC-Mod-Panel senden":"modpanel","Ingame-Panel senden":"modpanel","IC-Panel senden":"modpanel","Mod-Panel senden":"modpanel"
};


const API = window.StafforaAPI;
window.API = API;
let state = {
  guildId: null, guilds: [], config: {}, settings: {},
  channels: [], roles: [], categories: [], user: null,
  currentCat: null, currentRoleKey: null, _tempMulti: {}, modules: {},
  pending: {}, dirty: false, dirtyCats: new Set(), extraSavers: {}, extraDirty: {}, saving: false, saveError: false,
  _health: null, _sys: null, _statusErr: ''
};
window.dashState = state;

let __toastTimer = null;
function toast(msg, kind){
  const t=document.getElementById('toast');
  if(!t) return;
  let m = String(msg == null ? '' : msg), k = kind;
  if (!k) {
    if (m === 'Error') { m = 'Das hat nicht geklappt. Bitte Eingaben prüfen.'; k = 'err'; }
    else if (m === 'OK') { m = 'Aktualisiert'; k = 'ok'; }
    else if (m === '…' || /…$/.test(m)) { if (m === '…') m = 'Lade …'; k = 'busy'; }
    else if (/^Sende/.test(m)) k = 'busy';
    else if (/^(Gespeichert|Gesendet|Gesperrt|Sperre aufgehoben|Aufgehoben|Entfernt|Vergeben|Gestartet|Beendet|Neu ausgelost|Hochgeladen|Aktualisiert|Ranglaufbahn gespeichert|Testphase gestartet|Giveaway gestartet|Verworfen|Kanäle und Rollen aktualisiert|Serverliste aktualisiert)/.test(m)) k = 'ok';
    else if (/(fehl|nicht |ungültig|error|zu groß|keine datei|mindestens|wählen|angeben)/i.test(m)) k = 'err';
  }
  t.textContent = m; t.dataset.kind = k || 'info'; t.classList.add('show');
  clearTimeout(__toastTimer);
  __toastTimer = setTimeout(()=>t.classList.remove('show'), k === 'busy' ? 20000 : k === 'err' ? 4600 : 2400);
}
function $(id){ return document.getElementById(id); }
function escapeHtml(s){
  return String(s||'').replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}
function infoTip(text){
  const t = String(text == null ? '' : text).replace(/<[^>]*>/g,'').replace(/"/g,'&quot;').trim();
  return t ? '<button type="button" class="info" data-tip="' + t + '" aria-label="' + t + '">i</button>' : '';
}
function formatMembers(n){
  if (n == null || n === '' || isNaN(Number(n))) return '';
  return Number(n).toLocaleString(LOC()) + ' Mitglieder';
}

const ICON = {
  refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
  server: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/></svg>',
  support: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/></svg>',
  team: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14c2.5 0 4.5 2 4.5 4.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
};

/* Linien-Icons der Seitenleiste (nur Dekoration, Beschriftung steht daneben) */
const NAV_PATH = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
  pin: '<path d="M12 17v5"/><path d="M9 3h6l-1 6 3 3H7l3-3z"/>',
  ticket: '<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/><path d="M14 6v12"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>',
  clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14c2.5 0 4.5 2 4.5 4.5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  checks: '<path d="M4 6l2 2 3-3M4 14l2 2 3-3M13 7h7M13 15h7"/>',
  database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.8-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 14h3"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  heart: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
  verify: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9M12 8c-1.5-4-6-4-5 0M12 8c1.5-4 6-4 5 0"/>',
  zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  radio: '<circle cx="12" cy="12" r="2"/><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  plane: '<path d="M3 11l18-8-8 18-2-8z"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2-3 2M12 15h5"/>',
  alert: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  flask: '<path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 9V3"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
  drop: '<path d="M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-4 3-6 6-10z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  badge: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6 1.2 0 2.3.3 3.2.9"/><path d="M17.5 12l3 1v2.5c0 2-1.3 3.4-3 4-1.7-.6-3-2-3-4V13z"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>'
};
const NAV_ICON = {
  home:'home', ranglaufbahn:'trend', embeds:'layout', teamsperre:'pause', testphase:'flask', temprollen:'hourglass', autoroles:'users', complaints:'flag', logview:'book', honeypot:'drop', rollenpanel:'tag', permrollen:'key', privatvc:'mic', serverstats:'trend', medien:'palette', zugriff:'lock', botprofil:'idcard', teamdash:'users', premium:'zap', custombot:'terminal', geburtstage:'calendar', spiele:'zap', social:'bell', einladungen:'link', starboard:'chat', youtube:'bell',
  allgemein:'sliders', module:'grid', tickets:'ticket', warteraum:'headset', admincall:'bell', offices:'building', applications:'clipboard', teamlist:'list',
  team:'users', duty:'clock', abmeldung:'calendar', feedback:'chat', tasks:'checks', database:'database', factions:'flag', houses:'home', icnames:'idcard',
  moderation:'shield', sanktionen:'ban', records:'book', automod:'filter', security:'lock', welcome:'heart', verify:'verify', interview:'mic', suggest:'bulb', giveaway:'gift', xp:'zap',
  rp:'radio', partner:'link', ausweis:'idcard', fly:'plane', unban:'ban', dizzy:'eye', ic:'terminal', icmod:'alert', sticky:'pin', logs:'file', stats:'bars', staffteam:'badge'
};
function navIcon(id){
  const p = NAV_PATH[NAV_ICON[id]];
  return p ? `<span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${p}</svg></span>` : '<span class="nav-ico" aria-hidden="true"></span>';
}

/* ---------- Änderungen merken, anzeigen und sicher speichern ---------- */
function isDirty(){ return !!state.dirty || Object.values(state.extraDirty || {}).some(Boolean); }
function paintSaveState(force){
  const dirty = isDirty();
  const mode = force || (state.saving ? 'saving' : state.saveError ? 'error' : dirty ? 'dirty' : 'clean');
  const text = { clean: 'Alles gespeichert', dirty: 'Ungespeicherte Änderungen', saving: 'Speichert …', error: 'Nicht gespeichert' }[mode];
  document.querySelectorAll('.save-state').forEach(el => { el.dataset.state = mode; el.textContent = text; });
  const d = $('discardAll'); if (d) d.hidden = !dirty;
  document.body.classList.toggle('has-changes', dirty || mode === 'saving' || mode === 'error');
  document.querySelectorAll('.nav-link').forEach(x => x.classList.toggle('is-dirty', state.dirtyCats.has(x.dataset.cat)));
}
function markDirty(){
  state.dirty = true; state.saveError = false;
  if (state.currentCat) state.dirtyCats.add(state.currentCat);
  paintSaveState();
}
function markClean(){
  state.dirty = false; state.saveError = false; state.pending = {};
  state.dirtyCats.clear();
  Object.keys(state.extraDirty).forEach(k => { state.extraDirty[k] = false; });
  paintSaveState('clean');
}
function setExtraDirty(name, on){
  state.extraDirty[name] = !!on;
  if (on) { state.saveError = false; if (state.currentCat) state.dirtyCats.add(state.currentCat); }
  else if (!isDirty()) state.dirtyCats.clear();
  paintSaveState();
}
/* Zahlen- und Datumsformat folgt der Sprache (i18n.js) */
function LOC(){ return (window.StafforaI18n && window.StafforaI18n.locale) || 'de-DE'; }
function onPanelEdit(ev){
  const el = ev.target;
  if (!el || !el.getAttribute || (el.closest && el.closest('.rc-root, .live-block, .file-upload-block'))) return;
  const k = el.getAttribute('data-key');
  if (!k || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return;
  state.pending[k] = el.value === '' ? null : el.value;
  if (k === 'language' && window.StafforaI18n) StafforaI18n.set(el.value);
  markDirty();
}
window.addEventListener('beforeunload', (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Aktualisieren ---------- */
let __refreshArm = 0, __refreshTimer = null;
function applyDiscord(disc){
  const all = (disc && disc.channels) || [];
  const isCat = (c) => { const t = c.type; return t === 4 || t === '4' || t === 'GUILD_CATEGORY' || Number(t) === 4; };
  state.categories = all.filter(isCat);
  state.channels = all.filter(c => !isCat(c));
  state.roles = (disc && disc.roles) || [];
}
async function refreshDiscordData(){
  if (!state.guildId) { toast('Zuerst Server wählen'); return false; }
  try {
    toast('Kanäle und Rollen werden geladen …', 'busy');
    applyDiscord(await API.discord(state.guildId, true));
    if (state.currentCat) openCategory(state.currentCat);
    toast('Kanäle und Rollen aktualisiert', 'ok');
    return true;
  } catch (e) { toast((e && e.message) ? String(e.message).slice(0, 140) : 'Kanäle und Rollen konnten nicht geladen werden', 'err'); return false; }
}
async function refreshServers(){
  try {
    toast('Serverliste wird geladen …', 'busy');
    const g = await API.guilds(true);
    state.guilds = Array.isArray(g) ? g : ((g && (g.guilds || g.servers)) || []);
    renderServerList();
    toast('Serverliste aktualisiert', 'ok');
  } catch (e) { toast((e && e.message) ? String(e.message).slice(0, 140) : 'Serverliste konnte nicht geladen werden', 'err'); }
}
async function refreshPage(){
  if (!state.guildId) { await refreshServers(); return; }
  if (isDirty() && Date.now() > __refreshArm) {
    __refreshArm = Date.now() + 4500;
    const b = $('refreshPage');
    if (b) { b.dataset.armed = '1'; b.lastChild.textContent = ' Änderungen verwerfen?'; clearTimeout(__refreshTimer); __refreshTimer = setTimeout(() => { const x = $('refreshPage'); if (x) { delete x.dataset.armed; x.lastChild.textContent = ' Aktualisieren'; } }, 4500); }
    toast('Du hast ungespeicherte Änderungen. Zum Verwerfen und Neuladen noch einmal klicken.', 'err');
    return;
  }
  __refreshArm = 0;
  const b = $('refreshPage'); if (b) b.classList.add('is-spinning');
  try { await loadGuild(state.guildId, { refresh: true }); try { refreshStatus(); } catch (_) {} }
  finally { const x = $('refreshPage'); if (x) x.classList.remove('is-spinning'); }
}
async function discardChanges(){
  if (!state.guildId) return;
  __refreshArm = Date.now() + 1000;
  await loadGuild(state.guildId, { refresh: false, quiet: true });
  toast('Verworfen', 'ok');
}

function setServerMeta(g){
  if (!g) return;
  const name = g.name || g.id || 'Server';
  const sn = $('serverName');
  if (sn) sn.textContent = name;
  const btn = $('serverButton');
  if (btn) {
    let small = btn.querySelector('small');
    if (!small) {
      const grow = btn.querySelector('.grow');
      if (grow) { small = document.createElement('small'); grow.appendChild(small); }
    }
    if (small) {
      const mc = g.memberCount != null ? formatMembers(g.memberCount) : '';
      small.textContent = mc ? (mc + ' · Online') : 'Online';
    }
    const iconEl = btn.querySelector('.server-icon');
    if (iconEl) {
      if (consentImg(g.icon)) {
        iconEl.innerHTML = '<img src="'+escapeHtml(consentImg(g.icon))+'" alt="" style="width:100%;height:100%;border-radius:inherit;object-fit:cover">';
      } else {
        iconEl.textContent = (name||'S').charAt(0).toUpperCase();
      }
    }
  }
  const hint = $('serverHint');
  if (hint) hint.textContent = name;
}

/* Pfad in der Kopfleiste: Server / Gruppe / Seite */
function paintCrumbs(groupName, pageName){
  const g = $('crumbGroup'), p = $('crumbPage');
  if (g) g.textContent = groupName || '';
  if (p) p.textContent = pageName || '';
}

/* Modul-Hinweis oben auf Modul-Seiten: zeigt den Zustand und schaltet das Modul um */
function moduleKeyForCat(catId){
  const key = CAT_MODULE[catId];
  return key || '';
}
/** Modul sofort ein-/ausschalten und speichern (kein extra „Speichern“). Bei Fehler wird zurückgesetzt. */
async function setModule(key, on){
  if (!state.guildId || !API || !API.getToken || !API.getToken()) { toast('Bitte erst anmelden und einen Server wählen', 'err'); return false; }
  if (!state.modules) state.modules = {};
  const prev = state.modules[key];
  state.modules[key] = on;
  try { buildNav(); } catch (_) {}
  try {
    await API.patchModules(state.guildId, { [key]: on });
    toast(on ? 'Modul aktiviert' : 'Modul ausgeschaltet');
    return true;
  } catch (e) {
    if (prev === undefined) delete state.modules[key]; else state.modules[key] = prev;
    try { buildNav(); } catch (_) {}
    toast(e && e.message ? String(e.message).slice(0, 140) : 'Speichern fehlgeschlagen', 'err');
    return false;
  }
}
function paintModuleBanner(catId){
  const panel = $('settingsPanel'); if (!panel) return;
  const old = panel.querySelector('.mod-banner'); if (old) old.remove();
  panel.classList.remove('module-off');
  const key = moduleKeyForCat(catId);
  const heading = panel.querySelector('.settings-heading');
  if (!key || !heading) return;
  const on = (state.modules || {})[key] !== false;
  panel.classList.toggle('module-off', !on);
  const el = document.createElement('div');
  el.className = 'mod-banner'; el.dataset.on = on ? '1' : '0'; el.dataset.module = key;
  el.innerHTML = '<div class="mb-text"><b>' + (on ? 'Modul aktiv' : 'Modul ausgeschaltet') + '</b>' +
    '<p>' + (on ? 'Das Modul läuft auf diesem Server.' : 'Im Bot nicht nutzbar. Deine Einstellungen bleiben gespeichert.') + '</p></div>' +
    '<button type="button" class="btn ' + (on ? 'btn-outline' : 'btn-primary') + '" id="modToggle">' + (on ? 'Deaktivieren' : 'Aktivieren') + '</button>';
  heading.insertAdjacentElement('afterend', el);
  // Die Karte „Modul“ mit genau diesem einen Schalter wäre doppelt: ausblenden
  panel.querySelectorAll('.settings-card').forEach(card => {
    const tg = card.querySelectorAll('.toggle');
    if (tg.length === 1 && tg[0].getAttribute('data-switch') === key) card.classList.add('is-redundant');
    else tg.forEach(t => { if (t.getAttribute('data-switch') === key && t.closest('.setting-row')) t.closest('.setting-row').classList.add('is-redundant'); });
  });
  const btn = el.querySelector('#modToggle');
  btn.onclick = async () => {
    btn.disabled = true;
    const ok = await setModule(key, !on);
    if (ok) panel.querySelectorAll('.toggle[data-switch="' + key + '"]').forEach(t => t.classList.toggle('on', !on));
    paintModuleBanner(catId);
  };
}

function getSetting(key, fallback){
  const s = state.settings || {};
  if (s[key] !== undefined && s[key] !== null && s[key] !== '') return s[key];
  return fallback;
}
function isVoiceChannel(c){
  const t = c && c.type;
  return t === 2 || t === 13 || t === '2' || t === '13' || t === 'GUILD_VOICE' || t === 'GUILD_STAGE_VOICE' || c.isVoice === true;
}
function isTextChannel(c){
  const t = c && c.type;
  return t === 0 || t === 5 || t === '0' || t === '5' || t === 'GUILD_TEXT' || t === 'GUILD_ANNOUNCEMENT' || (!isVoiceChannel(c) && t !== 4 && t !== '4');
}
function channelOptions(selected, filter){
  const opts = ['<option value="">—</option>'];
  let list = state.channels || [];
  if (filter === 'voice') list = list.filter(isVoiceChannel);
  else if (filter === 'text') list = list.filter(isTextChannel);
  list.forEach(c=>{
    const sel = String(c.id)===String(selected) ? ' selected' : '';
    const prefix = isVoiceChannel(c) ? '🔊 ' : '# ';
    opts.push(`<option value="${c.id}"${sel}>${prefix}${escapeHtml(c.name||c.id)}</option>`);
  });
  return opts.join('');
}
function multiLabel(ids, kind){
  const arr = (Array.isArray(ids)?ids:[ids]).filter(Boolean).map(String);
  if (!arr.length) return 'Auswählen';
  const src = kind === 'role' ? (state.roles||[]) : (state.channels||[]);
  const names = arr.map(id=>{
    const hit = src.find(x=>String(x.id)===id);
    return hit ? (kind==='role'?'@ ':'# ')+(hit.name||id) : id;
  });
  return names.slice(0,3).join(', ') + (names.length>3?' +'+(names.length-3):'');
}
function roleOptions(selected){
  const opts = ['<option value="">—</option>'];
  const selSet = new Set(Array.isArray(selected)?selected.map(String): selected?[String(selected)]:[]);
  (state.roles||[]).forEach(r=>{
    if(r.managed) return;
    const sel = selSet.has(String(r.id)) ? ' selected' : '';
    opts.push(`<option value="${r.id}"${sel}>@ ${escapeHtml(r.name||r.id)}</option>`);
  });
  return opts.join('');
}
function categoryOptions(selected){
  const opts = ['<option value="">—</option>'];
  (state.categories||[]).forEach(c=>{
    const sel = String(c.id)===String(selected) ? ' selected' : '';
    opts.push(`<option value="${c.id}"${sel}>${escapeHtml(c.name||c.id)}</option>`);
  });
  return opts.join('');
}
function detectFieldKind(label, typeHint){
  const l = String(label||'').toLowerCase();
  const hint = String(typeHint||'').toLowerCase();
  if (hint === 'enum' || hint === 'text') return hint === 'enum' ? 'enum' : (hint || 'text');
  if (hint === 'select') {
    // pure option selects (not discord entities)
    if (/modus|preset|sprache|language|appeals|sticky|bestätigt|häuser auf|externe apps|anti-nuke|anti-raid|welcome ping|join-to-create|stats |musik/.test(l)) return 'enum';
    if (/rolle|role|zugriff|manager|highteam|bereitschaft|blacklist|staff|mod-rolle|admin-rolle|ic access|ic mod|annehmen|suspend|claim|whitelist|unverified|giveaway rolle|invite rolle|kick rolle|warn rolle|ban rolle|timeout|softban/.test(l)) return 'role';
    if (/kategorie|category/.test(l) && !/kanal|channel|panel|log/.test(l)) return 'category';
    if (/kanal|channel|voice|panel|log|warteraum|announce|stats-kanal|sticky|control|hausliste|teamliste|duty-panel|bewerbungs|ticket-panel|feedback|aufgaben|database|verify-kanal|leave|welcome-kanal|partner-kanal|ausweis|suggest|giveaway|uprank|rp announce|ic-mod|ic log|büro-log|strafregister/.test(l)) return 'channel';
  }
  return hint || 'text';
}

function fieldValueForLabel(label){
  const key = KEY_MAP[label];
  if (!key) return '';
  if (state.pending && Object.prototype.hasOwnProperty.call(state.pending, key)) { const v = state.pending[key]; return v === null ? '' : v; }
  return getSetting(key, '');
}
function isOnLabel(label){
  if (MODULE_MAP[label]) {
    const k = MODULE_MAP[label];
    const mods = state.modules || state.settings.modules || {};
    if (typeof mods === 'object' && mods[k] !== undefined) return !!mods[k];
    return true;
  }
  const key = KEY_MAP[label];
  if (key) {
    const v = getSetting(key, null);
    if (v === true || v === 'An' || v === 'on' || v === '1') return true;
    if (v === false || v === 'Aus' || v === 'off' || v === '0') return false;
  }
  return true;
}

function pickerKind(label, key){
  if (/RoleIds?$/.test(key || '')) return 'role'; // Rollen-Schlüssel gewinnen immer (Beschriftungen mit „XP“/„Voice“ sind sonst Kanal-Auswahlen)
  return (/Support-VCs|Support-Räume|Voice|Warteraum|Feste Support|XP/.test(label || '') || /Voice|ChannelIds|supportFixed|supportXp/.test(key || '')) ? 'voice' : 'role';
}
/* ---------- Kategorien-System: Karten-Liste → „… erstellen“ → Einstellungen ----------
   Seiten mit mehreren gleichartigen Einträgen (Ticket-Panels, Kategorien, Büros, XP-Gruppen) zeigen zuerst
   eine Liste aus Karten mit einer „… erstellen“-Karte. Die Einstellungen eines Eintrags erscheinen erst,
   wenn man ihn öffnet (neu erstellte Einträge öffnen sich sofort). Gespeichert wird mit „Speichern“. */
const PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';
const collNewId = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const collChan = (id) => { const c = (state.channels || []).find(x => String(x.id) === String(id)); return c ? c.name : ''; };
const collCat = (id) => { const c = (state.categories || []).find(x => String(x.id) === String(id)); return c ? c.name : ''; };
const collCount = (n, one, many) => n + ' ' + (n === 1 ? one : many);

const COLL = {
  ytFeeds: {
    noun: 'YouTube-Kanal', plural: 'YouTube-Kanäle', create: 'YouTube-Kanal hinzufügen', max: 15,
    name: (r) => r.name || r.youtube || 'YouTube-Kanal',
    meta: (r) => (r.channelId ? '#' + (collChan(r.channelId) || 'Kanal') : 'Noch kein Kanal') + ((r.roleId || []).length ? ' · mit Ping' : ''),
    make: () => ({ id: collNewId('yt'), name: 'Neuer Kanal', youtube: '', channelId: '', roleId: [], message: '%ROLE% **%CHANNEL%** hat ein neues Video hochgeladen: **%TITLE%**\n%URL%' }),
    sections: [
      { title: 'Quelle', desc: 'Kanal-Link (youtube.com/@name oder …/channel/UC…), @Handle oder Kanal-ID.', fields: [
        { k: 'name', label: 'Name', hint: 'Nur für dich im Dashboard', type: 'text', max: 50 },
        { k: 'youtube', label: 'YouTube-Kanal', type: 'text', max: 200 }
      ] },
      { title: 'Discord', desc: 'Platzhalter: %TITLE%, %URL%, %CHANNEL% (YouTube-Name), %ROLE% (Ping-Rolle).', fields: [
        { k: 'channelId', label: 'Kanal', type: 'channel', kind: 'text' },
        { k: 'roleId', label: 'Ping-Rolle', hint: 'Optional, die erste gewählte Rolle wird erwähnt', type: 'roles', kind: 'role' },
        { k: 'message', label: 'Text', type: 'area', max: 1500, rows: 4 }
      ] }
    ]
  },
  socialFeeds: {
    noun: 'Benachrichtigung', plural: 'Benachrichtigungen', create: 'Benachrichtigung hinzufügen', max: 20,
    name: (r) => r.name || 'Benachrichtigung',
    meta: (r) => ({ twitch: 'Twitch live', youtubelive: 'YouTube live', rss: 'Neuer Beitrag' }[r.type || 'twitch'] || 'Twitch live') + ' · ' + (r.channelId ? '#' + (collChan(r.channelId) || 'Kanal') : 'Noch kein Kanal') + ((r.roleId || []).length ? ' · mit Ping' : ''),
    make: () => ({ id: collNewId('so'), name: 'Neue Benachrichtigung', type: 'twitch', twitch: '', youtube: '', feedUrl: '', channelId: '', roleId: [], message: '' }),
    sections: [
      { title: 'Quelle', desc: 'Beim ersten Abruf merkt sich der Bot nur den aktuellen Stand und pingt nichts Altes.', fields: [
        { k: 'name', label: 'Name', hint: 'Steht auch im Ping als %NAME%', type: 'text', max: 50 },
        { k: 'type', label: 'Art', type: 'choice', def: 'twitch', options: [['twitch', 'Twitch: Live-Stream'], ['youtubelive', 'YouTube: Live-Stream'], ['rss', 'Neuer Beitrag (RSS/Atom)']] },
        { k: 'twitch', label: 'Twitch-Kanal', hint: 'Name oder Link, z. B. twitch.tv/name', type: 'text', max: 100, showIf: ['type', ['twitch']] },
        { k: 'twitchNote', type: 'note', text: 'Twitch braucht TWITCH_CLIENT_ID und TWITCH_CLIENT_SECRET in den geheimen Variablen des Bots.', showIf: ['type', ['twitch']] },
        { k: 'youtube', label: 'YouTube-Kanal', hint: 'Link, @Handle oder Kanal-ID', type: 'text', max: 200, showIf: ['type', ['youtubelive']] },
        { k: 'feedUrl', label: 'Feed-Adresse', hint: 'Öffentliche https-Adresse eines RSS- oder Atom-Feeds (Blog, Mastodon, Bluesky, Reddit …)', type: 'text', max: 500, showIf: ['type', ['rss']] }
      ] },
      { title: 'Discord', desc: 'Platzhalter: %NAME%, %TITLE%, %URL%, %ROLE% (Ping-Rolle). Bei Twitch zusätzlich %GAME% und %VIEWERS%. Leer = Standardtext.', fields: [
        { k: 'channelId', label: 'Kanal', type: 'channel', kind: 'text' },
        { k: 'roleId', label: 'Ping-Rolle', hint: 'Optional, die erste gewählte Rolle wird erwähnt', type: 'roles', kind: 'role' },
        { k: 'message', label: 'Text', hint: 'Leer = Standardtext', type: 'area', max: 1500, rows: 4 }
      ] }
    ]
  },
  ticketSnippets: {
    noun: 'Snippet', plural: 'Snippets', create: 'Snippet erstellen', max: 25,
    name: (r) => r.name || 'Snippet',
    meta: (r) => ((r.typeIds || []).length ? collCount(r.typeIds.length, 'Kategorie', 'Kategorien') : 'Alle Kategorien') + ' · ' + String(r.text || '').length + ' Zeichen',
    make: () => ({ id: collNewId('sn'), name: 'begruessung', text: 'Hallo %USER%, danke für dein Ticket! Ich schaue es mir jetzt an. – %STAFF%', typeIds: [] }),
    sections: [
      { title: 'Snippet', desc: 'Platzhalter: %USER% (Erwähnung), %DISPLAY_NAME%, %USERNAME%, %USER_ID%, %CASEID%, %STAFF%, %SERVER%.', fields: [
        { k: 'name', label: 'Name', hint: 'So suchst du es bei /snippet', type: 'text', max: 50 },
        { k: 'text', label: 'Text', type: 'area', max: 2000, rows: 6 }
      ] },
      { title: 'Kategorien', desc: 'Nur in Tickets dieser Kategorien wählbar. Ohne Haken überall.', fields: [
        { k: 'typeIds', label: 'Kategorien', type: 'checks', source: 'ticketTypes' }
      ] }
    ]
  },
  selfRolePanels: {
    noun: 'Panel', plural: 'Panels', create: 'Self-Roles-Panel erstellen', max: 15,
    name: (r) => r.name || r.title || 'Self-Roles',
    meta: (r) => ({ menu: 'Auswahlmenü', buttons: 'Buttons', reactions: 'Reaktionen' }[r.style || 'menu']) + ' · ' + collCount((r.roleIds || []).length, 'Rolle', 'Rollen') + ' · ' + (r.channelId ? '#' + (collChan(r.channelId) || 'Kanal') : 'Noch kein Kanal'),
    make: () => ({ id: collNewId('sr'), name: 'Neues Panel', channelId: '', title: 'Rollen', description: 'Hol dir hier deine Rollen.', style: 'menu', mode: 'multi', roleIds: [], emojis: '', requiredRoleIds: [] }),
    sections: [
      { title: 'Panel', desc: 'Wo das Panel erscheint und wie man Rollen auswählt.', fields: [
        { k: 'name', label: 'Name', hint: 'Nur für dich im Dashboard', type: 'text', max: 50 },
        { k: 'channelId', label: 'Kanal', type: 'channel', kind: 'text' },
        { k: 'style', label: 'Art', type: 'choice', def: 'menu', options: [['menu', 'Auswahlmenü'], ['buttons', 'Buttons'], ['reactions', 'Reaktionen']] },
        { k: 'mode', label: 'Auswahl', type: 'choice', def: 'multi', options: [['multi', 'Mehrere Rollen erlaubt'], ['single', 'Nur eine Rolle']] },
        { k: 'title', label: 'Titel', type: 'text', max: 100 },
        { k: 'description', label: 'Text', type: 'area', max: 1500, rows: 4 }
      ] },
      { title: 'Rollen', desc: 'Höchstens 25. Rollen mit Admin-/Mod-Rechten, verwaltete Rollen und Rollen über dem Bot werden nie vergeben.', fields: [
        { k: 'roleIds', label: 'Rollen', type: 'roles', kind: 'role' },
        { k: 'emojis', label: 'Emojis', hint: 'Optional, in derselben Reihenfolge wie die Rollen, mit Leerzeichen getrennt (z. B. 🎮 🎵 🔔 oder <:name:id>). Bei Reaktionen ohne Emoji: 1️⃣ 2️⃣ 3️⃣ …', type: 'text', max: 600 },
        { k: 'requiredRoleIds', label: 'Nur für diese Rollen', hint: 'Leer = alle dürfen das Panel nutzen', type: 'roles', kind: 'role' }
      ] }
    ],
    actions: [{ label: 'Panel senden', run: (row, btn) => collSendSelfRoles(row, btn) }]
  },
  ticketPanels: {
    noun: 'Panel', plural: 'Panels', create: 'Neues Panel erstellen', max: 10,
    name: (r) => r.name || 'Panel',
    meta: (r) => (r.channelId ? '#' + (collChan(r.channelId) || 'Kanal') : 'Noch kein Kanal') + ' · ' + ((r.typeIds || []).length ? collCount(r.typeIds.length, 'Kategorie', 'Kategorien') : 'alle Kategorien'),
    make: () => ({ id: collNewId('tp'), name: 'Neues Panel', channelId: '', title: 'Erstelle hier ein Ticket', description: 'Wähle unten das passende Thema aus, um ein Support-Ticket zu eröffnen.', typeIds: [], showLoad: true }),
    sections: [
      { title: 'Panel', desc: 'Wo und wie das Panel erscheint.', fields: [
        { k: 'name', label: 'Name', hint: 'Nur für dich im Dashboard', type: 'text', max: 50 },
        { k: 'channelId', label: 'Kanal', type: 'channel', kind: 'text' },
        { k: 'title', label: 'Titel', type: 'text', max: 100 },
        { k: 'description', label: 'Text', type: 'area', max: 1500, rows: 5 },
        { k: 'showLoad', label: 'Auslastung im Panel anzeigen', type: 'bool', def: true }
      ] },
      { title: 'Kategorien', desc: 'Diese Kategorien stehen im Auswahlmenü des Panels. Ohne Haken erscheinen alle.', fields: [
        { k: 'typeIds', label: 'Kategorien', type: 'checks', source: 'ticketTypes' }
      ] }
    ],
    actions: [{ label: 'Panel senden', run: (row, btn) => collSendTicketPanel(row, btn) }]
  },
  embedMessages: {
    noun: 'Nachricht', plural: 'Nachrichten', create: 'Nachricht erstellen', max: 25,
    name: (r) => r.name || r.title || 'Nachricht',
    meta: (r) => (r.channelId ? '#' + (collChan(r.channelId) || 'Kanal') : 'Noch kein Kanal') + ' · ' + collCount((r.fields || []).length, 'Feld', 'Felder'),
    make: () => ({ id: collNewId('em'), name: 'Neue Nachricht', channelId: '', topText: '', heading: 2, title: '', description: '', color: '#8b5cf6', fields: [], images: [], buttons: [], note: '' }),
    sections: [
      { title: 'Ziel', desc: 'Der Name ist nur für dich im Dashboard sichtbar.', fields: [
        { k: 'name', label: 'Name', type: 'text', max: 50 },
        { k: 'channelId', label: 'Kanal', type: 'channel', kind: 'text' }
      ] },
      { title: 'Inhalt', desc: 'Emoji-Platzhalter wie {check} {warn} {online} und „\\n“ für eine neue Zeile funktionieren überall. Erwähnungen von Mitgliedern und Rollen pingen, @everyone nicht.', fields: [
        { k: 'topText', label: 'Text über der Karte', hint: 'Optional, z. B. eine Rollenerwähnung', type: 'text', max: 1000 },
        { k: 'heading', label: 'Titelgröße', hint: '1 groß, 2 normal, 3 klein', type: 'number', min: 1, max: 3, def: 2 },
        { k: 'title', label: 'Titel', type: 'text', max: 240 },
        { k: 'description', label: 'Text', type: 'area', max: 3500, rows: 8 },
        { k: 'color', label: 'Farbe', hint: 'Hex, z. B. #8b5cf6', type: 'text', max: 7, ph: '#8b5cf6' },
        { k: 'note', label: 'Hinweis unten', hint: 'Kleiner Text unter der Karte', type: 'text', max: 300 }
      ] },
      { title: 'Felder', desc: 'Eine Zeile pro Feld im Format „Name | Wert“, höchstens 12.', fields: [
        { k: 'fields', label: 'Felder', type: 'objlines', rows: 6,
          format: (f) => String(f.name || '') + ' | ' + String(f.value || ''),
          parse: (lines) => lines.slice(0, 12).map(ln => { const i = String(ln).indexOf('|'); if (i < 0) return null; const name = ln.slice(0, i).trim(), value = ln.slice(i + 1).trim(); return name && value ? { name: name.slice(0, 250), value: value.slice(0, 900) } : null; }).filter(Boolean) }
      ] },
      { title: 'Bilder & Buttons', desc: 'Bilder: eine Adresse (https://…) pro Zeile, höchstens 4. Buttons: „Beschriftung | https://…“ pro Zeile, höchstens 5, öffnen eine Seite.', fields: [
        { k: 'images', label: 'Bilder', type: 'objlines', rows: 3,
          format: (u) => String(u && u.url ? u.url : u || ''),
          parse: (lines) => lines.map(l => String(l).trim()).filter(l => /^https?:\/\/\S+$/i.test(l)).slice(0, 4) },
        { k: 'buttons', label: 'Buttons', type: 'objlines', rows: 4,
          format: (b) => String(b.label || '') + ' | ' + String(b.url || ''),
          parse: (lines) => lines.slice(0, 5).map(ln => { const i = String(ln).indexOf('|'); if (i < 0) return null; const label = ln.slice(0, i).trim(), url = ln.slice(i + 1).trim(); return label && /^https?:\/\/\S+$/i.test(url) ? { label: label.slice(0, 80), url } : null; }).filter(Boolean) }
      ] }
    ],
    actions: [{ label: 'Nachricht senden', run: (row, btn) => collSendEmbed(row, btn) }]
  },
  ticketTypes: {
    noun: 'Kategorie', plural: 'Kategorien', create: 'Kategorie erstellen', max: 25,
    name: (r) => ((r.emoji ? r.emoji + ' ' : '') + (r.name || 'Kategorie')).trim(),
    meta: (r) => ((r.supportRoleIds || []).length ? collCount(r.supportRoleIds.length, 'Rolle', 'Rollen') : 'Keine Rollen') + ' · ' + (collCat(r.categoryId) || 'Keine Discord-Kategorie'),
    make: () => ({ id: collNewId('tt'), name: 'Neue Kategorie', emoji: '', description: '', supportRoleIds: [], supportRoleId: '', staffRoleId: '', pingRoleIds: [], pingRoleId: '', categoryId: '', openQuestion: '', preQuestion: '', openEmbed: '', closeEmbed: '', maxLoad: 10, aiEnabled: true }),
    sync: (r) => {
      const sr = r.supportRoleIds || []; r.supportRoleId = sr[0] || ''; r.staffRoleId = sr[0] || '';
      const pr = r.pingRoleIds || []; r.pingRoleId = pr[0] || '';
      r.preQuestion = r.openQuestion || '';
    },
    onDelete: (row) => { (state.settings.ticketPanels || []).forEach(p => { if (p && Array.isArray(p.typeIds)) p.typeIds = p.typeIds.filter(x => String(x) !== String(row.id) && String(x) !== String(row.name)); }); },
    sections: [
      { title: 'Allgemein', desc: 'So erscheint die Kategorie im Auswahlmenü.', fields: [
        { k: 'name', label: 'Name', type: 'text', max: 60 },
        { k: 'emoji', label: 'Emoji', hint: 'Optional', type: 'text', max: 60 },
        { k: 'description', label: 'Beschreibung', hint: 'Kurzer Text unter dem Namen im Menü', type: 'text', max: 100 }
      ] },
      { title: 'Zuständigkeit', desc: 'Wer Tickets dieser Kategorie bearbeitet und wo sie angelegt werden.', fields: [
        { k: 'supportRoleIds', label: 'Zuständige Rollen', type: 'roles', kind: 'role' },
        { k: 'pingRoleIds', label: 'Rollen anpingen', type: 'roles', kind: 'role' },
        { k: 'categoryId', label: 'Discord-Kategorie', type: 'channel', kind: 'category' },
        { k: 'maxLoad', label: 'Auslastung', hint: 'Ab so vielen offenen Tickets gilt die Kategorie als voll', type: 'number', min: 1, max: 999, def: 10 }
      ] },
      { title: 'Texte', desc: 'Fragen und Nachrichten dieser Kategorie.', fields: [
        { k: 'openQuestion', label: 'Frage vor dem Öffnen', hint: 'Optional', type: 'text', max: 45 },
        { k: 'openEmbed', label: 'Text im Ticket beim Öffnen', type: 'area', max: 1500, rows: 4 },
        { k: 'closeEmbed', label: 'Text beim Schließen', type: 'area', max: 1500, rows: 3 }
      ] },
      { title: 'Verhalten', desc: '', fields: [
        { k: 'aiEnabled', label: 'Ticket-KI in dieser Kategorie', hint: 'Gilt nur, wenn die Ticket-KI auf der Seite eingeschaltet ist', type: 'bool', def: true }
      ] }
    ]
  },
  officesList: {
    noun: 'Büro', plural: 'Büros', create: 'Büro erstellen', max: 100,
    name: (r) => r.name || 'Büro',
    meta: (r) => (r.category ? r.category + ' · ' : '') + (r.waitingChannelId ? 'Warteraum: ' + (collChan(r.waitingChannelId) || 'gesetzt') : 'Kein Warteraum'),
    make: () => ({ name: 'Neues Büro', category: '', waitingChannelId: '', pingRoleId: '', voiceChannelId: '' }),
    sections: [
      { title: 'Büro', desc: 'Büros mit gleicher Kategorie werden im Warteraum zusammengefasst.', fields: [
        { k: 'name', label: 'Name', type: 'text', max: 60 },
        { k: 'category', label: 'Kategorie', hint: 'Optional, z. B. Leitung', type: 'text', max: 40 }
      ] },
      { title: 'Kanäle & Rolle', desc: '', fields: [
        { k: 'waitingChannelId', label: 'Warteraum', type: 'channel', kind: 'voice' },
        { k: 'voiceChannelId', label: 'Büro-VC', type: 'channel', kind: 'voice' },
        { k: 'pingRoleId', label: 'Rolle bei Beitritt', type: 'role' }
      ] }
    ]
  },
  warteraumList: {
    noun: 'Warteraum', plural: 'Warteräume', create: 'Warteraum erstellen', max: 1,
    name: (r) => r.name || 'Warteraum',
    meta: (r) => r.channelId ? 'Voice: ' + (collChan(r.channelId) || 'Kanal') : 'Noch kein Voice-Kanal',
    make: () => ({ id: collNewId('wr'), name: 'Warteraum', channelId: '' }),
    sync: (r) => { collSetFlat('warteraumVoiceChannelId', r.channelId || ''); },
    onDelete: () => { ['warteraumVoiceChannelId', 'warteraumChannelId', 'waitingRoomChannelId'].forEach(k => collSetFlat(k, '')); },
    sections: [
      { title: 'Warteraum', desc: 'Der Voice-Kanal, in dem Mitglieder auf den Support warten. Erst danach erscheinen die weiteren Einstellungen dieser Seite.', fields: [
        { k: 'name', label: 'Name', hint: 'Nur für dich im Dashboard', type: 'text', max: 50 },
        { k: 'channelId', label: 'Warteraum-VC', type: 'channel', kind: 'voice' }
      ] }
    ]
  },
  bewerbungTypes: {
    noun: 'Bewerbungs-Art', plural: 'Bewerbungs-Arten', create: 'Bewerbungs-Art erstellen', max: 12,
    name: (r) => ((r.emoji ? r.emoji + ' ' : '') + (r.name || 'Bewerbung')).trim(),
    meta: (r) => collCount((r.questions || []).length, 'Frage', 'Fragen') + ' · ' + (r.logChannelId ? '#' + (collChan(r.logChannelId) || 'Kanal') : 'Kein Log-Kanal'),
    make: () => ({ id: collNewId('bw'), name: 'Neue Bewerbung', emoji: '', description: '', questions: [{ id: 'q0', label: 'Warum möchtest du dich bewerben?', type: 'long', required: true }], logChannelId: '', acceptRoleIds: [], reviewRoleIds: [], panelTitle: '', panelText: '' }),
    sections: [
      { title: 'Allgemein', desc: 'So erscheint die Art im Auswahlmenü der Bewerbung.', fields: [
        { k: 'name', label: 'Name', type: 'text', max: 60 },
        { k: 'emoji', label: 'Emoji', hint: 'Optional', type: 'text', max: 60 },
        { k: 'description', label: 'Beschreibung', type: 'text', max: 100 }
      ] },
      { title: 'Fragen', desc: 'Eine Frage pro Zeile.', fields: [
        { k: 'questions', label: 'Fragen', hint: 'Zusätze nach „|“: lang (langer Text), optional, ja/nein, auswahl: A, B, C', type: 'objlines', rows: 8,
          format: (q) => String(q.label || '') + (q.type === 'long' ? ' | lang' : q.type === 'yesno' ? ' | ja/nein' : q.type === 'select' ? ' | auswahl: ' + (q.options || []).join(', ') : '') + (q.required === false ? ' | optional' : ''),
          parse: (lines, old) => lines.map((ln, i) => {
            const parts = String(ln).split('|').map(s => s.trim());
            const label = parts.shift();
            if (!label) return null;
            const q = { id: (old[i] && old[i].id) || 'q' + i, label: label.slice(0, 200), type: 'text', required: true, options: [] };
            parts.forEach(p => {
              const l = p.toLowerCase();
              if (l === 'lang' || l === 'long') q.type = 'long';
              else if (l === 'ja/nein' || l === 'yesno') q.type = 'yesno';
              else if (l === 'optional') q.required = false;
              else if (/^auswahl\s*:/.test(l)) { q.type = 'select'; q.options = p.replace(/^[^:]*:/, '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 20); }
            });
            return q;
          }).filter(Boolean) }
      ] },
      { title: 'Bearbeitung', desc: 'Wo Bewerbungen ankommen und wer sie entscheiden darf.', fields: [
        { k: 'logChannelId', label: 'Log-Kanal', type: 'channel', kind: 'text' },
        { k: 'reviewRoleIds', label: 'Rollen, die entscheiden dürfen', type: 'roles', kind: 'role' },
        { k: 'acceptRoleIds', label: 'Rollen bei Annahme', hint: 'Werden dem Bewerber beim Annehmen vergeben', type: 'roles', kind: 'role' }
      ] },
      { title: 'Panel-Text', desc: 'Optional. Leer = Standardtext.', fields: [
        { k: 'panelTitle', label: 'Titel', type: 'text', max: 100 },
        { k: 'panelText', label: 'Text', type: 'area', max: 1500, rows: 4 }
      ] }
    ]
  },
  ausweisTypes: {
    noun: 'Ausweis-Art', plural: 'Ausweis-Arten', create: 'Ausweis-Art erstellen', max: 12,
    name: (r) => r.name || 'Ausweis',
    meta: (r) => (r.enabled === false ? 'Aus · ' : '') + collCount((r.fields || []).length, 'Feld', 'Felder') + (r.instant ? ' · ohne Prüfung' : '') + (r.deletable === false ? ' · Standard' : ''),
    make: () => ({ id: collNewId('aw'), name: 'Neuer Ausweis', enabled: true, deletable: true, instant: false, allowedRoleIds: [], leaderRoleIds: [], receiveRoleId: '', fields: [{ key: 'name', label: 'Name', required: true }, { key: 'roblox', label: 'Roblox Username', required: true }] }),
    canDelete: (r) => r.deletable !== false && r.id !== 'personalausweis',
    sections: [
      { title: 'Ausweis', desc: 'Name und ob Mitglieder ihn beantragen können.', fields: [
        { k: 'name', label: 'Name', type: 'text', max: 45 },
        { k: 'enabled', label: 'Aktiv', hint: 'Aus = steht im Panel nicht zur Auswahl', type: 'bool', def: true }
      ] },
      { title: 'Antrag & Rechte', desc: 'Wer diesen Ausweis beantragen darf, wer ihn prüft und welche Rolle es nach der Annahme gibt.', fields: [
        { k: 'instant', label: 'Ohne Prüfung ausstellen', hint: 'An = der Ausweis wird sofort ausgestellt, niemand muss den Antrag annehmen', type: 'bool', def: false },
        { k: 'allowedRoleIds', label: 'Wer beantragen darf', hint: 'Leer = alle, die überhaupt beantragen dürfen', type: 'roles', kind: 'role' },
        { k: 'leaderRoleIds', label: 'Zusätzliche Prüfer-Rollen', hint: 'Dürfen Anträge für diesen Ausweis annehmen, auch ohne Ausweis-Team-Rolle', type: 'roles', kind: 'role' },
        { k: 'receiveRoleId', label: 'Rolle nach der Annahme', hint: 'Wird vergeben, wenn der Ausweis ausgestellt wird, und beim Löschen wieder genommen', type: 'role' }
      ] },
      { title: 'Felder', desc: 'Eine Zeile pro Feld, höchstens 5 (mehr erlauben Discord-Formulare nicht).', fields: [
        { k: 'fields', label: 'Felder', hint: 'Mit „| optional“ ist ein Feld kein Pflichtfeld', type: 'objlines', rows: 6,
          format: (f) => String(f.label || f.key || '') + (f.required === false ? ' | optional' : ''),
          parse: (lines, old) => {
            const res = lines.slice(0, 5).map(ln => {
              const parts = String(ln).split('|').map(s => s.trim());
              const label = parts[0];
              if (!label) return null;
              return { label: label.slice(0, 45), required: !parts.slice(1).some(p => p.toLowerCase() === 'optional') };
            }).filter(Boolean);
            const used = new Set();
            res.forEach(f => { const o = old.find(x => !used.has(x.key) && String(x.label || '').toLowerCase() === f.label.toLowerCase()); if (o) { f.key = o.key; used.add(o.key); } });
            res.forEach((f, i) => { if (!f.key && old[i] && !used.has(old[i].key)) { f.key = old[i].key; used.add(old[i].key); } });
            return res;
          } }
      ] }
    ]
  },
  xpGroups: {
    noun: 'Gruppe', plural: 'Gruppen', create: 'Gruppe erstellen', max: 12,
    name: (r) => r.name || 'Gruppe',
    meta: (r) => (r.enabled === false ? 'Aus · ' : '') + collCount(Number(r.periodDays) || 14, 'Tag', 'Tage') + ' · Top ' + (Number(r.topN) || 3) + ' · ' + collCount((r.roleIds || []).length, 'Rolle', 'Rollen'),
    make: () => ({ id: collNewId('xg'), name: 'Neue Gruppe', roleIds: [], periodDays: 14, topN: 3, minXp: 1, capAtGroupTop: true, respectRequirements: false, enabled: true }),
    sections: [
      { title: 'Gruppe', desc: 'Wer zur Gruppe gehört: alle Mitglieder mit mindestens einer dieser Rollen.', fields: [
        { k: 'name', label: 'Name', hint: 'z. B. Supporter oder Highteam', type: 'text', max: 40 },
        { k: 'roleIds', label: 'Rollen der Gruppe', type: 'roles', kind: 'role' },
        { k: 'enabled', label: 'Gruppe aktiv', type: 'bool', def: true }
      ] },
      { title: 'Zeitraum & Uprank', desc: '', fields: [
        { k: 'periodDays', label: 'XP-Zeitraum in Tagen', hint: 'z. B. 14 = 2 Wochen. Danach wird ausgewertet und der Zeitraum beginnt neu', type: 'number', min: 1, max: 365, def: 14 },
        { k: 'topN', label: 'Uprank für die Top', hint: 'So viele Plätze bekommen am Ende einen Uprank', type: 'number', min: 1, max: 25, def: 3 },
        { k: 'minXp', label: 'Mindest-XP für einen Platz', hint: 'Wer weniger hat, bekommt keinen Platz', type: 'number', min: 0, max: 10000000, def: 1 },
        { k: '_note', type: 'note', text: (r) => 'Nach ' + (Number(r.periodDays) || 14) + ' Tagen bekommen die besten ' + (Number(r.topN) || 3) + ' Mitglieder dieser Gruppe einen Uprank (mindestens ' + (Number(r.minXp) || 0) + ' XP). Danach beginnt der Zeitraum neu. Jede Gruppe wird für sich ausgewertet.' }
      ] },
      { title: 'Feinheiten', desc: '', fields: [
        { k: 'capAtGroupTop', label: 'An der Spitze der Gruppe stoppen', hint: 'Aus = der Uprank darf auch über die höchste Rolle der Gruppe hinausführen', type: 'bool', def: true },
        { k: 'respectRequirements', label: 'Rang-Anforderungen zusätzlich prüfen', hint: 'Aus = der Top-Platz reicht für den Uprank', type: 'bool', def: false }
      ] }
    ]
  }
};

/* Einzelne Einstellung (kein Array) setzen und beim nächsten „Speichern“ mitschicken */
function collSetFlat(key, val) {
  state.settings[key] = val;
  if (!state.pending) state.pending = {};
  state.pending[key] = val === '' ? null : val;
}

/* Gate: Seiten, auf denen erst etwas erstellt werden muss, bevor die übrigen Einstellungen erscheinen */
const COLL_GATE = {
  tickets: {
    coll: 'ticketPanels',
    ok: (st) => (Array.isArray(st.ticketPanels) && st.ticketPanels.length > 0) || !!st.ticketPanelChannelId, // alte Einrichtung bleibt erreichbar
    hint: 'Erstelle zuerst ein Ticket-Panel. Danach erscheinen Kategorien und alle weiteren Einstellungen.'
  },
  warteraum: {
    coll: 'warteraumList',
    ok: (st) => (Array.isArray(st.warteraumList) && st.warteraumList.some(r => r && r.channelId)),
    hint: 'Erstelle zuerst einen Warteraum und wähle seinen Voice-Kanal. Danach erscheinen alle weiteren Einstellungen.'
  },
  offices: {
    coll: 'officesList',
    ok: (st) => Array.isArray(st.officesList) && st.officesList.length > 0,
    hint: 'Erstelle zuerst ein Büro. Danach erscheinen alle weiteren Einstellungen.'
  }
};
/* Alte Einrichtung übernehmen: ein bereits gesetzter Warteraum-VC wird als Eintrag angezeigt (ohne etwas zu ändern) */
function collMigrateLegacy() {
  const st = state.settings || {};
  if (!Array.isArray(st.warteraumList)) st.warteraumList = [];
  const legacy = st.warteraumVoiceChannelId || st.warteraumChannelId || st.waitingRoomChannelId;
  if (!st.warteraumList.length && legacy) st.warteraumList = [{ id: 'wr_main', name: 'Warteraum', channelId: String(legacy) }];
}
function collGateLocked(catId) {
  const g = COLL_GATE[catId];
  if (!g) return null;
  try { collMigrateLegacy(); } catch (_) {}
  return g.ok(state.settings || {}) ? null : g;
}

function collFindField(def, k) {
  for (const sec of def.sections) for (const f of sec.fields) if (f.k === k) return f;
  return null;
}

function collectionGridHtml(collId) {
  const def = COLL[collId];
  if (!def) return '';
  const arr = Array.isArray(state.settings[collId]) ? state.settings[collId] : [];
  const items = arr.map((r, i) => (r && typeof r === 'object')
    ? `<button type="button" class="coll-item" data-coll="${collId}" data-i="${i}"><span class="coll-txt"><b>${escapeHtml(def.name(r))}</b><small>${escapeHtml(def.meta(r))}</small></span><span class="coll-edit">${PENCIL}</span></button>`
    : '').join('');
  const full = !!(def.max && arr.length >= def.max);
  const create = full ? '' : `<button type="button" class="coll-item coll-new" data-coll="${collId}" data-new="1"><span class="coll-txt"><b>${escapeHtml(def.create)}</b></span><span class="coll-plus" aria-hidden="true">+</span></button>`;
  const lock = collGateLocked(state.currentCat);
  const hint = (lock && lock.coll === collId) ? `<p class="coll-hint">${escapeHtml(lock.hint)}</p>` : '';
  return `<div class="coll-grid">${items}${create}</div>${hint}`;
}

function collFieldHtml(f, row) {
  const html = collFieldHtml0(f, row);
  if (!f.showIf || !html) return html;
  return html.replace(/^<(label|div|p)\b/, '<$1 data-cshow="' + escapeHtml(f.showIf[0] + '|' + [].concat(f.showIf[1]).join(',')) + '"');
}
function collFieldHtml0(f, row) {
  const k = escapeHtml(f.k);
  const lab = escapeHtml(f.label || '');
  const v = row[f.k];
  const label = `<span>${lab}${f.hint ? `<small>${escapeHtml(f.hint)}</small>` : ''}</span>`;
  if (f.type === 'note') return `<p class="coll-note">${escapeHtml(typeof f.text === 'function' ? f.text(row) : f.text)}</p>`;
  if (f.type === 'text') return `<label class="setting-row">${label}<input data-f="${k}" value="${escapeHtml(v == null ? '' : v)}" maxlength="${f.max || 200}" placeholder="${escapeHtml(f.ph || '')}"></label>`;
  if (f.type === 'objlines') return `<label class="setting-row">${label}<textarea data-f="${k}" data-ol="1" rows="${f.rows || 6}" spellcheck="false">${escapeHtml((Array.isArray(v) ? v : []).map(f.format).join('\n'))}</textarea></label>`;
  if (f.type === 'area') return `<label class="setting-row">${label}<textarea data-f="${k}" rows="${f.rows || 4}" maxlength="${f.max || 1500}">${escapeHtml(v == null ? '' : v)}</textarea></label>`;
  if (f.type === 'number') return `<label class="setting-row">${label}<input data-f="${k}" data-num="1" type="number" inputmode="numeric" step="1" min="${f.min == null ? '' : f.min}" max="${f.max == null ? '' : f.max}" value="${(v == null || v === '' || !Number.isFinite(Number(v))) ? (f.def == null ? '' : f.def) : Number(v)}"></label>`;
  if (f.type === 'channel') return `<label class="setting-row">${label}<select data-f="${k}">${f.kind === 'category' ? categoryOptions(v) : channelOptions(v, f.kind)}</select></label>`;
  if (f.type === 'role') return `<label class="setting-row">${label}<select data-f="${k}">${roleOptions(v)}</select></label>`;
  if (f.type === 'choice') { const cur = v == null || v === '' ? f.def : v; return `<label class="setting-row">${label}<select data-f="${k}">${f.options.map(([val, txt]) => `<option value="${escapeHtml(val)}"${String(cur) === String(val) ? ' selected' : ''}>${escapeHtml(txt)}</option>`).join('')}</select></label>`; }
  if (f.type === 'roles') {
    const arr = Array.isArray(v) ? v : [];
    return `<div class="setting-row">${label}<button type="button" class="role-btn coll-multi${arr.length ? ' has-value' : ''}" data-f="${k}"><b>${lab}</b><span>${escapeHtml(multiLabel(arr, 'role'))}</span></button></div>`;
  }
  if (f.type === 'bool') {
    const on = f.def === true ? !(v === false || v === 'Aus' || v === 'false') : (v === true || v === 'An' || v === 'true');
    return `<div class="setting-row">${label}<button type="button" class="toggle${on ? ' on' : ''}" data-f="${k}" role="switch" aria-checked="${on}" aria-label="${lab}"><i></i></button></div>`;
  }
  if (f.type === 'checks') {
    const sel = new Set((Array.isArray(v) ? v : []).map(String));
    const src = Array.isArray(state.settings[f.source]) ? state.settings[f.source] : [];
    const boxes = src.filter(t => t && typeof t === 'object').map(t => {
      const id = String(t.id || t.name || '');
      const on = sel.has(id) || sel.has(String(t.name || ''));
      return `<label class="coll-check"><input type="checkbox" data-fc="${k}" value="${escapeHtml(id)}"${on ? ' checked' : ''}><span>${escapeHtml(((t.emoji ? t.emoji + ' ' : '') + (t.name || id)).trim())}</span></label>`;
    }).join('');
    return `<div class="setting-row coll-checks-row">${label}<div class="coll-checks">${boxes || '<p class="list-empty">Noch keine Kategorien. Erstelle sie auf der Seite „Tickets“ unter „Kategorien“. Ohne Auswahl erscheinen alle.</p>'}</div></div>`;
  }
  return '';
}

/** Detailansicht des geöffneten Eintrags (oder null, wenn es ihn nicht mehr gibt) */
function collDetail(catId) {
  const cs = state.coll;
  if (!cs) return null;
  const def = COLL[cs.id];
  const arr = state.settings[cs.id];
  if (!def || !Array.isArray(arr) || !arr[cs.i] || typeof arr[cs.i] !== 'object') return null;
  const row = arr[cs.i];
  const sections = def.sections.map(sec =>
    `<article class="settings-card glass coll-form"><div class="card-head"><div><h3>${escapeHtml(sec.title)}${infoTip(sec.desc)}</h3></div></div><div class="card-body">${sec.fields.map(f => collFieldHtml(f, row)).join('')}</div></article>`
  ).join('');
  const actions = (def.actions || []).length
    ? `<article class="settings-card glass coll-form"><div class="card-head"><div><h3>Aktionen</h3></div></div><div class="card-body"><div class="action-row">${def.actions.map((a, j) => `<button type="button" class="btn btn-primary coll-act" data-j="${j}">${escapeHtml(a.label)}</button>`).join('')}</div></div></article>`
    : '';
  return {
    html: sections + actions,
    title: def.name(row),
    desc: def.noun + ' bearbeiten. Änderungen übernimmst du oben mit „Speichern“.',
    back: `<button type="button" class="btn btn-ghost btn-sm coll-back">← Alle ${escapeHtml(def.plural)}</button>`,
    tools: (def.canDelete && !def.canDelete(row)) ? '' : `<button type="button" class="btn btn-danger btn-sm coll-del">${escapeHtml(def.noun)} löschen</button>`
  };
}

async function collSendEmbed(row, btn) {
  if (!row.channelId) { toast('Wähle zuerst einen Kanal für diese Nachricht', 'err'); return; }
  if (btn) btn.disabled = true;
  try {
    const ok = await saveCurrent();
    if (ok === false) { toast('Erst speichern, dann senden', 'err'); return; }
    toast('Sende …', 'busy');
    await API.sendPanel(state.guildId, 'embed', row.channelId, { messageId: row.id });
    toast('Nachricht gesendet', 'ok');
  } catch (e) {
    toast((e && e.message) ? String(e.message).slice(0, 120) : 'Senden fehlgeschlagen', 'err');
  } finally {
    if (btn) btn.disabled = false;
  }
}
async function collSendSelfRoles(row, btn) {
  if (!row.channelId) { toast('Wähle zuerst einen Kanal für dieses Panel', 'err'); return; }
  if (!(row.roleIds || []).length) { toast('Wähle zuerst Rollen für dieses Panel', 'err'); return; }
  if (btn) btn.disabled = true;
  try {
    const ok = await saveCurrent();
    if (ok === false) { toast('Erst speichern, dann senden', 'err'); return; }
    toast('Sende …', 'busy');
    const r = await API.sendPanel(state.guildId, 'selfroles', row.channelId, { panelId: row.id });
    const warn = (r && r.rejected && r.rejected.length) ? ' – ' + r.rejected.length + ' Rolle(n) übersprungen' : '';
    toast('Panel gesendet' + warn, warn ? 'warn' : 'ok');
  } catch (e) {
    toast((e && e.message) ? String(e.message).slice(0, 120) : 'Senden fehlgeschlagen', 'err');
  } finally {
    if (btn) btn.disabled = false;
  }
}
async function collSendTicketPanel(row, btn) {
  if (!row.channelId) { toast('Wähle zuerst einen Kanal für dieses Panel', 'err'); return; }
  if (btn) btn.disabled = true;
  try {
    const ok = await saveCurrent();
    if (ok === false) { toast('Erst speichern, dann senden', 'err'); return; }
    toast('Sende …', 'busy');
    await API.sendPanel(state.guildId, 'tickets', row.channelId, { panelId: row.id });
    toast('Panel gesendet', 'ok');
  } catch (e) {
    toast((e && e.message) ? String(e.message).slice(0, 120) : 'Senden fehlgeschlagen', 'err');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function wireCollection(panel, catId) {
  panel.querySelectorAll('.coll-item').forEach(b => {
    b.onclick = () => {
      const cid = b.dataset.coll, def = COLL[cid];
      if (!def) return;
      const arr = Array.isArray(state.settings[cid]) ? state.settings[cid].slice() : [];
      if (b.dataset.new) {
        if (def.max && arr.length >= def.max) { toast('Maximal ' + def.max + ' ' + def.plural, 'err'); return; }
        arr.push(def.make());
        state.settings[cid] = arr;
        markDirty();
        state.coll = { cat: catId, id: cid, i: arr.length - 1 };
      } else {
        state.coll = { cat: catId, id: cid, i: Number(b.dataset.i) };
      }
      openCategory(catId);
      try { window.scrollTo(0, 0); const m = document.getElementById('main'); if (m) m.scrollTop = 0; } catch (_) {}
    };
  });
  const cs = state.coll;
  if (!cs || cs.cat !== catId) return;
  const def = COLL[cs.id];
  const row = (state.settings[cs.id] || [])[cs.i];
  if (!def || !row) return;
  const noteFields = [];
  def.sections.forEach(sec => sec.fields.forEach(f => { if (f.type === 'note' && typeof f.text === 'function') noteFields.push(f); }));
  const paintNotes = () => { const els = panel.querySelectorAll('.coll-note'); noteFields.forEach((f, i) => { if (els[i]) els[i].textContent = f.text(row); }); };
  const touch = () => { if (def.sync) def.sync(row); paintNotes(); markDirty(); };

  const back = panel.querySelector('.coll-back');
  if (back) back.onclick = () => { state.coll = null; openCategory(catId); };

  const del = panel.querySelector('.coll-del');
  if (del) {
    let armed = null;
    del.onclick = () => {
      if (!armed) {
        del.textContent = 'Wirklich löschen?'; del.classList.add('is-armed');
        armed = setTimeout(() => { armed = null; del.textContent = def.noun + ' löschen'; del.classList.remove('is-armed'); }, 4000);
        return;
      }
      clearTimeout(armed);
      const arr = state.settings[cs.id].slice();
      arr.splice(cs.i, 1);
      state.settings[cs.id] = arr;
      if (def.onDelete) def.onDelete(row);
      markDirty();
      state.coll = null;
      openCategory(catId);
      toast(def.noun + ' gelöscht – mit „Speichern“ übernehmen');
    };
  }

  // Felder, die nur bei passender Auswahl einer anderen Option gebraucht werden, ein- bzw. ausblenden
  const paintShow = () => panel.querySelectorAll('[data-cshow]').forEach(el => {
    const [ck, vals] = el.dataset.cshow.split('|');
    const cur = row[ck] == null || row[ck] === '' ? ((collFindField(def, ck) || {}).def ?? '') : row[ck];
    const show = vals.split(',').includes(String(cur));
    const was = el.classList.contains('sif-hide');
    if (show === !was) return;
    el.classList.toggle('sif-hide', !show);
    if (show) { el.classList.remove('sif-in'); void el.offsetWidth; el.classList.add('sif-in'); }
  });
  paintShow();
  panel.querySelectorAll('[data-f]').forEach(el => {
    const k = el.dataset.f;
    const f = collFindField(def, k) || {};
    if (el.classList.contains('toggle')) {
      el.onclick = () => { const on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on)); row[k] = on; touch(); };
      return;
    }
    if (el.classList.contains('coll-multi')) {
      el.onclick = () => openPickerDrawer({
        title: f.label, kind: f.kind || 'role', sourceBtn: el,
        getCurrent: () => row[k] || [],
        onChange: (arr) => { row[k] = arr; el.classList.toggle('has-value', arr.length > 0); touch(); }
      });
      return;
    }
    const handler = () => {
      if (el.dataset.ol) {
        row[k] = f.parse(String(el.value || '').split('\n').filter(s => s.trim()), Array.isArray(row[k]) ? row[k] : []);
        touch();
        return;
      }
      if (el.dataset.num) {
        const n = Number(el.value);
        const lo = f.min == null ? -Infinity : f.min, hi = f.max == null ? Infinity : f.max;
        row[k] = (el.value === '' || !Number.isFinite(n)) ? (f.def == null ? 0 : f.def) : Math.min(hi, Math.max(lo, Math.round(n)));
      } else {
        row[k] = el.value;
      }
      if (k === 'name') {
        const h = panel.querySelector('.settings-heading h1'); if (h) h.textContent = def.name(row);
        const cr = document.getElementById('crumbPage'); const cc = C.find(x => x[0] === catId);
        if (cr && cc) cr.textContent = cc[1] + ' / ' + def.name(row);
      }
      paintShow();
      touch();
    };
    el.oninput = handler;
    el.onchange = handler;
    if (el.dataset.num) el.onblur = () => { el.value = row[k]; };
  });
  panel.querySelectorAll('[data-fc]').forEach(el => {
    el.onchange = () => {
      const k = el.dataset.fc;
      row[k] = [...panel.querySelectorAll('[data-fc="' + k + '"]')].filter(b => b.checked).map(b => b.value);
      touch();
    };
  });
  panel.querySelectorAll('.coll-act').forEach(b => { b.onclick = () => def.actions[Number(b.dataset.j)].run(row, b); });
}

/* Beschreibung unter dem Namen einer Einstellung (Texte in dashboard-hints.js) */
function rowHint(label){
  const t = window.StafforaHints ? window.StafforaHints.get(label) : '';
  return t ? `<small class="sr-desc">${escapeHtml(t)}</small>` : '';
}
/* ---- Bedingte Optionen: ein Feld erscheint nur, wenn die Option, die es braucht, passend gewählt ist ---- */
const SHOW_IF = {
  'Honeypot Timeout Minuten': ['Honeypot Strafe', 'Timeout'],
  'Zahlenspiel Maximum': ['Zahlenspiel', 'An'],
  'Ghost-Ping im Kanal melden': ['Ghost-Ping-Schutz aktiv', 'An'], 'Ghost-Ping im Security-Log melden': ['Ghost-Ping-Schutz aktiv', 'An'],
  'Ghost-Ping Zeitfenster Sekunden': ['Ghost-Ping-Schutz aktiv', 'An'], 'Ghost-Ping Aktion': ['Ghost-Ping-Schutz aktiv', 'An'], 'Ghost-Ping Limit': ['Ghost-Ping-Schutz aktiv', 'An'],
  'Auto-Rolle: Bots überspringen': ['Auto-Rollen aktiv', 'An'], 'Auto-Rolle Verzögerung (Sekunden)': ['Auto-Rollen aktiv', 'An'],
  'Musik wiederholen': ['Warteraum-Musik', 'An'], 'Musik-Preset': ['Warteraum-Musik', 'An'],
  'Suggest Thread nach Entscheidung löschen': ['Suggest Diskussions-Thread', 'An'],
  'XP Auswertungs-Kanal': ['XP Auto-Uprank', 'An'], 'XP Level-Up Kanal': ['XP Level-Up Nachrichten', 'An'],
  'Welcome-Kanal': ['Welcome-Nachricht aktiv', 'An'], 'Welcome Titel': ['Welcome-Nachricht aktiv', 'An'], 'Welcome Text': ['Welcome-Nachricht aktiv', 'An'], 'Welcome Ping': ['Welcome-Nachricht aktiv', 'An'],
  'Leave-Kanal': ['Leave-Nachricht aktiv', 'An'], 'Leave Titel': ['Leave-Nachricht aktiv', 'An'], 'Leave Text': ['Leave-Nachricht aktiv', 'An'],
  'Ausweis Request-Kanal': ['Antrag erforderlich', 'An'],
  'Nur bei aktivem Ban': ['Appeals aktiv', 'An'],
  'Beschwerde-Kanal': ['Beschwerden aktiv', 'An'], 'Beschwerde-Panel-Titel': ['Beschwerden aktiv', 'An'], 'Beschwerde-Panel-Text': ['Beschwerden aktiv', 'An'], 'Beschwerde-Kategorie': ['Beschwerden aktiv', 'An'],
  'RP Ping-Rolle (Start)': ['RP Ping aktiv', 'An'], 'RP Ping-Rolle (Stopp)': ['RP Ping aktiv', 'An']
};
function sifAttr(label){
  const r = SHOW_IF[label];
  return r ? ' data-showif="' + escapeHtml(r[0] + '|' + r[1]) + '"' : '';
}
function sifControllerValue(panel, ctrl){
  const esc = (v) => String(v).replace(/["\\]/g, '\\$&');
  const sw = panel.querySelector('.toggle[data-label="' + esc(ctrl) + '"]');
  if (sw) return sw.classList.contains('on') ? 'An' : 'Aus';
  const sel = panel.querySelector('select[data-label="' + esc(ctrl) + '"]');
  if (sel) return sel.value;
  return null; // Steuer-Option nicht auf dieser Seite → Feld bleibt sichtbar
}
function applyShowIf(panel){
  if (!panel) return;
  const rows = panel.querySelectorAll('[data-showif]');
  rows.forEach(el => {
    const [ctrl, want] = el.dataset.showif.split('|');
    const cur = sifControllerValue(panel, ctrl);
    const show = cur === null || String(cur).toLowerCase() === String(want).toLowerCase();
    const was = el.classList.contains('sif-hide');
    if (show === !was) return;
    el.classList.toggle('sif-hide', !show);
    if (show) { el.classList.remove('sif-in'); void el.offsetWidth; el.classList.add('sif-in'); }
  });
  // Karten, in denen nur noch Ausgeblendetes übrig ist, ganz ausblenden
  if (rows.length) panel.querySelectorAll('.settings-card').forEach(card => {
    const kids = card.querySelectorAll('.setting-row, .role-btn');
    if (!kids.length || !card.querySelector('[data-showif]')) return;
    const all = [...kids].every(k => k.classList.contains('sif-hide'));
    card.classList.toggle('sif-hide', all);
  });
}
function wireShowIf(panel){
  if (!panel) return;
  applyShowIf(panel);
  if (panel.dataset.sifWired) return;
  panel.dataset.sifWired = '1';
  const later = () => setTimeout(() => applyShowIf(panel), 0); // erst nach dem eigentlichen Klick-/Änderungs-Handler
  panel.addEventListener('change', later);
  panel.addEventListener('click', e => { if (e.target.closest && e.target.closest('.toggle')) later(); });
}
function renderCard([title,desc,type,items]){
  let body='';
  if(type==='fields'){
    body = items.map(raw=>{
      const parts = String(raw).split('|');
      const label = parts[0];
      const def = parts[1]||'';
      const hint = parts[2]||'text';
      const key = KEY_MAP[label] || '';
      const kind = detectFieldKind(label, hint);
      let val = fieldValueForLabel(label);
      if (val === '' || val === null || val === undefined) val = def;
      let control = '';
      if (kind === 'channel') {
        const vf = /voice|warteraum|support-vc|büro|vc /.test(String(label).toLowerCase()) ? 'voice' : 'text';
        control = `<select data-key="${escapeHtml(key)}" data-label="${escapeHtml(label)}">${channelOptions(val && /^\d+$/.test(String(val)) ? val : '', vf)}</select>`;
      } else if (kind === 'role') {
        control = `<select data-key="${escapeHtml(key)}" data-label="${escapeHtml(label)}">${roleOptions(val)}</select>`;
      } else if (kind === 'category') {
        control = `<select data-key="${escapeHtml(key)}" data-label="${escapeHtml(label)}">${categoryOptions(val && /^\d+$/.test(String(val)) ? val : '')}</select>`;
      } else if (kind === 'enum' || hint === 'enum' || hint === 'select') {
        let opts = String(def).split(',').map(o=>o.trim()).filter(Boolean);
        const isLang = label === 'Sprache' || key === 'language';
        if (isLang) opts = ['de','en'];
        if (label === 'Support-VC Modus' || key === 'supportVcMode') opts = ['Bestehende Channels','Join2Create'];
        // Aktionen bei Security-Ereignissen: nur das anbieten, was der Bot wirklich ausführt
        // (Nuke/Standard: nichts/Kick/Ban/Timeout/Rollen entziehen · Raid: nichts/Kick/Ban/Timeout)
        const actionCtx = /^Raid .*Aktion$/.test(label) ? 'raid' : (/^(Nuke .*Aktion|Security Standard-Aktion)$/.test(label) ? 'nuke' : '');
        if (actionCtx === 'raid') opts = ['Log only','Kick','Ban','Timeout'];
        else if (actionCtx === 'nuke') opts = ['Log only','Kick','Ban','Timeout','Strip roles'];
        else if (/Aktion|Standard-Aktion/.test(label)) opts = ['Log only','Warn','Kick','Ban','Timeout','Strip roles','Remove','Delete','Quarantine'];
        if ((/^Nuke /.test(label) || /^Raid /.test(label) || label === 'Duty Pflicht für Übernehmen' || label === 'Server Online') && !/Limit|Aktion|Fenster|Tage|Minuten/.test(label)) opts = ['An','Aus'];
        if (!actionCtx && /Channel löschen|Channel erstellen|Rolle löschen|Rolle erstellen|Mass Ban|Mass Kick|Webhook|Bot hinzufügen|Integration|Join-Spam|Message-Spam|Mention-Spam|Emoji-Spam/.test(label)) {
          opts = ['Log only','Warn','Kick','Ban','Timeout','Remove','Delete'];
        }
        if (label === 'Ghost-Ping Aktion') opts = ['Nur melden','Timeout'];
        if (label === 'Musik-Preset' || key === 'warteraumMusicPreset') opts = ['DE','EN'];
        else if (/^(Warteraum-Musik|Musik wiederholen|Namen selbst ändern|Team darf suchen|Kategorien mehrfach wählbar|Rollenänderungen loggen|Namensänderungen loggen|Admin-Aktionen loggen|Alle Rollen loggen|Appeals aktiv|Nur bei aktivem Ban|Abmeldung muss bestätigt werden|Freitext erlauben|RP Ping aktiv|Häuser auf Ausweis anzeigen|Antrag erforderlich|Externe Apps deaktivieren|Anti-Nuke|Anti-Raid|Welcome Ping|Join-to-Create Support-VCs|Stats Tickets|Stats Support|Stats Duty|Ticket-KI|XP Auto-Uprank|XP Level-Up Nachrichten)$/.test(label)) opts = ['An','Aus'];
        if (label === 'Testphase Auto-Pass' || label === 'Honeypot DM') opts = ['An','Aus'];
        if (label === 'Honeypot Strafe') opts = ['Ban','Softban','Kick','Timeout','Nur löschen'];
        if (label === 'Rollen-Panel Modus') opts = ['Mehrfach','Einzeln'];
        if (!opts.length) opts = [def||'—'].filter(Boolean);
        const isOnOff = opts.length === 2 && opts[0] === 'An' && opts[1] === 'Aus';
        // An/Aus: der Bot speichert true/false – hier wieder als „An“/„Aus“ anzeigen
        let cur = isOnOff
          ? ((val === false || /^(aus|off|false|0|nein)$/i.test(String(val))) ? 'Aus' : 'An')
          : (isLang ? (/^en/i.test(String(val||'')) ? 'en' : 'de') : String(val||''));
        // Früher angebotene Werte, die der Bot wie eine andere Aktion behandelt hat, richtig anzeigen
        if (actionCtx && cur) {
          const legacy = { warn: 'Log only', remove: 'Log only', delete: 'Log only', quarantine: actionCtx === 'nuke' ? 'Strip roles' : 'Kick', 'strip roles': actionCtx === 'nuke' ? 'Strip roles' : 'Kick' };
          cur = legacy[cur.toLowerCase()] || cur;
        }
        control = `<select data-key="${escapeHtml(key)}" data-label="${escapeHtml(label)}">${isOnOff || isLang ? '' : '<option value="">—</option>'}${opts.map(o=>`<option value="${escapeHtml(o)}"${cur===o?' selected':''}>${escapeHtml(isLang ? (o === 'en' ? 'English' : 'Deutsch') : o)}</option>`).join('')}</select>`;
      } else if (hint === 'area') {
        control = `<textarea data-key="${escapeHtml(key)}" data-label="${escapeHtml(label)}" rows="5">${escapeHtml(val)}</textarea>`;
      } else {
        control = `<input data-key="${escapeHtml(key)}" data-label="${escapeHtml(label)}" value="${escapeHtml(val)}" placeholder="${escapeHtml(def)}">`;
      }
      return `<label class="setting-row"${sifAttr(label)}><span>${escapeHtml(label)}${rowHint(label)}</span>${control}</label>`;
    }).join('');
  }
  if(type==='switches'){
    body = items.map(label=>{
      const modKey = MODULE_MAP[label] || KEY_MAP[label] || '';
      const on = isOnLabel(label);
      return `<div class="setting-row"${sifAttr(label)}><span>${escapeHtml(label)}${rowHint(label)}</span><button type="button" class="toggle${on?' on':''}" data-switch="${escapeHtml(modKey||label)}" data-label="${escapeHtml(label)}"><i></i></button></div>`;
    }).join('');
  }
  if(type==='roles'){
    body = items.map(label=>{
      const key = KEY_MAP[label] || '';
      const cur = key ? getSetting(key, []) : [];
      const has = (Array.isArray(cur) ? cur : (cur ? [cur] : [])).filter(Boolean).length;
      return `<button type="button" class="role-btn${has ? ' has-value' : ''}"${sifAttr(label)} data-role="${escapeHtml(label)}" data-key="${escapeHtml(key)}"><b>${escapeHtml(label)}${rowHint(label)}</b><span>${escapeHtml(multiLabel(cur, pickerKind(label, key) === 'voice' ? 'channel' : 'role'))}</span></button>`;
    }).join('');
  }
  if(type==='buttons'||type==='actions'){
    body = `<div class="action-row">${items.map(label=>`<button type="button" class="btn action-btn" data-action="${escapeHtml(label)}">${escapeHtml(label)}</button>`).join('')}</div>`;
  }
  if(type==='list') body = `<div class="list-box">${items.map(x=>`<div class="list-item">${x}</div>`).join('')}</div>`;
  if(type==='listedit'){
    const storeKey = items[0] || 'list';
    let arr = state.settings[storeKey];
    if(!Array.isArray(arr)) arr = [];
    const itemRows = arr.map((row,i)=>{
      if (storeKey === 'officesList' && row && typeof row === 'object') {
        return `<div class="list-card" data-i="${i}">
          <div class="list-card-head"><b>${escapeHtml(row.name||'Büro')}</b><button type="button" class="btn listedit-rm" data-i="${i}">Entfernen</button></div>
          <div class="list-card-meta">Kategorie: ${escapeHtml(row.category||'—')} · Warteraum: ${escapeHtml(row.waitingChannelId||'—')} · Rolle: ${escapeHtml(row.pingRoleId||'—')} · VC: ${escapeHtml(row.voiceChannelId||'—')}</div>
        </div>`;
      }
      if (storeKey === 'stickyList' && row && typeof row === 'object') {
        const chName = ((state.channels||[]).find(c=>String(c.id)===String(row.channelId))||{}).name;
        return `<div class="list-card" data-i="${i}">
          <div class="list-card-head"><b>${escapeHtml(row.title||'Sticky')}</b><button type="button" class="btn listedit-rm" data-i="${i}">Entfernen</button></div>
          <div class="list-card-meta">Kanal: ${escapeHtml(chName?('#'+chName):(row.channelId||'—'))} · ${escapeHtml(String(row.text||'').slice(0,90))}</div>
        </div>`;
      }
      if (storeKey === 'ticketTypes' && row && typeof row === 'object') {
        return `<div class="list-card" data-i="${i}">
          <div class="list-card-head"><b>${escapeHtml((row.emoji?row.emoji+' ':'')+(row.name||'Ticket'))}</b><button type="button" class="btn listedit-rm" data-i="${i}">Entfernen</button></div>
          <div class="list-card-meta">${escapeHtml(row.description||'')} · Cat: ${escapeHtml(row.categoryId||'—')} · Staff: ${escapeHtml(row.supportRoleId||row.staffRoleId||'—')}</div>
        </div>`;
      }
      const text = typeof row === 'string' ? row : (row.name || row.question || row.label || row.reason || JSON.stringify(row));
      return `<div class="setting-row"><span>${escapeHtml(String(text))}</span><button type="button" class="btn listedit-rm" data-i="${i}">Entfernen</button></div>`;
    }).join('') || '<p class="list-empty">Noch keine Einträge.</p>';

    let form = '';
    if (storeKey === 'officesList') {
      form = `<div class="structured-form" data-form="officesList">
        <div class="form-title">Büro hinzufügen</div>
        <label class="setting-row"><span>Name</span><input class="sf-name" placeholder="z.B. Highteam Büro"></label>
        <label class="setting-row"><span>Kategorie (optional)</span><input class="sf-ocat" maxlength="40" placeholder="z.B. Leitung"></label>
        <label class="setting-row"><span>Warteraum</span><select class="sf-wait">${channelOptions('','voice')}</select></label>
        <label class="setting-row"><span>Rolle bei Beitritt</span><select class="sf-role">${roleOptions('')}</select></label>
        <label class="setting-row"><span>Büro VC</span><select class="sf-voice">${channelOptions('','voice')}</select></label>
        <button type="button" class="btn btn-primary listedit-add-btn" style="margin-top:8px">Büro hinzufügen</button>
      </div>`;
    } else if (storeKey === 'stickyList') {
      form = `<div class="structured-form" data-form="stickyList">
        <div class="form-title">Sticky hinzufügen</div>
        <label class="setting-row"><span>Kanal</span><select class="sf-chan">${channelOptions('','text')}</select></label>
        <label class="setting-row"><span>Titel (optional)</span><input class="sf-title" maxlength="100" placeholder="z.B. Hinweis"></label>
        <label class="setting-row"><span>Text</span><textarea class="sf-text" maxlength="1500" rows="4" placeholder="Der Text, der ganz unten im Kanal stehen bleibt"></textarea></label>
        <button type="button" class="btn btn-primary listedit-add-btn" style="margin-top:8px">Sticky hinzufügen</button>
      </div>`;
    } else if (storeKey === 'customAusweise') {
      form = `<div class="structured-form" data-form="customAusweise">
        <div class="form-title">Custom Ausweis</div>
        <label class="setting-row"><span>Name</span><input class="sf-name" placeholder="z.B. PKW-Ausweis"></label>
        <label class="setting-row"><span>Emoji</span><input class="sf-emoji" placeholder="🚗" style="max-width:80px"></label>
        <label class="setting-row"><span>Beschreibung</span><input class="sf-desc" placeholder="Was der Ausweis bedeutet"></label>
        <div class="ausweis-preview" id="ausweisPreview"><div class="aw-card"><span class="aw-emoji">🪪</span><div><b class="aw-name">Vorschau</b><p class="aw-desc">Beschreibung</p></div></div></div>
        <button type="button" class="btn btn-primary listedit-add-btn" style="margin-top:8px">Ausweis speichern</button>
      </div>`;
    } else if (storeKey === 'ticketTypes') {
      form = `<div class="structured-form" data-form="ticketTypes">
        <div class="form-title">Ticket-Art hinzufügen</div>
        <label class="setting-row"><span>Name</span><input class="sf-name" placeholder="z.B. Support"></label>
        <label class="setting-row"><span>Emoji</span><input class="sf-emoji" placeholder="🎫" style="max-width:80px"></label>
        <label class="setting-row"><span>Beschreibung</span><input class="sf-desc" placeholder="Kurze Beschreibung"></label>
        <label class="setting-row"><span>Staff-Rollen</span>
          <button type="button" class="btn role-btn sf-staff-btn" data-temp="sfStaffRoles"><b>Staff-Rollen</b><span class="sf-staff-lbl">Auswählen</span></button>
        </label>
        <label class="setting-row"><span>Ping-Rollen</span>
          <button type="button" class="btn role-btn sf-ping-btn" data-temp="sfPingRoles"><b>Ping-Rollen</b><span class="sf-ping-lbl">Auswählen</span></button>
        </label>
        <label class="setting-row"><span>Kategorie</span><select class="sf-cat">${categoryOptions('')}</select></label>
        <label class="setting-row"><span>Eröffnungsfrage</span><input class="sf-preq" placeholder="Optional: Frage vor dem Öffnen"></label>
        <label class="setting-row"><span>Eröffnungs-Embed</span><textarea class="sf-open" rows="2" placeholder="Text im Ticket beim Öffnen"></textarea></label>
        <label class="setting-row"><span>Schließungs-Embed</span><textarea class="sf-close" rows="2" placeholder="Text beim Schließen"></textarea></label>
        <button type="button" class="btn btn-primary listedit-add-btn" style="margin-top:8px">Ticket-Art hinzufügen</button>
      </div>`;
    } else {
      form = `<div class="listedit-add" style="display:flex;gap:8px;margin-top:8px">
        <input class="listedit-input" placeholder="Neuer Eintrag…" style="flex:1">
        <button type="button" class="btn btn-primary listedit-add-btn">Hinzufügen</button>
      </div>`;
    }

    body = `<div class="listedit" data-store="${escapeHtml(storeKey)}">
      <div class="listedit-items">${itemRows}</div>
      ${form}
    </div>`;
  }
  if(type==='collection') body = collectionGridHtml(items[0]);
  if(type==='table') body=`<div class="table-wrap"><table><thead><tr><th>Member</th><th>XP</th><th>Tickets</th><th>Duty</th></tr></thead><tbody><tr><td colspan="4">—</td></tr></tbody></table></div>`;
  if(type==='chart') body=`<div class="chart-bars">${[42,68,51,79,63,88,71,94,77,83,69,98].map(v=>`<i style="height:${v}%"></i>`).join('')}</div>`;
  return `<article class="settings-card glass${type==='switches'?' card-switches':''}"><div class="card-head"><div><h3>${escapeHtml(title)}${infoTip(desc)}</h3></div></div><div class="card-body">${body}</div></article>`;
}


  function wireFileUploads(catId) {
    const panel = document.getElementById('settingsPanel');
    if (!panel || !state.guildId) return;
    panel.querySelectorAll('.file-upload-block').forEach(n => n.remove());
    if (state.coll && state.coll.cat === catId) return; // Detailansicht eines Eintrags: nur dessen Einstellungen
    if (collGateLocked(catId)) return; // noch gesperrte Seite: erst den Eintrag erstellen

    function addBlock(title, hint, accept, maxMB, onFile) {
      const card = document.createElement('article');
      card.className = 'settings-card glass file-upload-block';
      card.innerHTML = `<div class="card-head"><div><h3>${title}${infoTip(hint)}</h3></div></div>
        <div class="card-body"><div class="setting-row">
          <span>Datei (max. ${maxMB} MB)</span>
          <div class="mp-row">
            <input type="file" accept="${accept}" class="fu-input">
            <button type="button" class="btn btn-primary fu-btn">Hochladen</button>
            <span class="fu-status" role="status"></span>
          </div>
        </div></div>`;
      const inp = card.querySelector('.fu-input');
      const btn = card.querySelector('.fu-btn');
      const st = card.querySelector('.fu-status');
      btn.onclick = async () => {
        const f = inp.files && inp.files[0];
        if (!f) { st.textContent = 'Bitte zuerst eine Datei wählen.'; st.dataset.state = 'err'; toast('Keine Datei gewählt'); return; }
        if (f.size > maxMB * 1024 * 1024) {
          st.textContent = 'Zu groß (' + (f.size / 1048576).toFixed(1) + ' MB, max. ' + maxMB + ' MB)'; st.dataset.state = 'err'; toast('Datei zu groß'); return;
        }
        btn.disabled = true; st.dataset.state = ''; st.textContent = 'Lade hoch …';
        try {
          const r = await onFile(f);
          st.textContent = (r && r.message) || 'Gespeichert ✓'; st.dataset.state = 'ok';
          toast('Hochgeladen');
        } catch (e) {
          const m = (e && e.message) ? String(e.message).slice(0, 140) : 'Upload fehlgeschlagen';
          st.textContent = m; st.dataset.state = 'err'; toast(m, 'err');
          console.warn('[upload]', e);
        } finally { btn.disabled = false; }
      };
      (panel.querySelector('.settings-grid') || panel).appendChild(card);
    }

    function readAsDataURL(file) {
      return new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
        r.readAsDataURL(file);
      });
    }
    const IMG = 'image/png,image/jpeg,image/webp,image/gif';
    const imgUpload = (kind, label, hint) => addBlock(label, hint, IMG, 8, async (f) => {
      const data = await readAsDataURL(f);
      const r = await API.uploadTicketImage(state.guildId, kind, data);
      if (r && r.error) throw new Error(r.error);
      return { message: 'Gespeichert ✓ – Ticket-Panel neu senden, damit es erscheint' };
    });

    if (false && catId === 'warteraum') {
      addBlock('Warteraum-Musik', 'Wird im Warteraum abgespielt.', 'audio/*,.mp3,.ogg,.wav,.webm,.m4a', 25, async (f) => {
        const data = await readAsDataURL(f);
        const r = await API.uploadMusic(state.guildId, f.name, data);
        if (r && r.error) throw new Error(r.error);
        return { message: 'Gespeichert ✓ – wird beim nächsten Beitritt gespielt. Wiederholen oben unter „Musik wiederholen“ einstellen.' };
      });
    }
    if (false && catId === 'tickets') {
      imgUpload('panel', 'Ticket-Panel Bild', 'Bild im Ticket-Panel');
      imgUpload('create', 'Ticket-Eröffnung Bild', 'Bild in der Nachricht, wenn ein Ticket geöffnet wird');
      imgUpload('close', 'Ticket-Close Bild', 'Bild in der Nachricht beim Schließen');
    }
  }

  function openCategory(id){
  // Dashboard-Zugriff: gesperrte Seite → erste erlaubte Seite
  if (!accessAllows(id)) { const first = C.map(x => x[0]).find(accessAllows); if (first && first !== id) { id = first; } }
  document.body.classList.toggle('is-readonly', !accessCanEdit(id));
  // file uploads after render
  const __after = () => { try { wireFileUploads(id); } catch (e) {} try { wireLive(id); } catch (e) { console.warn('[live]', e); } try { wireRank(id); } catch (e) { console.warn('[rank]', e); } try { wireHome(id); } catch (e) { console.warn('[home]', e); } try { paintWebhookCard(); } catch (e) {} };
  const c=C.find(x=>x[0]===id);
  if(!c) return;
  if (state.coll && state.coll.cat !== id) state.coll = null; // anderer Bereich: wieder die Karten-Liste
  state.currentCat = id;
  state.extraSavers = {}; state.extraDirty = {}; state.navWarn = null;
  document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x.dataset.cat===id));
  try { revealNavGroup(id); } catch (_) {}
  const empty=$('empty');
  if(empty){ empty.classList.add('hidden'); empty.style.display='none'; }
  const panel=$('settingsPanel');
  if(!panel) return;
  panel.classList.remove('hidden');
  panel.style.display='block';

  let banner = '';
  if(!API || !API.getToken()){
    banner = `<div class="login-banner glass"><div><b>Discord Login nötig</b><p>Melde dich an, wähle deinen Server und speichere Einstellungen.</p></div><button type="button" class="btn btn-primary" id="bannerLogin">Mit Discord anmelden</button></div>`;
  } else if(!state.guildId){
    banner = `<div class="login-banner glass"><div><b>Server wählen</b><p>Wähle links oben deinen Server, damit Kanäle und Rollen geladen werden.</p></div><button type="button" class="btn btn-primary" id="bannerServer">Server wählen</button></div>`;
  }

  const cd = (state.coll && state.coll.cat === id) ? collDetail(id) : null;
  if (state.coll && state.coll.cat === id && !cd) state.coll = null;
  const gateLock = cd ? null : collGateLocked(id);
  const tplCards = gateLock
    ? (templates[id] || []).filter(cc => cc[2] === 'switches' || (cc[2] === 'collection' && cc[3][0] === gateLock.coll))
    : (templates[id] || []);
  const cards = cd ? cd.html : tplCards.map(renderCard).join('');
  const emptyHint = (cards || ['sanktionen', 'logview', 'medien', 'zugriff', 'botprofil', 'premium', 'custombot'].includes(id))
    ? ''
    : '<div class="settings-card glass"><div class="card-head"><div><h3>Keine Einstellungen hier</h3></div></div></div>';
  const groupName = ((GROUPS.find(g => g[1].includes(id)) || [])[0]) || 'Dashboard';
  const tools = id === 'home'
    ? `<button class="icon-btn" id="refreshPage" type="button" title="Neu laden" aria-label="Neu laden">${ICON.refresh}</button>`
    : `<span class="save-state" data-state="clean" role="status"></span><button class="btn btn-ghost" id="discardAll" type="button" hidden>Verwerfen</button><button class="icon-btn" id="refreshPage" type="button" title="Neu laden" aria-label="Neu laden">${ICON.refresh}</button><button class="btn btn-primary" id="saveAll" type="button">Speichern</button>`;
  panel.innerHTML = banner + `<div class="settings-heading"><div class="sh-text">${cd ? cd.back : ''}<h1>${escapeHtml(cd ? cd.title : c[1])}</h1></div><div class="sh-actions">${cd ? cd.tools : ''}${tools}</div></div><div class="settings-grid">${id === 'home' ? '' : (cards || emptyHint)}</div>`;
  panel.style.display = 'block';
  panel.style.visibility = 'visible';
  panel.style.opacity = '1';
  { const enter = state._lastRendered !== id; state._lastRendered = id; panel.classList.remove('page-enter'); if (enter) { void panel.offsetWidth; panel.classList.add('page-enter'); } }
  paintCrumbs(id === 'home' ? '' : groupName, cd ? c[1] + ' / ' + cd.title : c[1]);
  try { paintModuleBanner(id); } catch (e) { console.warn('[module-banner]', e); }

  const bl = $('bannerLogin');
  if(bl) bl.onclick = ()=> API.login(location.origin + '/dashboard/');
  const bs = $('bannerServer');
  if(bs) bs.onclick = ()=> { const p=$('serverPicker'); if(p) p.classList.add('open'); };

  const saveBtn = $('saveAll');
  if(saveBtn) saveBtn.onclick = () => saveCurrent();
  const rfBtn = $('refreshPage'); if (rfBtn) rfBtn.onclick = () => refreshPage();
  const dcBtn = $('discardAll'); if (dcBtn) dcBtn.onclick = () => discardChanges();
  paintSaveState();
  panel.querySelectorAll('.toggle').forEach(t=>{
    if (t.id === 'modToggle') return;
    t.onclick = () => {
      t.classList.toggle('on');
      const k = t.getAttribute('data-switch');
      if (!k) return;
      const on = t.classList.contains('on');
      const label = t.getAttribute('data-label');
      const isModule = !!(MODULE_MAP[label] || Object.values(MODULE_MAP).includes(k));
      if (!isModule && KEY_MAP[label]) {
        state.settings[KEY_MAP[label]] = on;
        state.pending[KEY_MAP[label]] = on;
        markDirty();
        return;
      }
      setModule(k, on).then(ok => { if (!ok) t.classList.toggle('on'); try { paintModuleBanner(id); } catch(e) {} });
    };
  });
  panel.querySelectorAll('.action-btn').forEach(b=>{ b.onclick = () => handleAction(b.dataset.action, id); });
  panel.querySelectorAll('.role-btn').forEach(b=>{ b.onclick = () => openRoleDrawer(b); });
  __after(); // Upload-Blöcke (Ticket-Bilder, Warteraum-Musik) einhängen – wurde vorher nie aufgerufen
  try { wireCollection(panel, id); } catch (e) { console.warn('[coll]', e); } // überschreibt die allgemeinen Handler für Karten-Listen und Detailansicht
  panel.querySelectorAll('.listedit').forEach(box=>{
    const key = box.getAttribute('data-store');
    box.querySelectorAll('.listedit-rm').forEach(btn=>{
      btn.onclick = (ev) => {
        ev.preventDefault();
        const i = parseInt(btn.getAttribute('data-i'), 10);
        let arr = Array.isArray(state.settings[key]) ? state.settings[key].slice() : [];
        arr.splice(i, 1);
        state.settings[key] = arr;
        openCategory(id);
        saveCurrent();
      };
    });
    const addBtn = box.querySelector('.listedit-add-btn');
    if (addBtn) {
      addBtn.onclick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        let arr = Array.isArray(state.settings[key]) ? state.settings[key].slice() : [];
        if (key === 'customAusweise') {
          const name = (box.querySelector('.sf-name')||{}).value || '';
          const emoji = (box.querySelector('.sf-emoji')||{}).value || '🪪';
          const description = (box.querySelector('.sf-desc')||{}).value || '';
          if (!name.trim()) { toast('Error'); return; }
          arr.push({ id: 'aw_'+Date.now().toString(36), name: name.trim(), emoji: emoji.trim(), description: description.trim() });
        } else if (key === 'stickyList') {
          const channelId = (box.querySelector('.sf-chan')||{}).value || '';
          const title = ((box.querySelector('.sf-title')||{}).value || '').trim().slice(0, 100);
          const text = ((box.querySelector('.sf-text')||{}).value || '').trim().slice(0, 1500);
          if (!channelId || !text) { toast('Error'); return; }
          if (arr.length >= 10) { toast('Error'); return; }
          if (arr.some(x => x && String(x.channelId) === String(channelId))) { toast('Error'); return; }
          arr.push({ id: 'st_'+Date.now().toString(36), channelId, title, text });
        } else if (key === 'officesList') {
          const name = (box.querySelector('.sf-name')||{}).value || '';
          const waitingChannelId = (box.querySelector('.sf-wait')||{}).value || '';
          const pingRoleId = (box.querySelector('.sf-role')||{}).value || '';
          const voiceChannelId = (box.querySelector('.sf-voice')||{}).value || '';
          if (!name.trim()) { toast('Error'); return; }
          const category = ((box.querySelector('.sf-ocat')||{}).value || '').trim().slice(0, 40);
          arr.push({ name: name.trim(), category, waitingChannelId, pingRoleId, voiceChannelId });
        } else if (key === 'ticketTypes') {
          const name = (box.querySelector('.sf-name')||{}).value || '';
          const emoji = (box.querySelector('.sf-emoji')||{}).value || '';
          const description = (box.querySelector('.sf-desc')||{}).value || '';
          const staffRoles = (state._tempMulti && state._tempMulti.sfStaffRoles) || [];
          const pingRoles = (state._tempMulti && state._tempMulti.sfPingRoles) || [];
          const categoryId = (box.querySelector('.sf-cat')||{}).value || '';
          const openQuestion = (box.querySelector('.sf-preq')||{}).value || '';
          const openEmbed = (box.querySelector('.sf-open')||{}).value || '';
          const closeEmbed = (box.querySelector('.sf-close')||{}).value || '';
          if (!name.trim()) { toast('Error'); return; }
          arr.push({
            id: 'tt_' + Date.now().toString(36),
            name: name.trim(), emoji: emoji.trim(), description: description.trim(),
            supportRoleIds: staffRoles.slice(), supportRoleId: staffRoles[0]||'', staffRoleId: staffRoles[0]||'',
            pingRoleIds: pingRoles.slice(), pingRoleId: pingRoles[0]||'',
            categoryId, openQuestion: openQuestion.trim(), preQuestion: openQuestion.trim(),
            openEmbed: openEmbed.trim(), closeEmbed: closeEmbed.trim(), maxLoad: '10'
          });
          if (state._tempMulti) { state._tempMulti.sfStaffRoles = []; state._tempMulti.sfPingRoles = []; }
        } else {
          const inp = box.querySelector('.listedit-input');
          const v = ((inp && inp.value) || '').trim();
          if (!v) { toast('Error'); return; }
          if (key === 'modReasons' && v.includes('|')) {
            const [reason, ladder] = v.split('|').map(s=>s.trim());
            arr.push({ reason, ladder: ladder || '' });
          } else if (key === 'applicationsList' && v.includes('|')) {
            const parts = v.split('|').map(s=>s.trim());
            arr.push({ name: parts[0], acceptRoleId: parts[1]||'' });
          } else {
            arr.push(v);
          }
          if (inp) inp.value = '';
        }
        state.settings[key] = arr;
        openCategory(id);
        saveCurrent();
      };
    }
  });

  // ausweis preview live
  panel.querySelectorAll('[data-form="customAusweise"]').forEach(form=>{
    const upd = ()=>{
      const em = (form.querySelector('.sf-emoji')||{}).value || '🪪';
      const nm = (form.querySelector('.sf-name')||{}).value || 'Vorschau';
      const ds = (form.querySelector('.sf-desc')||{}).value || 'Beschreibung';
      const pe = form.querySelector('.aw-emoji'); if(pe) pe.textContent = em;
      const pn = form.querySelector('.aw-name'); if(pn) pn.textContent = nm;
      const pd = form.querySelector('.aw-desc'); if(pd) pd.textContent = ds;
    };
    form.querySelectorAll('input').forEach(i=> i.oninput = upd);
  });
  // Join2Create conditional
  // Join2Create conditional: hide/show field groups by mode
  if(id === 'warteraum'){
    const modeSel = panel.querySelector('select[data-key="supportVcMode"]');
    const applyMode = () => {
      const mode = modeSel ? modeSel.value : '';
      const isJ2C = /join/i.test(mode) || mode === 'Join2Create';
      panel.querySelectorAll('.settings-card').forEach(card=>{
        const h = (card.querySelector('h3')||{}).textContent || '';
        if(h.includes('Join2Create')) card.style.display = isJ2C ? '' : 'none';
        if(h.includes('Bestehende')) card.style.display = isJ2C ? 'none' : '';
      });
    };
    if(modeSel){ modeSel.onchange = applyMode; applyMode(); }
  }

  try { wireShowIf(panel); } catch (e) {}
  try { wireFileUploads(id); } catch (e) {}
}

async function handleAction(label, catId){
  if(!state.guildId){ toast('Error'); return; }
  try { await saveCurrent(); } catch (e) {}  // erst speichern, dann senden
  let panel = PANEL_MAP[label];
  if(!panel){
    const L = String(label||'').toLowerCase();
    if (L.includes('ticket')) panel = 'tickets';
    else if (L.includes('admin')) panel = 'admincall';
    else if (L.includes('sticky') || L.includes('dizzy')) panel = 'dizzySticky';
    else if (L.includes('stats')) panel = 'server_stats';
    else if (L.includes('duty') || L.includes('online')) panel = 'duty';
    else if (L.includes('feedback')) panel = 'feedback';
    else if (L.includes('aufgabe')) panel = 'tasks';
    else if (L.includes('database')) panel = 'database';
    else if (L.includes('teamlist') || L.includes('teamliste')) panel = 'teamlist';
    else if (L.includes('abmeld')) panel = 'abmelden';
    else if (L.includes('verify')) panel = 'verify';
    else if (L.includes('ic-namen')) panel = 'ic_names';
    else if (L.includes('haus')) panel = 'hausliste';
    else if (L.includes('bewerb') || L.includes('application')) panel = 'bewerbung';
    else if (L.includes('ausweis')) panel = 'ausweis';
    else if (L.includes('partner')) panel = 'partner';
    else if (L.includes('ic-mod') || L.includes('ic mod')) panel = 'modpanel';
    else if (L.includes('suggest')) panel = 'suggest';
    else if (L.includes('giveaway')) panel = 'giveaway';
    else if (L.includes('xp')) panel = 'xp_panel';
    else if (L.includes('interview')) panel = 'interview';
    else {
      const mapCat = {
        tickets:'tickets', applications:'bewerbung', team:'duty', ausweis:'ausweis',
        tasks:'tasks', database:'database', rp:'server_stats', dizzy:'dizzySticky',
        verify:'verify', factions:'fraktionsliste', houses:'hausliste', icnames:'ic_names', feedback:'feedback',
        abmeldung:'abmelden', teamlist:'teamlist', admincall:'admincall', partner:'partner',
        icmod:'modpanel', suggest:'suggest', giveaway:'giveaway', xp:'xp_panel', interview:'interview'
      };
      panel = mapCat[catId] || catId || 'tickets';
    }
  }
  try {
    if (!state.guildId) {
      toast('Zuerst Server wählen');
      return;
    }
    // normalize panel type for bot
    const panelNormMap = {
      abmeldung: 'abmelden', abmelde: 'abmelden',
      icMod: 'modpanel', icmod: 'modpanel', ingame: 'modpanel', ic: 'modpanel'
    };
    if (panelNormMap[panel]) panel = panelNormMap[panel];

    const chKeys = [
      PANEL_CHANNEL[panel],
      panel === 'abmelden' ? 'abmeldungPanelChannelId' : null,
      panel === 'abmelden' ? 'abmeldenPanelChannelId' : null,
      panel === 'modpanel' ? 'icModPanelChannelId' : null,
      panel === 'modpanel' ? 'modPanelChannelId' : null
    ].filter(Boolean);
    let channelId = null;
    for (const k of chKeys) {
      if (state.settings[k]) { channelId = state.settings[k]; break; }
    }
    // Fallback: nur die Auswahl dieses Panels auf der Seite (noch nicht übernommener Wert) – nie ein beliebiger anderer Kanal (z. B. Log-Kanal)
    if (!channelId) {
      for (const k of chKeys) {
        const sel = document.querySelector('#settingsPanel select[data-key="' + k + '"]');
        if (sel && sel.value && /^\d{15,22}$/.test(String(sel.value))) { channelId = sel.value; break; }
      }
    }
    if (!channelId) {
      toast('Kanal wählen (Panel-Kanal in den Settings)');
      return;
    }
    toast('Sende…');
    await API.sendPanel(state.guildId, panel, channelId);
    toast('Gesendet');
  } catch (e) {
    const msg = (e && e.message) ? String(e.message).slice(0, 120) : 'Error';
    toast(msg);
    console.warn('[panel send]', panel, e);
  }
}

function openPickerDrawer(opts){
  // opts: { key, title, kind: 'role'|'channel'|'voice', sourceBtn, tempStore }
  const d=$('drawer');
  if(!d) return;
  const key = opts.key || '';
  state.currentRoleKey = key;
  state._pickerKind = opts.kind || 'role';
  state._pickerBtn = opts.sourceBtn || null;
  state._pickerTemp = opts.tempStore || null;
  const titleEl = $('drawerTitle');
  if (titleEl) titleEl.textContent = opts.title || 'Auswahl';
  const readCurrent = () => {
    let cur = opts.getCurrent ? opts.getCurrent() : ((opts.tempStore && state._tempMulti && state._tempMulti[opts.tempStore]) ? state._tempMulti[opts.tempStore] : getSetting(key, []));
    if (!Array.isArray(cur)) cur = cur ? [cur] : [];
    return cur.map(String);
  };
  const selSet = new Set(readCurrent());
  let items = [];
  if (opts.kind === 'role') {
    items = (state.roles||[]).filter(r=>r && r.managed !== true).map(r=>({id:r.id,name:r.name,prefix:'@ '}));
  } else {
    let list = state.channels||[];
    if (opts.kind === 'voice') list = list.filter(isVoiceChannel);
    else if (opts.kind === 'text') list = list.filter(isTextChannel);
    items = list.map(c=>({id:c.id,name:c.name,prefix:isVoiceChannel(c)?'🔊 ':'# '}));
  }
  const body = items.map(it=>{
    const on = selSet.has(String(it.id));
    return `<button type="button" class="setting-row role-pick${on?' is-on':''}" data-id="${it.id}" data-name="${escapeHtml(it.name||'')}" aria-pressed="${on}"><b>${it.prefix}${escapeHtml(it.name||it.id)}</b></button>`;
  }).join('') || '<p class="list-empty">Nichts geladen. Tippe auf „Neu laden“, falls du gerade etwas in Discord angelegt hast.</p>';
  $('drawerBody').innerHTML = `<input type="search" id="drawerSearch" placeholder="Suchen" aria-label="Suchen" autocomplete="off"><div id="drawerList" class="action-list">${body}</div>` +
    `<div class="drawer-foot"><span class="dh-count" id="drawerCount"></span><span class="mp-row"><button type="button" class="btn btn-sm" id="drawerReload">${ICON.refresh}<span> Neu laden</span></button><button type="button" class="btn btn-primary btn-sm" id="drawerDone">Fertig</button></span></div>`;
  d.classList.add('open');
  const count = () => { const n = $('drawerList').querySelectorAll('.role-pick.is-on').length; $('drawerCount').textContent = n === 1 ? '1 ausgewählt' : n + ' ausgewählt'; };
  count();
  const applySearch = ()=>{
    const q = (($('drawerSearch')||{}).value||'').toLowerCase();
    $('drawerList').querySelectorAll('.role-pick').forEach(b=>{
      const n = (b.getAttribute('data-name')||b.textContent||'').toLowerCase();
      b.style.display = !q || n.includes(q) ? '' : 'none';
    });
  };
  if ($('drawerSearch')) { $('drawerSearch').oninput = applySearch; setTimeout(()=>{ try { $('drawerSearch').focus(); } catch (_) {} }, 60); }
  $('drawerDone').onclick = () => d.classList.remove('open');
  $('drawerReload').onclick = async () => {
    const b = $('drawerReload'); if (b) b.classList.add('is-spinning');
    try { applyDiscord(await API.discord(state.guildId, true)); toast('Kanäle und Rollen aktualisiert', 'ok'); openPickerDrawer(opts); }
    catch (e) { toast((e && e.message) ? String(e.message).slice(0, 120) : 'Konnte nicht neu laden', 'err'); if (b) b.classList.remove('is-spinning'); }
  };
  $('drawerList').querySelectorAll('.role-pick').forEach(btn2=>{
    btn2.onclick = () => {
      const id = btn2.dataset.id;
      let arr = readCurrent();
      if (arr.includes(id)) arr = arr.filter(x=>x!==id); else arr.push(id);
      const kindForLabel = opts.kind==='role'?'role':'channel';
      if (opts.onChange) {
        opts.onChange(arr);
        if (opts.sourceBtn) {
          const sp = opts.sourceBtn.querySelector('span');
          if (sp) sp.textContent = multiLabel(arr, kindForLabel);
        }
      } else if (opts.tempStore) {
        if (!state._tempMulti) state._tempMulti = {};
        state._tempMulti[opts.tempStore] = arr;
        if (opts.sourceBtn) {
          const sp = opts.sourceBtn.querySelector('span');
          if (sp) sp.textContent = multiLabel(arr, kindForLabel);
        }
      } else {
        state.settings[state.currentRoleKey] = arr;
        if (opts.sourceBtn) {
          const sp = opts.sourceBtn.querySelector('span');
          if (sp) sp.textContent = multiLabel(arr, kindForLabel);
          opts.sourceBtn.classList.toggle('has-value', arr.length > 0);
        }
        markDirty();
      }
      const on = arr.includes(id);
      btn2.classList.toggle('is-on', on); btn2.setAttribute('aria-pressed', String(on));
      count();
    };
  });
}
function openRoleDrawer(btn){
  const label = btn.dataset.role || '';
  const key = btn.dataset.key || KEY_MAP[label] || '';
  const kind = pickerKind(label, key);
  openPickerDrawer({ key, title: label || 'Auswahl', kind, sourceBtn: btn });
}

async function saveCurrent(){
  if(!state.guildId){ toast('Zuerst Server wählen'); return false; }
  if (state.saving) return false;
  const panel = $('settingsPanel');
  const partial = {};
  if (panel) {
    panel.querySelectorAll('[data-key]').forEach(el=>{
      const key = el.getAttribute('data-key');
      if(!key) return;
      if (el.tagName === 'SELECT' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        let v = el.value;
        if (v === '') v = null;
        partial[key] = v;
      }
    });
  }
  // Änderungen von Seiten, die du zwischendurch verlassen hast
  Object.keys(state.pending || {}).forEach(k => { if (partial[k] === undefined) partial[k] = state.pending[k]; });
  // always persist arrays / multi-selects from state
  const arrayKeys = [
    'ticketTypes','officesList','stickyList','bewerbungTypes','ausweisTypes',
    'applicationQuestions','modReasons','interviewQuestions','factionAppQuestions',
    'unbanQuestions','abmeldenReasons','teamlistRoleIds','supportFixedVoiceIds','supportXpVoiceIds',
    'ticketSupportRoleIds','adminRoleIds','staffRoleIds','modRoleIds','ingameAccessRoleIds',
    'ingameModRoleIds','modPanelRemoveRoleIds','abmeldenRoleIds','abmeldenGiveRoleIds','abmeldenManagerRoleIds','rpPingRoleIds','rpStopPingRoleIds','rpManagerRoleIds','teamInviteRoleIds','teamKickRoleIds',
    'factionManagerRoleIds','houseManagerRoleIds','databaseManagerRoleIds',
    'tasksManagerRoleIds','tasksClaimRoleIds','securityWhitelistRoleIds','verifyRoleIds','unverifiedRoleIds',
    'banRoleIds','kickRoleIds','timeoutRoleIds','warnRoleIds','softbanRoleIds','highTeamRoleIds','xpExcludedRoleIds','xpExcludedChannelIds',
    'partnerManagerRoleIds','ausweisStaffRoleIds','unbanAcceptRoleIds','giveawayRoleIds','suggestReviewRoleIds'
  ];
  arrayKeys.forEach(k=>{
    if (state.settings[k] !== undefined) partial[k] = state.settings[k];
  });
  // any other array in settings
  Object.keys(state.settings||{}).forEach(k=>{
    if (Array.isArray(state.settings[k]) && partial[k] === undefined) partial[k] = state.settings[k];
  });

  const modules = Object.assign({}, state.modules || {});
  const tasks = [];
  state.saving = true; state.saveError = false; paintSaveState();
  const sb = $('saveAll'); if (sb) sb.disabled = true;
  let ok = true;
  try {
    if (Object.keys(partial).length) tasks.push(API.patchSettings(state.guildId, partial));
    if (Object.keys(modules).length) tasks.push(API.patchModules(state.guildId, modules));
    await Promise.all(tasks);
    // merge back
    Object.assign(state.settings, partial);
    state.pending = {}; state.dirty = false;
    // Zusatz-Speicher der Seite (z. B. Ranglaufbahn mit eigener Prüfung)
    const extras = Object.values(state.extraSavers || {});
    if (extras.length) {
      const res = await Promise.all(extras.map(fn => Promise.resolve(fn()).catch(() => false)));
      if (res.some(r => r === false)) ok = false;
    }
    if (ok) { state.dirtyCats.clear(); toast('Gespeichert'); }
    else { state.saveError = true; toast('Teile der Seite sind nicht gespeichert. Details siehe Meldungen auf der Seite.', 'err'); }
  } catch (e) {
    ok = false; state.saveError = true; state.dirty = true;
    console.error('save', e);
    toast(e && e.message ? String(e.message).slice(0, 140) : 'Speichern fehlgeschlagen', 'err');
  } finally {
    state.saving = false;
    const sb2 = $('saveAll'); if (sb2) sb2.disabled = false;
    paintSaveState();
  }
  return ok;
}

async function loadGuild(gid, opts){
  setTimeout(function(){ try{ refreshStatus(); }catch(e){} }, 800);
  opts = opts || {};
  state.guildId = String(gid);
  const gmeta = (state.guilds || []).find(x => String(x.id) === String(gid));
  if (gmeta) setServerMeta(gmeta);
  document.body.classList.add('is-loading');
  try {
    if (!opts.quiet) toast('Lade …', 'busy');
    const [cfg, disc, acc] = await Promise.all([
      API.config(gid),
      API.discord(gid, !!opts.refresh),
      API.get('/api/guilds/' + gid + '/my-access').catch(() => null)
    ]);
    state.access = acc || null;
    state.config = cfg || {};
    // Bot returns { settings, modules, ... }
    state.settings = Object.assign({}, (cfg && cfg.settings) || {});
    state.modules = Object.assign({}, (cfg && cfg.modules) || {});
    if (window.StafforaI18n) StafforaI18n.set(/^en/i.test(String(state.settings.language || '')) ? 'en' : 'de');
    // Der Bot nutzt teils andere Modulnamen als das Dashboard – hier angleichen, damit Schalter wirklich wirken
    Object.entries({ team:'teamverwaltung', warteraum:'warteraumSupport', adminCall:'adminCalls', duty:'dutyPanel', applications:'bewerbungen', automod:'autoMod', abmeldung:'abmelden' }).forEach(([dash, bot]) => {
      if (state.modules[bot] !== undefined) { state.modules[dash] = state.modules[bot]; delete state.modules[bot]; }
    });
    applyDiscord(disc);
    markClean();
    buildNav();
    applyAccessNav();
    openCategory(state.currentCat || 'home');
    try { ensureWebhookSetup(gid); } catch (_) {}
    if (!opts.quiet) toast('Aktualisiert', 'ok');
  } catch (e) {
    toast((e && e.message) ? 'Server-Daten konnten nicht geladen werden: ' + String(e.message).slice(0, 110) : 'Server-Daten konnten nicht geladen werden', 'err');
  } finally {
    document.body.classList.remove('is-loading');
  }
}

function renderServerList(){
  const list = $('serverList');
  if(!list) return;
  const guilds = state.guilds || [];
  const usable = (g) => g.installed !== false && g.canManage !== false;
  const groups = [
    { key: 'ok', title: '', items: guilds.filter(usable) },
    { key: 'add', title: 'Bot noch nicht hinzugefügt', note: 'Auf diesen Servern darfst du den Bot hinzufügen. Discord fragt dich dort noch einmal, ob du es wirklich möchtest.', items: guilds.filter(g => g.installed === false) },
    { key: 'lock', title: 'Ohne Zugriff', note: 'Der Bot ist hier, aber dir fehlt das Recht „Server verwalten“ oder eine Dashboard-Rolle.', items: guilds.filter(g => g.installed !== false && g.canManage === false) }
  ];
  if(!guilds.length){
    list.innerHTML = '<p class="list-empty">Keine Server gefunden. Du brauchst auf dem Server das Recht „Server verwalten“, um den Bot hinzuzufügen oder das Dashboard zu öffnen. Wenn du den Bot gerade eingeladen hast, lade die Liste oben neu.</p>';
    return;
  }
  const hueOf = (g, name) => { let hue = 0; for (const ch of String(g.id || name)) hue = (hue * 31 + ch.charCodeAt(0)) % 360; return hue; };
  const iconOf = (g, name) => consentImg(g.icon)
    ? `<img src="${escapeHtml(consentImg(g.icon))}" alt="" loading="lazy" referrerpolicy="no-referrer" style="width:100%;height:100%;border-radius:inherit;object-fit:cover">`
    : escapeHtml((name || 'S').charAt(0).toUpperCase());
  let n = 0;
  const card = (g, grp) => {
    const name = g.name || g.id;
    const i = n++;
    const members = g.memberCount != null ? formatMembers(g.memberCount) : '';
    const head = `style="--h:${hueOf(g, name)};--i:${Math.min(i, 12)}"`;
    const body = `<span class="sr-banner" aria-hidden="true"></span><span class="server-icon">${iconOf(g, name)}</span><span class="grow"><b>${escapeHtml(name)}</b><small>${escapeHtml(members)}</small></span>`;
    if (grp === 'ok') {
      const sel = String(state.guildId) === String(g.id) ? ' selected' : '';
      return `<button type="button" class="server-row${sel}" ${head} data-id="${escapeHtml(String(g.id))}" data-server="${escapeHtml(name)}">${body}<span class="sr-foot">${sel ? '<span class="sr-pill">Ausgewählt</span>' : '<span class="sr-pill sr-ok">Bot aktiv</span>'}<span class="sr-go">Verwalten</span></span></button>`;
    }
    if (grp === 'add') {
      const ok = /^https:\/\/discord\.com\/oauth2\/authorize\?/.test(String(g.inviteUrl || ''));
      return `<div class="server-row is-missing" ${head} data-server="${escapeHtml(name)}">${body}<span class="sr-foot"><span class="sr-pill sr-warn">Bot nicht hinzugefügt</span>${ok ? `<a class="sr-go sr-add" href="${escapeHtml(g.inviteUrl)}" target="_blank" rel="noopener noreferrer">Bot hinzufügen</a>` : '<span class="sr-pill">Einladung nicht verfügbar</span>'}</span></div>`;
    }
    return `<div class="server-row is-locked" ${head} data-server="${escapeHtml(name)}" title="${escapeHtml(g.reason || '')}">${body}<span class="sr-foot"><span class="sr-pill sr-lock">Keine Berechtigung</span></span></div>`;
  };
  list.innerHTML = groups.filter(gr => gr.items.length).map(gr =>
    (gr.title ? `<div class="sl-head"><b>${escapeHtml(gr.title)}</b><small>${escapeHtml(gr.note)}</small></div>` : '') +
    gr.items.map(g => card(g, gr.key)).join('')
  ).join('');
  if (!groups[0].items.length) list.insertAdjacentHTML('afterbegin', '<p class="list-empty sl-head">Auf keinem deiner Server kannst du das Dashboard öffnen. Füge den Bot unten zu einem Server hinzu oder bitte jemanden mit „Server verwalten“ um Zugriff.</p>');
  list.querySelectorAll('.server-row[data-id]').forEach(x=>{
    x.onclick = async ()=>{
      list.querySelectorAll('.server-row').forEach(y=>y.classList.remove('selected'));
      x.classList.add('selected');
      const id = x.dataset.id;
      const gmeta = (state.guilds||[]).find(g => String(g.id) === String(id));
      setServerMeta(gmeta || { id, name: x.dataset.server });
      $('serverPicker').classList.remove('open');
      await loadGuild(id, { refresh: true });
    };
  });
}

const CAT_MODULE = {
  tickets:'tickets', warteraum:'warteraum', admincall:'adminCall', offices:'offices', rp:'statusPanel',
  applications:'applications', team:'team', duty:'duty', abmeldung:'abmeldung',
  feedback:'feedback', tasks:'tasks', database:'database', factions:'factions',
  houses:'houses', icnames:'icNames', security:'security', automod:'automod',
  welcome:'welcomeLeave', verify:'verify', interview:'interview', suggest:'suggest',
  giveaway:'giveaway', xp:'xp', partner:'partner', ausweis:'ausweis', fly:'flyNametag', sticky:'sticky',
  dizzy:'dizzy', ic:'icPanel', icmod:'icModeration',
  ranglaufbahn:'team', teamsperre:'teamsperre', testphase:'testphase', temprollen:'tempRoles', honeypot:'honeypot', rollenpanel:'rolePanel', permrollen:'permRoles', privatvc:'privateVoice', serverstats:'statChannels', teamdash:'teamDashboard', geburtstage:'birthdays', spiele:'games', social:'social', einladungen:'inviteTracker', starboard:'starboard', youtube:'youtube', embeds:'embedBuilder'
};
function moduleEnabledForCat(catId){
  // always show server/meta categories
  if (['home','allgemein','module','logs','logview'].includes(catId)) return true;
  const mod = CAT_MODULE[catId];
  if (!mod) return true;
  const mods = state.modules || {};
  if (mods[mod] === false || mods[mod] === 0 || mods[mod] === 'off') return false;
  return true;
}
/* ---------- Dashboard-Zugriff (Stufen & Bereiche) ---------- */
const ACCESS_ADMIN_PAGES = ['zugriff', 'botprofil', 'staffteam', 'premium', 'custombot'];
function accessAllows(page) {
  const a = state.access;
  if (!a || a.level === 'admin') return true;
  if (ACCESS_ADMIN_PAGES.includes(page)) return false;
  return a.pages === null || (a.pages || []).includes(page);
}
function accessCanEdit(page) {
  const a = state.access;
  if (!a || a.level === 'admin') return true;
  if (a.level === 'view' || ACCESS_ADMIN_PAGES.includes(page)) return false;
  return a.editPages === null || (a.editPages || []).includes(page);
}
function applyAccessNav() {
  document.querySelectorAll('.nav-link[data-cat]').forEach(el => { el.hidden = !accessAllows(el.dataset.cat); });
  document.querySelectorAll('.nav-hub').forEach(h => { h.hidden = !h.querySelector('.nav-link[data-cat]:not([hidden])'); });
  const a = state.access;
  document.body.classList.toggle('access-limited', !!(a && a.level !== 'admin'));
}

function navGo(catId){
  // Ranglaufbahn hat eigene, noch ungespeicherte Änderungen: erst warnen, beim zweiten Klick verwerfen
  if (state.currentCat === 'ranglaufbahn' && state.extraDirty.rank && catId !== 'ranglaufbahn' && state.navWarn !== catId) {
    state.navWarn = catId;
    toast('Die Ranglaufbahn ist nicht gespeichert. Noch einmal klicken, um sie zu verwerfen.', 'err');
    return;
  }
  state.coll = null;
  openCategory(catId);
  try { document.body.classList.remove('nav-open'); } catch (_) {}
}
function navGroupOf(id){ const g = (typeof GROUPS !== 'undefined' ? GROUPS : []).find(x => x[1].includes(id)); return g ? g[0] : ''; }
function navOpenSet(){ try { return new Set(JSON.parse(localStorage.getItem('staffora_navgroups') || '[]')); } catch (_) { return new Set(); } }
function navOpenSave(set){ try { localStorage.setItem('staffora_navgroups', JSON.stringify([...set])); } catch (_) {} }
function revealNavGroup(id){
  const g = navGroupOf(id); if (!g) return;
  document.querySelectorAll('.nav-hub').forEach(el => {
    const on = el.dataset.group === g;
    if (on) { el.classList.add('is-open'); const b = el.querySelector('.nav-hub-btn'); if (b) b.setAttribute('aria-expanded', 'true'); }
    el.classList.toggle('has-active', !!el.querySelector('.nav-link.active'));
  });
}
function buildNav(){
  const nav = $('categories');
  if(!nav) return;
  const link = (id, label, sub) => {
    const c = C.find(x => x[0] === id); if (!c) return '';
    const name = label || c[1];
    const off = !moduleEnabledForCat(id);
    return `<button type="button" class="nav-link${sub ? ' nav-sub-link' : ''}${state.currentCat === id ? ' active' : ''}${off ? ' is-off' : ''}" data-cat="${id}" title="${escapeHtml(name)}${off ? ' (Modul ausgeschaltet)' : ''}"${state.currentCat === id ? ' aria-current="page"' : ''}>${sub ? '' : navIcon(id)}<span class="nav-label">${escapeHtml(name)}</span></button>`;
  };
  const open = navOpenSet();
  const activeGroup = navGroupOf(state.currentCat);
  nav.innerHTML = NAV.map(([gname, items]) => {
    const body = items.map(it => {
      if (it.length !== 3) return link(it[0], it[1], false);
      const [label, icon, ids] = it;
      const isOpen = open.has(label) || label === activeGroup;
      const hasActive = ids.includes(state.currentCat);
      const subs = ids.map(id => link(id, null, true)).join('');
      return `<div class="nav-hub${isOpen ? ' is-open' : ''}${hasActive ? ' has-active' : ''}" data-group="${escapeHtml(label)}">` +
        `<button type="button" class="nav-link nav-hub-btn" aria-expanded="${isOpen}" title="${escapeHtml(label)}"><span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${NAV_PATH[icon] || ''}</svg></span><span class="nav-label">${escapeHtml(label)}</span><span class="nav-chev" aria-hidden="true"></span></button>` +
        `<div class="nav-sub"><div class="nav-sub-in">${subs}</div></div></div>`;
    }).join('');
    return `<div class="nav-group" data-group="${escapeHtml(gname)}"><p class="nav-group-title">${escapeHtml(gname)}</p>${body}</div>`;
  }).join('');
  nav.querySelectorAll('.nav-hub-btn').forEach(b => {
    b.onclick = () => {
      // eingeklappte Seitenleiste: erst aufklappen, dann den Bereich öffnen
      if (document.body.classList.contains('sb-collapsed') && window.DashUI && DashUI.setCollapsed) DashUI.setCollapsed(false);
      const hub = b.closest('.nav-hub'); if (!hub) return;
      const isOpen = hub.classList.toggle('is-open');
      b.setAttribute('aria-expanded', String(isOpen));
      const set = navOpenSet(); if (isOpen) set.add(hub.dataset.group); else set.delete(hub.dataset.group);
      navOpenSave(set);
    };
  });
  nav.querySelectorAll('[data-cat]').forEach(x => { x.onclick = () => navGo(x.dataset.cat); });
  paintSaveState();
}

/* Discord-Bilder nur mit Einwilligung (consent.js); sonst '' → Anfangsbuchstabe */
function consentImg(u){ return window.StafforaConsent ? window.StafforaConsent.img(u) : u; }
function discordAvatarUrl(uid, hash, size){ return consentImg(discordAvatarUrlRaw(uid, hash, size)); }
function discordAvatarUrlRaw(uid, hash, size){
  if (!hash) return '';
  const h = String(hash);
  if (h.startsWith('http')) return /^https:\/\/cdn\.discordapp\.com\//.test(h) ? h : '';
  if (!uid) return '';
  return 'https://cdn.discordapp.com/avatars/' + encodeURIComponent(uid) + '/' + encodeURIComponent(h) + '.png?size=' + (size || 64);
}
function avatarHtml(name, uid, hash, cls){
  const url = discordAvatarUrl(uid, hash, 64);
  const letter = escapeHtml(String(name || 'U').charAt(0).toUpperCase());
  return url
    ? `<span class="avatar${cls ? ' ' + cls : ''}" style="background-image:url('${escapeHtml(url)}')" role="img" aria-label="${escapeHtml(name || '')}"></span>`
    : `<span class="avatar${cls ? ' ' + cls : ''}" aria-hidden="true">${letter}</span>`;
}
/* Profilmenü oben rechts: Name, Server wechseln, Website, Staff-Bereich (nur für Staff), Abmelden */
function paintUser(name, uid, hash){
  const btn = $('userBtn'), pop = $('userPop');
  if (!btn || !pop) return;
  btn.innerHTML = avatarHtml(name, uid, hash) + `<span class="user-name">${escapeHtml(name)}</span><span class="user-chev" aria-hidden="true">${ICON.chevron}</span>`;
  pop.innerHTML =
    `<div class="up-head">${avatarHtml(name, uid, hash, 'avatar-lg')}<div><b>${escapeHtml(name)}</b><small>${uid ? 'ID ' + escapeHtml(uid) : ''}</small></div></div>` +
    `<button type="button" class="up-item" role="menuitem" data-up="servers">Server wechseln</button>` +
    `<button type="button" class="up-item" role="menuitem" data-up="lang" data-no-i18n>${(window.StafforaI18n && StafforaI18n.lang === 'en') ? 'Deutsch' : 'English'}</button>` +
    `<a class="up-item" role="menuitem" href="/">Website</a>` +
    `<a class="up-item" role="menuitem" href="/staff/" id="upStaff" hidden>Staff-Bereich</a>` +
    `<button type="button" class="up-item up-danger" role="menuitem" data-up="logout">Abmelden</button>`;
  pop.querySelector('[data-up="servers"]').onclick = () => { closeUserMenu(); if (window.DashUI) DashUI.openPicker(); };
  pop.querySelector('[data-up="lang"]').onclick = () => {
    const next = (window.StafforaI18n && StafforaI18n.lang === 'en') ? 'de' : 'en';
    closeUserMenu();
    if (window.StafforaI18n) StafforaI18n.set(next);
    if (state.guildId) { state.settings.language = next; state.pending.language = next; markDirty(); if (state.currentCat) openCategory(state.currentCat); }
    paintUser(name, uid, hash);
  };
  pop.querySelector('[data-up="logout"]').onclick = () => { API.logout(); forceDiscordLogin(location.origin + '/dashboard/'); };
  // Staff-Link nur zeigen, wenn die Anmeldung dort Zugang hat. Eigener fetch: ein 401 darf hier niemanden abmelden.
  try {
    const base = String(window.STAFFORA_API || '').replace(/\/$/, '');
    const tok = API && API.getToken && API.getToken();
    if (base && tok) {
      fetch(base + '/api/staff-portal/me', { headers: { Authorization: 'Bearer ' + tok, Accept: 'application/json' }, mode: 'cors', credentials: 'omit' })
        .then(r => (r.ok ? r.json() : null))
        .then(j => { const a = $('upStaff'); if (a && j && j.ok !== false && (j.id || j.username)) a.hidden = false; })
        .catch(() => {});
    }
  } catch (_) {}
}
function closeUserMenu(){
  const btn = $('userBtn'), pop = $('userPop');
  if (pop) pop.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
}
function bindUi(){
  buildNav();
  const picker = $('serverPicker');
  const btn = $('serverButton');
  if(btn && picker) btn.onclick = ()=> { picker.classList.toggle('open'); if (picker.classList.contains('open')) { const si = $('serverSearch'); if (si) setTimeout(()=>si.focus(), 30); } };
  const pr = $('pickerRefresh');
  if (pr) { pr.innerHTML = ICON.refresh; pr.onclick = () => refreshServers(); }
  const search = $('serverSearch');
  if(search){
    search.oninput = e=>{
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.server-row').forEach(x=>{
        x.style.display = (x.dataset.server||'').toLowerCase().includes(q) ? 'flex' : 'none';
      });
    };
  }
  const gs = $('globalSearch');
  if(gs){
    gs.oninput = e=>{
      const q = e.target.value.trim().toLowerCase();
      const nv = $('categories'); if (!nv) return;
      nv.classList.toggle('searching', !!q);
      const hit = (x) => {
        const hub = x.closest('.nav-hub');
        return !q || x.textContent.toLowerCase().includes(q) || (hub && hub.dataset.group.toLowerCase().includes(q));
      };
      nv.querySelectorAll('.nav-link[data-cat]').forEach(x => { x.style.display = hit(x) ? '' : 'none'; });
      nv.querySelectorAll('.nav-hub').forEach(h => { h.style.display = (!q || [...h.querySelectorAll('.nav-link[data-cat]')].some(x => x.style.display !== 'none')) ? '' : 'none'; });
      nv.querySelectorAll('.nav-group').forEach(g => {
        g.style.display = (!q || [...g.querySelectorAll('.nav-link[data-cat]')].some(x => x.style.display !== 'none' && !(x.closest('.nav-hub') && x.closest('.nav-hub').style.display === 'none'))) ? '' : 'none';
      });
    };
  }
  const dc = $('drawerClose');
  if(dc) dc.onclick = ()=> $('drawer').classList.remove('open');
  // Änderungen an Feldern mitverfolgen (eine Stelle für alle Seiten)
  const sp = $('settingsPanel');
  if (sp && !sp.__editBound) { sp.__editBound = true; sp.addEventListener('input', onPanelEdit); sp.addEventListener('change', onPanelEdit); }
}

function forceDiscordLogin(returnUrl){
  const ret = returnUrl || (location.origin + '/dashboard/');
  try {
    // brief UI so user sees why redirect happens
    const panel = $('settingsPanel');
    if(panel){
      panel.innerHTML = `<div class="login-banner glass" style="max-width:480px;margin:40px auto;flex-direction:column;text-align:center">
        <div><b>Discord Login</b><p>Weiterleitung zu Discord …</p></div>
      </div>`;
    }
  } catch(_){}
  if(API && typeof API.login === 'function'){
    API.login(ret);
  } else {
    const apiBase = (window.STAFFORA_API || '').replace(/\/$/, '');
    location.href = apiBase + '/auth/login?return=' + encodeURIComponent(ret);
  }
}

async function boot(){
  bindUi();
  if(!API){ toast('Error'); return; }
  API.readToken();

  // No token → always redirect to Discord OAuth (do not show dashboard)
  if(!API.getToken()){
    forceDiscordLogin(location.origin + location.pathname + location.search);
    return;
  }

  // Token present → validate with API; invalid/expired → clear + OAuth
  try {
    const me = await API.me();
    if(!me || (!me.id && !me.username && !me.user)){
      try { API.setToken(''); } catch(_){}
      forceDiscordLogin(location.origin + '/dashboard/');
      return;
    }
    state.user = me.user || me;
    const u = state.user || {};
    const name = u.username || u.global_name || me.username || me.global_name || 'User';
    const avatarHash = u.avatar || me.avatar;
    const uid = u.id || me.id;
    paintUser(name, uid, avatarHash);
  } catch(e){
    // invalid/expired session → Discord OAuth again
    try { API.logout(); } catch(_){}
    forceDiscordLogin(location.origin + '/dashboard/');
    return;
  }

  try {
    const g = await API.guilds(true);
    state.guilds = Array.isArray(g) ? g : ((g && (g.guilds || g.servers)) || []);
    renderServerList();
    const usableGuilds = state.guilds.filter(x => x.installed !== false && x.canManage !== false);
    // Nach dem Hinzufügen des Bots (Rücksprung mit ?installed=ID): Hinweis anzeigen
    try { const ins = new URLSearchParams(location.search).get('installed'); if (ins) { toast('Bot wurde hinzugefügt – der Server erscheint jetzt in der Liste.', 'ok'); history.replaceState({}, '', location.pathname); } } catch(_){}
    if(usableGuilds.length === 1 && state.guilds.length === 1){
      const g0 = usableGuilds[0];
      setServerMeta(g0);
      await loadGuild(g0.id, { refresh: true });
      $('serverPicker') && $('serverPicker').classList.remove('open');
    } else if(state.guilds.length >= 1){
      $('serverPicker') && $('serverPicker').classList.add('open');
      openCategory(state.currentCat || 'home');
    } else {
      // Keine Server: Auswahl mit der Erklärung („Server verwalten“ nötig) zeigen statt einer leeren Seite mit Fehlermeldung
      $('serverPicker') && $('serverPicker').classList.add('open');
      openCategory(state.currentCat || 'home');
    }
  } catch(e){
    const msg = String((e && e.message) || '');
    if(/401|403|auth|token|login|unauthorized/i.test(msg) || !API.getToken()){
      try { API.logout(); } catch(_){}
      forceDiscordLogin(location.origin + '/dashboard/');
      return;
    }
    toast('Error');
    openCategory(state.currentCat || 'home');
  }
}

document.addEventListener('DOMContentLoaded', boot);


/* ---------- Ranglaufbahn & Rechtegruppen ---------- */
// Reine Hilfsfunktionen (auch ohne Browser testbar)
function rcMove(arr, from, to){
  if (!Array.isArray(arr) || from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return Array.isArray(arr) ? arr.slice() : [];
  const a = arr.slice(); const x = a.splice(from, 1)[0]; a.splice(to, 0, x); return a;
}
// Mittelpunkte der übrigen Zeilen (ohne die gezogene) → Einfügeposition 0..n
function rcDropIndex(mids, y){ let i = 0; while (i < mids.length && y > mids[i]) i++; return i; }
// Reihenfolge der IDs nach dem Ablegen: `others` = IDs der übrigen Zeilen, `at` = Einfügeposition
function rcOrderAfterDrop(others, draggedId, at){ const a = others.slice(); a.splice(Math.max(0, Math.min(a.length, at)), 0, draggedId); return a; }
function rcNewId(prefix){ return prefix + Math.random().toString(16).slice(2, 10); }
function rcNewGroup(n){ return { id: rcNewId('g_'), name: 'Neue Gruppe ' + n, roles: [], permGroupId: '', permissions: {}, showInTeamlist: true, nickPrefix: '', requirements: { xp: 0, dutyHours: 0, feedbackAvg: 0, feedbackCount: 0 } }; }
function rcPlural(n, one, many, none){ return n === 0 && none ? none : n + ' ' + (n === 1 ? one : many); }
// Schnelle Prüfung vor dem Senden (der Bot prüft zusätzlich selbst)
function rcValidate(cfg){
  const errors = []; const owner = new Map();
  const pgIds = new Set(); const pgNames = new Set();
  (cfg.permGroups || []).forEach((pg, i) => {
    const nm = String(pg.name || '').trim();
    if (!nm) errors.push('Rechtegruppe ' + (i + 1) + ': Der Name fehlt.');
    else if (pgNames.has(nm.toLowerCase())) errors.push('Die Rechtegruppe „' + nm + '“ gibt es doppelt.');
    pgNames.add(nm.toLowerCase()); pgIds.add(pg.id);
  });
  (cfg.groups || []).forEach((g, i) => {
    if (!String(g.name || '').trim()) errors.push('Laufbahn ' + (i + 1) + ': Der Anzeigename fehlt.');
    if (g.permGroupId && !pgIds.has(g.permGroupId)) errors.push('Laufbahn „' + g.name + '“: Die gewählte Rechtegruppe gibt es nicht mehr.');
    (g.roles || []).forEach(r => {
      if (owner.has(r.roleId)) errors.push('Eine Rolle ist in „' + owner.get(r.roleId) + '“ und „' + g.name + '“ – eine Rolle darf nur in einer Laufbahn sein.');
      else owner.set(r.roleId, g.name);
    });
  });
  (cfg.baseRoleIds || []).forEach(id => { if (owner.has(id)) errors.push('Eine Basisrolle ist gleichzeitig in „' + owner.get(id) + '“.'); });
  (cfg.suspendRoleIds || []).forEach(id => { if (owner.has(id)) errors.push('Eine Suspendierungs-Rolle ist gleichzeitig in „' + owner.get(id) + '“.'); if ((cfg.baseRoleIds || []).includes(id)) errors.push('Eine Rolle kann nicht Basis- und Suspendierungs-Rolle sein.'); });
  return errors;
}

const RK_ICON = {
  edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6"/><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  sort: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M8 4 5 7M8 4l3 3M16 20V4M16 20l-3-3M16 20l3-3"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>',
  role: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12 12 20 4 12V4h8z"/><path d="M8.5 8.5h.01"/></svg>',
  ladder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V5M19 19V5M5 9h14M5 15h14"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};

/* Kleines Dialogfenster (Fokus-Falle, Escape, Klick daneben schließt) – für Ranglaufbahn-Fenster */
let __rkClose = null;
function rkOpenDialog(spec){
  if (__rkClose) __rkClose();
  const prevFocus = document.activeElement;
  const ov = document.createElement('div'); ov.className = 'rk-ov';
  ov.innerHTML = '<div class="rk-dlg" role="dialog" aria-modal="true" aria-labelledby="rkDlgTitle" tabindex="-1">' +
    '<header class="rk-dlg-head"><h3 id="rkDlgTitle"></h3><button type="button" class="rk-x" data-close aria-label="Schließen">' + RK_ICON.x + '</button></header>' +
    '<div class="rk-dlg-body"></div><footer class="rk-dlg-foot"></footer></div>';
  const dlg = ov.firstChild; const body = dlg.querySelector('.rk-dlg-body'); const foot = dlg.querySelector('.rk-dlg-foot');
  dlg.querySelector('h3').textContent = spec.title;
  const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  let closed = false; let downOnBackdrop = false;
  const api = {
    el: dlg,
    repaint(){
      const st = body.scrollTop;
      body.innerHTML = spec.body(); foot.innerHTML = spec.footer ? spec.footer() : '';
      body.scrollTop = st;
      if (spec.mounted) spec.mounted(dlg);
    },
    focus(sel){ const t = dlg.querySelector(sel); if (t && typeof t.focus === 'function') t.focus(); },
    close(){
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey, true);
      ov.remove(); document.body.style.overflow = prevOverflow;
      if (__rkClose === api.close) __rkClose = null;
      try { if (prevFocus && prevFocus.isConnected && prevFocus.focus) prevFocus.focus(); } catch (_) {}
    }
  };
  const onKey = (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault(); ev.stopPropagation();
      if (spec.escape && spec.escape(ev)) return;
      api.close(); return;
    }
    if (ev.key === 'Tab') {
      const f = [...dlg.querySelectorAll('button,input,select,textarea,[tabindex]')].filter(e => !e.disabled && e.tabIndex >= 0 && e.offsetParent !== null);
      if (!f.length) { ev.preventDefault(); return; }
      const first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !dlg.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (document.activeElement === last || !dlg.contains(document.activeElement))) { ev.preventDefault(); first.focus(); }
    }
  };
  ov.addEventListener('mousedown', (e) => { downOnBackdrop = e.target === ov; });
  ov.addEventListener('click', (e) => {
    if (e.target === ov) { if (downOnBackdrop) api.close(); return; }
    if (spec.anyClick) spec.anyClick(e);
    if (e.target.closest('[data-close]')) { api.close(); return; }
    const a = e.target.closest('[data-act]');
    if (a && !a.disabled && spec.act) spec.act(a.dataset.act, a, e);
  });
  ov.addEventListener('input', (e) => { if (spec.input) spec.input(e.target, e); });
  ov.addEventListener('change', (e) => { if (spec.change) spec.change(e.target, e); });
  ov.addEventListener('keydown', (e) => { if (spec.keydown) spec.keydown(e); });
  ov.addEventListener('pointerdown', (e) => { if (spec.pointerdown) spec.pointerdown(e); });
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(ov);
  __rkClose = api.close;
  api.repaint();
  setTimeout(() => { if (spec.initialFocus) api.focus(spec.initialFocus); else dlg.focus(); }, 0);
  return api;
}

/* Suchbare Auswahl (einzeln oder mehrfach) als HTML */
function rkFilter(items, q){ const s = String(q || '').trim().toLowerCase(); return s ? items.filter(i => String(i.label).toLowerCase().includes(s)) : items; }
function rkPickItems(pid, items, q, hi, selected){
  const list = rkFilter(items, q);
  if (!list.length) return '<li class="rk-opt-empty">Nichts gefunden.</li>';
  return list.map((i, n) => '<li role="option" class="rk-opt' + (n === hi ? ' hi' : '') + (i.disabled ? ' off' : '') + '" data-act="pick-set" data-pick="' + pid + '" data-v="' + escapeHtml(i.v) + '" aria-selected="' + (selected.has(i.v) ? 'true' : 'false') + '"' + (i.disabled ? ' aria-disabled="true"' : '') + '>' +
    (i.color !== undefined ? '<i class="rk-dot" style="--c:' + escapeHtml(i.color) + '"></i>' : '') + '<span class="lb">' + escapeHtml(i.label) + '</span>' +
    (i.note ? '<span class="note">' + escapeHtml(i.note) + '</span>' : '') + (selected.has(i.v) ? '<span class="ck">' + RK_ICON.check + '</span>' : '') + '</li>').join('');
}
function rkPicker(o){
  const selected = new Set((o.multi ? o.values : [o.value]).map(String));
  const one = !o.multi && o.items.find(i => String(i.v) === String(o.value));
  const btn = '<button type="button" class="rk-pick-btn" id="rkp-' + o.id + '" data-act="pick-toggle" data-pick="' + o.id + '" aria-haspopup="listbox" aria-expanded="' + (o.open ? 'true' : 'false') + '">' +
    (one ? (one.color !== undefined ? '<i class="rk-dot" style="--c:' + escapeHtml(one.color) + '"></i>' : '') + '<span class="lb">' + escapeHtml(one.label) + '</span>' : '<span class="ph">' + escapeHtml(o.placeholder) + '</span>') + RK_ICON.chev + '</button>';
  const pop = o.open ? '<div class="rk-pick-pop"><input type="text" class="rk-pick-q" data-pq="' + o.id + '" placeholder="Suchen…" aria-label="Suchen" autocomplete="off" value="' + escapeHtml(o.q) + '"><ul role="listbox" class="rk-pick-list" aria-multiselectable="' + (o.multi ? 'true' : 'false') + '">' + rkPickItems(o.id, o.items, o.q, o.hi, selected) + '</ul></div>' : '';
  return '<div class="rk-pick' + (o.open ? ' open' : '') + '">' + btn + pop + '</div>';
}

async function wireRank(catId){
  if (catId !== 'ranglaufbahn') return;
  const panel = $('settingsPanel');
  if (!panel || !state.guildId || !API || !API.getToken()) return;
  if (__rkClose) __rkClose();
  panel.querySelectorAll('.rc-root').forEach(n => n.remove());
  const host = document.createElement('div'); host.className = 'rc-root';
  host.innerHTML = '<div class="rc-note">Lade Ranglaufbahn…</div>';
  panel.appendChild(host);
  const base = '/api/guilds/' + state.guildId + '/rank-career';
  let data;
  try { data = await API.get(base); }
  catch (e) { host.innerHTML = '<div class="rc-note rc-bad">' + escapeHtml(e.message || 'Konnte nicht geladen werden') + '</div>'; return; }
  if (state.currentCat !== 'ranglaufbahn' || !host.isConnected) return;
  if (!data || !data.config || !Array.isArray(data.config.groups)) { host.innerHTML = '<div class="rc-note rc-bad">Die Ranglaufbahn konnte nicht geladen werden. Bitte die Seite neu laden.</div>'; return; }

  const roleMap = new Map((data.roles || []).map(r => [r.id, r]));
  const permList = Array.isArray(data.permissions) ? data.permissions : [];
  const botTop = Number(data.botTop) || 0;
  const lim = data.limits || {};
  const cats = (() => {
    const c = (Array.isArray(data.permCategories) ? data.permCategories : []).map(x => ({ id: x.id, label: x.label }));
    if (permList.some(p => !c.some(x => x.id === (p.cat || '')))) c.push({ id: '', label: 'Weitere Rechte' });
    return c.length ? c : [{ id: '', label: 'Rechte' }];
  })();
  const catOf = (p) => (cats.some(c => c.id === (p.cat || '')) ? (p.cat || '') : '');
  const cfg = JSON.parse(JSON.stringify(data.config));
  const normalize = () => {
    cfg.permGroups = (Array.isArray(cfg.permGroups) ? cfg.permGroups : []).filter(pg => pg && pg.id).map(pg => ({ id: pg.id, name: String(pg.name || ''), permissions: Object.assign({}, pg.permissions || {}) }));
    cfg.groups = (Array.isArray(cfg.groups) ? cfg.groups : []);
    cfg.groups.forEach(g => {
      g.roles = (Array.isArray(g.roles) ? g.roles : []).map(r => (r && typeof r === 'object') ? r : { roleId: String(r || ''), label: '' }).filter(r => r.roleId);
      g.permissions = g.permissions || {}; g.requirements = Object.assign({ xp: 0, dutyHours: 0, feedbackAvg: 0, feedbackCount: 0 }, g.requirements || {});
      g.permGroupId = g.permGroupId || ''; g.showInTeamlist = g.showInTeamlist !== false; g.nickPrefix = g.nickPrefix || '';
    });
    cfg.baseRoleIds = cfg.baseRoleIds || []; cfg.suspendRoleIds = cfg.suspendRoleIds || [];
    cfg.requirements = cfg.requirements || { xp: true, duty: false, feedback: false, windowDays: 30 };
  };
  normalize();
  let dirty = !!data.legacy, saving = false, messages = [];
  if (data.legacy) messages = [{ level: 'warn', text: 'Es wird noch die alte Rangliste verwendet. Lege eine Laufbahn an oder speichere einmal, um sie in das neue Format umzuwandeln.' }];
  state.extraSavers.rank = async () => { if (!dirty) return true; await save(); return !dirty; };
  setExtraDirty('rank', dirty);
  const q = (sel) => host.querySelector(sel);
  const say = (m, kind) => toast(String(m || '').slice(0, 140), kind);

  const find = (gid) => cfg.groups.find(g => g.id === gid);
  const findPg = (id) => cfg.permGroups.find(p => p.id === id);
  const pgUses = (id) => cfg.groups.filter(g => g.permGroupId === id).length;
  const pgCount = (pg) => permList.filter(p => pg.permissions[p.key]).length;
  const usedElsewhere = (exceptGid) => { const s = new Set(); cfg.groups.forEach(g => { if (g.id !== exceptGid) g.roles.forEach(r => s.add(r.roleId)); }); (cfg.baseRoleIds || []).forEach(i => s.add(i)); (cfg.suspendRoleIds || []).forEach(i => s.add(i)); return s; };
  const colorOf = (r) => (r && r.color && r.color !== '#000000' && r.color !== 0) ? String(r.color) : '#99aab5';
  const chip = (id, extra) => {
    const r = roleMap.get(id);
    if (!r) return '<span class="rc-chip gone" title="Diese Rolle gibt es nicht mehr">gelöschte Rolle ' + escapeHtml(String(id).slice(-6)) + (extra || '') + '</span>';
    return '<span class="rc-chip" style="--c:' + escapeHtml(colorOf(r)) + '"><i></i>' + escapeHtml(r.name) + (extra || '') + '</span>';
  };
  const addSelect = (act, label) => {
    const u = usedElsewhere(null);
    const opts = (data.roles || []).filter(r => !r.managed && !u.has(r.id)).map(r => '<option value="' + r.id + '">@ ' + escapeHtml(r.name) + '</option>').join('');
    return '<select class="rc-input" data-act="' + act + '"><option value="">' + (label || '＋ Rolle hinzufügen…') + '</option>' + opts + '</select>';
  };
  const roleItems = (blocked, extraDisabled) => (data.roles || []).filter(r => !blocked.has(r.id)).map(r => ({
    v: r.id, label: r.name, color: colorOf(r), disabled: !!(extraDisabled && extraDisabled.has(r.id)),
    note: r.managed ? 'Integration' : (botTop && r.position >= botTop ? 'Bot-Rolle zu niedrig' : '')
  }));
  const payloadOf = () => ({
    permGroups: cfg.permGroups.map(pg => ({ id: pg.id, name: String(pg.name || '').trim(), permissions: pg.permissions })),
    groups: cfg.groups.map(g => { const pg = findPg(g.permGroupId); return Object.assign({}, g, { permissions: pg ? Object.assign({}, pg.permissions) : {} }); }),
    baseRoleIds: cfg.baseRoleIds, suspendRoleIds: cfg.suspendRoleIds, requirements: cfg.requirements,
    adminBypassRequirements: cfg.adminBypassRequirements, legacyFallback: cfg.legacyFallback
  });

  /* ---- Speichern ---- */
  async function persist(){
    const errs = rcValidate(cfg);
    if (errs.length) { const e = new Error(errs[0]); e.data = { errors: errs }; throw e; }
    const r = await API.put(base, payloadOf());
    const c = r.config || {};
    cfg.permGroups = c.permGroups || cfg.permGroups; cfg.groups = c.groups || cfg.groups; cfg.baseRoleIds = c.baseRoleIds || cfg.baseRoleIds; cfg.suspendRoleIds = c.suspendRoleIds || cfg.suspendRoleIds;
    cfg.requirements = c.requirements || cfg.requirements; cfg.adminBypassRequirements = c.adminBypassRequirements; cfg.legacyFallback = c.legacyFallback;
    normalize(); data.legacy = false;
    dirty = false; setExtraDirty('rank', false);
    messages = (r.warnings || []).map(t => ({ level: 'warn', text: t }));
  }
  /** Änderung anwenden und sofort speichern; bei Fehler zurückrollen */
  async function commit(mutate){
    const snap = JSON.stringify({ permGroups: cfg.permGroups, groups: cfg.groups });
    mutate();
    try { await persist(); }
    catch (e) { const s = JSON.parse(snap); cfg.permGroups = s.permGroups; cfg.groups = s.groups; throw e; }
  }
  const errText = (e) => { const l = e && e.data && e.data.errors; return String((l && l[0]) || (e && e.message) || 'Speichern fehlgeschlagen'); };
  async function save(){
    saving = true; render();
    try { await persist(); say('Laufbahn wurde gespeichert.', 'ok'); }
    catch (e) { const list = (e && e.data && e.data.errors) || [e.message || 'Speichern fehlgeschlagen']; messages = list.map(t => ({ level: 'error', text: t })); say(errText(e), 'err'); }
    saving = false; render();
  }
  async function check(){
    if (dirty) { messages = [{ level: 'warn', text: 'Der Systemcheck prüft die gespeicherte Ranglaufbahn – bitte zuerst speichern.' }]; render(); return; }
    messages = [{ level: 'info', text: 'Prüfe…' }]; render();
    try { const r = await API.get(base + '/check'); messages = (r.items || []).map(i => ({ level: i.level, text: i.text })); }
    catch (e) { messages = [{ level: 'error', text: e.message }]; }
    render();
  }

  /* ---- Seite ---- */
  const step = (ic, title, text) => '<div class="rk-step"><span class="rk-step-ic">' + RK_ICON[ic] + '</span><div><b>' + title + '</b><p>' + text + '</p></div></div>';
  function render(){
    const rq = cfg.requirements;
    const n = cfg.groups.length;
    const chips = (ids, rm) => ids.map((id, i) => '<span>' + chip(id, ' <span class="rc-x" role="button" tabindex="0" data-act="' + rm + '" data-i="' + i + '" title="Entfernen" aria-label="Entfernen">✕</span>') + '</span>').join('') || '<span class="rc-note">keine</span>';
    const pgItems = cfg.permGroups.map(pg => {
      const u = pgUses(pg.id), c = pgCount(pg);
      return '<button type="button" class="rk-item" data-act="pg-edit" data-id="' + escapeHtml(pg.id) + '" aria-label="Rechtegruppe „' + escapeHtml(pg.name) + '“ bearbeiten"><span><span class="tt">' + escapeHtml(pg.name) + '</span><span class="sub rk-meta"><span>' + rcPlural(u, 'Laufbahn', 'Laufbahnen', 'Keine Laufbahn') + '</span> <span>' + (c === 1 ? '1 Recht' : c === 0 ? 'Keine Rechte' : c + ' Rechte') + '</span></span></span>' + RK_ICON.edit + '</button>';
    }).join('');
    const rankItems = cfg.groups.map((g, i) => {
      const main = g.roles[0]; const extra = g.roles.length - 1; const pg = findPg(g.permGroupId);
      const tag = n > 1 ? (i === 0 ? 'Höchster Rang' : i === n - 1 ? 'Niedrigster Rang' : '') : '';
      const meta = ['<span>' + (pg ? escapeHtml(pg.name) : 'Keine Rechte') + '</span>'];
      if (extra > 0) meta.push('<span>+' + extra + (extra === 1 ? ' Rolle' : ' Rollen') + '</span>');
      if (g.showInTeamlist === false) meta.push('<span>nicht in der Teamliste</span>');
      if (g.nickPrefix) meta.push('<span>Präfix <code>' + escapeHtml(g.nickPrefix) + '</code></span>');
      return '<button type="button" class="rk-item" data-act="rk-edit" data-gid="' + escapeHtml(g.id) + '" aria-label="Laufbahn „' + escapeHtml(g.name) + '“ bearbeiten"><span class="rk-main"><span class="tt">' + escapeHtml(g.name) + (tag ? ' <em class="rk-tag">' + tag + '</em>' : '') + '</span>' +
        '<span class="sub">' + (main ? chip(main.roleId) : '<span class="rc-chip gone">keine Rolle</span>') + '<span class="rk-meta">' + meta.join(' ') + '</span></span></span>' + RK_ICON.edit + '</button>';
    }).join('');
    const info = (title, text) => '<div class="rk-info">' + RK_ICON.info + '<div><b>' + title + '</b><p>' + text + '</p></div></div>';
    host.innerHTML =
      '<div class="rc-bar"><b>Laufbahnen &amp; Rechtegruppen</b>' + (dirty ? ' <span class="rc-badge">Ungespeicherte Änderungen</span>' : '') +
      '<span class="rk-spacer"></span>' + (dirty ? '<button type="button" class="btn btn-primary" data-act="save"' + (saving ? ' disabled' : '') + '>' + (saving ? 'Speichert…' : 'Speichern') + '</button>' : '') +
      '<button type="button" class="btn" data-act="check">Systemcheck</button></div>' +
      '<div class="rc-msgs" role="status">' + messages.map(m => '<div class="rc-msg ' + m.level + '">' + escapeHtml(m.text) + '</div>').join('') + '</div>' +

      '<article class="settings-card glass rk-card"><div class="card-head"><div><h3>So hängt es zusammen</h3></div></div><div class="card-body">' +
      '<div class="rk-flow">' + step('role', 'Discord-Rolle', 'Wer die Teamrolle hat, gehört zum Team – mit dem Rang dieser Laufbahn.') + '<span class="rk-arrow">' + RK_ICON.arrow + '</span>' +
      step('ladder', 'Laufbahn', 'Legt die Ränge und ihre Reihenfolge fest. Befördert und zurückgestuft wird entlang dieser Reihenfolge.') + '<span class="rk-arrow">' + RK_ICON.arrow + '</span>' +
      step('shield', 'Rechtegruppe', 'Bestimmt, was man im Team-Dashboard und bei den Team-Commands darf. Mehrere Laufbahnen können dieselbe Gruppe nutzen.') + '</div>' +
      '<p class="rk-lead">Lege zuerst die Rechtegruppen an und weise dann jeder Laufbahn eine davon zu. Die Reihenfolge der Laufbahnen änderst du über das Symbol oben rechts in ihrer Karte.</p></div></article>' +

      '<article class="settings-card glass rk-card"><div class="card-head"><div><h3>Rechtegruppen</h3></div></div><div class="card-body">' +
      (pgItems ? '<div class="rk-grid">' + pgItems + '</div>' : '') +
      '<button type="button" class="rk-item rk-add" data-act="pg-add"' + (cfg.permGroups.length >= (lim.permGroups || 25) ? ' disabled' : '') + '><span class="tt">Rechtegruppe hinzufügen</span>' + RK_ICON.plus + '</button>' +
      info('Rechtegruppen', 'Eine Rechtegruppe legt fest, was jemand im Team-Dashboard und bei den Team-Commands darf. Jede Laufbahn bekommt eine Rechtegruppe.') + '</div></article>' +

      '<article class="settings-card glass rk-card"><div class="card-head"><div><h3>Team-Laufbahn</h3><p>Oben steht der höchste Rang.</p></div>' +
      '<button type="button" class="rk-icon" data-act="sort" aria-label="Laufbahnen sortieren" title="Sortieren"' + (n < 2 ? ' disabled' : '') + '>' + RK_ICON.sort + '</button></div><div class="card-body">' +
      (n ? '<div class="rk-list">' + rankItems + '</div>' : '<p class="rk-empty">Noch keine Laufbahn. Lege oben eine Rechtegruppe an und füge dann den ersten Rang hinzu.</p>') +
      '<button type="button" class="rk-item rk-add" data-act="rk-add"' + (n >= (lim.groups || 25) ? ' disabled' : '') + '><span class="tt">Neue hinzufügen</span>' + RK_ICON.plus + '</button>' +
      info('Team-Laufbahn', 'Die Rolle, mit der man ins Team-Dashboard darf, braucht hier einen Eintrag. Der höchste Rang steht oben.') + '</div></article>' +

      '<article class="settings-card glass rk-card"><div class="card-head"><div><h3>Allgemein</h3><p>Gilt für alle Laufbahnen und alle Team-Commands und Panels.</p></div></div><div class="card-body rk-gen">' +
      '<div><b>Basisrollen</b><div class="rc-note">Bei der Aufnahme vergeben, bei „Staff entfernen“ entzogen, bei Rangwechseln behalten.</div><div class="rc-chips">' + chips(cfg.baseRoleIds, 'rmbase') + addSelect('addbase') + '</div></div>' +
      '<div><b>Suspendierungs-Rollen</b><div class="rc-note">Wer suspendiert ist, verliert die Laufbahn-Rollen und bekommt diese Rollen. Beim Entsuspendieren kommt alles zurück.</div><div class="rc-chips">' + chips(cfg.suspendRoleIds, 'rmsusp') + addSelect('addsusp') + '</div></div>' +
      '<div><b>Anforderungen für Rangaufstiege</b><div class="rc-note">Aktive Anforderungen müssen für einen Uprank erfüllt sein. Die Werte trägst du bei jeder Laufbahn ein. Standard: nur XP.</div><div class="rc-chips">' +
      '<label class="rc-check"><input type="checkbox" data-g="req.xp"' + (rq.xp ? ' checked' : '') + '>XP</label>' +
      '<label class="rc-check"><input type="checkbox" data-g="req.duty"' + (rq.duty ? ' checked' : '') + '>Dienstzeit</label>' +
      '<label class="rc-check"><input type="checkbox" data-g="req.feedback"' + (rq.feedback ? ' checked' : '') + '>Feedback</label>' +
      '<span class="rc-req" style="flex-direction:row;align-items:center;gap:6px">Zeitraum (Tage) <input class="rc-input" style="min-width:80px;width:80px" type="number" min="1" max="365" data-g="req.windowDays" value="' + (rq.windowDays || 30) + '"></span></div></div>' +
      '<div class="rc-chips"><label class="rc-check"><input type="checkbox" data-g="adminBypassRequirements"' + (cfg.adminBypassRequirements ? ' checked' : '') + '>Server-Admins dürfen Anforderungen überspringen</label>' +
      '<label class="rc-check"><input type="checkbox" data-g="legacyFallback"' + (cfg.legacyFallback !== false ? ' checked' : '') + '>Bisherige Rollen-Einstellungen (z. B. Ticket-Support-Rollen) bleiben zusätzlich erlaubt</label></div>' +
      '</div></article>';
  }

  /* ---- Fenster: Laufbahn hinzufügen / bearbeiten ---- */
  function openRank(gid){
    const ed = gid ? find(gid) : null;
    const m = {
      role: ed && ed.roles[0] ? ed.roles[0].roleId : '', extras: ed ? ed.roles.slice(1).map(r => r.roleId) : [],
      name: ed ? ed.name : '', pg: ed ? ed.permGroupId : '', show: ed ? ed.showInTeamlist !== false : true, prefix: ed ? ed.nickPrefix : '',
      req: Object.assign({ xp: 0, dutyHours: 0, feedbackAvg: 0, feedbackCount: 0 }, ed ? ed.requirements : {}),
      open: null, q: '', hi: 0, err: '', busy: false
    };
    let dlg;
    const lists = () => {
      const blocked = usedElsewhere(gid || null);
      const roleList = roleItems(blocked, new Set(m.extras));
      if (m.role && !roleList.some(i => i.v === m.role)) roleList.unshift({ v: m.role, label: 'Gelöschte Rolle ' + String(m.role).slice(-6), color: '#99aab5' });
      return {
        role: roleList,
        extras: roleItems(blocked, new Set([m.role])).filter(i => i.v !== m.role),
        pg: [{ v: '', label: 'Keine Rechte' }].concat(cfg.permGroups.map(pg => ({ v: pg.id, label: pg.name, note: rcPlural(pgCount(pg), 'Recht', 'Rechte') })))
      };
    };
    const fld = (id, label, req, hint, inner) => '<div class="rk-fld"><label class="rk-lbl"' + (id ? ' for="' + id + '"' : '') + '>' + label + (req ? '<i class="rk-req" aria-hidden="true">*</i>' : '') + '</label>' + (hint ? '<p class="rk-hint">' + hint + '</p>' : '') + inner + '</div>';
    const pick = (id, items, o) => rkPicker(Object.assign({ id, items, open: m.open === id, q: m.q, hi: m.hi }, o));
    const reqOn = [['xp', cfg.requirements.xp, 'XP', 1, 10000000], ['dutyHours', cfg.requirements.duty, 'Dienstzeit (Stunden)', 0.5, 10000], ['feedbackAvg', cfg.requirements.feedback, 'Feedback-Schnitt (1–5)', 0.1, 5], ['feedbackCount', cfg.requirements.feedback, 'Mindestens Feedbacks', 1, 10000]].filter(x => x[1]);
    const spec = {
      title: ed ? 'Laufbahn bearbeiten' : 'Hinzufügen', initialFocus: '#rkp-role',
      body(){
        const L = lists();
        const extraChips = m.extras.length ? '<div class="rk-chiprow">' + m.extras.map((id, i) => '<span class="rk-sel">' + chip(id) + '<button type="button" data-act="extra-rm" data-i="' + i + '" aria-label="Rolle entfernen">' + RK_ICON.x + '</button></span>').join('') + '</div>' : '';
        return (m.err ? '<div class="rk-alert err" role="alert">' + escapeHtml(m.err) + '</div>' : '') +
          fld('rkp-role', 'Rolle', true, 'Die Discord-Rolle, die für diesen Rang steht.', pick('role', L.role, { value: m.role, placeholder: 'Rolle auswählen…' })) +
          fld('rkName', 'Anzeigename', true, 'So heißt der Rang im Team-Dashboard und in der Teamliste.', '<input type="text" id="rkName" data-f="name" maxlength="' + (lim.name || 40) + '" value="' + escapeHtml(m.name) + '" autocomplete="off">') +
          fld('rkp-extras', 'Zusätzliche Rollen', false, 'Weitere Rollen, die zu diesem Rang gehören.', pick('extras', L.extras, { multi: true, values: m.extras, placeholder: 'Rollen hinzufügen…' }) + extraChips +
            '<p class="rk-hint it">Der Bot vergibt sie mit, wenn jemand ins Team aufgenommen oder auf diesen Rang befördert wird.</p>') +
          fld('rkp-pg', 'Rechtegruppe', true, 'Legt fest, was dieser Rang im Team-Dashboard und bei den Team-Commands darf.', pick('pg', L.pg, { value: m.pg, placeholder: 'Keine Rechte' }) +
            '<p class="rk-hint it">Rechtegruppen legst du weiter oben auf dieser Seite an.</p>') +
          '<div class="rk-fld"><span class="rk-lbl" id="rkShowL">In der Discord-Teamliste zeigen</span><p class="rk-hint">Der Rang erscheint in der Teamliste, die der Bot im Discord aktuell hält.</p>' +
          '<label class="rk-switch"><input type="checkbox" role="switch" data-f="show" aria-labelledby="rkShowL"' + (m.show ? ' checked' : '') + '><span class="track" aria-hidden="true"></span></label></div>' +
          fld('rkPrefix', 'Nickname-Präfix', false, 'Kurzes Kürzel, z. B. AD, das der Bot Mitgliedern dieses Rangs in den Nickname setzt. Das Format legst du bei den Auto-Nickname-Einstellungen fest. Leer lassen, wenn der Nickname bleiben soll, wie er ist.', '<input type="text" id="rkPrefix" data-f="prefix" maxlength="' + (lim.nickPrefix || 16) + '" value="' + escapeHtml(m.prefix) + '" autocomplete="off">') +
          (reqOn.length ? '<div class="rk-fld"><span class="rk-lbl">Anforderungen für den Aufstieg</span><p class="rk-hint">Das braucht jemand, um in diesen Rang befördert zu werden. 0 = keine Anforderung.</p><div class="rk-reqs">' +
            reqOn.map(x => '<label class="rk-mini"><span>' + x[2] + '</span><input type="number" min="0" max="' + x[4] + '" step="' + x[3] + '" data-req="' + x[0] + '" value="' + (Number(m.req[x[0]]) || 0) + '"></label>').join('') + '</div></div>' : '');
      },
      footer(){
        return (ed ? '<button type="button" class="btn rk-danger left" data-act="delete"' + (m.busy ? ' disabled' : '') + '>Löschen</button>' : '') +
          '<button type="button" class="btn" data-close>Abbrechen</button>' +
          '<button type="button" class="btn btn-primary" data-act="save"' + (m.busy ? ' disabled' : '') + '>' + (m.busy ? 'Speichert…' : ed ? 'Speichern' : 'Hinzufügen') + '</button>';
      },
      mounted(el){
        const pop = el.querySelector('.rk-pick-pop'); if (pop && pop.scrollIntoView) { try { pop.scrollIntoView({ block: 'nearest' }); } catch (_) {} }
        const qi = el.querySelector('.rk-pick-q'); if (qi && document.activeElement !== qi) qi.focus();
      },
      escape(){ if (m.open) { const id = m.open; m.open = null; m.q = ''; dlg.repaint(); dlg.focus('#rkp-' + id); return true; } return false; },
      anyClick(e){ if (m.open && !e.target.closest('.rk-pick')) { m.open = null; m.q = ''; dlg.repaint(); } },
      act(act, el){
        if (act === 'pick-toggle') { const id = el.dataset.pick; m.open = m.open === id ? null : id; m.q = ''; m.hi = 0; dlg.repaint(); if (!m.open) dlg.focus('#rkp-' + id); return; }
        if (act === 'pick-set') {
          if (el.getAttribute('aria-disabled') === 'true') return;
          const id = el.dataset.pick, v = el.dataset.v;
          if (id === 'role') { m.role = v; m.extras = m.extras.filter(x => x !== v); if (!m.name.trim()) { const r = roleMap.get(v); if (r) m.name = String(r.name).slice(0, lim.name || 40); } m.open = null; m.q = ''; dlg.repaint(); dlg.focus('#rkp-role'); }
          else if (id === 'pg') { m.pg = v; m.open = null; m.q = ''; dlg.repaint(); dlg.focus('#rkp-pg'); }
          else if (id === 'extras') { m.extras = m.extras.includes(v) ? m.extras.filter(x => x !== v) : m.extras.concat([v]); dlg.repaint(); }
          return;
        }
        if (act === 'extra-rm') { m.extras.splice(Number(el.dataset.i), 1); dlg.repaint(); return; }
        if (act === 'save') return submit();
        if (act === 'delete') return askDelete();
      },
      input(el){
        if (el.dataset.pq) { m.q = el.value; m.hi = 0; const id = el.dataset.pq; const L = lists()[id]; const sel = new Set(id === 'extras' ? m.extras : [id === 'role' ? m.role : m.pg]); const ul = dlg.el.querySelector('.rk-pick-list'); if (ul) ul.innerHTML = rkPickItems(id, L, m.q, m.hi, sel); return; }
        if (el.dataset.f === 'name') m.name = el.value;
        else if (el.dataset.f === 'prefix') m.prefix = el.value;
        else if (el.dataset.req) m.req[el.dataset.req] = Number(el.value) || 0;
      },
      change(el){ if (el.dataset.f === 'show') m.show = el.checked; },
      keydown(e){
        const el = e.target; if (!el || !el.dataset || !el.dataset.pq) return;
        const id = el.dataset.pq; const L = rkFilter(lists()[id], m.q);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); m.hi = Math.max(0, Math.min(L.length - 1, m.hi + (e.key === 'ArrowDown' ? 1 : -1))); const lis = dlg.el.querySelectorAll('.rk-opt'); lis.forEach((li, n) => li.classList.toggle('hi', n === m.hi)); if (lis[m.hi] && lis[m.hi].scrollIntoView) lis[m.hi].scrollIntoView({ block: 'nearest' }); }
        else if (e.key === 'Enter') { e.preventDefault(); const lis = dlg.el.querySelectorAll('.rk-opt'); if (lis[m.hi]) lis[m.hi].click(); }
      }
    };
    async function submit(){
      const name = m.name.trim();
      if (!m.role) { m.err = 'Wähle die Discord-Rolle für diesen Rang.'; dlg.repaint(); return; }
      if (!name) { m.err = 'Gib einen Anzeigenamen ein.'; dlg.repaint(); dlg.focus('#rkName'); return; }
      m.busy = true; m.err = ''; dlg.repaint();
      const labels = new Map(ed ? ed.roles.map(r => [r.roleId, r.label || '']) : []);
      const req = Object.assign({}, m.req);
      const next = { id: ed ? ed.id : rcNewId('g_'), name, roles: [m.role].concat(m.extras).map(id => ({ roleId: id, label: labels.get(id) || '' })), permGroupId: m.pg, permissions: {}, showInTeamlist: m.show, nickPrefix: m.prefix.trim(), requirements: req };
      try {
        await commit(() => { if (ed) cfg.groups[cfg.groups.findIndex(g => g.id === ed.id)] = next; else cfg.groups.push(next); });
        say('Laufbahn wurde gespeichert.', 'ok'); dlg.close(); render();
      } catch (e) { m.err = errText(e); m.busy = false; dlg.repaint(); }
    }
    function askDelete(){
      dlg.close();
      openConfirm({ title: 'Laufbahn löschen', text: 'Laufbahn „' + ed.name + '“ löschen? Die Discord-Rolle bleibt bestehen, Mitglieder behalten sie.', ok: 'Löschen', run: async () => { await commit(() => { cfg.groups = cfg.groups.filter(g => g.id !== ed.id); }); say('Laufbahn wurde gelöscht.', 'ok'); render(); } });
    }
    dlg = rkOpenDialog(spec);
  }

  /* ---- Fenster: Rechtegruppe hinzufügen / bearbeiten ---- */
  function openPerm(id){
    const ed = id ? findPg(id) : null;
    const uses = ed ? pgUses(ed.id) : 0;
    const m = { name: ed ? ed.name : '', perms: Object.assign({}, ed ? ed.permissions : {}), closed: new Set(), err: '', busy: false };
    let dlg;
    const inCat = (c) => permList.filter(p => catOf(p) === c.id);
    const spec = {
      title: ed ? 'Rechtegruppe bearbeiten' : 'Rechtegruppe hinzufügen', initialFocus: '#rkPgName',
      body(){
        const nmax = lim.name || 40;
        return (m.err ? '<div class="rk-alert err" role="alert">' + escapeHtml(m.err) + '</div>' : '') +
          (uses ? '<div class="rk-alert info">' + RK_ICON.info + '<div><b>Rechtegruppe wird verwendet</b><p>' + (uses === 1 ? '1 Laufbahn nutzt diese Gruppe. Weise ihr zuerst eine andere Rechtegruppe zu, dann kannst du die Gruppe löschen.' : uses + ' Laufbahnen nutzen diese Gruppe. Weise ihnen zuerst eine andere Rechtegruppe zu, dann kannst du die Gruppe löschen.') + '</p></div></div>' : '') +
          '<div class="rk-fld"><label class="rk-lbl" for="rkPgName">Name<i class="rk-req" aria-hidden="true">*</i></label><div class="rk-counter"><input type="text" id="rkPgName" data-f="name" maxlength="' + nmax + '" value="' + escapeHtml(m.name) + '" autocomplete="off"><span aria-hidden="true">' + m.name.length + ' / ' + nmax + '</span></div></div>' +
          '<div class="rk-fld"><div class="rk-lbl-row"><span class="rk-lbl">Rechte</span><span class="rk-quick"><button type="button" class="rk-link" data-act="all">Alle</button><button type="button" class="rk-link" data-act="none">Keine</button></span></div>' +
          cats.map(c => {
            const list = inCat(c); if (!list.length) return '';
            const on = list.filter(p => m.perms[p.key]).length; const open = !m.closed.has(c.id);
            return '<div class="rk-cat"><div class="rk-cat-head"><label class="rk-cb"><input type="checkbox" data-cat="' + escapeHtml(c.id) + '" data-on="' + on + '" data-total="' + list.length + '"' + (on === list.length ? ' checked' : '') + '><span>' + escapeHtml(c.label) + '</span></label><span class="rk-cat-n">' + on + ' / ' + list.length + '</span>' +
              '<button type="button" class="rk-cat-tg' + (open ? ' open' : '') + '" data-act="cat-toggle" data-cat="' + escapeHtml(c.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-label="' + escapeHtml(c.label) + ' ein- oder ausklappen">' + RK_ICON.chev + '</button></div>' +
              (open ? '<ul class="rk-cat-list">' + list.map(p => '<li><label class="rk-cb"><input type="checkbox" data-perm="' + p.key + '"' + (m.perms[p.key] ? ' checked' : '') + '><span>' + escapeHtml(p.label) + '</span></label></li>').join('') + '</ul>' : '') + '</div>';
          }).join('') + '</div>';
      },
      footer(){
        return (ed ? '<button type="button" class="btn rk-danger left" data-act="delete"' + (uses || m.busy ? ' disabled' : '') + (uses ? ' title="Weise zuerst den Laufbahnen eine andere Rechtegruppe zu."' : '') + '>Löschen</button>' : '') +
          '<button type="button" class="btn" data-close>Abbrechen</button>' +
          '<button type="button" class="btn btn-primary" data-act="save"' + (m.busy ? ' disabled' : '') + '>' + (m.busy ? 'Speichert…' : ed ? 'Speichern' : 'Hinzufügen') + '</button>';
      },
      mounted(el){ el.querySelectorAll('[data-cat][data-total]').forEach(i => { const on = Number(i.dataset.on), t = Number(i.dataset.total); i.indeterminate = on > 0 && on < t; }); },
      act(act, el){
        if (act === 'all' || act === 'none') { permList.forEach(p => { m.perms[p.key] = act === 'all'; }); dlg.repaint(); return; }
        if (act === 'cat-toggle') { const c = el.dataset.cat; m.closed.has(c) ? m.closed.delete(c) : m.closed.add(c); dlg.repaint(); dlg.focus('[data-act="cat-toggle"][data-cat="' + c + '"]'); return; }
        if (act === 'save') return submit();
        if (act === 'delete') return askDelete();
      },
      input(el){ if (el.dataset.f === 'name') { m.name = el.value; const c = dlg.el.querySelector('.rk-counter span'); if (c) c.textContent = m.name.length + ' / ' + (lim.name || 40); } },
      change(el){
        if (el.dataset.perm) { m.perms[el.dataset.perm] = el.checked; dlg.repaint(); dlg.focus('[data-perm="' + el.dataset.perm + '"]'); }
        else if (el.dataset.cat !== undefined && el.dataset.total) { const c = cats.find(x => x.id === el.dataset.cat); if (c) inCat(c).forEach(p => { m.perms[p.key] = el.checked; }); dlg.repaint(); dlg.focus('[data-cat="' + el.dataset.cat + '"][data-total]'); }
      }
    };
    async function submit(){
      const name = m.name.trim();
      if (!name) { m.err = 'Gib der Rechtegruppe einen Namen.'; dlg.repaint(); dlg.focus('#rkPgName'); return; }
      if (cfg.permGroups.some(p => p.id !== (ed && ed.id) && p.name.trim().toLowerCase() === name.toLowerCase())) { m.err = 'Eine Rechtegruppe mit diesem Namen gibt es schon.'; dlg.repaint(); dlg.focus('#rkPgName'); return; }
      m.busy = true; m.err = ''; dlg.repaint();
      const perms = {}; permList.forEach(p => { perms[p.key] = !!m.perms[p.key]; });
      try {
        await commit(() => { if (ed) { const t = findPg(ed.id); t.name = name; t.permissions = perms; } else cfg.permGroups.push({ id: rcNewId('pg_'), name, permissions: perms }); });
        say('Rechtegruppe wurde gespeichert.', 'ok'); dlg.close(); render();
      } catch (e) { m.err = errText(e); m.busy = false; dlg.repaint(); }
    }
    function askDelete(){
      dlg.close();
      openConfirm({ title: 'Rechtegruppe löschen', text: 'Rechtegruppe „' + ed.name + '“ löschen?', ok: 'Löschen', run: async () => { await commit(() => { cfg.permGroups = cfg.permGroups.filter(p => p.id !== ed.id); }); say('Rechtegruppe wurde gelöscht.', 'ok'); render(); } });
    }
    dlg = rkOpenDialog(spec);
  }

  /* ---- Fenster: Sortieren ---- */
  function openSort(){
    const m = { order: cfg.groups.map(g => g.id), err: '', busy: false };
    let dlg;
    const spec = {
      title: 'Sortieren', initialFocus: '[data-act="save"]',
      body(){
        return (m.err ? '<div class="rk-alert err" role="alert">' + escapeHtml(m.err) + '</div>' : '') +
          '<p class="rk-hint">Oben steht der höchste Rang. Ziehe eine Zeile am Griff oder nutze die Pfeile.</p><ul class="rk-sort">' +
          m.order.map((id, i) => { const g = find(id); if (!g) return ''; return '<li class="rk-sort-row" data-gid="' + escapeHtml(id) + '"><button type="button" class="rk-grip" data-drag aria-label="Zum Sortieren ziehen: ' + escapeHtml(g.name) + '">' + RK_ICON.grip + '</button>' +
            '<span class="nm">' + escapeHtml(g.name) + '</span>' + (g.roles[0] ? chip(g.roles[0].roleId) : '') +
            '<span class="rk-arrows"><button type="button" data-act="up" data-gid="' + escapeHtml(id) + '" aria-label="' + escapeHtml(g.name) + ' nach oben"' + (i === 0 ? ' disabled' : '') + '>' + RK_ICON.up + '</button>' +
            '<button type="button" data-act="down" data-gid="' + escapeHtml(id) + '" aria-label="' + escapeHtml(g.name) + ' nach unten"' + (i === m.order.length - 1 ? ' disabled' : '') + '>' + RK_ICON.down + '</button></span></li>'; }).join('') + '</ul>';
      },
      footer(){ return '<button type="button" class="btn" data-close>Abbrechen</button><button type="button" class="btn btn-primary" data-act="save"' + (m.busy ? ' disabled' : '') + '>' + (m.busy ? 'Speichert…' : 'Sortierung speichern') + '</button>'; },
      act(act, el){
        if (act === 'up' || act === 'down') {
          const id = el.dataset.gid; const i = m.order.indexOf(id);
          m.order = rcMove(m.order, i, act === 'up' ? i - 1 : i + 1); dlg.repaint();
          const enabled = (a) => dlg.el.querySelector('[data-act="' + a + '"][data-gid="' + id + '"]:not([disabled])');
          const t = enabled(act) || enabled(act === 'up' ? 'down' : 'up');
          if (t) t.focus(); return;
        }
        if (act === 'save') return submit();
      },
      pointerdown(ev){
        const h = ev.target.closest && ev.target.closest('[data-drag]'); if (!h) return;
        if (ev.button !== undefined && ev.button > 0) return;
        const row = h.closest('.rk-sort-row'); const list = row && row.parentElement; if (!list) return;
        ev.preventDefault();
        const rect = row.getBoundingClientRect(); const offY = ev.clientY - rect.top;
        const ph = document.createElement('li'); ph.className = 'rk-sort-ph'; ph.style.height = (rect.height || 44) + 'px';
        const draggedId = row.dataset.gid; row.after(ph);
        row.classList.add('dragging'); row.style.width = rect.width + 'px'; row.style.left = rect.left + 'px'; row.style.top = rect.top + 'px';
        try { h.setPointerCapture(ev.pointerId); } catch (_) {}
        const others = () => [...list.querySelectorAll(':scope > .rk-sort-row')].filter(r => r !== row);
        const place = (y) => { const o = others(); const mids = o.map(r => { const b = r.getBoundingClientRect(); return b.top + b.height / 2; }); const at = rcDropIndex(mids, y); if (at >= o.length) list.appendChild(ph); else list.insertBefore(ph, o[at]); };
        const move = (e) => { row.style.top = (e.clientY - offY) + 'px'; place(e.clientY); };
        let done = false;
        const finish = (commitIt) => {
          if (done) return; done = true;
          h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', cancel); document.removeEventListener('keydown', esc, true);
          const kids = [...list.children].filter(c => c === ph || (c.classList && c.classList.contains('rk-sort-row') && c !== row));
          const at = kids.indexOf(ph); const ids = kids.filter(c => c !== ph).map(c => c.dataset.gid);
          ph.remove(); row.classList.remove('dragging'); row.style.cssText = '';
          if (commitIt) m.order = rcOrderAfterDrop(ids, draggedId, at);
          dlg.repaint();
        };
        const up = () => finish(true); const cancel = () => finish(false); const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); finish(false); } };
        h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', cancel); document.addEventListener('keydown', esc, true);
      }
    };
    async function submit(){
      if (m.order.join() === cfg.groups.map(g => g.id).join()) { dlg.close(); return; }
      m.busy = true; m.err = ''; dlg.repaint();
      try { await commit(() => { cfg.groups = m.order.map(id => find(id)).filter(Boolean); }); say('Laufbahn wurde gespeichert.', 'ok'); dlg.close(); render(); }
      catch (e) { m.err = errText(e); m.busy = false; dlg.repaint(); }
    }
    dlg = rkOpenDialog(spec);
  }

  /* ---- Bestätigung ---- */
  function openConfirm(o){
    const m = { busy: false, err: '' };
    let dlg;
    dlg = rkOpenDialog({
      title: o.title, initialFocus: '[data-close]',
      body(){ return (m.err ? '<div class="rk-alert err" role="alert">' + escapeHtml(m.err) + '</div>' : '') + '<p class="rk-text">' + escapeHtml(o.text) + '</p>'; },
      footer(){ return '<button type="button" class="btn" data-close>Abbrechen</button><button type="button" class="btn rk-danger-solid" data-act="ok"' + (m.busy ? ' disabled' : '') + '>' + escapeHtml(o.ok) + '</button>'; },
      async act(act){
        if (act !== 'ok') return;
        m.busy = true; dlg.repaint();
        try { await o.run(); dlg.close(); } catch (e) { m.err = errText(e); m.busy = false; dlg.repaint(); }
      }
    });
  }

  /* ---- Seite: Klicks und Eingaben ---- */
  host.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]'); if (!t || t.tagName === 'SELECT' || t.disabled) return;
    const act = t.dataset.act;
    if (act === 'save') return save();
    if (act === 'check') return check();
    if (act === 'pg-add') return openPerm(null);
    if (act === 'pg-edit') return openPerm(t.dataset.id);
    if (act === 'rk-add') return openRank(null);
    if (act === 'rk-edit') return openRank(t.dataset.gid);
    if (act === 'sort') return openSort();
    if (act === 'rmbase') { cfg.baseRoleIds.splice(Number(t.dataset.i), 1); mark(); render(); return; }
    if (act === 'rmsusp') { cfg.suspendRoleIds.splice(Number(t.dataset.i), 1); mark(); render(); return; }
  });
  host.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('rc-x')) { ev.preventDefault(); ev.target.click(); } });
  const mark = () => { setExtraDirty('rank', true); dirty = true; };
  host.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.tagName === 'SELECT' && t.dataset.act && t.value) {
      const v = t.value; const taken = usedElsewhere(null);
      if (t.dataset.act === 'addbase' && !taken.has(v)) cfg.baseRoleIds = cfg.baseRoleIds.concat([v]);
      if (t.dataset.act === 'addsusp' && !taken.has(v)) cfg.suspendRoleIds = cfg.suspendRoleIds.concat([v]);
      mark(); render(); return;
    }
    if (t.dataset.g) {
      const k = t.dataset.g; const rq = cfg.requirements;
      if (k.startsWith('req.')) rq[k.slice(4)] = t.type === 'checkbox' ? t.checked : Math.max(1, Math.min(365, parseInt(t.value, 10) || 30));
      else cfg[k] = t.checked;
      mark(); render();
    }
  });

  render();
}

/* ---------- Live-Verwaltung im Dashboard (Teamsperre, Testphase, Temp-Rollen, Giveaways) ---------- */
function wireLive(catId){
  const panel = $('settingsPanel');
  if (!panel) return;
  panel.querySelectorAll('.live-block').forEach(n => n.remove());
  if (!['teamsperre','testphase','temprollen','giveaway','houses','icnames','sanktionen','logview','factions','security','automod','permrollen','serverstats','medien','welcome','tickets','warteraum','zugriff','botprofil','teamdash','premium','custombot'].includes(catId)) return;
  if (!state.guildId || !API || !API.getToken()) return;
  const gid = state.guildId, base = '/api/guilds/' + gid;
  const say = (m) => toast(String(m || '').slice(0, 140));
  const gridHost = panel.querySelector('.settings-grid') || panel;
  const mk = (title, hint, inner, withRefresh) => {
    const el = document.createElement('article');
    el.className = 'settings-card glass live-block';
    el.innerHTML = '<div class="card-head"><div><h3>' + title + infoTip(hint) + '</h3></div>' +
      (withRefresh ? '<button type="button" class="icon-btn live-refresh" title="Liste aktualisieren" aria-label="Liste aktualisieren">' + ICON.refresh + '</button>' : '') +
      '</div><div class="card-body">' + inner + '</div>';
    gridHost.appendChild(el);
    return el;
  };
  const left = (ts) => {
    const ms = ts - Date.now();
    if (ms <= 0) return 'abgelaufen';
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    return (d ? d + 'd ' : '') + (h ? h + 'h ' : '') + (d ? '' : m + 'm');
  };
  const row = (label, control) => '<div class="setting-row"><span>' + label + '</span>' + control + '</div>';
  const input = (cls, ph, extra) => '<input class="' + cls + '" placeholder="' + ph + '" ' + (extra || '') + '>';
  const btn = (cls, label, data) => '<button type="button" class="btn ' + cls + '" ' + (data || '') + '>' + label + '</button>';
  const empty = (t) => '<span class="live-empty">' + t + '</span>';
  const listRow = (text, buttons) => '<div class="live-row"><span>' + text + '</span><span class="lr-actions">' + buttons + '</span></div>';
  const listBox = (title, hint) => mk(title, hint, '<div class="live-list">' + empty('Lade …') + '</div>', true).querySelector('.live-list');
  // Aktualisieren-Knopf der Liste mit der Lade-Funktion verbinden
  const bindRefresh = (list, load) => {
    const b = list.closest('.live-block').querySelector('.live-refresh');
    if (!b) return;
    b.onclick = async () => { b.classList.add('is-spinning'); try { await load(); } finally { b.classList.remove('is-spinning'); } };
  };
  const act = async (fn, okMsg, reload) => {
    // Lade-Zustand am gedrückten Knopf (verhindert Doppelklicks)
    const b = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('btn') ? document.activeElement : null;
    if (b && b.classList.contains('is-busy')) return;
    if (b) b.classList.add('is-busy');
    try { await fn(); say(okMsg); if (reload) reload(); }
    catch (e) { say(e && e.message ? e.message : 'Fehlgeschlagen'); }
    finally { if (b && b.isConnected) b.classList.remove('is-busy'); }
  };
  const picker = () => row('Mitglied', '<div class="mp-row">' + input('mp-q', 'Name oder ID') + btn('mp-go', 'Suchen') + '<select class="mp-sel"><option value="">— zuerst suchen —</option></select></div>');
  const wirePicker = (el) => {
    const q = el.querySelector('.mp-q'), sel = el.querySelector('.mp-sel');
    const go = async () => {
      const v = q.value.trim();
      if (v.length < 2) { say('Mindestens 2 Zeichen'); return; }
      try {
        const r = await API.get(base + '/members/search?q=' + encodeURIComponent(v));
        const it = (r && r.items) || [];
        sel.innerHTML = it.length ? it.map(m => '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(m.name) + ' (@' + escapeHtml(m.tag) + ')</option>').join('') : '<option value="">Niemand gefunden</option>';
      } catch (e) { say(e.message); }
    };
    el.querySelector('.mp-go').onclick = go;
    q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
    return () => sel.value || (/^\d{15,22}$/.test(q.value.trim()) ? q.value.trim() : '');
  };

  if (catId === 'sanktionen') {
    gridHost.innerHTML = ''; // keine Einstellungskarten, nur Live-Listen
    const dateOf = (ts) => ts ? new Date(ts).toLocaleDateString(LOC(), { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
    const ask = (q) => { const v = window.prompt(q); return v === null ? null : v.trim(); };

    // 1) Discord-Bans
    const bansEl = mk('Discord-Bans', 'Alle aktuellen Bans dieses Servers. Beim Entbannen bekommt die Person eine Nachricht, wenn der Bot sie noch erreichen kann.',
      row('Suche', '<div class="mp-row">' + input('sb-q', 'Name, ID oder Grund') + btn('sb-search', 'Suchen') + '</div>') + '<div class="live-list">' + empty('Lade …') + '</div>', true);
    const bansList = bansEl.querySelector('.live-list');
    const loadBans = async () => {
      try {
        const r = await API.get(base + '/bans?q=' + encodeURIComponent(bansEl.querySelector('.sb-q').value.trim()));
        const it = (r && r.items) || [];
        bansList.innerHTML = it.length
          ? it.map(b => listRow('<b>' + escapeHtml(b.tag) + '</b> <span class="muted">' + escapeHtml(b.id) + '</span><br><span class="muted">' + escapeHtml(b.reason || 'Kein Grund angegeben') + '</span>', btn('btn-sm sb-unban', 'Entbannen', 'data-id="' + escapeHtml(b.id) + '"'))).join('') + (r.total > it.length ? empty('Zeigt ' + it.length + ' von ' + r.total + '. Mit der Suche eingrenzen.') : '')
          : empty('Keine Bans gefunden.');
        bansList.querySelectorAll('.sb-unban').forEach(b => { b.onclick = () => {
          const why = ask('Grund für die Entbannung (optional):'); if (why === null) return;
          act(() => API.post(base + '/bans/' + b.dataset.id + '/unban', { reason: why }), 'Entbannt', loadBans);
        }; });
      } catch (e) { bansList.innerHTML = empty(escapeHtml(e.message || 'Konnte Bans nicht laden.')); }
    };
    bindRefresh(bansList, loadBans);
    bansEl.querySelector('.sb-search').onclick = loadBans;
    bansEl.querySelector('.sb-q').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); loadBans(); } });

    // 2) Person bannen
    const banEl = mk('Person bannen', 'Bannt per Discord-ID, auch ohne dass die Person auf dem Server ist. Sie bekommt vorher eine Nachricht mit dem Grund.',
      row('Discord-ID', input('sb-id', '123456789012345678', 'inputmode="numeric" maxlength="22"')) + row('Grund', input('sb-reason', 'Pflichtfeld', 'maxlength="400"')) +
      '<div class="live-actions">' + btn('btn-danger sb-ban', 'Bannen') + '</div>');
    banEl.querySelector('.sb-ban').onclick = () => {
      const id = banEl.querySelector('.sb-id').value.trim(), reason = banEl.querySelector('.sb-reason').value.trim();
      if (!/^\d{15,22}$/.test(id)) { say('Bitte eine gültige Discord-ID eingeben'); return; }
      if (!reason) { say('Bitte einen Grund angeben'); return; }
      if (!window.confirm('Diese Person wirklich bannen?')) return;
      act(async () => { await API.post(base + '/bans', { userId: id, reason }); banEl.querySelector('.sb-id').value = ''; banEl.querySelector('.sb-reason').value = ''; }, 'Gebannt', loadBans);
    };

    // 3) Ingame-Bans
    const inBans = listBox('Ingame-Bans', 'Aktive Bans aus dem Ingame-Server. Entbannen trägt den Unban ein.');
    const loadInBans = async () => {
      try {
        const r = await API.get(base + '/ingame/bans?activeOnly=1');
        const it = (r && r.bans) || [];
        inBans.innerHTML = it.length
          ? it.slice(0, 100).map(b => listRow('<b>' + escapeHtml(b.roblox_username || '?') + '</b> <span class="muted">' + escapeHtml(b.duration_label || (b.is_perma ? 'Permanent' : '')) + ' · seit ' + dateOf(b.created_at) + '</span><br><span class="muted">' + escapeHtml(b.reason || 'Kein Grund angegeben') + '</span>', btn('btn-sm sb-inunban', 'Entbannen', 'data-id="' + escapeHtml(String(b.id)) + '"'))).join('')
          : empty('Keine aktiven Ingame-Bans.');
        inBans.querySelectorAll('.sb-inunban').forEach(b => { b.onclick = () => {
          const why = ask('Grund für den Unban (optional):'); if (why === null) return;
          act(() => API.post(base + '/ingame/bans/' + b.dataset.id + '/unban', { reason: why || 'Manueller Unban' }), 'Unban eingetragen', () => { loadInBans(); loadReq(); });
        }; });
      } catch (e) { inBans.innerHTML = empty(escapeHtml(e.message || 'Keine Ingame-Berechtigung oder Ingame ist nicht eingerichtet.')); }
    };
    bindRefresh(inBans, loadInBans);

    // 4) Entbannungsanträge
    const reqs = listBox('Entbannungsanträge', 'Offene Anträge von der Ban-Appeal-Seite. Die Person bekommt eine Nachricht mit deiner Entscheidung.');
    const loadReq = async () => {
      try {
        const r = await API.get(base + '/ingame/unban-requests?status=pending');
        const it = (r && r.requests) || [];
        reqs.innerHTML = it.length
          ? it.map(q => listRow('<b>' + escapeHtml(q.roblox_username || '?') + '</b> <span class="muted">Antrag #' + escapeHtml(String(q.id)) + ' · ' + dateOf(q.created_at) + '</span><br><span class="muted">' + escapeHtml(Object.values(q.answers || {}).map(String).join(' · ').slice(0, 280) || 'Keine Antworten') + '</span>',
              btn('btn-primary btn-sm sb-yes', 'Annehmen', 'data-id="' + q.id + '"') + btn('btn-danger btn-sm sb-no', 'Ablehnen', 'data-id="' + q.id + '"'))).join('')
          : empty('Keine offenen Anträge.');
        const decide = (id, approved) => {
          const note = ask(approved ? 'Notiz zur Annahme (optional):' : 'Begründung der Ablehnung:'); if (note === null) return;
          if (!approved && !note) { say('Bitte eine Begründung angeben'); return; }
          act(() => API.post(base + '/ingame/unban-requests/' + id + '/review', { approved, note }), approved ? 'Antrag angenommen' : 'Antrag abgelehnt', () => { loadReq(); loadInBans(); });
        };
        reqs.querySelectorAll('.sb-yes').forEach(b => { b.onclick = () => decide(b.dataset.id, true); });
        reqs.querySelectorAll('.sb-no').forEach(b => { b.onclick = () => decide(b.dataset.id, false); });
      } catch (e) { reqs.innerHTML = empty(escapeHtml(e.message || 'Keine Ingame-Berechtigung oder Ingame ist nicht eingerichtet.')); }
    };
    bindRefresh(reqs, loadReq);
    loadBans(); loadInBans(); loadReq();
    return;
  }

  if (catId === 'permrollen') {
    const box = listBox('Gemerkte Rollen', 'Mitglieder, die den Server verlassen haben. Bei ihrem Wiederbeitritt bekommen sie diese Rollen zurück. „Vergessen“ löscht den Eintrag.');
    const load = async () => {
      try {
        const r = await API.get(base + '/perm-roles');
        const items = (r && r.items) || [];
        box.innerHTML = items.length ? items.map(it => listRow(
          '<b>' + escapeHtml(it.name || it.userId) + '</b> · ' + it.roles.map((id, i) => '@' + escapeHtml(it.roleNames[i] || id)).join(', ') + ' · ' + new Date(it.at).toLocaleDateString(LOC()),
          btn('btn-outline pr-forget', 'Vergessen', 'data-u="' + escapeHtml(it.userId) + '"')
        )).join('') : empty('Noch niemand – sobald jemand mit einer Perm-Rolle den Server verlässt, steht er hier.');
        box.querySelectorAll('.pr-forget').forEach(b => { b.onclick = () => act(() => API.del(base + '/perm-roles/' + b.dataset.u), 'Eintrag gelöscht', load); });
      } catch (e) { box.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(box, load);
    load();
    return;
  }

  if (['medien', 'welcome', 'tickets', 'warteraum'].includes(catId)) {
    if (catId !== 'medien' && ((state.coll && state.coll.cat === catId) || (typeof collGateLocked === 'function' && collGateLocked(catId)))) return;
    const WANT = {
      medien: ['welcomeImage', 'leaveImage', 'welcomeBackground', 'leaveBackground', 'ticketPanel', 'ticketCreate', 'ticketClose', 'warteraumMusic', 'warteraumVoice'],
      welcome: ['welcomeImage', 'leaveImage', 'welcomeBackground', 'leaveBackground'],
      tickets: ['ticketPanel', 'ticketCreate', 'ticketClose'],
      warteraum: ['warteraumMusic', 'warteraumVoice']
    }[catId];
    const MODE_TXT = { karte: 'Karte mit Avatar', banner: 'Staffora-Bild', bild: 'Eigenes Bild', aus: 'Kein Bild' };
    const HINT = {
      welcomeImage: 'Unter der Willkommens-Nachricht. „Karte mit Avatar“ wird für jedes neue Mitglied erzeugt (Name, Avatar, Mitgliederzahl). Eigene Bilder dürfen GIFs sein und bleiben animiert.',
      leaveImage: 'Unter der Abschieds-Nachricht. Gleiche Möglichkeiten wie bei Willkommen.',
      welcomeBackground: 'Optionaler Hintergrund für die Willkommens-Karte. Bei GIFs wird das erste Bild genommen.',
      leaveBackground: 'Optionaler Hintergrund für die Abschieds-Karte.',
      ticketPanel: 'Bild im Ticket-Panel. Danach das Panel neu senden.',
      ticketCreate: 'Bild in der Nachricht, wenn ein Ticket geöffnet wird.',
      ticketClose: 'Bild in der DM an die Person, wenn ihr Ticket geschlossen wird.',
      warteraumMusic: 'Läuft im Warteraum, solange jemand wartet. Ohne eigene Datei läuft die Staffora-Ansage.',
      warteraumVoice: 'Eigene Ansage (z. B. „Bitte warte kurz, gleich ist jemand da“). Läuft beim Betreten vor der Musik.'
    };
    const box = mk(catId === 'medien' ? 'Bilder, GIFs und Töne' : (catId === 'warteraum' ? 'Musik & Ansage' : 'Bilder'),
      'Staffora-Bilder, eigene Bilder (PNG, JPG, WebP, GIF bis 8 MB) und eigene Töne (MP3, OGG, WAV, M4A bis 25 MB). Alles wird auch in der Datenbank gesichert.',
      '<div class="md-grid">' + empty('Lade …') + '</div>', true);
    const grid = box.querySelector('.md-grid');
    const readFile = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Datei konnte nicht gelesen werden.')); r.readAsDataURL(f); });
    const sizeTxt = (n) => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
    let data = null;
    const render = () => {
      const sl = data.slots;
      grid.innerHTML = WANT.map((k) => {
        const it = sl[k]; if (!it) return '';
        const audio = it.kind === 'audio';
        const prev = audio
          ? (it.own ? '<audio controls preload="none" src="' + escapeHtml(API.abs(it.own.url || '')) + '"></audio>' : '<span class="live-empty">' + (k === 'warteraumMusic' ? 'Standard: Staffora-Ansage' : 'Keine eigene Ansage') + '</span>')
          : (it.preview ? '<img alt="" loading="lazy" src="' + escapeHtml(API.abs(it.preview)) + '">' : (it.mode === 'karte' ? '<img alt="" data-src-auth src="data:," data-path="' + escapeHtml(base + '/media/preview/' + (k === 'leaveImage' ? 'leave' : 'welcome') + '?t=' + Date.now()) + '">' : '<span class="live-empty">' + (it.mode === 'aus' ? 'Kein Bild' : 'Noch nichts hochgeladen') + '</span>'));
        const modes = (it.modes || []).map((m) => '<button type="button" class="btn ' + (m === it.mode ? 'btn-primary' : 'btn-outline') + ' md-mode" data-k="' + k + '" data-m="' + m + '"' + (m === 'bild' && !it.own ? ' disabled title="Erst ein eigenes Bild hochladen"' : '') + '>' + MODE_TXT[m] + '</button>').join('');
        const own = it.own ? '<span class="md-own">' + escapeHtml(it.own.name) + ' · ' + sizeTxt(it.own.size) + (it.own.animated ? ' · animiert' : '') + '</span>' + btn('btn-outline md-del', 'Entfernen', 'data-k="' + k + '"') : '';
        const accept = audio ? 'audio/*,.mp3,.ogg,.wav,.webm,.m4a' : 'image/png,image/jpeg,image/webp,image/gif';
        return '<div class="md-card" data-k="' + k + '"><div class="md-head"><b>' + escapeHtml(it.label) + '</b>' + infoTip(HINT[k] || '') + '</div>' +
          '<div class="md-prev' + (audio ? ' is-audio' : '') + '">' + prev + '</div>' +
          (modes ? '<div class="md-modes">' + modes + '</div>' : '') +
          '<div class="mp-row"><label class="btn btn-outline md-pick">' + (audio ? 'Datei wählen' : 'Bild wählen') + '<input type="file" hidden accept="' + accept + '" data-k="' + k + '"></label>' + own + '<span class="md-st" role="status"></span></div>' +
          (k === 'warteraumVoice' ? '<label class="md-every-row"><span>Ansage wiederholen alle … Minuten (0 = nur am Anfang)</span><input type="number" min="0" max="120" class="md-every" value="' + (Number(data.slots.voiceEvery) || 0) + '"></label>' : '') +
          '</div>';
      }).join('');
      // Vorschau der Karte braucht das Login → als Blob laden
      grid.querySelectorAll('img[data-src-auth]').forEach(async (img) => {
        try { img.src = await API.blobUrl(img.dataset.path); }
        catch (_) { img.replaceWith(Object.assign(document.createElement('span'), { className: 'live-empty', textContent: 'Vorschau nur mit laufendem Bot' })); }
      });
      grid.querySelectorAll('.md-mode').forEach((b) => { b.onclick = () => act(async () => { const r = await API.put(base + '/media/' + b.dataset.k + '/mode', { mode: b.dataset.m }); data.slots = r.slots; render(); }, 'Gespeichert'); });
      grid.querySelectorAll('.md-del').forEach((b) => { b.onclick = () => act(async () => { const r = await API.del(base + '/media/' + b.dataset.k); data.slots = r.slots; render(); }, 'Entfernt'); });
      grid.querySelectorAll('input[type=file]').forEach((inp) => {
        inp.onchange = async () => {
          const f = inp.files && inp.files[0]; if (!f) return;
          const k = inp.dataset.k, audio = data.slots[k].kind === 'audio', max = (audio ? 25 : 8) * 1048576;
          const st = inp.closest('.md-card').querySelector('.md-st');
          if (f.size > max) { st.textContent = 'Zu groß (max. ' + (audio ? 25 : 8) + ' MB)'; st.dataset.state = 'err'; return; }
          st.dataset.state = ''; st.textContent = 'Lade hoch …';
          try {
            const r = await API.post(base + '/media/' + k + '/upload', { data: await readFile(f) }, 180000);
            if (r && r.error) throw new Error(r.error);
            data.slots = r.slots; render(); say(r.animated ? 'Hochgeladen – bleibt animiert' : 'Hochgeladen');
          } catch (e) { st.textContent = String(e.message || 'Fehlgeschlagen').slice(0, 140); st.dataset.state = 'err'; }
        };
      });
      const ev = grid.querySelector('.md-every');
      if (ev) ev.onchange = () => act(() => API.put(base + '/media/voice-every', { minutes: Number(ev.value) || 0 }), 'Gespeichert');
    };
    const load = async () => {
      try { data = await API.get(base + '/media'); render(); }
      catch (e) { grid.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(grid, load);
    load();
    return;
  }

  if (catId === 'premium') {
    const el = mk('Dein Plan', 'Premium und Custom Bot kaufst du direkt in Discord (App-Abo) oder über die Website. Partner kann man nicht kaufen – nur auf Discord beantragen.', '<div class="pl-body">' + empty('Lade …') + '</div>', true);
    const body = el.querySelector('.pl-body');
    const PN = { free: 'Free', premium: 'Premium', custombot: 'Custom Bot', partner: 'Partner' };
    const load = async () => {
      try {
        const [b, p, cat, ords] = await Promise.all([API.get(base + '/billing'), API.get('/api/billing/plans'), API.get('/api/pay/catalog').catch(() => null), API.get(base + '/pay/orders').catch(() => ({ orders: [] }))]);
        const pv = (cat && cat.enabled && cat.providers) || {};
        const PVN = { stripe: 'Karte & mehr', paypal: 'PayPal', bank: 'Überweisung' };
        // Verkauf vom Staffora-Team noch nicht freigeschaltet → „Bald verfügbar“ (der Server lehnt Käufe dann ohnehin ab)
        const salesOpen = p.salesOpen !== false && !(cat && cat.salesOpen === false);
        const until = b.expiresAt ? ' · läuft bis ' + new Date(b.expiresAt).toLocaleDateString(LOC()) : (b.plan !== 'free' ? ' · ohne Ablaufdatum' : '');
        const src = { discord: 'über Discord', stripe: 'über die Website', manual: 'vom Staffora-Team' }[b.source] || '';
        body.innerHTML = '<div class="pl-now"><span>Aktueller Plan</span><b>' + escapeHtml(PN[b.plan] || b.plan) + '</b><small>' + escapeHtml((src ? src : '') + until) + '</small>' +
          (b.canManageStripe ? btn('btn-outline btn-sm pl-portal', 'Abo verwalten') : '') + (salesOpen || b.source === 'discord' ? btn('btn-ghost btn-sm pl-sync', 'Discord-Abo prüfen') : '') + '</div>' +
          '<div class="pl-grid">' + p.plans.map(pl => {
            const cur = pl.id === b.plan;
            const ctas = [];
            if (pl.apply && p.partnerUrl) ctas.push('<a class="btn btn-outline" href="' + escapeHtml(p.partnerUrl) + '" target="_blank" rel="noopener">Auf Discord beantragen</a>');
            else if (pl.apply) ctas.push('<span class="live-empty">Nur auf Discord beantragen</span>');
            if (pl.buyable && !cur && !salesOpen) ctas.push(btn('btn-outline pl-soon', 'Bald verfügbar', 'disabled aria-disabled="true"'));
            else if (pl.buyable && !cur) {
              if (b.store && b.store[pl.id]) ctas.push('<a class="btn btn-primary" href="' + escapeHtml(b.store[pl.id]) + '" target="_blank" rel="noopener">In Discord abonnieren</a>');
              // Staffora Pay: Produkte (Laufzeiten) mit Preisen vom Server, je Zahlungsweg ein Knopf
              const prods = ((cat && cat.enabled && cat.products) || []).filter(x => x.plan === pl.id);
              const ways = Object.keys(PVN).filter(k => pv[k]);
              prods.forEach(pr => {
                if (!ways.length) return;
                ctas.push('<div class="pl-prod"><span>' + escapeHtml(pr.months === 12 ? '12 Monate' : pr.months + ' Monat' + (pr.months === 1 ? '' : 'e')) + ' · <b>' + escapeHtml(pr.price) + '</b></span><div class="pl-ways">' +
                  ways.map(w => btn('btn-outline btn-sm pl-pay', PVN[w], 'data-product="' + escapeHtml(pr.id) + '" data-provider="' + w + '"')).join('') + '</div></div>');
              });
              if (!(b.store && b.store[pl.id]) && !(prods.length && ways.length)) ctas.push('<span class="live-empty">Kauf noch nicht eingerichtet</span>');
            }
            return '<article class="pl-card' + (cur ? ' is-current' : '') + (pl.id === 'premium' ? ' is-pop' : '') + '"><header><b>' + escapeHtml(pl.name) + '</b>' + (cur ? '<span class="pl-tag">Dein Plan</span>' : '') + '</header>' +
              '<div class="pl-price">' + escapeHtml((() => { const m1 = ((cat && cat.enabled && cat.products) || []).find(x => x.plan === pl.id && x.months === 1); return m1 ? m1.price + ' / Monat' : (pl.price || (pl.id === 'free' ? '0 €' : pl.apply ? 'auf Anfrage' : '—')); })()) + '</div>' +
              '<ul>' + pl.features.map(f => '<li>' + escapeHtml(f) + '</li>').join('') + '</ul><div class="pl-cta">' + ctas.join('') + '</div></article>';
          }).join('') + '</div>' +
          ((ords.orders || []).length ? '<h3 class="pl-h">Bestellungen & Rechnungen</h3><div class="pl-orders">' + ords.orders.map(o =>
            '<div class="pl-order"><span><b>' + escapeHtml(o.productName) + '</b><small>' + new Date(o.createdAt).toLocaleDateString(LOC()) + ' · ' + escapeHtml(PVN[o.provider] || o.provider) + (o.invoice ? ' · Rechnung ' + escapeHtml(o.invoice) : '') + '</small></span>' +
            '<span>' + escapeHtml(o.amount) + '</span><span class="td-pill ' + ({ paid: 'ok', pending: 'warn', refunded: 'bad', failed: 'bad', expired: '' }[o.status] || '') + '">' + escapeHtml({ paid: 'Bezahlt', pending: 'Offen', refunded: 'Erstattet', failed: 'Fehlgeschlagen', expired: 'Verfallen' }[o.status] || o.status) + '</span>' +
            (o.status === 'pending' && o.provider !== 'bank' ? btn('btn-ghost btn-sm pl-check', 'Status prüfen', 'data-order="' + escapeHtml(o.id) + '"') : '') +
            (o.status === 'pending' && o.reference ? '<small>Verwendungszweck: <code>' + escapeHtml(o.reference) + '</code></small>' : '') + '</div>').join('') + '</div>' : '') +
          '<p class="pl-safe">Bezahlt wird nur beim Anbieter – Staffora sieht keine Karten- oder Kontodaten. Preise und Freischaltung prüft ausschließlich der Staffora-Server.</p>';
        body.querySelectorAll('.pl-pay').forEach(x => { x.onclick = () => act(async () => {
          // Cloudflare Turnstile (unsichtbar; nur wenn der Server es verlangt)
          const cfToken = window.StafforaHuman ? await StafforaHuman.token((cat && cat.turnstileSiteKey) || '', 'pay_order') : '';
          const r = await API.post(base + '/pay/orders', { product: x.dataset.product, provider: x.dataset.provider, cfToken });
          if (r && r.next && r.next.type === 'redirect' && /^https:\/\//.test(r.next.url)) { location.href = r.next.url; return; }
          if (r && r.next && r.next.type === 'bank') {
            const d = r.next.details;
            const box = document.createElement('div'); box.className = 'pl-bank';
            box.innerHTML = '<b>Bitte überweise</b><dl><dt>Empfänger</dt><dd>' + escapeHtml(d.holder) + '</dd><dt>IBAN</dt><dd><code>' + escapeHtml(d.iban) + '</code></dd>' + (d.bic ? '<dt>BIC</dt><dd>' + escapeHtml(d.bic) + '</dd>' : '') +
              '<dt>Betrag</dt><dd>' + escapeHtml(d.amount) + '</dd><dt>Verwendungszweck</dt><dd><code>' + escapeHtml(d.reference) + '</code></dd></dl><small>Nur mit genau diesem Verwendungszweck. Nach Eingang schaltet das Staffora-Team frei (meist 1–2 Werktage).</small>';
            const old = body.parentNode.querySelector('.pl-bank'); if (old) old.remove();
            body.parentNode.insertBefore(box, body); // außerhalb von body, damit das Neuladen sie nicht wegwischt
          }
        }, 'Bestellung angelegt', () => setTimeout(load, 300)); });
        body.querySelectorAll('.pl-check').forEach(x => { x.onclick = () => act(async () => { const r = await API.post(base + '/pay/orders/' + x.dataset.order + '/confirm', {}); if (r && r.ok === false) throw new Error(r.error || 'Noch nicht bezahlt'); }, 'Bezahlt – freigeschaltet', load); });
        body.querySelectorAll('.pl-buy').forEach(x => { x.onclick = () => act(async () => { const r = await API.post(base + '/billing/checkout', { plan: x.dataset.plan, returnUrl: location.href }); if (r && r.url) location.href = r.url; }, 'Weiter zur Kasse'); });
        const po = body.querySelector('.pl-portal'); if (po) po.onclick = () => act(async () => { const r = await API.post(base + '/billing/portal', { returnUrl: location.href }); if (r && r.url) location.href = r.url; }, 'Öffne Abo-Verwaltung');
        const sy = body.querySelector('.pl-sync'); if (sy) sy.onclick = () => act(() => API.post(base + '/billing/sync', {}), 'Geprüft', load);
      } catch (e) { body.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(body, load);
    (async () => {
      try {
        const q = new URLSearchParams(location.search);
        const oid = q.get('order');
        if (q.get('pay') === 'ok' && /^ord_[A-Za-z0-9_-]{20,40}$/.test(oid || '')) {
          history.replaceState(null, '', location.pathname + location.hash);
          const r = await API.post(base + '/pay/orders/' + oid + '/confirm', {}).catch(e => ({ ok: false, error: e.message }));
          say(r && r.ok ? 'Zahlung bestätigt – dein Plan ist freigeschaltet' : (r && r.error) || 'Zahlung noch nicht bestätigt');
        } else if (q.get('pay') === 'cancel') { history.replaceState(null, '', location.pathname + location.hash); say('Zahlung abgebrochen'); }
      } catch (_) {}
      load();
    })();
    return;
  }

  if (catId === 'custombot') {
    const el = mk('Dein eigener Bot', 'Mit dem Plan „Custom Bot“ oder „Partner“ läuft Staffora unter deinem eigenen Bot – eigener Name, eigenes Bild, alle Staffora-Systeme. Er wird bei uns gehostet und bedient nur diesen Server. Der Token wird verschlüsselt gespeichert und nie wieder angezeigt.', '<div class="cb-body">' + empty('Lade …') + '</div>', true);
    const body = el.querySelector('.cb-body');
    const ST = { online: ['ok', 'Online'], invite: ['warn', 'Online – noch nicht auf dem Server'], starting: ['warn', 'Startet …'], error: ['bad', 'Fehler'], stopped: ['', 'Gestoppt'], no_plan: ['bad', 'Pausiert – kein passender Plan'] };
    const steps = '<ol class="cb-steps"><li>Im <a href="https://discord.com/developers/applications" target="_blank" rel="noopener">Discord Developer Portal</a> eine neue Application anlegen, Name und Bild setzen.</li>' +
      '<li>Unter „Bot“ <b>Server Members Intent</b> und <b>Message Content Intent</b> einschalten.</li>' +
      '<li>„Reset Token“ → Token kopieren und hier einfügen.</li><li>Danach den Bot mit dem Einladungs-Link auf deinen Server holen.</li></ol>';
    const load = async () => {
      try {
        const d = await API.get(base + '/custom-bot');
        if (!d.allowed) { body.innerHTML = '<div class="bp-lock"><b>Plan nötig.</b> Custom Bot gibt es mit „Custom Bot“ oder „Partner“. Dein Plan: ' + escapeHtml(d.plan) + '.</div><a class="btn btn-primary" href="#" data-nav="premium">Pläne ansehen</a>'; const a = body.querySelector('[data-nav]'); if (a) a.onclick = (e) => { e.preventDefault(); navGo('premium'); }; return; }
        const b = d.bot;
        const st = b ? (ST[b.status] || ['', b.status]) : null;
        body.innerHTML = (b ? '<div class="cb-card"><img alt="" src="' + escapeHtml(b.avatar || '') + '"><div><b>' + escapeHtml(b.botName || 'Bot') + '</b><span class="td-pill ' + st[0] + '">' + escapeHtml(st[1]) + '</span>' +
            (b.error ? '<p class="cb-err">' + escapeHtml(b.error) + '</p>' : '') + (b.missingIntents && b.missingIntents.length ? '<p class="cb-err">Im Developer Portal fehlt: ' + escapeHtml(b.missingIntents.join(', ')) + '</p>' : '') + '</div></div>' +
            '<div class="mp-row">' + (b.invite ? '<a class="btn btn-primary" href="' + escapeHtml(b.invite) + '" target="_blank" rel="noopener">Bot einladen</a>' : '') +
            (b.enabled ? btn('btn-outline cb-stop', 'Stoppen') : btn('btn-outline cb-start', 'Starten')) + btn('btn-danger cb-del', 'Entfernen') + '</div>' +
            (b.status === 'online' && b.mainBotInGuild ? '<div class="bp-lock" style="margin-top:12px">Der Staffora-Hauptbot ist noch auf deinem Server. Er hält sich raus, solange dein Bot online ist – entfernen ist trotzdem sauberer (keine doppelten Slash-Commands). ' + btn('btn-outline btn-sm cb-leave', 'Staffora-Hauptbot entfernen') + '</div>' : '')
          : steps) +
          '<div class="cb-form"><label for="cbTok">' + (b ? 'Token ersetzen' : 'Bot-Token') + '</label><div class="mp-row"><input id="cbTok" type="password" autocomplete="off" spellcheck="false" placeholder="Token aus dem Developer Portal">' + btn('btn-primary cb-save', b ? 'Token ersetzen' : 'Prüfen und starten') + '</div></div>';
        const tok = body.querySelector('#cbTok');
        body.querySelector('.cb-save').onclick = () => act(async () => { if (!tok.value.trim()) throw new Error('Token fehlt'); await API.put(base + '/custom-bot', { token: tok.value.trim() }); tok.value = ''; }, 'Gespeichert – der Bot startet', () => setTimeout(load, 2500));
        const on = (sel, path, msg, confirmTxt) => { const x = body.querySelector(sel); if (x) x.onclick = () => { if (confirmTxt && !window.confirm(confirmTxt)) return; act(() => path === 'DEL' ? API.del(base + '/custom-bot') : API.post(base + '/custom-bot/' + path, {}), msg, load); }; };
        on('.cb-start', 'start', 'Gestartet'); on('.cb-stop', 'stop', 'Gestoppt');
        on('.cb-del', 'DEL', 'Entfernt', 'Custom Bot entfernen? Der Token wird gelöscht.');
        on('.cb-leave', 'leave-main', 'Staffora-Hauptbot hat den Server verlassen', 'Den Staffora-Hauptbot wirklich von diesem Server entfernen? Dein Custom Bot übernimmt alles.');
      } catch (e) { body.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(body, load);
    load();
    return;
  }

  if (catId === 'teamdash') {
    const url = location.origin + '/team/';
    mk('Team-Dashboard öffnen', 'Schick deinem Team diesen Link. Anmelden geht mit Discord.',
      '<div class="mp-row"><a class="btn btn-primary" href="/team/" target="_blank" rel="noopener">Team-Dashboard öffnen</a>' + btn('btn-outline td-copy', 'Link kopieren') + '<code class="md-own">' + escapeHtml(url) + '</code></div>');
    const c = gridHost.querySelector('.td-copy');
    if (c) c.onclick = () => { try { navigator.clipboard.writeText(url); say('Link kopiert'); } catch (_) { say(url); } };
    return;
  }

  if (catId === 'zugriff') {
    const LV = { admin: 'Vollzugriff', edit: 'Bearbeiten', view: 'Nur ansehen' };
    const el = mk('Rollen und Personen', 'Wer hier steht, kommt ins Dashboard dieses Servers – auch ohne „Server verwalten“. Vollzugriff = alles inklusive dieser Seite. Bearbeiten/Nur ansehen gelten für die angehakten Bereiche (keine Haken = alle Bereiche). Besitzer, Admins und „Server verwalten“ haben immer Vollzugriff.',
      '<div class="acc-body">' + empty('Lade …') + '</div>', true);
    const body = el.querySelector('.acc-body');
    let data = null, entries = [];
    const roleOpts = (sel) => '<option value="">— Rolle wählen —</option>' + (state.roles || []).filter(r => r.name !== '@everyone').map(r => '<option value="' + escapeHtml(r.id) + '"' + (String(r.id) === String(sel) ? ' selected' : '') + '>@' + escapeHtml(r.name) + '</option>').join('');
    const render = () => {
      body.innerHTML = '<div class="acc-list">' + (entries.length ? entries.map((e, i) => {
        const target = e.type === 'role'
          ? '<select class="acc-target" data-i="' + i + '" aria-label="Rolle">' + roleOpts(e.targetId) + '</select>'
          : '<span class="acc-user">' + escapeHtml(e.name || e.targetId) + '</span>';
        const areas = (data.areas || []).map(a => '<label class="acc-area"><input type="checkbox" data-i="' + i + '" data-a="' + escapeHtml(a.id) + '"' + ((e.areas || []).includes(a.id) ? ' checked' : '') + (e.level === 'admin' ? ' disabled' : '') + '> ' + escapeHtml(a.label) + '</label>').join('');
        return '<div class="acc-row"><div class="acc-top"><span class="acc-kind">' + (e.type === 'role' ? 'Rolle' : 'Person') + '</span>' + target +
          '<select class="acc-level" data-i="' + i + '" aria-label="Stufe">' + Object.entries(LV).map(([v, t]) => '<option value="' + v + '"' + (e.level === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>' +
          btn('btn-outline acc-del', 'Entfernen', 'data-i="' + i + '"') + '</div>' +
          '<div class="acc-areas"' + (e.level === 'admin' ? ' hidden' : '') + '>' + areas + '</div></div>';
      }).join('') : empty('Noch niemand eingetragen. Füge eine Rolle oder Person hinzu.')) + '</div>' +
        '<div class="mp-row acc-add">' + btn('btn-outline acc-add-role', '+ Rolle') + '</div>' +
        row('Person hinzufügen', '<div class="mp-row">' + input('mp-q', 'Name oder ID') + btn('mp-go', 'Suchen') + '<select class="mp-sel"><option value="">— zuerst suchen —</option></select>' + btn('btn-outline acc-add-user', '+ Person') + '</div>') +
        '<div class="mp-row">' + btn('btn-primary acc-save', 'Zugriff speichern') + '</div>';
      body.querySelectorAll('.acc-target').forEach(s2 => { s2.onchange = () => { entries[s2.dataset.i].targetId = s2.value; }; });
      body.querySelectorAll('.acc-level').forEach(s2 => { s2.onchange = () => { entries[s2.dataset.i].level = s2.value; render(); }; });
      body.querySelectorAll('.acc-areas input').forEach(c2 => { c2.onchange = () => { const e = entries[c2.dataset.i]; e.areas = c2.checked ? [...new Set((e.areas || []).concat(c2.dataset.a))] : (e.areas || []).filter(x => x !== c2.dataset.a); }; });
      body.querySelectorAll('.acc-del').forEach(b2 => { b2.onclick = () => { entries.splice(Number(b2.dataset.i), 1); render(); }; });
      body.querySelector('.acc-add-role').onclick = () => { entries.push({ type: 'role', targetId: '', level: 'view', areas: [] }); render(); };
      const getUser = wirePicker(body);
      body.querySelector('.acc-add-user').onclick = () => {
        const id = getUser(); if (!id) { say('Zuerst eine Person suchen und auswählen'); return; }
        const sel = body.querySelector('.mp-sel'); const name = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : id;
        if (entries.some(e => e.type === 'user' && e.targetId === id)) { say('Diese Person steht schon drin'); return; }
        entries.push({ type: 'user', targetId: id, name, level: 'view', areas: [] }); render();
      };
      body.querySelector('.acc-save').onclick = () => act(async () => {
        if (entries.some(e => !e.targetId)) throw new Error('Bei jeder Rolle eine Rolle auswählen');
        const r = await API.put(base + '/access', { entries }); entries = (r.entries || []).map(e => Object.assign({}, e, { name: (entries.find(x => x.targetId === e.targetId) || {}).name }));
        render();
      }, 'Zugriff gespeichert');
    };
    const load = async () => {
      try { data = await API.get(base + '/access'); entries = (data.entries || []).map(e => Object.assign({}, e)); render(); }
      catch (e) { body.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(body, load);
    load();
    return;
  }

  if (catId === 'botprofil') {
    const el = mk('Bot-Profil auf diesem Server', 'Premium: Name, Profilbild, Banner und Bio des Bots gelten nur auf diesem Server – auf anderen Servern bleibt Staffora unverändert. Der Online-Status („Spielt …“) ist bei Discord für alle Server gleich und lässt sich nicht pro Server ändern.',
      '<div class="bp-body">' + empty('Lade …') + '</div>', true);
    const body = el.querySelector('.bp-body');
    const readFile = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Datei konnte nicht gelesen werden.')); r.readAsDataURL(f); });
    let pending = {};
    const render = (d) => {
      const p = d.profile || {}, prem = d.premium || {};
      const lock = !prem.active;
      const av = pending.avatar !== undefined ? pending.avatar : (p.avatarUrl || p.defaultAvatarUrl);
      const bn = pending.banner !== undefined ? pending.banner : p.bannerUrl;
      body.innerHTML = (lock ? '<div class="bp-lock"><b>Premium nötig.</b> Dieser Server hat kein Premium. Mit Premium kannst du hier Name, Profilbild, Banner und Bio des Bots nur für deinen Server ändern.</div>' : '<div class="bp-ok">Premium aktiv' + (prem.source === 'owner' ? ' (über den Server-Besitzer)' : prem.source === 'user' ? ' (über dein Konto)' : '') + '</div>') +
        '<div class="bp-card' + (lock ? ' is-locked' : '') + '">' +
          '<div class="bp-banner">' + (bn ? '<img alt="" src="' + escapeHtml(bn) + '">' : '') + '</div>' +
          '<div class="bp-avatar">' + (av ? '<img alt="" src="' + escapeHtml(av) + '">' : '') + '</div>' +
          '<div class="bp-name">' + escapeHtml((pending.nick !== undefined ? pending.nick : p.nick) || p.defaultName || 'Staffora') + '</div>' +
          '<div class="bp-bio">' + escapeHtml((pending.bio !== undefined ? pending.bio : p.bio) || '') + '</div>' +
        '</div>' +
        '<div class="bp-form">' +
          row('Name auf diesem Server', input('bp-nick', escapeHtml(p.defaultName || 'Staffora'), 'maxlength="32" value="' + escapeHtml(pending.nick !== undefined ? pending.nick : (p.nick || '')) + '"' + (lock ? ' disabled' : ''))) +
          row('Bio (max. 190 Zeichen)', '<textarea class="bp-bio-in" maxlength="190" rows="3"' + (lock ? ' disabled' : '') + '>' + escapeHtml(pending.bio !== undefined ? pending.bio : (p.bio || '')) + '</textarea>') +
          '<div class="mp-row"><label class="btn btn-outline md-pick' + (lock ? ' is-disabled' : '') + '">Profilbild wählen<input type="file" hidden accept="image/png,image/jpeg,image/webp,image/gif" class="bp-av"' + (lock ? ' disabled' : '') + '></label>' +
          '<label class="btn btn-outline md-pick' + (lock ? ' is-disabled' : '') + '">Banner wählen<input type="file" hidden accept="image/png,image/jpeg,image/webp,image/gif" class="bp-bn"' + (lock ? ' disabled' : '') + '></label>' +
          btn('btn-outline bp-av-x', 'Profilbild zurück', lock ? 'disabled' : '') + btn('btn-outline bp-bn-x', 'Banner entfernen', lock ? 'disabled' : '') + '</div>' +
          '<div class="mp-row">' + btn('btn-primary bp-save', 'Profil übernehmen', lock ? 'disabled' : '') + btn('btn-outline bp-reset', 'Alles zurücksetzen') + '<span class="md-st bp-st" role="status"></span></div>' +
          '<p class="bp-note">GIFs werden zu animierten Bildern. Discord erlaubt nur wenige Profil-Änderungen kurz hintereinander.</p>' +
        '</div>';
      const nick = body.querySelector('.bp-nick'), bio = body.querySelector('.bp-bio-in');
      if (nick) nick.oninput = () => { pending.nick = nick.value; body.querySelector('.bp-name').textContent = nick.value || p.defaultName || 'Staffora'; };
      if (bio) bio.oninput = () => { pending.bio = bio.value; body.querySelector('.bp-bio').textContent = bio.value; };
      const pick = (sel, key) => { const i = body.querySelector(sel); if (i) i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return; if (f.size > 10 * 1048576) { say('Höchstens 10 MB'); return; } pending[key] = await readFile(f); render(d); }; };
      pick('.bp-av', 'avatar'); pick('.bp-bn', 'banner');
      body.querySelector('.bp-av-x').onclick = () => { pending.avatar = null; render(d); };
      body.querySelector('.bp-bn-x').onclick = () => { pending.banner = null; render(d); };
      body.querySelector('.bp-save').onclick = () => act(async () => {
        const st = body.querySelector('.bp-st'); st.textContent = 'Wird übernommen …';
        const r = await API.put(base + '/bot-profile', pending);
        pending = {}; render({ ...d, profile: r.profile });
      }, 'Bot-Profil übernommen');
      body.querySelector('.bp-reset').onclick = () => act(async () => { const r = await API.post(base + '/bot-profile/reset', {}); pending = {}; render({ ...d, profile: r.profile }); }, 'Zurückgesetzt');
    };
    const load = async () => {
      try { pending = {}; render(await API.get(base + '/bot-profile')); }
      catch (e) { body.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(body, load);
    load();
    return;
  }

  if (catId === 'serverstats') {
    const el = mk('Zähler', 'Schalte die Zähler ein, die du sehen willst. Name leer = „Emoji • Zahl Name“. Eigener Name mit %count% (Zahl) und %emoji%. Danach „Kanäle erstellen/aktualisieren“ – ausgeschaltete Zähler werden dabei gelöscht.',
      '<div class="ss-body">' + empty('Lade …') + '</div>', true);
    const body = el.querySelector('.ss-body');
    const catOpts = (sel) => '<option value="">— Kategorie wählen —</option>' + (state.categories || []).map(c => '<option value="' + escapeHtml(c.id) + '"' + (String(c.id) === String(sel) ? ' selected' : '') + '>' + escapeHtml(c.name || c.id) + '</option>').join('');
    const collect = () => {
      const counters = {};
      body.querySelectorAll('.ss-row').forEach(r => {
        counters[r.dataset.k] = { enabled: r.querySelector('.ss-on').checked, emoji: r.querySelector('.ss-emoji').value.trim(), name: r.querySelector('.ss-name').value.trim() };
      });
      return { categoryId: body.querySelector('.ss-cat').value || null, counters };
    };
    const load = async () => {
      try {
        const r = await API.get(base + '/stat-channels');
        const cfg = (r && r.config) || { counters: {} };
        body.innerHTML = row('Kategorie', '<select class="ss-cat">' + catOpts(cfg.categoryId) + '</select>') +
          (r.counters || []).map(c => {
            const v = cfg.counters[c.key] || {};
            const live = r.channels && r.channels[c.key] ? ' · <span class="live-empty">läuft</span>' : '';
            return '<div class="setting-row ss-row" data-k="' + escapeHtml(c.key) + '"><span><label><input type="checkbox" class="ss-on"' + (v.enabled ? ' checked' : '') + '> ' + escapeHtml(c.label) + '</label>' + live + '</span>' +
              '<span class="mp-row">' + input('ss-emoji', escapeHtml(c.emoji), 'maxlength="16" value="' + escapeHtml(v.emoji || '') + '" style="max-width:5rem" aria-label="Emoji"') +
              input('ss-name', escapeHtml(c.preview || ''), 'maxlength="100" value="' + escapeHtml(v.name || '') + '" aria-label="Name"') + '</span></div>';
          }).join('') +
          '<div class="mp-row">' + btn('btn-outline ss-save', 'Speichern') + btn('btn-primary ss-sync', 'Kanäle erstellen/aktualisieren') + '</div>';
        body.querySelector('.ss-save').onclick = () => act(() => API.put(base + '/stat-channels', collect()), 'Gespeichert');
        body.querySelector('.ss-sync').onclick = () => act(async () => {
          await API.put(base + '/stat-channels', collect());
          const s = await API.post(base + '/stat-channels/sync', {});
          if (s && s.ok === false) throw new Error(s.error || 'Fehlgeschlagen');
        }, 'Kanäle aktualisiert', load);
      } catch (e) { body.innerHTML = empty(escapeHtml(e.message || 'Laden fehlgeschlagen')); }
    };
    bindRefresh(body, load);
    load();
    return;
  }

  if (catId === 'security' || catId === 'automod') {
    if (window.StafforaProtection) window.StafforaProtection.mount({ scope: catId, gridHost, mk, say, API, base, esc: escapeHtml, state, setExtraDirty, LOC });
    return;
  }

  if (catId === 'factions') {
    if (window.StafforaFactions) window.StafforaFactions.mount({ gridHost, mk, row, input, btn, empty, listRow, say, API, base, esc: escapeHtml, state, channelOptions, wirePicker, left, LOC });
  }

  if (catId === 'houses') {
    const STATUS = [['frei','Frei'],['reserviert','Reserviert'],['gemietet','Gemietet'],['verkauft','Verkauft']];
    const stOpts = (cur) => STATUS.map(([v, l]) => '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + l + '</option>').join('');
    let editId = null;
    const f = mk('Haus anlegen oder bearbeiten', 'Freie Häuser bekommen im Panel einen Kauf-Button. Änderungen erscheinen sofort in der Hausliste.',
      row('Name', input('hs-name', 'z. B. Villa am Hang', 'maxlength="80"')) +
      row('Adresse', input('hs-addr', 'optional', 'maxlength="120"')) +
      row('Preis', input('hs-price', 'z. B. 250.000 $', 'maxlength="40"')) +
      row('Status', '<select class="hs-status">' + stOpts('frei') + '</select>') +
      row('Inhaber (Text)', input('hs-owner', 'Ingame-Name, optional', 'maxlength="80"')) +
      row('Inhaber (Discord-ID)', input('hs-did', 'optional', 'inputmode="numeric" maxlength="22"')) +
      row('Notiz', input('hs-notes', 'optional', 'maxlength="300"')) +
      '<div class="action-row">' + btn('btn-primary hs-go', 'Haus hinzufügen') + btn('hs-cancel', 'Abbrechen', 'hidden') + '</div>');
    const list = listBox('Häuser verwalten', '');
    const field = (c) => f.querySelector('.' + c);
    const resetForm = () => {
      editId = null;
      ['hs-name','hs-addr','hs-price','hs-owner','hs-did','hs-notes'].forEach(c => field(c).value = '');
      field('hs-status').value = 'frei';
      field('hs-go').textContent = 'Haus hinzufügen';
      field('hs-cancel').hidden = true;
    };
    let cache = [];
    const render = () => {
      list.innerHTML = cache.length ? cache.map(h => listRow(
        '<b>' + escapeHtml(h.name) + '</b>' + (h.address ? ' · ' + escapeHtml(h.address) : '') + (h.price ? ' · ' + escapeHtml(h.price) : '') +
          (h.ownerDiscordId || h.owner ? ' · Inhaber: ' + escapeHtml(h.owner || h.ownerDiscordId) : ''),
        '<select class="hs-st" data-id="' + escapeHtml(h.id) + '" aria-label="Status">' + stOpts(h.status) + '</select>' +
          btn('hs-edit', 'Bearbeiten', 'data-id="' + escapeHtml(h.id) + '"') + btn('hs-del', 'Löschen', 'data-id="' + escapeHtml(h.id) + '"')
      )).join('') : empty('Noch keine Häuser angelegt.');
      list.querySelectorAll('.hs-st').forEach(sel => sel.onchange = () => act(() => API.patch(base + '/hausliste/' + sel.dataset.id, { status: sel.value }), 'Status gespeichert', load));
      list.querySelectorAll('.hs-del').forEach(b => b.onclick = () => {
        if (!confirm('Dieses Haus wirklich löschen?')) return;
        act(() => API.del(base + '/hausliste/' + b.dataset.id), 'Haus gelöscht', load);
      });
      list.querySelectorAll('.hs-edit').forEach(b => b.onclick = () => {
        const h = cache.find(x => String(x.id) === String(b.dataset.id)); if (!h) return;
        editId = h.id;
        field('hs-name').value = h.name || ''; field('hs-addr').value = h.address || ''; field('hs-price').value = h.price || '';
        field('hs-status').value = h.status || 'frei'; field('hs-owner').value = h.owner || ''; field('hs-did').value = h.ownerDiscordId || ''; field('hs-notes').value = h.notes || '';
        field('hs-go').textContent = 'Änderungen speichern'; field('hs-cancel').hidden = false;
        f.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    };
    const load = async () => {
      try { const r = await API.get(base + '/hausliste'); cache = (r && r.houses) || []; render(); }
      catch (e) { list.innerHTML = empty(escapeHtml(e.message)); }
    };
    field('hs-cancel').onclick = resetForm;
    field('hs-go').onclick = () => {
      const body = {
        name: field('hs-name').value.trim(), address: field('hs-addr').value.trim(), price: field('hs-price').value.trim(),
        status: field('hs-status').value, owner: field('hs-owner').value.trim(), notes: field('hs-notes').value.trim(),
        ownerDiscordId: field('hs-did').value.trim() || null
      };
      if (!body.name) { say('Bitte einen Namen eingeben'); return; }
      if (body.ownerDiscordId && !/^\d{15,22}$/.test(body.ownerDiscordId)) { say('Die Discord-ID ist ungültig'); return; }
      const wasEdit = !!editId;
      act(() => wasEdit ? API.patch(base + '/hausliste/' + editId, body) : API.post(base + '/hausliste', body), wasEdit ? 'Haus gespeichert' : 'Haus hinzugefügt', () => { resetForm(); load(); });
    };
    bindRefresh(list, load);
    load();
  }

  if (catId === 'icnames') {
    const f = mk('IC-Namen suchen und bearbeiten', 'Suche nach Name, Teil des Namens oder Discord-ID. Änderungen und Löschungen werden protokolliert.',
      '<div class="setting-row"><span>Suche</span><div class="mp-row">' + input('ic-q', 'Name, Teilname oder ID') + btn('ic-go', 'Suchen') + btn('ic-all', 'Alle zeigen') + '</div></div>' +
      '<div class="live-list ic-results">' + empty('Noch keine Suche.') + '</div>' +
      '<div class="action-row ic-pager" hidden>' + btn('ic-prev', 'Zurück') + '<span class="live-empty ic-pageinfo"></span>' + btn('ic-next', 'Weiter') + '</div>' +
      '<div class="setting-row"><span>Eintragen / ändern</span><div class="mp-row">' + input('ic-uid', 'Discord-ID', 'inputmode="numeric" maxlength="22"') + input('ic-newname', 'IC-Name', 'maxlength="32"') + btn('btn-primary ic-save', 'Speichern') + '</div></div>');
    const results = f.querySelector('.ic-results'), pager = f.querySelector('.ic-pager'), info = f.querySelector('.ic-pageinfo');
    let query = '', page = 0, pages = 1;
    const search = async (pg) => {
      page = Math.max(0, pg || 0);
      try {
        const r = await API.get(base + '/ic-names?q=' + encodeURIComponent(query) + '&page=' + page);
        pages = r.pages || 1; page = r.page || 0;
        const it = r.items || [];
        results.innerHTML = it.length ? it.map(x => listRow(
          '<b>' + escapeHtml(x.name) + '</b> · ' + (x.inGuild ? escapeHtml(x.displayName || x.tag || x.userId) : 'nicht mehr auf dem Server') + ' · ' + escapeHtml(x.userId) +
            (x.removeAt ? ' · wird in ' + left(x.removeAt) + ' gelöscht' : ''),
          btn('ic-edit', 'Ändern', 'data-id="' + escapeHtml(x.userId) + '" data-name="' + escapeHtml(x.name) + '"') + btn('ic-del', 'Entfernen', 'data-id="' + escapeHtml(x.userId) + '"')
        )).join('') : empty(r.total ? 'Keine Treffer auf dieser Seite.' : (query ? 'Kein IC-Name gefunden.' : 'Es sind noch keine IC-Namen eingetragen.'));
        pager.hidden = pages <= 1;
        info.textContent = 'Seite ' + (page + 1) + ' von ' + pages + ' · ' + r.total + ' Einträge';
        f.querySelector('.ic-prev').disabled = page <= 0; f.querySelector('.ic-next').disabled = page >= pages - 1;
        results.querySelectorAll('.ic-del').forEach(b => b.onclick = () => {
          if (!confirm('Diesen IC-Namen wirklich entfernen?')) return;
          act(() => API.del(base + '/ic-names/' + b.dataset.id), 'Entfernt', () => { search(page); loadJobs(); });
        });
        results.querySelectorAll('.ic-edit').forEach(b => b.onclick = () => { f.querySelector('.ic-uid').value = b.dataset.id; f.querySelector('.ic-newname').value = b.dataset.name; f.querySelector('.ic-newname').focus(); });
      } catch (e) { results.innerHTML = empty(escapeHtml(e.message)); }
    };
    const runSearch = () => { query = f.querySelector('.ic-q').value.trim(); search(0); };
    f.querySelector('.ic-go').onclick = runSearch;
    f.querySelector('.ic-q').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); runSearch(); } });
    f.querySelector('.ic-all').onclick = () => { f.querySelector('.ic-q').value = ''; query = ''; search(0); };
    f.querySelector('.ic-prev').onclick = () => search(page - 1);
    f.querySelector('.ic-next').onclick = () => search(page + 1);
    f.querySelector('.ic-save').onclick = () => {
      const uid = f.querySelector('.ic-uid').value.trim(), name = f.querySelector('.ic-newname').value.trim();
      if (!/^\d{15,22}$/.test(uid)) { say('Bitte eine gültige Discord-ID eintragen'); return; }
      if (!name) { say('Bitte einen IC-Namen eintragen'); return; }
      act(() => API.put(base + '/ic-names/' + uid, { name }), 'Gespeichert', () => { f.querySelector('.ic-uid').value = ''; f.querySelector('.ic-newname').value = ''; search(page); });
    };
    const jobs = listBox('Geplante Löschungen nach Teamkick', 'Diese Personen wurden aus dem Team gekickt. Ihr IC-Name wird zur angezeigten Zeit gelöscht – außer sie werden vorher wieder aufgenommen.');
    const loadJobs = async () => {
      try {
        const r = await API.get(base + '/ic-names/removals');
        const it = (r && r.items) || [];
        jobs.innerHTML = it.length ? it.map(x => listRow(
          '<b>' + escapeHtml(x.name) + '</b> · ' + escapeHtml(x.displayName || x.userId) + ' · wird in ' + left(x.dueAt) + ' gelöscht',
          btn('ic-cancel', 'Löschung abbrechen', 'data-id="' + escapeHtml(x.userId) + '"')
        )).join('') : empty('Keine geplanten Löschungen.');
        jobs.querySelectorAll('.ic-cancel').forEach(b => b.onclick = () => act(() => API.post(base + '/ic-names/removals/' + b.dataset.id + '/cancel', {}), 'Löschung abgebrochen', () => { loadJobs(); search(page); }));
      } catch (e) { jobs.innerHTML = empty(escapeHtml(e.message)); }
    };
    bindRefresh(jobs, loadJobs);
    loadJobs();
  }

  if (catId === 'teamsperre') {
    const f = mk('Teamsperre setzen', 'Das Mitglied kann sich nicht mehr bewerben.',
      picker() + row('Dauer', input('ts-dur', 'leer = dauerhaft, z. B. 7d, 2w')) + row('Grund', input('ts-reason', 'optional')) +
      '<div class="action-row">' + btn('btn-primary ts-go', 'Sperren') + '</div>');
    const getUser = wirePicker(f);
    const list = listBox('Aktuell gesperrt', '');
    const load = async () => {
      try {
        const r = await API.get(base + '/teamsperre');
        if (r && r.configured === false) { list.innerHTML = empty('Zuerst oben eine Teamsperre-Rolle wählen und speichern.'); return; }
        const it = (r && r.items) || [];
        list.innerHTML = it.length
          ? it.map(m => listRow(escapeHtml(m.name) + ' · ' + (m.expiresAt ? 'endet in ' + left(m.expiresAt) : 'dauerhaft'), btn('ts-un', 'Aufheben', 'data-id="' + escapeHtml(m.id) + '"'))).join('')
          : empty('Niemand gesperrt.');
        list.querySelectorAll('.ts-un').forEach(b => b.onclick = () => act(() => API.del(base + '/teamsperre/' + b.dataset.id), 'Sperre aufgehoben', load));
      } catch (e) { list.innerHTML = empty(escapeHtml(e.message)); }
    };
    f.querySelector('.ts-go').onclick = () => {
      const uid = getUser(); if (!uid) { say('Mitglied wählen'); return; }
      act(() => API.post(base + '/teamsperre', { userId: uid, duration: f.querySelector('.ts-dur').value.trim(), reason: f.querySelector('.ts-reason').value.trim() }), 'Gesperrt', load);
    };
    bindRefresh(list, load);
    load();
  }

  if (catId === 'testphase') {
    const f = mk('Testphase starten', 'Das Mitglied erhält die Testphase-Rolle, du bekommst Erinnerungen vor dem Ende.',
      picker() + row('Dauer in Tagen', input('tp-days', 'Standard aus den Einstellungen', 'type="number" min="1" max="120"')) +
      '<div class="action-row">' + btn('btn-primary tp-go', 'Starten') + '</div>');
    const getUser = wirePicker(f);
    const list = listBox('Aktive Testphasen', '');
    const load = async () => {
      try {
        const r = await API.get(base + '/testphases');
        const it = (r && r.items) || [];
        list.innerHTML = it.length ? it.map(x => listRow(
          escapeHtml(x.name) + ' · endet in ' + left(x.endsAt) + (x.extensions ? ' · ' + x.extensions + '× verlängert' : ''),
          btn('tp-r', 'Bestanden', 'data-id="' + x.id + '" data-r="passed"') + btn('tp-r', '+7 Tage', 'data-id="' + x.id + '" data-r="extended"') + btn('tp-r', 'Nicht bestanden', 'data-id="' + x.id + '" data-r="failed"')
        )).join('') : empty('Keine aktiven Testphasen.');
        list.querySelectorAll('.tp-r').forEach(b => b.onclick = () => act(() => API.post(base + '/testphases/' + b.dataset.id + '/resolve', { result: b.dataset.r }), 'Gespeichert', load));
      } catch (e) { list.innerHTML = empty(escapeHtml(e.message)); }
    };
    f.querySelector('.tp-go').onclick = () => {
      const uid = getUser(); if (!uid) { say('Mitglied wählen'); return; }
      const days = f.querySelector('.tp-days').value.trim();
      act(() => API.post(base + '/testphases', { userId: uid, days: days ? Number(days) : undefined }), 'Testphase gestartet', load);
    };
    bindRefresh(list, load);
    load();
  }

  if (catId === 'temprollen') {
    const f = mk('Temp-Rolle vergeben', 'Die Rolle wird nach Ablauf automatisch entfernt.',
      picker() + row('Rolle', '<select class="tr-role">' + roleOptions('') + '</select>') +
      row('Dauer', input('tr-dur', 'z. B. 30m, 12h, 7d, 2w')) + row('Grund', input('tr-reason', 'optional')) +
      '<div class="action-row">' + btn('btn-primary tr-go', 'Vergeben') + '</div>');
    const getUser = wirePicker(f);
    const list = listBox('Aktive Temp-Rollen', '');
    const load = async () => {
      try {
        const r = await API.get(base + '/temp-roles');
        const it = (r && r.items) || [];
        list.innerHTML = it.length
          ? it.map(x => listRow(escapeHtml(x.name) + ' · @ ' + escapeHtml(x.roleName) + ' · endet in ' + left(x.expiresAt), btn('tr-rm', 'Entfernen', 'data-id="' + x.id + '"'))).join('')
          : empty('Keine aktiven Temp-Rollen.');
        list.querySelectorAll('.tr-rm').forEach(b => b.onclick = () => act(() => API.del(base + '/temp-roles/' + b.dataset.id), 'Entfernt', load));
      } catch (e) { list.innerHTML = empty(escapeHtml(e.message)); }
    };
    f.querySelector('.tr-go').onclick = () => {
      const uid = getUser(), roleId = f.querySelector('.tr-role').value, dur = f.querySelector('.tr-dur').value.trim();
      if (!uid) { say('Mitglied wählen'); return; }
      if (!roleId) { say('Rolle wählen'); return; }
      if (!dur) { say('Dauer angeben'); return; }
      act(() => API.post(base + '/temp-roles', { userId: uid, roleId, duration: dur, reason: f.querySelector('.tr-reason').value.trim() }), 'Vergeben', load);
    };
    bindRefresh(list, load);
    load();
  }

  if (catId === 'logview') {
    const MOD_NAMES = { moderation: 'Moderation', tickets: 'Tickets', team: 'Team', security: 'Security', applications: 'Bewerbungen', autoMod: 'AutoMod', system: 'System', warteraum: 'Warteraum', admincall: 'Admin Call', ausweis: 'Ausweis', factions: 'Fraktionen', xp: 'XP', duty: 'Duty', abmelden: 'Abmeldung' };
    const modName = (m) => MOD_NAMES[m] || String(m || 'system');
    const lv = state._logview = state._logview || { tab: 'all', q: '' };
    const box = mk('Log-Verlauf', 'Alle protokollierten Aktionen dieses Servers, neueste zuerst. Der Reiter „Fehler“ zeigt Fehler, die der Bot für diesen Server abgefangen hat.',
      '<div class="lv-bar"><div class="seg lv-tabs" role="group" aria-label="Filter"></div><input class="lv-q" type="search" placeholder="Suchen" value="' + escapeHtml(lv.q) + '" aria-label="Suchen"></div><div class="live-list lv-list">' + empty('Lade …') + '</div>', true);
    const tabs = box.querySelector('.lv-tabs'), list = box.querySelector('.lv-list'), q = box.querySelector('.lv-q');
    const when = (t) => { const d = new Date(t); return d.toLocaleDateString(LOC(), { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }); };
    const who = (names, id) => id ? escapeHtml((names && names[id]) || ('ID ' + id)) : '';
    let meta = { modules: [], errorCount: 0 };
    const drawTabs = () => {
      const t = [['all', 'Alle']].concat(meta.modules.slice(0, 6).map(m => [m.module, modName(m.module)])).concat([['errors', 'Fehler' + (meta.errorCount ? ' (' + meta.errorCount + ')' : '')]]);
      tabs.innerHTML = t.map(([id, label]) => '<button type="button" class="seg-btn' + (lv.tab === id ? ' on' : '') + '" data-tab="' + escapeHtml(id) + '" aria-pressed="' + (lv.tab === id) + '">' + escapeHtml(label) + '</button>').join('');
      tabs.querySelectorAll('.seg-btn').forEach(b => { b.onclick = () => { lv.tab = b.dataset.tab; load(); }; });
    };
    const load = async () => {
      const qs = '?limit=100' + (lv.q ? '&q=' + encodeURIComponent(lv.q) : '');
      try {
        if (lv.tab === 'errors') {
          const r = await API.get(base + '/logs/errors' + qs);
          const it = (r && r.errors) || [];
          meta.errorCount = (r && r.total) || 0;
          list.innerHTML = (it.length ? it.map(e => listRow(
            '<span class="chip" data-tone="' + (e.level === 'warn' ? 'warn' : 'bad') + '">' + (e.level === 'warn' ? 'Warnung' : 'Fehler') + '</span> <b>' + escapeHtml(e.source) + '</b>' + (e.count > 1 ? ' <span class="lv-n">×' + e.count + '</span>' : '') + '<br>' + escapeHtml(e.message) + '<br><small class="lv-time">' + when(e.last_at || e.created_at) + '</small>', '')).join('')
            : empty(lv.q ? 'Keine Treffer.' : 'Keine Fehler protokolliert.')) +
            (it.length && !lv.q ? '<div class="action-row">' + btn('lv-clear', 'Fehler leeren') + '</div>' : '');
          const c = list.querySelector('.lv-clear');
          if (c) c.onclick = () => act(() => API.del(base + '/logs/errors'), 'Fehler geleert', load);
        } else {
          const r = await API.get(base + '/logs' + qs + (lv.tab !== 'all' ? '&module=' + encodeURIComponent(lv.tab) : ''));
          const it = (r && r.logs) || [];
          meta = { modules: (r && r.modules) || [], errorCount: (r && r.errorCount) || 0 };
          list.innerHTML = it.length ? it.map(l => listRow(
            '<b>' + escapeHtml(modName(l.module)) + '</b> · ' + escapeHtml(String(l.action || '').replace(/_/g, ' ')) +
            (l.actor_id ? ' · von ' + who(r.names, l.actor_id) : '') + (l.target_id ? ' · für ' + who(r.names, l.target_id) : '') +
            (l.reason ? '<br>' + escapeHtml(String(l.reason).slice(0, 300)) : '') + '<br><small class="lv-time">' + when(l.created_at) + '</small>', '')).join('')
            : empty(lv.q || lv.tab !== 'all' ? 'Keine Treffer.' : 'Noch keine Einträge.');
        }
        drawTabs();
      } catch (e) { list.innerHTML = empty(escapeHtml(e.message)); }
    };
    let timer = null;
    q.oninput = () => { clearTimeout(timer); timer = setTimeout(() => { lv.q = q.value.trim(); load(); }, 300); };
    bindRefresh(list, load);
    drawTabs();
    load();
  }

  if (catId === 'giveaway') {
    const f = mk('Giveaway starten', '',
      row('Preis', input('gw-prize', 'z. B. Nitro')) + row('Gewinner', input('gw-win', '1', 'type="number" min="1" max="20" value="1"')) +
      row('Dauer', input('gw-dur', 'z. B. 1h, 1d', 'value="1h"')) +
      row('Kanal', '<select class="gw-ch">' + channelOptions(getSetting('giveawayChannelId', ''), 'text') + '</select>') +
      '<div class="action-row">' + btn('btn-primary gw-go', 'Starten') + '</div>');
    const list = listBox('Giveaways', '');
    const load = async () => {
      try {
        const r = await API.get(base + '/giveaways');
        const it = (r && r.giveaways) || [];
        list.innerHTML = it.length ? it.slice(0, 15).map(g => g.status === 'active'
          ? listRow(escapeHtml(g.prize) + ' · endet in ' + left(g.ends_at) + ' · ' + (g.entries || []).length + ' Teilnehmer', btn('gw-end', 'Beenden', 'data-id="' + escapeHtml(g.id) + '"'))
          : listRow(escapeHtml(g.prize) + ' · beendet · ' + (g.winner_ids || []).length + ' Gewinner', btn('gw-re', 'Neu auslosen', 'data-id="' + escapeHtml(g.id) + '"'))
        ).join('') : empty('Noch keine Giveaways.');
        list.querySelectorAll('.gw-end').forEach(b => b.onclick = () => act(() => API.post(base + '/giveaways/' + b.dataset.id + '/end'), 'Beendet', load));
        list.querySelectorAll('.gw-re').forEach(b => b.onclick = () => act(() => API.post(base + '/giveaways/' + b.dataset.id + '/reroll'), 'Neu ausgelost', load));
      } catch (e) { list.innerHTML = empty(escapeHtml(e.message)); }
    };
    f.querySelector('.gw-go').onclick = () => {
      const prize = f.querySelector('.gw-prize').value.trim(), channelId = f.querySelector('.gw-ch').value;
      if (!prize) { say('Preis angeben'); return; }
      if (!channelId) { say('Kanal wählen'); return; }
      act(() => API.post(base + '/giveaways/start', { prize, winners: f.querySelector('.gw-win').value, duration: f.querySelector('.gw-dur').value.trim(), channelId }), 'Giveaway gestartet', load);
    };
    bindRefresh(list, load);
    load();
  }
}

/* ---------- Verbindungsstatus Website ↔ Bot ---------- */
async function refreshStatus(){
  const pill = $('statusPill');
  if (pill && pill.dataset.state === 'idle') { const t = $('statusText'); if (t) t.textContent = 'Prüfe …'; }
  let health = null, sys = null, err = '';
  try { health = await API.ping(); } catch(e){ err = (e && e.message) || 'nicht erreichbar'; }
  if (health && state.guildId && API.getToken && API.getToken()) {
    try { sys = await API.systemStatus(state.guildId); } catch(e){ /* Rechte/Server fehlen – nur Basisstatus zeigen */ }
    if (!sys || !Array.isArray(sys.system) || !sys.ai) sys = null;
  }
  state._health = health; state._sys = sys; state._statusErr = err;
  paintStatus();
  if (state.currentCat === 'home') { try { paintHome(); } catch (_) {} }
}
function statusIssues(){
  const sys = state._sys;
  return sys ? sys.system.filter(x=>!x.ok).concat(sys.ai && !sys.ai.ok ? [{ ok: false, text: 'KI: ' + sys.ai.text }] : []) : [];
}
function paintStatus(){
  const pill = $('statusPill'), txt = $('statusText'), pop = $('statusPop');
  if (!pill || !txt) return;
  const health = state._health, sys = state._sys, issues = statusIssues();
  let mode, label;
  if (!health) { mode = 'bad'; label = 'Bot nicht erreichbar'; }
  else if (health.bot === false) { mode = 'bad'; label = 'Bot offline'; }
  else if (issues.length) { mode = 'warn'; label = issues.length === 1 ? '1 Hinweis' : issues.length + ' Hinweise'; }
  else { mode = 'ok'; label = 'Bot online'; }
  pill.dataset.state = mode; txt.textContent = label;
  if (!pop) return;
  let html = '<h3>' + (mode === 'ok' ? 'Alles in Ordnung' : mode === 'warn' ? 'Das solltest du prüfen' : 'Verbindung gestört') + '</h3><ul class="status-list">';
  if (!health) html += '<li class="bad">' + escapeHtml(state._statusErr || 'Der Bot antwortet nicht.') + '</li>';
  else {
    html += '<li>' + (health.bot === false ? 'API erreichbar, Bot offline' : 'Bot online, ' + (health.guilds || 0) + ' Server') + '</li>';
    if (sys) {
      html += sys.system.map(x => '<li class="' + (x.ok ? '' : 'bad') + '">' + escapeHtml(x.text) + '</li>').join('');
      html += '<li class="' + (sys.ai.ok ? '' : 'bad') + '">KI: ' + escapeHtml(sys.ai.text) + '</li>';
    } else if (!state.guildId) html += '<li class="warn">Wähle einen Server, um die Systemprüfung zu sehen.</li>';
  }
  html += '</ul><button type="button" class="btn btn-sm" id="statusRecheck">' + ICON.refresh + '<span> Erneut prüfen</span></button>';
  pop.innerHTML = html;
  const rb = $('statusRecheck');
  if (rb) rb.onclick = async () => { rb.classList.add('is-spinning'); try { await refreshStatus(); } finally { const x = $('statusRecheck'); if (x) x.classList.remove('is-spinning'); } };
}

/* ---------- Übersicht (Startseite) ---------- */
/* ---------- Startseite, Statistiken, Staffora Team: nur echte Daten, bei Fehlern ein klarer Leerzustand ---------- */
const fmtNum = (n) => Number(n).toLocaleString(LOC());
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const ACTION_LABEL = {
  ticket_open: 'Ticket geöffnet', ticket_close: 'Ticket geschlossen', ticket_claim: 'Ticket übernommen',
  warn: 'Verwarnung', create_warn: 'Verwarnung', kick: 'Kick', create_kick: 'Kick', ban: 'Bann', create_ban: 'Bann',
  unban: 'Entbannung', softban: 'Softban', timeout: 'Timeout', uprank: 'Uprank', downrank: 'Downrank', suspend: 'Suspendierung',
  admin_call: 'Admin Call', module_toggle: 'Modul geändert', settings_update: 'Einstellungen geändert'
};
const MODULE_LABEL = {
  tickets: 'Tickets', moderation: 'Moderation', team: 'Team', warteraum: 'Warteraum', admincall: 'Admin Call', feedback: 'Feedback',
  security: 'Security', xp: 'XP', system: 'System', dashboard: 'Dashboard', bewerbungen: 'Bewerbungen', staffPortal: 'Staffora Team'
};
function actionLabel(a){ const s = String(a || ''); return ACTION_LABEL[s] || (s ? s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()) : 'Aktion'); }
function moduleLabel(m){ const s = String(m || ''); return MODULE_LABEL[s] || (s ? s.replace(/^\w/, (c) => c.toUpperCase()) : 'System'); }
function timeAgo(ts){
  const d = Date.now() - Number(ts || 0);
  if (!ts || d < 0) return '';
  const min = Math.floor(d / 60000);
  if (min < 1) return 'gerade eben';
  if (min < 60) return 'vor ' + min + ' Min.';
  const h = Math.floor(min / 60);
  if (h < 24) return 'vor ' + h + ' Std.';
  const days = Math.floor(h / 24);
  if (days < 8) return 'vor ' + days + (days === 1 ? ' Tag' : ' Tagen');
  return new Date(ts).toLocaleDateString(LOC());
}
function fmtDate(ts){ return ts ? new Date(ts).toLocaleString(LOC(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'; }
function dayShort(key, many){
  const d = new Date(key + 'T12:00:00');
  return many ? String(d.getDate()) : d.toLocaleDateString(LOC(), { weekday: 'short' }).replace('.', '');
}
function shortId(id){ const s = String(id || ''); return s.length > 6 ? '…' + s.slice(-4) : s; }

/** Zahl von 0 bis zum Wert zählen lassen (nicht bei „Bewegung reduzieren“) */
function countTo(el, to){
  if (!el) return;
  const target = Number(to);
  if (!Number.isFinite(target)) { el.textContent = '—'; return; }
  if (REDUCED || target < 2) { el.textContent = fmtNum(target); return; }
  const t0 = performance.now(), dur = 650;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmtNum(Math.round(target * e));
    if (p < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function paintCounts(root){ (root || document).querySelectorAll('[data-count]').forEach((el) => { countTo(el, el.getAttribute('data-count')); }); }

/** Balkendiagramm aus echten Tageswerten. keys: [{key, cls, label}] */
function barChart(series, keys, ariaLabel){
  if (!series || !series.length) return '';
  const max = Math.max(1, ...series.map((s) => Math.max(...keys.map((k) => s[k.key] || 0))));
  const many = series.length > 10;
  const cols = series.map((s, i) => {
    const bars = keys.map((k) => { const v = s[k.key] || 0; return '<i class="bar ' + k.cls + (v ? '' : ' is-zero') + '" style="--h:' + Math.round(v / max * 100) + '%;--i:' + i + '" title="' + escapeHtml(k.label + ': ' + v) + '"></i>'; }).join('');
    return '<div class="bar-col" title="' + escapeHtml(new Date(s.day + 'T12:00:00').toLocaleDateString(LOC())) + '">' + '<div class="bar-stack">' + bars + '</div><span>' + escapeHtml(dayShort(s.day, many)) + '</span></div>';
  }).join('');
  return '<div class="bar-chart" role="img" aria-label="' + escapeHtml(ariaLabel || 'Diagramm') + '" style="--n:' + series.length + '"><span class="bar-max">' + max + '</span>' + cols + '</div>';
}
function legend(keys){ return '<div class="legend">' + keys.map((k) => '<span><i class="dot ' + k.cls + '"></i>' + escapeHtml(k.label) + '</span>').join('') + '</div>'; }
function emptyNote(text){ return '<p class="empty-note">' + escapeHtml(text) + '</p>'; }
function donut(pct, label){
  const p = Math.max(0, Math.min(100, pct));
  return '<div class="donut" role="img" aria-label="' + escapeHtml(label) + '"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="donut-bg" cx="18" cy="18" r="15.9155"/><circle class="donut-fg" cx="18" cy="18" r="15.9155" stroke-dasharray="' + p.toFixed(1) + ' ' + (100 - p).toFixed(1) + '"/></svg><b>' + Math.round(p) + '%</b></div>';
}

function wireHome(catId){
  if (catId === 'stats') return wireStats();
  if (catId === 'staffteam') return wireStaffTeam();
  if (catId !== 'home') return;
  const panel = $('settingsPanel'); if (!panel) return;
  const grid = panel.querySelector('.settings-grid'); if (!grid) return;
  grid.innerHTML =
    '<section class="hero-card" id="homeHero"></section>' +
    '<div class="stat-grid" id="homeTiles"></div>' +
    '<div class="home-cols">' +
      '<article class="settings-card glass" id="homeTickets"></article>' +
      '<article class="settings-card glass" id="homeServer"></article>' +
    '</div>' +
    '<div class="home-cols home-cols-b">' +
      '<article class="settings-card glass" id="homeActivity"></article>' +
      '<article class="settings-card glass" id="homeTools"></article>' +
    '</div>' +
    '<h2 class="section-title">Module</h2><div class="home-cats" id="homeCats"></div>';
  paintHome();
  loadHomeData(false);
}

async function loadHomeData(force){
  if (!state.guildId || !API) { paintHome(); return; }
  const gid = state.guildId, cur = state._home;
  if (!force && cur && cur.guildId === gid && !cur.loading && Date.now() - cur.at < 45000) { paintHome(); return; }
  state._home = { guildId: gid, at: Date.now(), loading: true, stats: null, overview: null };
  paintHome();
  const [st, ov] = await Promise.allSettled([
    API.get('/api/guilds/' + gid + '/stats'),
    API.get('/api/guilds/' + gid + '/overview?days=7&limit=8')
  ]);
  if (!state._home || state._home.guildId !== gid) return;
  state._home.loading = false; state._home.at = Date.now();
  state._home.stats = st.status === 'fulfilled' && st.value && !st.value.error ? st.value : null;
  state._home.overview = ov.status === 'fulfilled' && ov.value && !ov.value.error ? ov.value : null;
  if (state.currentCat === 'home') paintHome();
}

function paintHome(){
  const hero = $('homeHero'); if (!hero) return;
  const h = state._health, issues = statusIssues();
  const g = (state.guilds || []).find(x => String(x.id) === String(state.guildId));
  const d = state._home && state._home.guildId === state.guildId ? state._home : null;
  const stats = d && d.stats, ov = d && d.overview, loading = !!(d && d.loading);
  const u = state.user || {};
  const uname = u.global_name || u.username || (state.me && state.me.username) || '';
  const mods = Object.entries(CAT_MODULE).filter(([id]) => C.some(c => c[0] === id));
  const seen = new Set(), list = [];
  mods.forEach(([id, key]) => { if (seen.has(key)) return; seen.add(key); list.push([id, key]); });
  const on = list.filter(([, key]) => (state.modules || {})[key] !== false).length;

  // Willkommen + Server + Bot-Status
  const down = !h || h.bot === false;
  const mode = down ? 'bad' : issues.length ? 'warn' : 'ok';
  const title = mode === 'ok' ? 'Alles in Ordnung' : mode === 'warn' ? (issues.length === 1 ? '1 Hinweis offen' : issues.length + ' Hinweise offen') : (!h ? 'Bot nicht erreichbar' : 'Bot offline');
  const sub = mode === 'warn' ? issues.map(x => x.text).slice(0, 1).join('') + (issues.length > 1 ? ' (und ' + (issues.length - 1) + ' weitere)' : '') : mode === 'bad' ? (state._statusErr || '') : (state._sys ? 'Rechte und Kanäle sind geprüft.' : 'Der Bot ist online.');
  const icon = consentImg((g && g.icon) || (stats && stats.icon) || '');
  const sname = (g && g.name) || (stats && stats.name) || 'Dein Server';
  hero.innerHTML =
    '<div class="hero-id"><span class="server-icon server-icon-lg">' + (icon ? '<img src="' + escapeHtml(icon) + '" alt="">' : escapeHtml(sname.charAt(0).toUpperCase())) + '</span>' +
    '<div class="hero-text"><h2>' + (uname ? 'Willkommen, ' + escapeHtml(uname) : 'Willkommen') + '</h2><p>' + escapeHtml(sname) + (stats && stats.createdAt ? ' · gegründet ' + new Date(stats.createdAt).toLocaleDateString(LOC(), { month: 'long', year: 'numeric' }) : '') + '</p></div></div>' +
    '<div class="hero-status" data-state="' + mode + '"><span class="hs-dot"></span><div><b>' + escapeHtml(title) + '</b>' + (sub ? '<small>' + escapeHtml(sub) + '</small>' : '') + '</div>' +
    '<button type="button" class="icon-btn" id="homeRecheck" title="Erneut prüfen" aria-label="Erneut prüfen">' + ICON.refresh + '</button></div>';
  const rc = $('homeRecheck');
  if (rc) rc.onclick = async () => { rc.classList.add('is-spinning'); try { await Promise.all([refreshStatus(), loadHomeData(true)]); } finally { const x = $('homeRecheck'); if (x) x.classList.remove('is-spinning'); } };

  // Kennzahlen
  const val = (v) => (v == null ? '—' : '<span data-count="' + v + '">' + fmtNum(v) + '</span>');
  const stat = (label, value, subText, st, dataState) =>
    '<div class="stat-card glass' + (loading && value == null ? ' is-loading' : '') + '" data-state="' + (dataState || '') + '"><span class="sc-label">' + escapeHtml(label) + '</span><span class="sc-value">' + value + '</span><span class="sc-sub">' + escapeHtml(subText || '') + '</span></div>';
  const tiles = $('homeTiles');
  if (tiles) {
    const sig = JSON.stringify([stats && stats.members, stats && stats.channels, ov && ov.tickets, on, list.length, issues.length, loading]);
    if (tiles.dataset.sig !== sig) {
      tiles.dataset.sig = sig;
      tiles.innerHTML =
        stat('Mitglieder', val(stats ? stats.members : null), stats ? fmtNum(stats.humans) + ' Menschen · ' + fmtNum(stats.bots) + ' Bots' : (loading ? 'Lädt …' : 'Nicht verfügbar')) +
        stat('Kanäle', val(stats ? stats.channels : null), stats ? fmtNum(stats.textChannels) + ' Text · ' + fmtNum(stats.voiceChannels) + ' Sprache' : (loading ? 'Lädt …' : 'Nicht verfügbar')) +
        stat('Offene Tickets', val(ov ? ov.tickets.open : null), ov ? fmtNum(ov.tickets.opened) + ' neu · ' + fmtNum(ov.tickets.closed) + ' geschlossen (7 Tage)' : (loading ? 'Lädt …' : 'Nicht verfügbar')) +
        stat('Module aktiv', '<span data-count="' + on + '">' + on + '</span><small> / ' + list.length + '</small>', issues.length ? issues.length + (issues.length === 1 ? ' Hinweis' : ' Hinweise') : 'Keine Hinweise', null, issues.length ? 'warn' : '');
      paintCounts(tiles);
    }
  }

  // Tickets der letzten 7 Tage
  const tk = $('homeTickets');
  if (tk) {
    const keys = [{ key: 'opened', cls: 'a', label: 'Geöffnet' }, { key: 'closed', cls: 'b', label: 'Geschlossen' }];
    const sig = JSON.stringify([ov && ov.series, loading]);
    if (tk.dataset.sig !== sig) {
      tk.dataset.sig = sig;
      const any = ov && ov.series.some(s => s.opened || s.closed);
      tk.innerHTML = '<div class="card-head"><div><h3>Tickets der letzten 7 Tage</h3></div>' + (ov ? legend(keys) : '') + '</div><div class="card-body">' +
        (ov ? (any ? barChart(ov.series, keys, 'Geöffnete und geschlossene Tickets pro Tag, letzte 7 Tage') : barChart(ov.series, keys, 'Keine Tickets in den letzten 7 Tagen') + emptyNote('Keine Tickets in den letzten 7 Tagen.'))
          : emptyNote(loading ? 'Lädt …' : 'Die Ticket-Zahlen sind gerade nicht verfügbar.')) + '</div>';
    }
  }

  // Server-Infos mit Mitglieder-Verteilung
  const sv = $('homeServer');
  if (sv) {
    const sig = JSON.stringify([stats, loading]);
    if (sv.dataset.sig !== sig) {
      sv.dataset.sig = sig;
      if (stats) {
        const humansPct = stats.members ? stats.humans / stats.members * 100 : 0;
        sv.innerHTML = '<div class="card-head"><div><h3>Mitglieder</h3></div></div><div class="card-body">' +
          '<div class="member-split">' + donut(humansPct, Math.round(humansPct) + ' Prozent Menschen, Rest Bots') +
          '<ul class="kv"><li><span>Menschen</span><b>' + fmtNum(stats.humans) + '</b></li><li><span>Bots</span><b>' + fmtNum(stats.bots) + '</b></li></ul></div>' +
          '<ul class="kv kv-rows"><li><span>Rollen</span><b>' + fmtNum(stats.roles) + '</b></li><li><span>Boosts</span><b>' + fmtNum(stats.boosts) + (stats.boostTier ? ' · Stufe ' + stats.boostTier : '') + '</b></li></ul></div>';
      } else {
        sv.innerHTML = '<div class="card-head"><div><h3>Mitglieder</h3></div></div><div class="card-body">' + emptyNote(loading ? 'Lädt …' : 'Die Server-Zahlen sind gerade nicht verfügbar.') + '</div>';
      }
    }
  }

  // Letzte Aktivitäten
  const ac = $('homeActivity');
  if (ac) {
    const sig = JSON.stringify([ov && ov.activity, loading]);
    if (ac.dataset.sig !== sig) {
      ac.dataset.sig = sig;
      let body;
      if (!ov) body = emptyNote(loading ? 'Lädt …' : 'Die Aktivitäten sind gerade nicht verfügbar.');
      else if (!ov.activity.length) body = emptyNote('Noch keine Aktivität auf diesem Server.');
      else body = '<ul class="activity">' + ov.activity.map(a =>
        '<li><span class="act-dot" data-mod="' + escapeHtml(a.module) + '"></span><div><b>' + escapeHtml(actionLabel(a.action)) + '</b><small>' + escapeHtml(moduleLabel(a.module)) + (a.actorId ? ' · von ' + escapeHtml(shortId(a.actorId)) : '') + (a.reason ? ' · ' + escapeHtml(a.reason) : '') + '</small></div><time datetime="' + new Date(a.at).toISOString() + '" title="' + escapeHtml(fmtDate(a.at)) + '">' + escapeHtml(timeAgo(a.at)) + '</time></li>').join('') + '</ul>';
      ac.innerHTML = '<div class="card-head"><div><h3>Letzte Aktivitäten</h3></div></div><div class="card-body">' + body + '</div>';
    }
  }

  // Hauptkategorien mit Modul-Schaltern
  const catsEl = $('homeCats');
  if (catsEl) {
    const sig = JSON.stringify(state.modules || {});
    if (catsEl.dataset.sig !== sig) {
      catsEl.dataset.sig = sig;
      catsEl.innerHTML = GROUPS.filter(([, ids]) => ids.some(id => CAT_MODULE[id])).map(([gname, ids]) => {
        const rows = ids.map(id => {
          const c = C.find(x => x[0] === id); if (!c) return '';
          const key = CAT_MODULE[id];
          const isOn = key ? (state.modules || {})[key] !== false : true;
          const sw = key ? '<button type="button" class="toggle' + (isOn ? ' on' : '') + '" data-mod="' + escapeHtml(key) + '" role="switch" aria-checked="' + isOn + '" aria-label="' + escapeHtml(c[1]) + ' ein- oder ausschalten"><i></i></button>' : '';
          return '<div class="cat-row' + (isOn ? '' : ' is-off') + '" data-go="' + id + '" role="button" tabindex="0"><span class="cr-name">' + escapeHtml(c[1]) + '</span>' + sw + '<span class="cr-go" aria-hidden="true"></span></div>';
        }).join('');
        return '<article class="settings-card glass home-cat"><div class="card-head"><div><h3>' + escapeHtml(gname) + '</h3></div></div><div class="card-body">' + rows + '</div></article>';
      }).join('');
      catsEl.querySelectorAll('.toggle[data-mod]').forEach(t => {
        t.onclick = async (ev) => {
          ev.stopPropagation();
          t.disabled = true;
          const key = t.dataset.mod, now = !t.classList.contains('on');
          await setModule(key, now);
          catsEl.dataset.sig = '';
          paintHome();
        };
      });
      catsEl.querySelectorAll('.cat-row').forEach(r => {
        r.onclick = () => navGo(r.dataset.go);
        r.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); navGo(r.dataset.go); } };
      });
    }
  }

  const tools = $('homeTools');
  if (tools && !tools.dataset.ready) {
    tools.dataset.ready = '1';
    tools.innerHTML = '<div class="card-head"><div><h3>Werkzeuge</h3></div></div><div class="card-body"><div class="quick-actions">' +
      '<button type="button" class="btn" id="homeCheck">Systemcheck</button>' +
      '<button type="button" class="btn" id="homeLogs">Log-Kanäle anlegen</button>' +
      '<button type="button" class="btn" id="homeDiscord">Kanäle und Rollen laden</button>' +
      '</div><div class="check-out" id="homeCheckOut" hidden></div></div>';
    const dd = $('homeDiscord'); if (dd) dd.onclick = async () => { dd.classList.add('is-spinning'); try { await refreshDiscordData(); toast('Kanäle und Rollen geladen'); } finally { dd.classList.remove('is-spinning'); } };
    const out = $('homeCheckOut');
    const showOut = (txt) => { if (out) { out.hidden = false; out.textContent = txt; } };
    const chk = $('homeCheck');
    if (chk) chk.onclick = async () => {
      if (!state.guildId) { toast('Wähle zuerst einen Server'); return; }
      chk.classList.add('is-spinning');
      try { const r = await API.post('/api/guilds/' + state.guildId + '/system-check', {}); showOut(String(r.text || 'Keine Daten').replace(/\*\*/g, '').replace(/`/g, '')); toast(r.bad ? r.bad + ' Punkt(e) prüfen' : 'Alles in Ordnung'); }
      catch (e) { showOut(e.message || 'Systemcheck fehlgeschlagen'); }
      finally { chk.classList.remove('is-spinning'); }
    };
    const lg = $('homeLogs');
    if (lg) lg.onclick = async () => {
      if (!state.guildId) { toast('Wähle zuerst einen Server'); return; }
      if (!window.confirm('Private Log-Kanäle (nur Team und Bot) anlegen und eintragen?')) return;
      lg.classList.add('is-spinning');
      try { const r = await API.post('/api/guilds/' + state.guildId + '/log-channels', {}); showOut(r.note || ((r.created || []).length ? 'Angelegt: ' + r.created.map(c => '#' + c.name).join(', ') : 'Alle Log-Kanäle sind schon eingetragen.')); toast('Log-Kanäle geprüft'); }
      catch (e) { showOut(e.message || 'Anlegen fehlgeschlagen'); }
      finally { lg.classList.remove('is-spinning'); }
    };
  }
}

/* ---------- Statistiken ---------- */
function wireStats(){
  const panel = $('settingsPanel'); if (!panel) return;
  const grid = panel.querySelector('.settings-grid'); if (!grid) return;
  if (!state.guildId) { grid.innerHTML = '<article class="settings-card glass"><div class="card-body">' + emptyNote('Wähle zuerst einen Server.') + '</div></article>'; return; }
  const days = state._statsDays || 7;
  grid.innerHTML =
    '<div class="seg" role="group" aria-label="Zeitraum">' + [7, 14, 30].map(n => '<button type="button" class="seg-btn' + (n === days ? ' on' : '') + '" data-days="' + n + '" aria-pressed="' + (n === days) + '">' + n + ' Tage</button>').join('') + '</div>' +
    '<div class="stat-grid" id="stTiles"></div>' +
    '<div class="home-cols">' +
      '<article class="settings-card glass" id="stTickets"></article>' +
      '<article class="settings-card glass" id="stActions"></article>' +
    '</div>' +
    '<div class="home-cols">' +
      '<article class="settings-card glass" id="stTeam"></article>' +
      '<article class="settings-card glass" id="stHours"></article>' +
    '</div>';
  panel.querySelectorAll('.seg-btn').forEach(b => { b.onclick = () => { state._statsDays = parseInt(b.dataset.days, 10) || 7; wireStats(); }; });
  const gid = state.guildId;
  const loadingCard = (id, title) => { const el = $(id); if (el) el.innerHTML = '<div class="card-head"><div><h3>' + title + '</h3></div></div><div class="card-body">' + emptyNote('Lädt …') + '</div>'; };
  loadingCard('stTickets', 'Tickets'); loadingCard('stActions', 'Aktionen pro Tag'); loadingCard('stTeam', 'Team-Aktivität'); loadingCard('stHours', 'Support-Zeiten');
  const stillHere = () => state.currentCat === 'stats' && state.guildId === gid && (state._statsDays || 7) === days;
  const fail = (id, title, text) => { const el = $(id); if (el) el.innerHTML = '<div class="card-head"><div><h3>' + title + '</h3></div></div><div class="card-body">' + emptyNote(text) + '</div>'; };

  API.get('/api/guilds/' + gid + '/stats').then(s => {
    if (!stillHere()) return;
    const tl = $('stTiles'); if (!tl) return;
    const t = (label, v, sub) => '<div class="stat-card glass"><span class="sc-label">' + label + '</span><span class="sc-value"><span data-count="' + v + '">' + fmtNum(v) + '</span></span><span class="sc-sub">' + escapeHtml(sub || '') + '</span></div>';
    tl.innerHTML = t('Mitglieder', s.members, fmtNum(s.humans) + ' Menschen · ' + fmtNum(s.bots) + ' Bots') + t('Kanäle', s.channels, fmtNum(s.textChannels) + ' Text · ' + fmtNum(s.voiceChannels) + ' Sprache') + t('Rollen', s.roles, 'auf dem Server') + t('Boosts', s.boosts, s.boostTier ? 'Stufe ' + s.boostTier : 'Keine Stufe');
    paintCounts(tl);
  }).catch(() => { const tl = $('stTiles'); if (tl) tl.innerHTML = ''; });

  API.get('/api/guilds/' + gid + '/overview?days=' + days + '&limit=1').then(o => {
    if (!stillHere()) return;
    const keys = [{ key: 'opened', cls: 'a', label: 'Geöffnet' }, { key: 'closed', cls: 'b', label: 'Geschlossen' }];
    const any = o.series.some(s => s.opened || s.closed);
    const el = $('stTickets');
    if (el) el.innerHTML = '<div class="card-head"><div><h3>Tickets</h3><span class="card-meta">' + fmtNum(o.tickets.opened) + ' geöffnet · ' + fmtNum(o.tickets.closed) + ' geschlossen · ' + fmtNum(o.tickets.open) + ' offen</span></div>' + legend(keys) + '</div><div class="card-body">' + barChart(o.series, keys, 'Tickets pro Tag, letzte ' + days + ' Tage') + (any ? '' : emptyNote('Keine Tickets in diesem Zeitraum.')) + '</div>';
    const ak = [{ key: 'actions', cls: 'a', label: 'Aktionen' }];
    const total = o.series.reduce((n, s) => n + s.actions, 0);
    const el2 = $('stActions');
    if (el2) el2.innerHTML = '<div class="card-head"><div><h3>Aktionen pro Tag</h3><span class="card-meta">' + fmtNum(total) + ' Aktionen im Bot-Protokoll</span></div></div><div class="card-body">' + barChart(o.series, ak, 'Aktionen pro Tag, letzte ' + days + ' Tage') + (total ? '' : emptyNote('Keine Aktionen in diesem Zeitraum.')) + '</div>';
  }).catch(() => { if (!stillHere()) return; fail('stTickets', 'Tickets', 'Die Ticket-Zahlen sind gerade nicht verfügbar.'); fail('stActions', 'Aktionen pro Tag', 'Die Aktionen sind gerade nicht verfügbar.'); });

  API.get('/api/guilds/' + gid + '/team-stats?days=' + days).then(r => {
    if (!stillHere()) return;
    const staff = (r.staff || []).filter(x => x.actions > 0).slice(0, 8);
    const max = Math.max(1, ...staff.map(x => x.actions));
    const el = $('stTeam');
    if (el) el.innerHTML = '<div class="card-head"><div><h3>Team-Aktivität</h3><span class="card-meta">' + fmtNum((r.summary && r.summary.staffActive) || 0) + ' aktiv · ' + fmtNum((r.summary && r.summary.totalActions) || 0) + ' Aktionen</span></div></div><div class="card-body">' +
      (staff.length ? '<ul class="rank-bars">' + staff.map((x, i) => '<li style="--w:' + Math.round(x.actions / max * 100) + '%;--i:' + i + '"><span class="rb-name" title="' + escapeHtml(x.userId) + '">Mitglied ' + escapeHtml(shortId(x.userId)) + '</span><span class="rb-bar"><i></i></span><b>' + fmtNum(x.actions) + '</b></li>').join('') + '</ul>' : emptyNote('Keine Team-Aktionen in diesem Zeitraum.')) + '</div>';
  }).catch(() => { if (stillHere()) fail('stTeam', 'Team-Aktivität', 'Die Team-Zahlen sind gerade nicht verfügbar.'); });

  API.get('/api/guilds/' + gid + '/support-heatmap?days=' + Math.min(30, days)).then(r => {
    if (!stillHere()) return;
    const hours = (r.hours || []).map((v, i) => ({ day: i, v }));
    const max = Math.max(1, r.max || 1);
    const any = hours.some(x => x.v);
    const el = $('stHours');
    if (el) el.innerHTML = '<div class="card-head"><div><h3>Support-Zeiten</h3><span class="card-meta">Wann Tickets und Support-Fälle anfallen</span></div></div><div class="card-body">' +
      '<div class="hour-chart" role="img" aria-label="Support-Fälle nach Uhrzeit">' + hours.map(x => '<i style="--h:' + Math.round(x.v / max * 100) + '%;--i:' + x.day + '" class="' + (x.v ? '' : 'is-zero') + '" title="' + String(x.day).padStart(2, '0') + ' Uhr: ' + x.v + '"></i>').join('') + '</div><div class="hour-axis"><span>0 Uhr</span><span>12 Uhr</span><span>23 Uhr</span></div>' + (any ? '' : emptyNote('Keine Support-Fälle in diesem Zeitraum.')) + '</div>';
  }).catch(() => { if (stillHere()) fail('stHours', 'Support-Zeiten', 'Die Support-Zeiten sind gerade nicht verfügbar.'); });
}

/* ---------- Staffora Team: Zugriffsanfragen dieses Servers ---------- */
const REQ_STATUS = { pending: ['Offen', 'warn'], approved: ['Freigegeben', 'ok'], denied: ['Abgelehnt', 'bad'] };
function wireStaffTeam(){
  const panel = $('settingsPanel'); if (!panel) return;
  const grid = panel.querySelector('.settings-grid'); if (!grid) return;
  if (!state.guildId) { grid.innerHTML = '<article class="settings-card glass"><div class="card-body">' + emptyNote('Wähle zuerst einen Server.') + '</div></article>'; return; }
  const gid = state.guildId;
  grid.innerHTML = '<article class="settings-card glass"><div class="card-body">' + emptyNote('Lädt …') + '</div></article>';
  const card = (r) => {
    const st = REQ_STATUS[r.status] || [r.status || 'Unbekannt', ''];
    const name = r.requesterTag || ('Mitglied ' + shortId(r.requesterId));
    return '<article class="req-card glass" data-status="' + escapeHtml(r.status) + '">' +
      avatarHtml(name, r.requesterId, null, 'avatar-lg') +
      '<div class="rq-main"><div class="rq-top"><b>' + escapeHtml(name) + '</b><span class="chip" data-tone="' + st[1] + '">' + escapeHtml(st[0]) + '</span></div>' +
      '<dl class="rq-meta"><div><dt>Benutzer-ID</dt><dd>' + escapeHtml(r.requesterId) + '</dd></div><div><dt>Server-ID</dt><dd>' + escapeHtml(r.guildId) + '</dd></div><div><dt>Angefragt</dt><dd>' + escapeHtml(fmtDate(r.at)) + '</dd></div>' +
      (r.resolvedAt ? '<div><dt>Entschieden</dt><dd>' + escapeHtml(fmtDate(r.resolvedAt)) + '</dd></div>' : '') + '</dl>' +
      (r.reason ? '<p class="rq-reason">' + escapeHtml(r.reason) + '</p>' : '') + '</div></article>';
  };
  API.get('/api/guilds/' + gid + '/staff-access').then(r => {
    if (state.currentCat !== 'staffteam' || state.guildId !== gid) return;
    const list = (r && r.requests) || [];
    const open = list.filter(x => x.status === 'pending'), done = list.filter(x => x.status !== 'pending');
    const section = (title, items, empty) => '<section class="req-section"><h2 class="section-title">' + title + (items.length ? ' <span class="count">' + items.length + '</span>' : '') + '</h2>' + (items.length ? '<div class="req-list">' + items.map(card).join('') + '</div>' : '<article class="settings-card glass"><div class="card-body">' + emptyNote(empty) + '</div></article>') + '</section>';
    grid.innerHTML = section('Offene Anfragen', open, 'Keine offenen Anfragen.') + section('Verlauf', done, 'Noch keine entschiedenen Anfragen.');
  }).catch(e => {
    if (state.currentCat !== 'staffteam' || state.guildId !== gid) return;
    grid.innerHTML = '<article class="settings-card glass"><div class="card-body">' + emptyNote((e && e.message) || 'Die Anfragen konnten nicht geladen werden.') + '</div></article>';
  });
}

setInterval(function(){ try{ refreshStatus(); }catch(e){} }, 60000);
window.addEventListener('load', function(){ setTimeout(function(){ try{ refreshStatus(); }catch(e){} }, 1200); });

// Navigation nach jedem Neuaufbau an die Dashboard-Rechte anpassen
(function () { const orig = buildNav; buildNav = function () { const r = orig.apply(this, arguments); try { applyAccessNav(); } catch (_) {} return r; }; })();

// Server-Auswahl schließen (früher Inline-onclick – mit CSP verboten)
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-close-picker]')) { const p = document.getElementById('serverPicker'); if (p) p.classList.remove('open'); } });
