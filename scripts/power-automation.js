const MODULE_ID = "malexp-foundryvtt";
const AUTOMATION_VERSION = 2;
const ARMOUR_KEY = "system.combat.armourModifier";
const WEAPON_SKILL_KEY = "system.characteristics.ws.modifier";

const POWER_DATA = {
    "conceal-reveal": {
        discipline: "runebattle",
        names: ["Ocultar / Revelar (Conceal / Reveal)"],
        effects: [
            {
                key: "conceal",
                nameKey: "MALEXP.Automation.Conceal.Name",
                scripts: [{
                    labelKey: "MALEXP.Automation.Conceal.Label",
                    trigger: "dialog",
                    script: "args.disCount = (args.disCount || 0) + 1;",
                    options: {
                        targeter: true,
                        hideScript: "return !args.weapon?.system?.isRanged;"
                    }
                }]
            },
            {
                key: "reveal",
                nameKey: "MALEXP.Automation.Reveal.Name",
                scripts: [{
                    labelKey: "MALEXP.Automation.Reveal.Label",
                    trigger: "dialog",
                    script: "args.advCount = (args.advCount || 0) + 1;",
                    options: { targeter: true }
                }]
            }
        ]
    },
    embolden: {
        discipline: "runebattle",
        names: ["Envalentonar (Embolden)"],
        effects: [{
            key: "embolden",
            nameKey: "MALEXP.Automation.Embolden.Name",
            scripts: [
                {
                    labelKey: "MALEXP.Automation.Embolden.ClearConditions",
                    trigger: "immediate",
                    script: 'await this.actor.removeCondition("frightened"); await this.actor.removeCondition("pinned");'
                },
                {
                    labelKey: "MALEXP.Automation.Embolden.AdvantageTests",
                    trigger: "dialog",
                    script: `
                        const skill = args.skill ?? args.skillItem?.system?.key;
                        const characteristic = args.characteristic ?? args.data?.characteristic;
                        if (skill === "discipline" || characteristic === "wil") {
                            args.advCount = (args.advCount || 0) + 1;
                        }
                    `
                }
            ]
        }]
    },
    horrify: {
        discipline: "runebattle",
        names: ["Aterrorizar (Horrify)"],
        effects: [{
            key: "horrify",
            nameKey: "MALEXP.Automation.Horrify.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.Horrify.Label",
                trigger: "immediate",
                script: 'await this.actor.addCondition("frightened");',
                options: { deleteEffect: true }
            }]
        }]
    },
    "enhance-drain": {
        discipline: "runebattle",
        names: ["Potenciar / Drenar (Enhance / Drain)"],
        effects: [
            {
                key: "enhance",
                nameKey: "MALEXP.Automation.Enhance.Name",
                changes: [{ key: WEAPON_SKILL_KEY, mode: 2, value: 10 }],
                scripts: [{
                    labelKey: "MALEXP.Automation.Enhance.Label",
                    trigger: "preRollWeaponTest",
                    script: `
                        if (!args.item?.system?.isMelee) return;
                        args.data.SL = (Number(args.data.SL) || 0) + 1;
                    `
                }]
            },
            {
                key: "drain",
                nameKey: "MALEXP.Automation.Drain.Name",
                changes: [{ key: WEAPON_SKILL_KEY, mode: 2, value: -10 }],
                scripts: [{
                    labelKey: "MALEXP.Automation.Drain.Label",
                    trigger: "preRollWeaponTest",
                    script: `
                        if (!args.item?.system?.isMelee) return;
                        args.data.SL = (Number(args.data.SL) || 0) - 1;
                    `
                }]
            }
        ]
    },
    "protect-jinx": {
        discipline: "runebattle",
        names: ["Proteger / Maldecir (Protect / Jinx)"],
        effects: [
            {
                key: "protect",
                nameKey: "MALEXP.Automation.Protect.Name",
                changes: [{ key: ARMOUR_KEY, mode: 2, value: 2 }],
                scripts: [{
                    labelKey: "MALEXP.Automation.Protect.Label",
                    trigger: "preTakeDamage",
                    script: `
                        const sl = Number(this.effect.system.sourceData?.test?.result?.SL) || 0;
                        const extra = Math.floor(Math.max(0, sl - 1) / 2);
                        if (extra > 0) {
                            args.modifiers.push({ value: -extra, label: this.effect.name, armour: true });
                        }
                    `
                }]
            },
            {
                key: "jinx",
                nameKey: "MALEXP.Automation.Jinx.Name",
                scripts: [{
                    labelKey: "MALEXP.Automation.Jinx.Label",
                    trigger: "preTakeDamage",
                    script: `
                        const sl = Number(this.effect.system.sourceData?.test?.result?.SL) || 0;
                        const reduction = 2 + Math.floor(Math.max(0, sl - 1) / 2);
                        const armour = Math.max(0, Number(args.locationData?.armour) || 0);
                        const applied = Math.min(armour, reduction);
                        if (applied > 0) {
                            args.modifiers.push({ value: applied, label: this.effect.name, armour: true });
                        }
                    `
                }]
            }
        ]
    },
    "empower-enervate": {
        discipline: "runebattle",
        names: ["Vigorizar / Enervar (Empower / Enervate)"],
        effects: [
            {
                key: "empower",
                nameKey: "MALEXP.Automation.Empower.Name",
                scripts: [{
                    labelKey: "MALEXP.Automation.Empower.Label",
                    trigger: "computeDamageAttacker",
                    script: `
                        const item = args.item ?? args.test?.item ?? args.opposed?.attackerTest?.item;
                        if (!item?.system?.isMelee) return;
                        const sl = Number(args.test?.result?.SL ?? args.opposed?.attackerTest?.result?.SL) || 0;
                        args.damage = Number(args.damage) + 2 + Math.floor(Math.max(0, sl - 1) / 2);
                    `
                }]
            },
            {
                key: "enervate",
                nameKey: "MALEXP.Automation.Enervate.Name",
                scripts: [{
                    labelKey: "MALEXP.Automation.Enervate.Label",
                    trigger: "computeDamageAttacker",
                    script: `
                        const item = args.item ?? args.test?.item ?? args.opposed?.attackerTest?.item;
                        if (!item?.system?.isMelee) return;
                        const sl = Number(args.test?.result?.SL ?? args.opposed?.attackerTest?.result?.SL) || 0;
                        const reduction = 2 + Math.floor(Math.max(0, sl - 1) / 2);
                        args.damage = Math.max(1, Number(args.damage) - reduction);
                    `
                }]
            }
        ]
    },
    guide: {
        discipline: "runesfate",
        names: ["Guía (Guide)"],
        effects: [{
            key: "guide",
            nameKey: "MALEXP.Automation.Guide.Name",
            scripts: [{
                labelKey: "MALEXP.Automation.Guide.Label",
                trigger: "dialog",
                script: "args.advCount = (args.advCount || 0) + 1;",
                options: {
                    hideScript: "return !args.weapon?.system?.isRanged;"
                }
            }]
        }]
    },
    doom: {
        discipline: "runesfate",
        names: ["Fatalidad (Doom)"],
        effects: [{
            key: "doom",
            nameKey: "MALEXP.Automation.Doom.Name",
            scripts: [{
                labelKey: "MALEXP.Automation.Doom.Label",
                trigger: "dialog",
                script: "args.advCount = (args.advCount || 0) + 1;",
                options: { targeter: true }
            }]
        }]
    },
    fortune: {
        discipline: "runesfate",
        names: ["Fortuna (Fortune)"],
        effects: [{
            key: "fortune",
            nameKey: "MALEXP.Automation.Fortune.Name",
            scripts: [{
                labelKey: "MALEXP.Automation.Fortune.Label",
                trigger: "preTakeDamage",
                script: `
                    const bonus = Math.max(0, Number(this.actor.system.characteristics.wil.bonus) || 0);
                    if (bonus === 0) return;
                    const roll = await new Roll(\`\${bonus}d10\`).evaluate();
                    if (game.dice3d) await game.dice3d.showForRoll(roll);
                    await roll.toMessage({ flavor: this.effect.name });
                    const results = roll.terms.flatMap(term => term.results || []);
                    const successes = results.filter(result => result.result >= 7).length;
                    args.value = Math.max(0, Number(args.value) - successes * 2);
                `
            }]
        }]
    }
};

const POWER_KEY_BY_NAME = new Map(
    Object.entries(POWER_DATA).flatMap(([key, data]) => data.names.map(name => [name, key]))
);

function makeEffectData(key, definition) {
    return {
        name: game.i18n.localize(definition.nameKey),
        img: "icons/svg/aura.svg",
        transfer: false,
        changes: definition.changes || [],
        flags: {
            [MODULE_ID]: {
                automationEffect: key,
                requiresSustain: definition.requiresSustain !== false
            }
        },
        system: {
            transferData: { type: "target" },
            scriptData: definition.scripts.map(({ labelKey, ...script }) => ({
                ...script,
                label: game.i18n.localize(labelKey)
            }))
        }
    };
}

function responsibleUser(actor) {
    const activeGM = game.users.find(user => user.active && user.isGM);
    if (activeGM) return activeGM.id;

    return game.users.find(user => user.active && actor.testUserPermission(user, "OWNER"))?.id;
}

function isResponsibleUser(actor) {
    return responsibleUser(actor) === game.user.id;
}

async function ensurePowerAutomation(item) {
    if (item.type !== "power" || !item.parent || item.parent.documentName !== "Actor") return;

    const powerKey = item.getFlag(MODULE_ID, "powerKey") || POWER_KEY_BY_NAME.get(item.name);
    const definition = POWER_DATA[powerKey];
    if (!definition || item.system.discipline !== definition.discipline) return;
    if (!isResponsibleUser(item.parent)) return;

    if (!item.getFlag(MODULE_ID, "powerKey")) {
        await item.setFlag(MODULE_ID, "powerKey", powerKey);
    }
    if (item.getFlag(MODULE_ID, "automationVersion") === AUTOMATION_VERSION
        && item.getFlag(MODULE_ID, "automationLanguage") === game.i18n.lang) return;

    const existing = item.effects.filter(effect => effect.getFlag(MODULE_ID, "automationEffect"));
    if (existing.length) {
        await item.deleteEmbeddedDocuments("ActiveEffect", existing.map(effect => effect.id));
    }

    const effects = definition.effects.map(effect => makeEffectData(effect.key, effect));
    if (effects.length) {
        await item.createEmbeddedDocuments("ActiveEffect", effects);
    }
    await item.setFlag(MODULE_ID, "automationVersion", AUTOMATION_VERSION);
    await item.setFlag(MODULE_ID, "automationLanguage", game.i18n.lang);
}

function allWorldActors() {
    const actors = new Map(game.actors.contents.map(actor => [actor.uuid, actor]));
    for (const scene of game.scenes.contents) {
        for (const token of scene.tokens) {
            if (token.actor) actors.set(token.actor.uuid, token.actor);
        }
    }
    return [...actors.values()];
}

function sustainingPowerUuids(actor) {
    return new Set((actor.system.warp?.sustaining?.list || [])
        .map(power => typeof power === "string" ? power : power.uuid)
        .filter(Boolean));
}

async function removePowerEffects(sourceActor, itemUuid = null) {
    if (!sourceActor) return;
    const sustained = sustainingPowerUuids(sourceActor);

    for (const actor of allWorldActors()) {
        if (!isResponsibleUser(actor)) continue;
        const effects = actor.effects.filter(effect => {
            if (!effect.getFlag(MODULE_ID, "automationEffect")) return false;
            if (effect.origin !== sourceActor.uuid) return false;
            if (itemUuid) return effect.system.sourceData.item === itemUuid;
            if (effect.getFlag(MODULE_ID, "requiresSustain") === false) return false;
            return !sustained.has(effect.system.sourceData.item);
        });

        for (const effect of effects) {
            await effect.delete();
        }
    }
}

function sustainingListChanged(changes) {
    const path = "system.warp.sustaining.list";
    return Object.prototype.hasOwnProperty.call(changes, path)
        || foundry.utils.getProperty(changes, path) !== undefined
        || Object.keys(changes).some(key => key.startsWith("system.warp.sustaining."));
}

Hooks.once("ready", async () => {
    Hooks.on("createItem", (item) => {
        ensurePowerAutomation(item).catch(error => {
            console.error(`${MODULE_ID}: failed to add automation to ${item.name}`, error);
            ui.notifications.error(game.i18n.format("MALEXP.Notifications.AutomationAddFailed", { name: item.name }));
        });
    });

    Hooks.on("updateActor", (actor, changes) => {
        if (!sustainingListChanged(changes)) return;
        removePowerEffects(actor).catch(error => {
            console.error(`${MODULE_ID}: failed to reconcile sustained powers for ${actor.name}`, error);
            ui.notifications.error(game.i18n.format("MALEXP.Notifications.SustainedEffectsCleanupFailed", { name: actor.name }));
        });
    });

    Hooks.on("deleteItem", (item) => {
        if (item.type !== "power" || item.parent?.documentName !== "Actor") return;
        removePowerEffects(item.parent, item.uuid).catch(error => {
            console.error(`${MODULE_ID}: failed to remove effects from deleted power ${item.name}`, error);
            ui.notifications.error(game.i18n.format("MALEXP.Notifications.DeletedPowerCleanupFailed", { name: item.name }));
        });
    });

    Hooks.on("renderChatMessageHTML", (message, html) => {
        if (message.system?.test?.result?.outcome !== "failure") return;
        html.querySelectorAll('button[data-action="applyTargetEffect"]').forEach(button => button.remove());
    });

    for (const actor of allWorldActors()) {
        for (const item of actor.items) {
            try {
                await ensurePowerAutomation(item);
            } catch (error) {
                console.error(`${MODULE_ID}: failed to add automation to ${item.name}`, error);
                ui.notifications.error(game.i18n.format("MALEXP.Notifications.AutomationAddFailed", { name: item.name }));
            }
        }
        try {
            await removePowerEffects(actor);
        } catch (error) {
            console.error(`${MODULE_ID}: failed to remove effects from powers no longer sustained by ${actor.name}`, error);
        }
    }
});
