const MODULE_ID = "malexp-foundryvtt";
const AUTOMATION_VERSION = 3;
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
                labelKey: "MALEXP.Automation.Guide.Advantage",
                trigger: "dialog",
                script: "args.advCount = (args.advCount || 0) + 1;",
                options: {
                    hideScript: "return !args.weapon?.system?.isRanged;"
                }
            }, {
                labelKey: "MALEXP.Automation.Guide.Reverse",
                trigger: "dialog",
                script: "return;",
                options: {
                    hideScript: 'return args.data?.skill !== "ranged" || this.effect.getFlag("malexp-foundryvtt", "guideReversalUsed");',
                    submissionScript: 'await this.effect.setFlag("malexp-foundryvtt", "guideReversalPending", true);'
                }
            }, {
                labelKey: "MALEXP.Automation.Guide.ResolveReverse",
                trigger: "rollSkillTest",
                script: `
                    if (!this.effect.getFlag("malexp-foundryvtt", "guideReversalPending")) return;
                    await this.effect.unsetFlag("malexp-foundryvtt", "guideReversalPending");
                    if (args.result?.outcome !== "failure") return;
                    await this.effect.setFlag("malexp-foundryvtt", "guideReversalUsed", true);
                    await args.modify({ data: { reverse: true } });
                `
            }, {
                labelKey: "MALEXP.Automation.Guide.ResetReverse",
                trigger: "startTurn",
                script: `
                    await this.effect.unsetFlag("malexp-foundryvtt", "guideReversalUsed");
                    await this.effect.unsetFlag("malexp-foundryvtt", "guideReversalPending");
                `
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
            }, {
                labelKey: "MALEXP.Automation.Doom.Penetration",
                trigger: "preTakeDamage",
                script: `
                    if (!args.opposed?.attackerTest) return;
                    args.penetrating = (Number(args.penetrating) || 0) + 2;
                `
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
    },
    "quicken-restrain": {
        discipline: "runebattle",
        names: ["Acelerar / Refrenar (Quicken / Restrain)"],
        effects: [{
            key: "quicken",
            nameKey: "MALEXP.Automation.Quicken.Name",
            changes: [
                { key: "system.combat.speed.land.modifier", mode: 2, value: 2 },
                { key: "system.combat.speed.fly.modifier", mode: 2, value: 2 }
            ],
            requiresSustain: false,
            duration: { rounds: 1 },
            scripts: [{
                labelKey: "MALEXP.Automation.Quicken.Label",
                trigger: "immediate",
                script: "this.script.notification(game.i18n.localize(\"MALEXP.Automation.Quicken.MovePrompt\"));",
                options: { deleteEffect: false }
            }]
        }, {
            key: "restrain",
            nameKey: "MALEXP.Automation.Restrain.Name",
            changes: [
                { key: "system.combat.speed.land.modifier", mode: 2, value: -1 },
                { key: "system.combat.speed.fly.modifier", mode: 2, value: -1 }
            ],
            requiresSustain: false,
            duration: { rounds: 1 },
            scripts: [{
                labelKey: "MALEXP.Automation.Restrain.Label",
                trigger: "immediate",
                script: "this.script.notification(game.i18n.localize(\"MALEXP.Automation.Restrain.MovePrompt\"));",
                options: { deleteEffect: false }
            }]
        }]
    },
    executioner: {
        discipline: "runesfate",
        names: ["Verdugo (Executioner)"],
        effects: [{
            key: "executioner-primary",
            nameKey: "MALEXP.Automation.Executioner.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.Executioner.Primary",
                trigger: "immediate",
                script: `
                    const sourceTest = this.effect.sourceTest;
                    const sourceActor = this.effect.sourceActor;
                    if (!sourceTest || !sourceActor) throw new Error("Executioner requires its source Power Test.");
                    const testId = sourceTest.context.messageId;
                    if (!testId) throw new Error("Executioner source test has no message ID.");
                    await sourceActor.unsetFlag("malexp-foundryvtt", "executionerChainReady");
                    const sl = Number(sourceTest.result.SL) || 0;
                    const woundsBefore = Number(this.actor.system.combat.wounds.value) || 0;
                    const woundsMax = Number(this.actor.system.combat.wounds.max) || 0;
                    const damage = await this.actor.applyDamage(6 + sl, { ignoreAP: true, message: true });
                    const reachedWoundLimit = woundsMax > 0
                        && woundsBefore + Number(damage.woundsGained || 0) >= woundsMax;
                    if (!reachedWoundLimit && !this.actor.hasCondition("incapacitated")) return;
                    const killed = await Dialog.confirm({
                        title: game.i18n.localize("MALEXP.Automation.Executioner.KillTitle"),
                        content: game.i18n.localize("MALEXP.Automation.Executioner.KillPrompt")
                    });
                    if (killed) {
                        await sourceActor.setFlag("malexp-foundryvtt", "executionerChainReady", {
                            testId,
                            primaryActorUuid: this.actor.uuid
                        });
                    }
                `,
                options: { deleteEffect: true }
            }]
        }, {
            key: "executioner-chain",
            nameKey: "MALEXP.Automation.Executioner.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.Executioner.Chain",
                trigger: "immediate",
                script: `
                    const sourceTest = this.effect.sourceTest;
                    const sourceActor = this.effect.sourceActor;
                    if (!sourceTest || !sourceActor) throw new Error("Executioner requires its source Power Test.");
                    const ready = sourceActor.getFlag("malexp-foundryvtt", "executionerChainReady");
                    if (ready?.testId !== sourceTest.context.messageId || ready.primaryActorUuid === this.actor.uuid) {
                        ui.notifications.warn(game.i18n.localize("MALEXP.Automation.Executioner.ChainUnavailable"));
                        return;
                    }
                    const sl = Number(sourceTest.result.SL) || 0;
                    await this.actor.applyDamage(4 + sl, { ignoreAP: true, message: true });
                    await sourceActor.unsetFlag("malexp-foundryvtt", "executionerChainReady");
                `,
                options: { deleteEffect: true }
            }]
        }]
    },
    "mind-war": {
        discipline: "runesfate",
        names: ["Guerra Mental (Mind War)"],
        effects: [{
            key: "mind-war",
            nameKey: "MALEXP.Automation.MindWar.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.MindWar.Label",
                trigger: "immediate",
                script: `
                    const sourceTest = this.effect.sourceTest;
                    if (!sourceTest) throw new Error("Mind War requires its source Power Test.");
                    const resistance = await this.actor.setupCharacteristicTest("wil", {
                        appendTitle: " - " + this.effect.name
                    });
                    if (!resistance) return;
                    const difference = Number(sourceTest.result.SL) - Number(resistance.result.SL);
                    if (!Number.isFinite(difference)) throw new Error("Mind War requires both test SL results.");
                    if (difference <= 0) return;
                    const roll = await new Roll("1d10").evaluate();
                    if (game.dice3d) await game.dice3d.showForRoll(roll);
                    await roll.toMessage({ flavor: this.effect.name });
                    await this.actor.applyDamage(roll.total + difference, { ignoreAP: true, message: true });
                    await this.actor.addCondition("stunned", null, { duration: { rounds: 1 } });
                `,
                options: { deleteEffect: true }
            }]
        }]
    },
    "eldritch-storm": {
        discipline: "runesfate",
        names: ["Tormenta Sobrenatural (Eldritch Storm)"],
        effects: [{
            key: "eldritch-storm",
            nameKey: "MALEXP.Automation.EldritchStorm.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.EldritchStorm.Label",
                trigger: "immediate",
                script: `
                    const sourceTest = this.effect.sourceTest;
                    if (!sourceTest) throw new Error("Eldritch Storm requires its source Power Test.");
                    const sl = Number(sourceTest.result.SL) || 0;
                    await this.actor.applyDamage(8 + sl, { message: true });
                    await this.actor.addCondition("prone");
                    const test = await this.actor.setupSkillTest({ key: "fortitude" }, {
                        appendTitle: " - " + this.effect.name
                    });
                    if (test?.failed) {
                        await this.actor.addCondition("stunned", null, { duration: { rounds: 1 } });
                    }
                `,
                options: { deleteEffect: true }
            }]
        }]
    },
    "shards-of-light": {
        discipline: "phantasmancy",
        names: ["Fragmentos de Luz (Shards of Light)"],
        effects: [{
            key: "shards-of-light",
            nameKey: "MALEXP.Automation.ShardsOfLight.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.ShardsOfLight.Label",
                trigger: "immediate",
                script: `
                    const sourceTest = this.effect.sourceTest;
                    if (!sourceTest) throw new Error("Shards of Light requires its source Power Test.");
                    const sl = Number(sourceTest.result.SL) || 0;
                    await this.actor.applyDamage(3 + sl, { message: true });
                    const test = await this.actor.setupSkillTest({ key: "reflexes" }, {
                        appendTitle: " - " + this.effect.name
                    });
                    if (test?.failed) {
                        await this.actor.addCondition("blinded", null, { duration: { rounds: 1 } });
                    }
                `,
                options: { deleteEffect: true }
            }]
        }]
    },
    "gaze-of-ynnead": {
        discipline: "revenant",
        names: ["Mirada de Ynnead (Gaze of Ynnead)"],
        effects: [{
            key: "gaze-of-ynnead",
            nameKey: "MALEXP.Automation.GazeOfYnnead.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.GazeOfYnnead.Label",
                trigger: "immediate",
                script: `
                    const sourceTest = this.effect.sourceTest;
                    const sourceActor = this.effect.sourceActor;
                    if (!sourceTest || !sourceActor) throw new Error("Gaze of Ynnead requires its source Power Test.");
                    const sl = Number(sourceTest.result.SL) || 0;
                    const woundsBefore = Number(this.actor.system.combat.wounds.value) || 0;
                    const woundsMax = Number(this.actor.system.combat.wounds.max) || 0;
                    const damage = await this.actor.applyDamage(5 + sl, { ignoreAP: true, message: true });
                    const reachedWoundLimit = woundsMax > 0
                        && woundsBefore + Number(damage.woundsGained || 0) >= woundsMax;
                    if (!reachedWoundLimit && !this.actor.hasCondition("incapacitated")) return;
                    const testId = sourceTest.context.messageId;
                    if (!testId || await sourceActor.getFlag("malexp-foundryvtt", "gazeChargeReduced") === testId) return;
                    const killed = await Dialog.confirm({
                        title: game.i18n.localize("MALEXP.Automation.GazeOfYnnead.KillTitle"),
                        content: game.i18n.localize("MALEXP.Automation.GazeOfYnnead.KillPrompt")
                    });
                    if (!killed) return;
                    await sourceActor.update({
                        "system.warp.charge": Math.max(0, sourceActor.system.warp.charge - 2)
                    });
                    await sourceActor.setFlag("malexp-foundryvtt", "gazeChargeReduced", testId);
                `,
                options: { deleteEffect: true }
            }]
        }]
    },
    "shield-of-ynnead": {
        discipline: "revenant",
        names: ["Escudo de Ynnead (Shield of Ynnead)"],
        effects: [{
            key: "shield-of-ynnead",
            nameKey: "MALEXP.Automation.ShieldOfYnnead.Name",
            changes: [{ key: ARMOUR_KEY, mode: 2, value: 2 }],
            scripts: [{
                labelKey: "MALEXP.Automation.ShieldOfYnnead.TrackScene",
                trigger: "immediate",
                script: `
                    if (canvas.scene) {
                        await this.effect.setFlag("malexp-foundryvtt", "shieldSceneId", canvas.scene.id);
                    }
                `
            }, {
                labelKey: "MALEXP.Automation.ShieldOfYnnead.Boost",
                trigger: "takeDamage",
                script: `
                    const woundsBefore = Number(this.actor.system.combat.wounds.value) || 0;
                    const woundsMax = Number(this.actor.system.combat.wounds.max) || 0;
                    const incoming = Number(args.woundsGained) || 0;
                    if (woundsMax <= 0 || woundsBefore + incoming < woundsMax) return;
                    if (this.effect.getFlag("malexp-foundryvtt", "shieldBoosted")) return;
                    const killed = await Dialog.confirm({
                        title: game.i18n.localize("MALEXP.Automation.ShieldOfYnnead.KillTitle"),
                        content: game.i18n.localize("MALEXP.Automation.ShieldOfYnnead.KillPrompt")
                    });
                    if (!killed) return;
                    const sourceActorUuid = this.effect.origin;
                    const sourceItemUuid = this.effect.system.sourceData.item;
                    const sceneId = this.effect.getFlag("malexp-foundryvtt", "shieldSceneId");
                    const actors = new Map(game.actors.contents.map(actor => [actor.uuid, actor]));
                    for (const scene of game.scenes.contents) {
                        for (const token of scene.tokens) {
                            if (token.actor) actors.set(token.actor.uuid, token.actor);
                        }
                    }
                    for (const actor of actors.values()) {
                        for (const shield of actor.effects.filter(effect =>
                            effect.getFlag("malexp-foundryvtt", "automationEffect") === "shield-of-ynnead"
                            && effect.origin === sourceActorUuid
                            && effect.system.sourceData.item === sourceItemUuid
                            && effect.getFlag("malexp-foundryvtt", "shieldSceneId") === sceneId
                            && !effect.getFlag("malexp-foundryvtt", "shieldBoosted")
                        )) {
                            const changes = shield.changes.map(change =>
                                change.key === "system.combat.armourModifier"
                                    ? { ...change, value: 4 }
                                    : change
                            );
                            await shield.update({ changes });
                            await shield.setFlag("malexp-foundryvtt", "shieldBoosted", true);
                        }
                    }
                `
            }]
        }]
    },
    "ancestors-grace": {
        discipline: "revenant",
        names: ["Gracia de los Ancestros (Ancestors' Grace)"],
        effects: [{
            key: "ancestors-grace",
            nameKey: "MALEXP.Automation.AncestorsGrace.Name",
            requiresSustain: false,
            duration: { rounds: 1 },
            scripts: [{
                labelKey: "MALEXP.Automation.AncestorsGrace.Label",
                trigger: "dialog",
                script: `
                    if (args.isAttack || args.data?.skill) {
                        args.advCount = (args.advCount || 0) + 1;
                    }
                `
            }]
        }]
    },
    "word-of-the-phoenix": {
        discipline: "revenant",
        names: ["Palabra del Fénix (Word of the Phoenix)"],
        effects: [{
            key: "word-of-the-phoenix",
            nameKey: "MALEXP.Automation.WordOfThePhoenix.Name",
            requiresSustain: false,
            scripts: [{
                labelKey: "MALEXP.Automation.WordOfThePhoenix.Label",
                trigger: "immediate",
                script: `
                    const maxWounds = Number(this.actor.system.combat.wounds.max) || 0;
                    const currentWounds = Number(this.actor.system.combat.wounds.value) || 0;
                    const wasIncapacitated = this.actor.hasCondition("incapacitated")
                        || (maxWounds > 0 && currentWounds >= maxWounds);
                    const revive = wasIncapacitated && await Dialog.confirm({
                        title: game.i18n.localize("MALEXP.Automation.WordOfThePhoenix.ReviveTitle"),
                        content: game.i18n.localize("MALEXP.Automation.WordOfThePhoenix.RevivePrompt")
                    });
                    if (revive) {
                        await this.actor.update({
                            "system.combat.wounds.value": Math.max(0, maxWounds - 1)
                        });
                        await this.actor.removeCondition("incapacitated");
                        if (this.actor.hasCondition("incapacitated")) {
                            await this.actor.removeCondition("incapacitated");
                        }
                    } else {
                        const roll = await new Roll("1d10").evaluate();
                        if (game.dice3d) await game.dice3d.showForRoll(roll);
                        const healing = roll.total + (Number(this.actor.system.characteristics.wil.bonus) || 0);
                        await this.actor.update({
                            "system.combat.wounds.value": Math.max(0, currentWounds - healing)
                        });
                        await roll.toMessage({ flavor: this.effect.name });
                    }
                    const conditionChoices = [
                        ["bleeding", "MALEXP.Automation.WordOfThePhoenix.Bleeding"],
                        ["stunned", "MALEXP.Automation.WordOfThePhoenix.Stunned"],
                        ["prone", "MALEXP.Automation.WordOfThePhoenix.Prone"]
                    ].filter(([condition]) => this.actor.hasCondition(condition));
                    if (!conditionChoices.length) return;
                    const options = conditionChoices.map(([condition, label]) =>
                        "<option value=\\"" + condition + "\\">" + game.i18n.localize(label) + "</option>"
                    ).join("");
                    const condition = await Dialog.prompt({
                        title: game.i18n.localize("MALEXP.Automation.WordOfThePhoenix.RemoveConditionTitle"),
                        content: "<form><select name=\\"condition\\">" + options + "</select></form>",
                        label: game.i18n.localize("MALEXP.Automation.WordOfThePhoenix.RemoveCondition"),
                        callback: html => html.find('[name="condition"]').val(),
                        rejectClose: false
                    });
                    if (condition) {
                        await this.actor.removeCondition(condition);
                        if (this.actor.hasCondition(condition)) {
                            await this.actor.removeCondition(condition);
                        }
                    }
                `,
                options: { deleteEffect: true }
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
        ...(definition.duration ? { duration: definition.duration } : {}),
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

async function resetShieldBonuses(canvas) {
    const sceneId = canvas?.scene?.id;
    if (!sceneId) return;

    for (const actor of allWorldActors()) {
        if (!isResponsibleUser(actor)) continue;
        const effects = actor.effects.filter(effect =>
            effect.getFlag(MODULE_ID, "shieldSceneId") === sceneId
            && effect.getFlag(MODULE_ID, "shieldBoosted")
        );
        for (const effect of effects) {
            const changes = effect.changes.map(change =>
                change.key === ARMOUR_KEY ? { ...change, value: 2 } : change
            );
            await effect.update({ changes });
            await effect.unsetFlag(MODULE_ID, "shieldBoosted");
            await effect.unsetFlag(MODULE_ID, "shieldSceneId");
        }
    }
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
    Hooks.on("canvasTearDown", canvas => {
        resetShieldBonuses(canvas).catch(error => {
            console.error(`${MODULE_ID}: failed to reset Shield of Ynnead bonuses`, error);
            ui.notifications.error(game.i18n.localize("MALEXP.Notifications.ShieldResetFailed"));
        });
    });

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
