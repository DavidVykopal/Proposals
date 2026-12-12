// Výsledky GameJamu 2026. Tohle je jediný soubor, který se 18. 12. upravuje.
// Čísla a pořadí opiš z https://nox-gamejam.studio-0b0.workers.dev/vysledky (po uzavření hlasování v adminu).
// Obrázky her ulož do této složky a napiš jen název souboru (na šířku, ideálně 1600×900).
// Dokud je pole prázdné (''), deck ukáže volné místo.
window.JAM = {
  hlasovalo: '', // kolik lidí hlasovalo

  // Galerie: stav přihlášených projektů k 12. 12. (po uzávěrce 17. 12. 18:00 zkontrolovat názvy a doplnit další)
  hry: [
    { nazev: 'Medieval_Runner', tym: 'Ondra, Ruda', obr: '' },
    { nazev: 'HexaPeg', tym: 'Tomáš', obr: '' },
    { nazev: 'LoremIpsum', tym: 'Kubík, David C., Milan', obr: '' },
    { nazev: 'Era of Ages', tym: 'Peko, Mirek', obr: '' },
    { nazev: 'Gatekeepers', tym: 'Aldy', obr: '' },
    { nazev: 'ReelGuard', tym: 'Kuba, Richi', obr: '' },
  ],

  kategorie: {
    concept: { nazev: '', tym: '', podil: '' }, // podil = např. '45 %'
    gameplay: { nazev: '', tym: '', podil: '' },
    execution: { nazev: '', tym: '', podil: '' },
  },
  jirka: { nazev: '', tym: '', proc: '' },

  // Pořadí podle průměru bodů od lidí, kteří pro hru hlasovat mohli
  poradi: [
    { nazev: '', tym: '', prumer: '', obr: '' }, // 1. místo, obr = obrázek na celou plochu
    { nazev: '', tym: '', prumer: '' }, // 2. místo
    { nazev: '', tym: '', prumer: '' }, // 3. místo
  ],
};
