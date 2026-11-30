/* Staffora Dashboard – Beschreibungen unter den Einstellungen.
   Jeder Eintrag sagt in einem Satz, was die Einstellung steuert. Es steht nur drin, was aus dem Namen
   und der Bot-Logik folgt. Schlüssel = Beschriftung der Einstellung (wie in dashboard.js). */
(function () {
  'use strict';
  const H = {};
  const add = (o) => Object.assign(H, o);
  const log = (what) => 'Kanal, in den die Protokolle zu ' + what + ' geschrieben werden.';
  const panel = (what) => 'Kanal, in dem das ' + what + ' veröffentlicht wird.';
  const roles = (what) => 'Rollen, die ' + what + '.';

  /* ---- Module (Schalter) ---- */
  add({
    'Tickets': 'Mitglieder öffnen Tickets über ein Panel, das Team bearbeitet sie.',
    'Warteraum': 'Voice-Warteraum für Support-Anfragen.',
    'Admin Call': 'Mitglieder können über ein Panel einen Admin rufen.',
    'Büros': 'Büro-Voicechannels mit Warteraum für das Team.',
    'Duty': 'Teammitglieder melden sich per Panel in den Dienst an und ab.',
    'Bewerbungen': 'Bewerbungen über ein Panel, mit eigenen Typen und Fragen.',
    'Teamverwaltung': 'Teammitglieder einladen, entfernen und verwarnen.',
    'Security': 'Schutz vor Raids und Nukes mit Limits und Aktionen.',
    'AutoMod': 'Automatische Moderation von Nachrichten.',
    'XP': 'Punkte für Team-Aktivität, Level und Rangliste.',
    'Verify': 'Neue Mitglieder verifizieren und Rollen vergeben.',
    'Welcome/Leave': 'Begrüßungs- und Abschiedsnachrichten.',
    'Partner': 'Partnerschaften verwalten und in einem Kanal veröffentlichen.',
    'Fraktionen': 'Fraktionen mit Bewerbung und Ankündigungen.',
    'Ausweis': 'Ausweise beantragen und ausstellen.',
    'Fly & Nametag': 'Anfragen für Fly und Nametag mit eigenem Staff-Kanal.',
    'Sticky': 'Nachrichten, die ganz unten im Kanal stehen bleiben.',
    'Feedback': 'Rückmeldungen von Mitgliedern einsammeln.',
    'Aufgaben': 'Aufgaben für das Team, die jemand übernehmen kann.',
    'Database': 'Datenbank-Panel für das Team.',
    'Abmeldung': 'Teammitglieder melden sich für einen Zeitraum ab.',
    'Giveaway': 'Gewinnspiele im Giveaway-Kanal.',
    'Suggest': 'Vorschläge einreichen und annehmen.',
    'Interview': 'Interview-Fragen mit Punktebewertung.',
    'IC Panel': 'Panel für Rollenspiel-Charaktere (IC).',
    'IC Moderation': 'Moderation von IC-Inhalten für das Team.',
    'Embeds & Say': 'Embeds und Nachrichten im Namen des Bots senden.',
    'Status & RP': 'Server-Status-Panel und RP-Ankündigungen.',
    'Teamsperre': 'Teammitglieder zeitweise sperren.',
    'Testphase': 'Neue Teammitglieder starten mit einer Testphase.',
    'Temp-Rollen': 'Rollen, die nach einer festgelegten Zeit wieder entfernt werden.',
    'Honeypot': 'Köder-Kanal: Wer dort schreibt, wird bestraft.',
    'Rollen-Panel': 'Mitglieder wählen ihre Rollen selbst über ein Panel.',
    'Häuser': 'Hausliste und Hausverwaltung.',
    'IC-Namen': 'Mitglieder tragen ihren IC-Namen ein.',
    'Appeals aktiv': 'Entbannungsanträge zulassen.',
    'Modul aktiv': 'Schaltet dieses Modul ein oder aus.',
    'Audit-Log': 'Protokolliert Änderungen und Aktionen auf dem Server.',
    'Anti-Nuke': 'Schützt vor massenhaftem Löschen oder Erstellen von Kanälen, Rollen und mehr.',
    'Anti-Raid': 'Schützt vor Beitrittswellen und Spam.',
  });

  /* ---- Allgemein & Logs ---- */
  add({
    'Sprache': 'Sprache der Bot-Nachrichten.',
    'System-Name': 'Anzeigename des Systems in Bot-Nachrichten.',
    'Zeitzone': 'Zeitzone für Uhrzeiten, zum Beispiel Europe/Berlin.',
    'Log-Kanal': 'Standardkanal für Systemprotokolle.',
    'Audit-Log-Kanal': 'Kanal für das Audit-Log.',
    'Rollenänderungen loggen': 'Vergebene und entzogene Rollen protokollieren.',
    'Namensänderungen loggen': 'Geänderte Namen und Nicknames protokollieren.',
    'Admin-Aktionen loggen': 'Aktionen von Admins protokollieren.',
    'Mod-Log': log('Moderationsaktionen'),
    'Ticket-Log': log('Tickets'),
    'Security-Log': log('Security-Ereignissen'),
    'Alle sicheren Rollen merken': 'An = alle Rollen ohne Admin-/Mod-Rechte werden gemerkt, nicht nur die gewählten.',
    'Perm-Rollen Rollen': 'Wer eine dieser Rollen hat und den Server verlässt, bekommt sie beim Wiederbeitritt zurück.',
    'Perm-Rollen merken (Tage)': 'Wie lange gemerkt wird. 0 = unbegrenzt.',
    'Perm-Rollen-Log': 'Hier steht, wer welche Rollen zurückbekommen hat.',
    'Privat-VC Beitritts-Voice': 'Wer diesen Sprachkanal betritt, bekommt sofort einen eigenen Kanal und wird hineinverschoben.',
    'Privat-VC Kategorie': 'Hier entstehen die privaten Kanäle. Leer = Kategorie des Beitritts-Kanals.',
    'Privat-VC Name': 'Name neuer Kanäle. Der Besitzer kann ihn später ändern.',
    'Privat-VC Wartebereich-Name': 'Ist ein Kanal gesperrt, warten Neue hier. Der Besitzer nimmt sie an, lehnt ab oder blockiert sie.',
    'Privat-VC Bitrate (kbps)': 'Tonqualität. 64 ist Discord-Standard, höher braucht Server-Boosts.',
    'Privat-VC Zugriff': 'Diese Rollen kommen in jeden privaten Kanal und dürfen ihn steuern.',
    'Geburtstags-Kanal': 'Hier gratuliert der Bot am Geburtstag.',
    'Team-Dashboard Zugriff': 'Diese Rollen kommen zusätzlich ins Team-Dashboard, auch ohne Rang in der Ranglaufbahn.',
    'Geburtstags-Nachricht': 'Text der Gratulation. Pro Geburtstagskind eine Nachricht.',
    'Geburtstags-Uhrzeit': 'Stunde (0–23), ab der gratuliert wird. Zeitzone wie unter Allgemein.',
    'Geburtstags-Rolle': 'Bekommt das Geburtstagskind für den Tag. Am nächsten Tag nimmt der Bot sie wieder ab.',
    'Einladungs-Log': 'Bei jedem Beitritt steht hier, wer eingeladen hat. Leer = nur zählen.',
    'Einladungs-Nachricht': 'Text im Log bei jedem Beitritt.',
    'Starboard-Kanal': 'Hierhin kommen die Nachrichten mit genug Reaktionen.',
    'Starboard-Emoji': 'Mit diesem Emoji wird abgestimmt.',
    'Starboard-Mindestanzahl': 'So viele Reaktionen braucht eine Nachricht (1–50).',
    'Eigene Sterne zählen': 'An = die Person, die geschrieben hat, darf ihre eigene Nachricht mitzählen.',
    'Suggest-Log': 'Angenommene Vorschläge werden zusätzlich hier gepostet.',
    'Suggest Diskussions-Thread': 'Unter jedem Vorschlag öffnet sich ein Thread zum Diskutieren.',
    'Suggest Thread nach Entscheidung löschen': 'An = Thread wird gelöscht, Aus = Thread wird gesperrt und archiviert.',
    'Suggest Begründung abfragen': 'Beim Annehmen oder Ablehnen fragt der Bot nach einer Begründung (optional).',
    'Suggest Ersteller per DM informieren': 'Die Person bekommt die Entscheidung mit Begründung per Direktnachricht.',
    'Suggest Anonym erlauben': '/suggest anonym:true zeigt den Namen nicht im Vorschlag (das Team sieht ihn im Log).',
    'Suggest Eigene Stimme erlauben': 'Aus = man kann nicht über den eigenen Vorschlag abstimmen.',
    'Quarantäne-Rolle': 'Rolle für die Strafe „Quarantäne“. Sie sollte Kanäle nur lesen oder gar nicht sehen.',
    'Raid Verbotene Namen': 'Wörter, mit Komma getrennt. Wer sie im Namen hat, löst die Regel „Verbotener Name“ aus.',
    'Antrag erforderlich': 'Aus = Ausweise werden ohne Prüfung sofort ausgestellt.',
    'Ausweis Beantragen Rolle': 'Nur Mitglieder mit dieser Rolle dürfen einen Ausweis beantragen. Leer = alle.',
    'Strafregister-Log': log('Einträgen im Strafregister'),
    'Teamsperre-Log': log('Teamsperren'),
    'Testphase-Log': log('Testphasen'),
    'Temp-Log': log('zeitlich begrenzten Rollen'),
    'Honeypot-Log': log('Honeypot-Treffern'),
    'Warteraum Claim-Log': log('Übernahmen im Warteraum'),
    'Admin-Call-Log': log('Admin Calls'),
    'Büro-Log': log('Büros'),
    'Bewerbungs-Log': log('Bewerbungen'),
    'Team-Log': log('der Teamverwaltung'),
    'Abmelde-Log': log('Abmeldungen'),
    'Feedback-Log': log('Feedback'),
    'Database-Log': log('dem Database-Panel'),
    'Fraktions-Log': log('Fraktionen'),
    'IC-Namen-Log': log('IC-Namen'),
    'Ausweis-Log': log('Ausweisen'),
    'Unban-Log': log('Entbannungsanträgen'),
    'Fly-Log': log('Fly und Nametag'),
    'Dizzy Log': log('diesem Modul'),
    'IC Log': log('dem IC-Panel'),
    'IC-Mod Log': log('der IC-Moderation'),
  });

  /* ---- Tickets ---- */
  add({
    'Support-Rolle': 'Rolle, die Tickets bearbeiten darf.',
    'Ticket-Blacklist-Rolle': 'Mitglieder mit dieser Rolle können keine Tickets öffnen.',
    'Ticket-KI': 'KI-Unterstützung in Tickets ein- oder ausschalten.',
    'Ticket-Limit pro User': 'Wie viele Tickets ein Mitglied innerhalb des Zeitfensters öffnen darf.',
    'Ticket-Limit Fenster Stunden': 'Zeitfenster in Stunden, in dem das Ticket-Limit gilt.',
    'Ticket-Panel-Kanal': panel('Ticket-Panel'),
    'Ticket-Kategorie': 'Discord-Kategorie, in der neue Tickets angelegt werden.',
    'Ticket-Panel-Titel': 'Überschrift des Ticket-Panels.',
    'Ticket-Panel-Text': 'Text im Ticket-Panel über dem Button.',
  });

  /* ---- Warteraum, Admin Call, Büros ---- */
  add({
    'Support-VC Modus': 'Bestehende Channels nutzen oder Join2Create, bei dem Kanäle bei Bedarf entstehen.',
    'Übernahme-Kanal': 'Kanal für Support-Benachrichtigungen und Übernahmen.',
    'Support-VC Kategorie': 'Kategorie, in der Support-Voicechannels angelegt werden.',
    'Feste Support-VCs': 'Voicechannels, die dauerhaft als Support-Raum gelten.',
    'Support-Räume mit XP': 'Räume, in denen Teammitglieder XP für Support-Zeit erhalten.',
    'Warteraum-Musik': 'Im Warteraum Musik abspielen.',
    'Musik wiederholen': 'Die Musik in einer Schleife abspielen.',
    'Musik-Preset': 'Musikauswahl für den Warteraum (Deutsch oder Englisch).',
    'Admin-Call-Panel': panel('Admin-Call-Panel'),
    'Admin-Call Support-Rolle': 'Rolle, die Admin Calls annehmen darf.',
    'Admin-Call Blacklist-Rolle': 'Mitglieder mit dieser Rolle können keinen Admin Call starten.',
    'Kategorien mehrfach wählbar': 'Mitglieder dürfen mehrere Büro-Kategorien gleichzeitig wählen.',
  });

  /* ---- Bewerbungen, Team, Duty, Abmeldung ---- */
  add({
    'Bewerbungs-Panel': panel('Bewerbungs-Panel'),
    'Bewerbungs-Blacklist-Rolle': 'Mitglieder mit dieser Rolle können sich nicht bewerben.',
    'Teamliste-Kanal': panel('Teamliste'),
    'Teamliste-Titel': 'Überschrift der Teamliste.',
    'Teamliste-Rollen': 'Rollen, deren Mitglieder in der Teamliste stehen.',
    'Team Invite Rolle': roles('Mitglieder ins Team einladen dürfen'),
    'Team Kick Rolle': roles('Mitglieder aus dem Team entfernen dürfen'),
    'Team-Warns bis Auto-Kick': 'Ab dieser Zahl an Verwarnungen wird ein Teammitglied automatisch entfernt.',
    'Teamsperre-Rolle': 'Rolle, die gesperrte Teammitglieder erhalten.',
    'Duty-Panel': panel('Duty-Panel'),
    'Duty-Panel-Titel': 'Überschrift des Duty-Panels.',
    'Duty-Panel-Text': 'Text im Duty-Panel.',
    'Duty-Rolle': 'Rolle, die Teammitglieder im Dienst erhalten.',
    'Duty Pflicht für Übernehmen': 'Nur Mitglieder im Dienst dürfen Fälle übernehmen.',
    'Abmelde-Panel': panel('Abmelde-Panel'),
    'Abmeldung muss bestätigt werden': 'Abmeldungen müssen zuerst von einem Manager bestätigt werden.',
    'Abmelde-Panel Titel': 'Überschrift des Abmelde-Panels.',
    'Abmelde-Panel Text': 'Text im Abmelde-Panel.',
    'Mindestdauer (Stunden)': 'Kürzeste Dauer, für die man sich abmelden kann.',
    'Maximaldauer (Tage)': 'Längste Dauer, für die man sich abmelden kann.',
    'Freitext erlauben': 'Eigenen Grund eintippen statt nur vorgegebene Gründe wählen.',
    'Abmelde-Rolle entfernen': 'Rollen, die bei einer Abmeldung entzogen werden.',
    'Abmelde-Rolle geben': 'Rolle, die abgemeldete Mitglieder erhalten.',
    'Abmelde-Manager': roles('Abmeldungen bestätigen und verwalten dürfen'),
    'Abmelde-Nickname-Präfix': 'Wird dem Namen vorangestellt, solange jemand abgemeldet ist.',
    'Testphase-Rolle': 'Rolle, die Mitglieder während der Testphase haben.',
    'Rolle nach Testphase': 'Rolle, die nach der Testphase vergeben wird.',
    'Testphase Dauer (Tage)': 'Wie lange die Testphase dauert.',
    'Testphase Erinnerungen (Tage)': 'Tage vor dem Ende, an denen erinnert wird, durch Komma getrennt (zum Beispiel 3,1).',
    'Testphase Auto-Pass': 'Die Testphase nach Ablauf automatisch als bestanden werten.',
    'Testphase-Erinnerungs-Kanal': 'Kanal für Erinnerungen an das Ende der Testphase.',
    'Testphase Manager': roles('Testphasen verwalten dürfen'),
  });

  /* ---- Feedback, Aufgaben, Database, Fraktionen, Häuser, IC ---- */
  add({
    'Feedback-Kanal': 'Kanal, in dem Feedback eingesammelt wird.',
    'Aufgaben-Panel': panel('Aufgaben-Panel'),
    'Aufgaben Manager': roles('Aufgaben anlegen und verwalten dürfen'),
    'Aufgaben Claim': roles('Aufgaben übernehmen dürfen'),
    'Database-Panel': panel('Database-Panel'),
    'Database Manager': roles('das Database-Panel verwalten dürfen'),
    'Fraktions-Announce': 'Kanal für Ankündigungen der Fraktionen.',
    'Frak Manager': roles('Fraktionen verwalten dürfen'),
    'Hausliste-Kanal': panel('Hausliste'),
    'Hausliste Titel': 'Überschrift der Hausliste.',
    'Hausliste Text': 'Text über der Hausliste.',
    'Haus Manager': roles('Häuser verwalten dürfen'),
    'IC-Namen-Panel-Kanal': panel('IC-Namen-Panel'),
    'IC-Namen-Panel Titel': 'Überschrift des IC-Namen-Panels.',
    'IC-Namen-Panel Text': 'Text im IC-Namen-Panel.',
    'Löschung nach Teamkick (Stunden)': 'Wartezeit in Stunden, bis der IC-Name nach einem Team-Kick gelöscht wird.',
    'Namen selbst ändern': 'Mitglieder dürfen ihren IC-Namen selbst ändern.',
    'Team darf suchen': 'Teammitglieder dürfen nach IC-Namen suchen.',
    'IC-Namen Suche Rollen': roles('nach IC-Namen suchen dürfen'),
    'IC Panel Zugriff': roles('das IC-Panel nutzen dürfen'),
    'IC-Mod Panel': panel('IC-Moderations-Panel'),
    'IC Mod-Rolle': roles('IC-Inhalte moderieren dürfen'),
    'IC Log Remove Rolle': roles('IC-Logeinträge entfernen dürfen'),
  });

  /* ---- Moderation ---- */
  add({
    'Ban Rolle': roles('den Ban-Befehl nutzen dürfen'),
    'Kick Rolle': roles('den Kick-Befehl nutzen dürfen'),
    'Timeout Rolle': roles('den Timeout-Befehl nutzen dürfen'),
    'Warn Rolle': roles('den Warn-Befehl nutzen dürfen'),
    'Softban Rolle': roles('den Softban-Befehl nutzen dürfen'),
  });

  /* ---- Security: Anti-Nuke ---- */
  add({
    'Security Standard-Aktion': 'Aktion, die greift, wenn für ein Ereignis keine eigene festgelegt ist.',
    'Security Timeout Minuten': 'Dauer in Minuten, wenn als Aktion „Timeout“ gewählt ist.',
    'Externe Apps deaktivieren': 'Externe Apps auf diesem Server unterbinden.',
    'Anti-Nuke Fenster Sekunden': 'Zeitfenster in Sekunden, in dem Aktionen für die Limits gezählt werden.',
    'Security Whitelist Rolle': 'Mitglieder mit dieser Rolle sind von Security ausgenommen.',
  });
  [
    ['Channel Delete', 'das Löschen von Kanälen'], ['Channel Create', 'das Erstellen von Kanälen'],
    ['Role Delete', 'das Löschen von Rollen'], ['Role Create', 'das Erstellen von Rollen'],
    ['Ban', 'Bans'], ['Kick', 'Kicks'], ['Webhook', 'neue Webhooks'], ['Bot Add', 'neu hinzugefügte Bots'],
    ['Integration', 'neue Integrationen'], ['Guild Update', 'Änderungen an den Servereinstellungen'],
  ].forEach(([k, what]) => {
    H['Nuke ' + k] = 'Erkennung für ' + what + ' ein- oder ausschalten.';
    H['Nuke ' + k + ' Limit'] = 'Wie oft ' + what + ' im Zeitfenster erlaubt sind, bevor reagiert wird.';
    H['Nuke ' + k + ' Aktion'] = 'Was passiert, wenn das Limit für ' + what + ' überschritten wird.';
  });

  /* ---- Security: Anti-Raid ---- */
  add({
    'Raid Join Wave': 'Viele Beitritte in kurzer Zeit erkennen.',
    'Raid Join Limit': 'Anzahl Beitritte im Zeitfenster, ab der eine Welle erkannt wird.',
    'Raid Join Fenster': 'Zeitfenster in Sekunden für die Beitrittszählung.',
    'Raid Join Aktion': 'Was mit neuen Mitgliedern während einer Welle passiert.',
    'Raid Account Age': 'Sehr junge Discord-Konten abwehren.',
    'Raid Min Account Tage': 'Mindestalter des Discord-Kontos in Tagen.',
    'Raid Account Age Aktion': 'Was mit zu jungen Konten passiert.',
    'Raid Message Spam': 'Nachrichtenfluten erkennen.',
    'Raid Spam Limit': 'Anzahl Nachrichten im Zeitfenster, ab der reagiert wird.',
    'Raid Spam Fenster': 'Zeitfenster in Sekunden für die Nachrichtenzählung.',
    'Raid Spam Aktion': 'Was mit Spammern passiert.',
    'Raid Mention Spam': 'Massen-Erwähnungen erkennen.',
    'Raid Mention Limit': 'Anzahl Erwähnungen, ab der reagiert wird.',
    'Raid Mention Aktion': 'Was mit Mitgliedern passiert, die massenhaft erwähnen.',
    'Raid Lockdown': 'Lockdown-Funktion bei erkanntem Raid ein- oder ausschalten.',
  });

  /* ---- Welcome, Verify, Interview, Suggest, Giveaway ---- */
  add({
    'Welcome-Kanal': 'Kanal für Begrüßungsnachrichten.',
    'Leave-Kanal': 'Kanal für Abschiedsnachrichten.',
    'Welcome Titel': 'Überschrift der Begrüßung.',
    'Welcome Text': 'Text der Begrüßung.',
    'Leave Titel': 'Überschrift der Abschiedsnachricht.',
    'Leave Text': 'Text der Abschiedsnachricht.',
    'Welcome Ping': 'Neue Mitglieder in der Begrüßung erwähnen.',
    'Welcome-Nachricht aktiv': 'Begrüßung im Welcome-Kanal senden, sobald jemand beitritt.',
    'Leave-Nachricht aktiv': 'Abschiedsnachricht im Leave-Kanal senden, wenn jemand geht.',
    'Ghost-Ping-Schutz aktiv': 'Meldet, wenn jemand pingt und die Nachricht löscht oder die Erwähnung entfernt.',
    'Ghost-Ping im Kanal melden': 'Zeigt den Ghost Ping im selben Kanal, ohne die Person erneut zu pingen.',
    'Ghost-Ping im Security-Log melden': 'Schickt die Meldung zusätzlich in den Security-Log-Kanal.',
    'Ghost-Ping Zeitfenster Sekunden': 'Nur Nachrichten, die jünger sind. 0 = immer melden.',
    'Ghost-Ping Aktion': 'Nur melden oder bei wiederholten Ghost Pings Timeout geben.',
    'Ghost-Ping Limit': 'So viele Ghost Pings in 10 Minuten lösen die Aktion aus.',
    'Auto-Rollen aktiv': 'Neue Mitglieder erhalten beim Beitritt automatisch die gewählten Rollen.',
    'Beschwerden aktiv': 'Mitglieder können über das Panel eine Beschwerde über Teammitglieder einreichen.',
    'Beschwerde-Kanal': 'Kanal, in dem das Beschwerde-Panel veröffentlicht wird.',
    'Beschwerde-Panel-Titel': 'Überschrift des Beschwerde-Panels.',
    'Beschwerde-Panel-Text': 'Text des Beschwerde-Panels. Leer = Standardtext.',
    'Beschwerde-Kategorie': 'Discord-Kategorie für neue Beschwerde-Kanäle. Leer = Ticket-Kategorie.',
    'Beschwerde Support-Rolle': 'Rollen, die Beschwerde-Kanäle sehen und beim Eingang erwähnt werden.',
    'Auto-Rolle': 'Rollen, die jedes neue Mitglied beim Beitritt bekommt.',
    'Auto-Rolle: Bots überspringen': 'Bots erhalten die Auto-Rollen nicht.',
    'Auto-Rolle Verzögerung (Sekunden)': 'Wartezeit vor der Vergabe, 0 = sofort, höchstens 300 Sekunden.',
    'Unverified bei Beitritt vergeben': 'Neue Mitglieder bekommen sofort die Unverified-Rolle, bis sie sich verifizieren.',
    'Verify-Kanal': panel('Verify-Panel'),
    'Verify Rolle geben': 'Rolle, die nach der Verifizierung vergeben wird.',
    'Unverified Rolle': 'Rolle für Mitglieder, die noch nicht verifiziert sind.',
    'Interview Punkte Richtig': 'Punkte für eine richtige Antwort.',
    'Interview Punkte Fast': 'Punkte für eine fast richtige Antwort.',
    'Interview Punkte Falsch': 'Punkte für eine falsche Antwort.',
    'Suggest-Kanal': 'Kanal, in dem Vorschläge erscheinen.',
    'Suggest Einreichen Rolle': roles('Vorschläge einreichen dürfen'),
    'Suggest Annehmen Rolle': roles('Vorschläge annehmen dürfen'),
    'Giveaway-Kanal': 'Kanal für Giveaways.',
    'Giveaway Rolle': roles('Giveaways verwalten dürfen'),
  });

  /* ---- XP ---- */
  add({
    'XP Auto-Uprank': 'Mitglieder steigen automatisch auf, sobald sie genug XP haben.',
    'XP Auswertungs-Kanal': 'Kanal für die Auswertung der Aufstiege.',
    'XP Rangliste Kanal': panel('XP-Ranking'),
    'XP Level-Up Nachrichten': 'Bei einem Level-Up eine Nachricht senden.',
    'XP Level-Up Kanal': 'Kanal für Level-Up-Nachrichten.',
    'XP Level-Basis': 'Grundwert, aus dem die nötigen XP pro Level berechnet werden.',
    'XP Cooldown (Sekunden)': 'Mindestabstand in Sekunden zwischen zwei XP-Vergaben.',
    'XP Tageslimit': 'Höchstmenge an XP pro Mitglied und Tag.',
    'XP Ausgeschlossene Rollen': 'Mitglieder mit diesen Rollen erhalten keine XP.',
    'XP Ausgeschlossene Voice-Kanäle': 'In diesen Voicechannels gibt es keine XP.',
    'XP Dienst pro Stunde': 'XP für eine Stunde im Dienst.',
    'XP Support-Voice pro Minute': 'XP für jede Minute in einem Support-Voicechannel.',
  });
  [
    ['Ticket übernehmen', 'ein übernommenes Ticket'], ['Ticket schließen', 'ein geschlossenes Ticket'],
    ['Aufgabe übernehmen', 'eine übernommene Aufgabe'], ['Admin Call übernehmen', 'einen übernommenen Admin Call'],
    ['Warteraum übernehmen', 'eine Übernahme im Warteraum'], ['Bewerbung bearbeiten', 'eine bearbeitete Bewerbung'],
    ['Interview führen', 'ein geführtes Interview'], ['Anträge prüfen', 'einen geprüften Antrag'],
    ['Moderation', 'eine Moderationsaktion'], ['Team-Verwaltung', 'eine Aktion in der Teamverwaltung'],
  ].forEach(([k, what]) => { H['XP ' + k] = 'XP, die es für ' + what + ' gibt.'; });
  [['1 Stern', 'einem Stern'], ['2 Sterne', 'zwei Sternen'], ['3 Sterne', 'drei Sternen'], ['4 Sterne', 'vier Sternen'], ['5 Sterne', 'fünf Sternen']]
    .forEach(([k, what]) => { H['XP Feedback ' + k] = 'XP-Änderung bei einer Bewertung mit ' + what + '; negative Werte ziehen XP ab.'; });

  /* ---- Status & RP ---- */
  add({
    'Status-Panel Kanal': panel('Status-Panel'),
    'Status-Panel Titel': 'Überschrift des Status-Panels.',
    'Status-Panel Text': 'Text im Status-Panel.',
    'Status-Panel Owner': 'Name des Server-Owners im Status-Panel.',
    'Status-Panel Max Spieler': 'Maximale Spielerzahl, die im Panel steht.',
    'Server Code': 'Server-Code, der im Panel angezeigt wird.',
    'Stats-Rollen': 'Rollen, deren Mitgliederzahl im Status-Panel erscheint.',
    'RP Announce': 'Kanal für RP-Start und RP-Ende.',
    'RP Start Titel': 'Überschrift der Start-Nachricht.',
    'RP Start Text': 'Text der Start-Nachricht.',
    'RP Stop Titel': 'Überschrift der Stopp-Nachricht.',
    'RP Stop Text': 'Text der Stopp-Nachricht.',
    'RP Ping aktiv': 'Bei Start und Stopp Rollen erwähnen.',
    'RP Ping-Rolle (Start)': 'Rolle, die beim RP-Start erwähnt wird.',
    'RP Ping-Rolle (Stopp)': 'Rolle, die beim RP-Ende erwähnt wird.',
    'RP Manager': roles('RP starten und stoppen dürfen'),
    'RP Start-Zeit': 'Geplante Uhrzeit für den RP-Start.',
    'RP Stop-Zeit': 'Geplante Uhrzeit für das RP-Ende.',
    'RP Zeitzone (Minuten zu UTC)': 'Abweichung der Zeiten von UTC in Minuten, zum Beispiel 60 für UTC+1.',
    'Stats Tickets': 'Ticket-Zahlen in die Statistik aufnehmen.',
    'Stats Support': 'Support-Zahlen in die Statistik aufnehmen.',
    'Stats Duty': 'Dienst-Zeiten in die Statistik aufnehmen.',
  });

  /* ---- Partner, Ausweis, Unban, Fly, Dizzy, Embeds, Honeypot, Rollen-Panel ---- */
  add({
    'Partner-Kanal': 'Kanal, in dem Partner veröffentlicht werden.',
    'Partner Manager': roles('Partner verwalten dürfen'),
    'Ausweis-Kanal': panel('Ausweis-Panel'),
    'Ausweis Request-Kanal': 'Kanal, in dem Ausweisanträge zur Prüfung ankommen.',
    'Ausweis Annehmen Rolle': roles('Ausweisanträge annehmen dürfen'),
    'Nur bei aktivem Ban': 'Anträge nur von Mitgliedern, die aktuell gebannt sind.',
    'Unban Annehmen Rolle': roles('Entbannungsanträge annehmen dürfen'),
    'Fly-Anfragekanal': 'Kanal, in dem Mitglieder Fly und Nametag anfragen.',
    'Fly-Staff-Kanal': 'Kanal, in dem das Team die Anfragen bearbeitet.',
    'Fly-Abschluss-Kanal': 'Kanal für erledigte Anfragen.',
    'Fly Staff-Rolle': roles('Fly-Anfragen bearbeiten dürfen'),
    'Fly-Panel-Titel': 'Überschrift des Fly-Panels.',
    'Fly-Panel-Text': 'Text im Fly-Panel.',
    'Dizzy Control Kanal': 'Kanal für das Steuerpanel dieses Moduls.',
    'Embed-Titel': 'Überschrift des Embeds.',
    'Embed-Text': 'Inhalt des Embeds.',
    'Embed-Farbe': 'Farbstreifen am Rand des Embeds (Hex-Wert).',
    'Embed-Kanal': 'Kanal, in dem das Embed gesendet wird.',
    'Honeypot-Kanal': 'Köder-Kanal, den normale Mitglieder nicht nutzen sollten.',
    'Honeypot Strafe': 'Was mit Mitgliedern passiert, die im Köder-Kanal schreiben.',
    'Honeypot Timeout Minuten': 'Dauer des Timeouts, wenn als Strafe „Timeout“ gewählt ist.',
    'Honeypot DM': 'Ob Betroffene eine Direktnachricht erhalten.',
    'Honeypot Ausnahme-Rolle': 'Mitglieder mit dieser Rolle werden nicht bestraft.',
    'Auswahl-Panel-Kanal': panel('Rollen-Panel'),
    'Rollen-Panel Titel': 'Überschrift des Rollen-Panels.',
    'Rollen-Panel Text': 'Text im Rollen-Panel.',
    'Rollen-Panel Modus': 'Mehrfach: mehrere Rollen wählbar. Einzeln: nur eine Rolle auf einmal.',
    'Rollen-Panel Rollen': 'Rollen, die im Panel zur Auswahl stehen.',
  });

  /* ---- AutoMod ---- */
  add({
    'AutoMod Filter aktiv': 'Ohne diesen Schalter prüft der Bot keine Nachrichten, auch wenn das Modul an ist.',
    'AutoMod Links löschen': 'Nachrichten mit Links (http, www, discord.gg) werden gelöscht.',
    'AutoMod Max. Großbuchstaben (%)': 'Nachrichten ab 8 Zeichen mit mindestens so viel Prozent Großbuchstaben werden gelöscht.',
    'AutoMod Verbotene Wörter': 'Durch Komma trennen. Nachrichten, die eines dieser Wörter enthalten, werden gelöscht.',
    'AutoMod Ausnahme-Rollen': 'Diese Rollen werden nicht geprüft. Mitglieder mit „Nachrichten verwalten“ ebenfalls nicht.',
    'AutoMod-Log': 'Kanal für gelöschte Nachrichten. Ohne Auswahl wird der Mod-Log genutzt.',
  });

  window.StafforaHints = { get: (label) => H[label] || '', all: H };
})();
