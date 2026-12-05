Hooks.once("ready", () => {
    const config = game.impmal?.config;
    if (!config?.disciplines) {
        throw new Error("malexp-foundryvtt requires the Imperium Maledictum system.");
    }

    const disciplines = {
        runebattle: "MALEXP.Discipline.RunesOfBattle",
        runesfate: "MALEXP.Discipline.RunesOfFate",
        phantasmancy: "MALEXP.Discipline.Phantasmancy",
        revenant: "MALEXP.Discipline.Revenant"
    };

    for (const [key, label] of Object.entries(disciplines)) {
        config.disciplines[key] = label;
        config[key] = label;
    }
});
