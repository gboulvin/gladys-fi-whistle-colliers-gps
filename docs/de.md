# Fi / Whistle (colliers GPS)

Verfolge die GPS-Halsbänder deiner Hunde (Fi / Whistle) in Gladys: Standort, Anwesenheit zu Hause und Akku.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **Fi / Whistle (colliers GPS)** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Öffne den Tab **Konfiguration** und gib E-Mail und Passwort deines Whistle- / Fi-App-Kontos ein (die Daten kommen aus der Whistle-Cloud, eine Internetverbindung ist nötig). Optional: Breiten- und Längengrad deines Zuhauses und ein Radius in Metern; ein Hund, der näher ist, gilt als zu Hause. Stelle die Schwelle für schwachen Akku und das Aktualisierungsintervall (mindestens eine Minute) ein, speichere und klicke auf **Verbindung testen**.

## Verwendung

Starte in Gladys einen **Scan**: pro Hund wird ein Gerät gefunden. Jedes hat drei Merkmale: Halsband-Akku (%), Zuhause (Anwesenheit, braucht die Heimposition) und GPS-Position (Text `Breite, Länge`). Die Werte werden im gewählten Intervall aktualisiert.

## Szenen und Dashboards

**Auslöser**: _Hund hat das Zuhause verlassen_, _Hund ist zu Hause_ und _Halsband-Akku schwach_ (einmal pro Änderung, nie beim ersten Lesen nach dem Start; Variablen `dog_name` und, beim letzten, `battery`).

**Aktionen**: _Hunde jetzt aktualisieren_ (Ausgabe `dogs`) und _Einen Hund prüfen_ (Ausgaben `at_home`, `battery`, `distance` in Metern).

**Widget** _Hunde_: wo jeder Hund ist und sein Akku, mit Aktualisieren-Knopf.

## Gut zu wissen

Die Integration nutzt die private Web-API der Whistle-App, die nicht dokumentiert ist und sich ohne Ankündigung ändern kann. Das Passwort wird von Gladys gespeichert und nie in die Logs geschrieben. Es wird nur die Cloud genutzt: einen lokalen Modus gibt es nicht.

## Hilfe

Eine Frage oder ein Problem? Frag im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/issues).
