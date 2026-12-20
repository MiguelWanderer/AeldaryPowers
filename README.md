# Aeldari Powers and Character Options

This module targets Foundry VTT 14 and the Imperium Maledictum system.

## Install

In Foundry's **Install Module** dialog, install from this manifest URL:

`https://raw.githubusercontent.com/MiguelWanderer/AeldaryPowers/main/module.json`

Alternatively, copy this folder into Foundry's `Data/modules` directory. Restart Foundry, then enable **Aeldari Powers and Character Options** in a world using Imperium Maledictum. Installing from the manifest lets Foundry check for releases and offer updates.

## Publishing updates

After changing the module, set the version in `module.json`, commit and push the changes, then push a matching version tag (for example, `v0.6.0`). The GitHub Actions release workflow rebuilds the compendia and publishes `module.zip`. Foundry can offer that release as an update to installations using the manifest URL; it does not sync unreleased commits.

The module registers four additional discipline labels and provides Aeldari character options. The system's existing Power item and Power Test remain responsible for rolling and tracking Warp Charge.

## Localization

Discipline labels, automation effects, action labels, and error notifications follow Foundry's English or Spanish language setting. The imported Power names and descriptions in `data/aeldari-psychic-powers.import.json` are currently in Spanish.

## Compendia

The module includes three ready-to-use Item compendia: **Aeldari Psychic Powers** (24 Power Items), **Aeldari Character Options** (44 Items), and **Aeldari Equipment** (52 native Items: 29 weapons, seven armour pieces, one force field, 13 equipment items, and two ammunition types). The equipment pack is grouped into Weapons, Armour, Equipment, and Ammunition. The four Origin Items grant their starter kit when applied; role-specific equipment choices remain manual. The module also includes the **Aeldari Path Mechanics** Journal compendium, with a general rules guide and one entry for each of the ten Paths. Power ratings above 4 are reduced to 4, except Guide and Executioner, which are rated 2. Enable the module in a world and open the Compendium Packs sidebar; no Module Maker or JSON import is required. Drag an Item to the relevant sidebar or use its **Import Entry** action to add a copy to the world.

The equipment profiles are original homebrew starting values and need playtesting. Ranged weapons start with a loaded magazine; add compatible ammunition to an Actor and select it on the weapon to enable reloading. The portable deflector uses Imperium Maledictum's native force-field reduction and overload behavior. Other situational bonuses and consumable effects are documented on the Items and must be applied manually where the system has no matching automation.

The JSON files in `data/` are the editable source data used to build the packs. If you change them, run `npm install` once and then `npm run build:packs` to regenerate the bundled Foundry VTT 14 compendia. The pack build uses the official Foundry VTT CLI.

## Import Aeldari Character Options

The character options source data is `data/aeldari-character-options.import.json`. It contains four native Origin Items, 21 Faction Items, eight native Role Items, and 11 Talent records.

Origins, Factions, and Roles use Imperium Maledictum's built-in Item types and can be selected in its character creator. Faction tables are not linked to Origins yet, so choose a Faction manually. Role Items configure three skill advances and two specialisation choices; suggested talents and role-specific equipment are selected manually. Applying an Origin adds its starter equipment from the Aeldari Equipment compendium. The Exodite Origin and Faction packages are explicitly provisional and need playtesting.

Imperium Maledictum has no native Path Item type, so each Path is represented by a zero-cost Talent record. A character starts on one Path and completes it after spending 1,000 XP on its listed Characteristics, Skills, and Specialisations. Switching Paths costs 100 XP; the number of completed Paths is limited by (Fellowship Bonus + Intelligence Bonus) / 2. Spending another 1,000 XP after completion makes the character Lost on that Path; this is permanent, and a completed Path cannot be revisited. Track XP and these states manually. The source draft does not define whether Exodites use these Paths, so that remains a GM decision. The free **Fisiología Aeldari** Talent records the common +5 Agility and Fast speed, which must also be applied manually. Characteristic and skill keys in the import file follow the system's current data model.

## Automation

When a supported Power is added to an Actor, the module attaches target-effect buttons to its successful test card. Select affected tokens before using a button; area powers apply separately to each selected token, and the module does not measure templates or validate range. Buttons are hidden after a failed test. Existing sustained effects created by the module are removed when their caster stops sustaining that Power or deletes it. A GM client performs cleanup when one is active; otherwise, an active Actor owner does it.

Automation includes Conceal/Reveal, Embolden, Horrify, Enhance/Drain, Protect/Jinx, Quicken/Restrain, Empower/Enervate, Guide, Doom, Fortune, Executioner, Mind War, Eldritch Storm, Shards of Light, Gaze of Ynnead, Shield of Ynnead, Ancestors' Grace, and Word of the Phoenix. Mind War and area-power resistance tests use the system's normal test dialogs. Executioner's jump damage and the death-triggered bonuses for Shield of Ynnead and Gaze of Ynnead require GM confirmation. Word of the Phoenix asks which condition to remove and whether the ally was incapacitated this round.

Some actions remain manual: moving a token for Quicken, enforcing Restrain's Run/Disengage restriction, applying Conceal/Reveal to nearby allies and cover/stealth, and Jinx's force-field critical rerolls. Fog of Dreams, Mirror of Minds, Twilight Pathways, Veil of Tears, Webway Dance, and Unbind Souls do not yet have automation. The system's Power Test continues to track Warp Charge; this module does not replace those rules.
