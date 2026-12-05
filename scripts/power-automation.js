const MODULE_ID = "malexp-foundryvtt";
const AUTOMATION_VERSION = 1;
const ARMOUR_KEY = "system.combat.armourModifier";
const WEAPON_SKILL_KEY = "system.characteristics.ws.modifier";

const POWER_DATA = {
    "conceal-reveal": {
        discipline: "runebattle",
        names: ["Ocultar / Revelar (Conceal / Reveal)"],
        effects: [
            {
                key: "conceal",
                name: "Ocultar: Desventaja a ataques a distancia",
                scripts: [{
                    label: "Ocultar",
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
                name: "Revelar: Ventaja a los ataques",
                scripts: [{
                    label: "Revelar",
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
            name: "Envalentonar",
            scripts: [
                {
                    label: "Eliminar Asustado y Acobardado",
                    trigger: "immediate",
                    script: 'await this.actor.removeCondition("frightened"); await this.actor.removeCondition("pinned");'
                },
                {
                    label: "Ventaja en Disciplina y Voluntad",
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
            name: "Aterrorizar: Asustado (aplicar tras fallar Voluntad)",
            requiresSustain: false,
            scripts: [{
                label: "Aplicar Asustado",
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
                name: "Potenciar",
                changes: [{ key: WEAPON_SKILL_KEY, mode: 2, value: 10 }],
                scripts: [{
                    label: "+1 SL en ataques cuerpo a cuerpo",
                    trigger: "preRollWeaponTest",
                    script: `
                        if (!args.item?.system?.isMelee) return;
                        args.data.SL = (Number(args.data.SL) || 0) + 1;
                    `
                }]
            },
            {
                key: "drain",
                name: "Drenar",
                changes: [{ key: WEAPON_SKILL_KEY, mode: 2, value: -10 }],
                scripts: [{
                    label: "-1 SL en ataques cuerpo a cuerpo",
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
                name: "Proteger",
                changes: [{ key: ARMOUR_KEY, mode: 2, value: 2 }],
                scripts: [{
                    label: "Armadura adicional por SL",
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
                name: "Maldecir: reducir Armadura",
                scripts: [{
                    label: "Reducir Armadura hasta un mínimo de 0",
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
                name: "Vigorizar",
                scripts: [{
                    label: "+2 Daño cuerpo a cuerpo",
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
                name: "Enervar",
                scripts: [{
                    label: "-2 Daño cuerpo a cuerpo (mínimo 1)",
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
            name: "Guía: Ventaja en ataques a distancia",
            scripts: [{
                label: "Guía",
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
            name: "Fatalidad: Ventaja a los ataques",
            scripts: [{
                label: "Fatalidad",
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
            name: "Fortuna: reducir daño",
            scripts: [{
                label: "Fortuna",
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
        name: definition.name,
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
            scriptData: definition.scripts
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
    if (item.getFlag(MODULE_ID, "automationVersion") === AUTOMATION_VERSION) return;

    const existing = item.effects.filter(effect => effect.getFlag(MODULE_ID, "automationEffect"));
    if (existing.length) {
        await item.deleteEmbeddedDocuments("ActiveEffect", existing.map(effect => effect.id));
    }

    const effects = definition.effects.map(effect => makeEffectData(effect.key, effect));
    if (effects.length) {
        await item.createEmbeddedDocuments("ActiveEffect", effects);
    }
    await item.setFlag(MODULE_ID, "automationVersion", AUTOMATION_VERSION);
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
            ui.notifications.error(`No se pudo automatizar el poder ${item.name}. Revisa la consola.`);
        });
    });

    Hooks.on("updateActor", (actor, changes) => {
        if (!sustainingListChanged(changes)) return;
        removePowerEffects(actor).catch(error => {
            console.error(`${MODULE_ID}: failed to reconcile sustained powers for ${actor.name}`, error);
            ui.notifications.error(`No se pudieron retirar todos los efectos psíquicos de ${actor.name}. Revisa la consola.`);
        });
    });

    Hooks.on("deleteItem", (item) => {
        if (item.type !== "power" || item.parent?.documentName !== "Actor") return;
        removePowerEffects(item.parent, item.uuid).catch(error => {
            console.error(`${MODULE_ID}: failed to remove effects from deleted power ${item.name}`, error);
            ui.notifications.error(`No se pudieron retirar todos los efectos de ${item.name}. Revisa la consola.`);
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
                ui.notifications.error(`No se pudo automatizar el poder ${item.name}. Revisa la consola.`);
            }
        }
        try {
            await removePowerEffects(actor);
        } catch (error) {
            console.error(`${MODULE_ID}: failed to remove effects from powers no longer sustained by ${actor.name}`, error);
        }
    }
});
