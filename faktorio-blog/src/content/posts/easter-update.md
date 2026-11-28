---
title: Velikonoční nadílka faktorio
date: 2025-04-22
description: Přijaté faktury, rozpoznávání údajů z dokladů a XML exporty pro finanční úřad.
---

## Nové funkcionality

Pokud jste na velikonoce nedostali žádnou nadílku, nezoufejte-faktorio naděluje tento rok všem bez rozdílu pohlaví.
V repozitáři bylo hodně rušno, takže máme několik nových funkcionalit:

- přijaté faktury a jejich rozpoznávání přes google Gemini 2.5
- XML export pro podání finančnímu úřadu
- spoustu malých kosmetických vylepšení

## Přijaté faktury

![Přehled přijatých faktur a tlačítko pro přidání dokladu](../../assets/posts/prijate-faktury.webp)

Přijaté faktury můžete přidávat ve formátech PDF, JPG a PNG. Pokud je to možné, tak se data z obrázku automaticky rozpoznají a ihned doplní do formuláře.
Samozřejmě můžete přidat i ručně bez pomoci LLM umělé inteligence, kde jen vyplníte formulář a stisknete tlačítko "Uložit":
![Formulář pro ruční zadání přijaté faktury](../../assets/posts/formular-prijate-faktury.webp)

## XML exporty

Nyní můžete exportovat faktury do XML, které se dají použít pro podání finančnímu úřadu.
Podporujeme všechny tři podání, které finanční úřad vyžaduje:

- daňové přiznání
- kontrolní hlášení
- VIES

Všechny tři exportujete odsud:

![Výběr období a druhu XML exportu ve Faktoriu](../../assets/posts/xml-exporty.webp)

Defaultně se používá čtvrtletní kadence, ale můžete si vybrat i měsíční.
Stačí jen potvrdit, že jste srozuměni s tím, že tato funkcionalita je experimentální a může obsahovat chyby.
Tímto se stává faktorio velmi konkurenceschopným nástrojem pro potřeby menších firem a živnostníků, protože vám obstará kompletní agendu fakturace. Jediné co vy musíte udělat je nahrát XMLka do [mojedane.cz](https://mojedane.cz/), a my se postaráme o to, že se vám to správně přepíše.
