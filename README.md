# Aeldari Psychic Powers

This module targets Foundry VTT 14 and the Imperium Maledictum system.

## Install

Copy this folder into Foundry's `Data/modules` directory, restart Foundry, and enable **Aeldari Psychic Powers** in a world using Imperium Maledictum.

The module registers four additional discipline labels. The system's existing Power item and Power Test remain responsible for rolling and tracking Warp Charge.

## Localization

Discipline labels, automation effects, action labels, and error notifications follow Foundry's English or Spanish language setting. The imported Power names and descriptions in `data/aeldari-psychic-powers.import.json` are currently in Spanish.

## Import the Items into a Compendium

Foundry VTT 11 and later use database folders for module compendia, so the import data is provided as JSON rather than a hand-built compendium database.

1. Use Foundry's Module Maker to create an Item compendium for this module, or open its existing Item compendium, and unlock it for editing.
2. Right-click the compendium and choose **Import Data**.
3. Select `data/aeldari-psychic-powers.import.json`.

Foundry 14 stores module compendia as database folders; the pack itself must be created in Foundry, which then updates the module manifest. The JSON contains 24 Power Items. `hard` is the system's difficulty key for -20, and `special` marks durations expressed in the notes.

## Automation

When a supported Power is added to an Actor, the module attaches target-effect buttons to its successful test card. Select affected tokens before using a button; area powers apply separately to each selected token, and the module does not measure templates or validate range. Buttons are hidden after a failed test. Existing sustained effects created by the module are removed when their caster stops sustaining that Power or deletes it. A GM client performs cleanup when one is active; otherwise, an active Actor owner does it.

Automation includes Conceal/Reveal, Embolden, Horrify, Enhance/Drain, Protect/Jinx, Quicken/Restrain, Empower/Enervate, Guide, Doom, Fortune, Executioner, Mind War, Eldritch Storm, Shards of Light, Gaze of Ynnead, Shield of Ynnead, Ancestors' Grace, and Word of the Phoenix. Mind War and area-power resistance tests use the system's normal test dialogs. Executioner's jump damage and the death-triggered bonuses for Shield of Ynnead and Gaze of Ynnead require GM confirmation. Word of the Phoenix asks which condition to remove and whether the ally was incapacitated this round.

Some actions remain manual: moving a token for Quicken, enforcing Restrain's Run/Disengage restriction, applying Conceal/Reveal to nearby allies and cover/stealth, and Jinx's force-field critical rerolls. Fog of Dreams, Mirror of Minds, Twilight Pathways, Veil of Tears, Webway Dance, and Unbind Souls do not yet have automation. The system's Power Test continues to track Warp Charge; this module does not replace those rules.
