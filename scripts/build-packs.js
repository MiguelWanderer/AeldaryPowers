import { spawnSync } from "node:child_process";
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const moduleId = "malexp-foundryvtt";
const packDefinitions = [
    {
        source: "data/aeldari-psychic-powers.import.json",
        pack: "aeldari-psychic-powers",
        documentType: "Item",
        documentKey: "items",
        allowedTypes: new Set(["power"]),
        folders: [
            { _id: "aeldarifolder001", name: "Runas de Batalla" },
            { _id: "aeldarifolder002", name: "Runas del Destino" },
            { _id: "aeldarifolder003", name: "Fantasmancia" },
            { _id: "aeldarifolder004", name: "Revenant" }
        ],
        getFolderId: item => ({
            runebattle: "aeldarifolder001",
            runesfate: "aeldarifolder002",
            phantasmancy: "aeldarifolder003",
            revenant: "aeldarifolder004"
        })[item.system?.discipline]
    },
    {
        source: "data/aeldari-character-options.import.json",
        pack: "aeldari-character-options",
        documentType: "Item",
        documentKey: "items",
        allowedTypes: new Set(["origin", "faction", "role", "talent"]),
        folders: [
            { _id: "aeldarifolder101", name: "Orígenes" },
            { _id: "aeldarifolder102", name: "Facciones" },
            { _id: "aeldarifolder103", name: "Roles" },
            { _id: "aeldarifolder104", name: "Sendas" },
            { _id: "aeldarifolder105", name: "Talentos generales" }
        ],
        getFolderId: item => {
            if (item.type === "talent") {
                return item.name.startsWith("Senda:")
                    ? "aeldarifolder104"
                    : "aeldarifolder105";
            }
            return {
                origin: "aeldarifolder101",
                faction: "aeldarifolder102",
                role: "aeldarifolder103"
            }[item.type];
        }
    },
    {
        source: "data/aeldari-path-mechanics.import.json",
        pack: "aeldari-path-mechanics",
        documentType: "JournalEntry",
        documentKey: "journal",
        folders: [
            { _id: "aeldarifolder201", name: "Reglas generales" },
            { _id: "aeldarifolder202", name: "Sendas" }
        ],
        getFolderId: item => item._id === "aeldarijournal01"
            ? "aeldarifolder201"
            : "aeldarifolder202"
    },
    {
        source: [
            "data/aeldari-equipment.import.json",
            "data/aeldari-tactical-arsenal.import.json"
        ],
        pack: "aeldari-equipment",
        documentType: "Item",
        documentKey: "items",
        allowedTypes: new Set(["weapon", "protection", "forceField", "equipment", "ammo"]),
        folders: [
            { _id: "aeldarifolder301", name: "Armas" },
            { _id: "aeldarifolder302", name: "Armaduras" },
            { _id: "aeldarifolder303", name: "Equipo" },
            { _id: "aeldarifolder304", name: "Munición" }
        ],
        getFolderId: item => ({
            weapon: "aeldarifolder301",
            protection: "aeldarifolder302",
            forceField: "aeldarifolder302",
            equipment: "aeldarifolder303",
            ammo: "aeldarifolder304"
        })[item.type]
    }
];

const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "aeldari-packs-"));
const dataDirectory = path.join(temporaryDirectory, "Data");
const configDirectory = path.join(temporaryDirectory, "Config");
const temporaryModuleDirectory = path.join(dataDirectory, "modules", moduleId);
const cliPath = path.join(root, "node_modules", "@foundryvtt", "foundryvtt-cli", "fvtt.mjs");

try {
    await mkdir(temporaryModuleDirectory, { recursive: true });
    await mkdir(configDirectory, { recursive: true });
    await cp(path.join(root, "module.json"), path.join(temporaryModuleDirectory, "module.json"));
    await writeFile(
        path.join(configDirectory, "config.yml"),
        JSON.stringify({ dataPath: dataDirectory }),
        "utf8"
    );

    for (const definition of packDefinitions) {
        const sourceFiles = Array.isArray(definition.source) ? definition.source : [definition.source];
        const items = [];
        for (const sourceFile of sourceFiles) {
            const sourcePath = path.join(root, sourceFile);
            const sourceItems = JSON.parse(await readFile(sourcePath, "utf8"));
            if (!Array.isArray(sourceItems)) {
                throw new TypeError(`${sourceFile} must contain an array of Items.`);
            }
            items.push(...sourceItems);
        }

        const ids = new Set();
        const foldersById = new Map(definition.folders.map(folder => [folder._id, folder]));
        for (const item of items) {
            if (
                !item
                || typeof item._id !== "string"
                || !item.name
                || (definition.allowedTypes && !definition.allowedTypes.has(item.type))
            ) {
                throw new TypeError(`Invalid document in ${sourceFiles.join(", ")}: ${item?._id ?? "(missing ID)"}`);
            }
            if (ids.has(item._id)) {
                throw new Error(`Duplicate Item ID '${item._id}' in ${sourceFiles.join(", ")}.`);
            }
            ids.add(item._id);
        }

        const sourceDirectory = path.join(temporaryDirectory, definition.pack);
        const packPath = path.join(root, "packs", definition.pack);
        const temporaryPackPath = path.join(temporaryModuleDirectory, "packs", definition.pack);
        await mkdir(sourceDirectory, { recursive: true });
        await mkdir(temporaryPackPath, { recursive: true });

        for (const [index, folder] of definition.folders.entries()) {
            const document = {
                ...folder,
                type: definition.documentType,
                sorting: "a",
                folder: null,
                color: null,
                description: "",
                flags: {},
                _key: `!folders!${folder._id}`
            };
            const filename = `${String(index + 1).padStart(4, "0")}.json`;
            await writeFile(path.join(sourceDirectory, filename), `${JSON.stringify(document, null, 2)}\n`, "utf8");
        }

        for (const [index, item] of items.entries()) {
            const folderId = definition.getFolderId(item);
            if (!foldersById.has(folderId)) {
                throw new Error(`No folder configured for '${item.name}' in ${definition.source}.`);
            }
            const filename = `${String(index + definition.folders.length + 1).padStart(4, "0")}.json`;
            const document = {
                ...item,
                folder: folderId,
                _key: `!${definition.documentKey}!${item._id}`
            };
            await writeFile(path.join(sourceDirectory, filename), `${JSON.stringify(document, null, 2)}\n`, "utf8");
        }

        const result = spawnSync(process.execPath, [
            cliPath,
            "package",
            "pack",
            definition.pack,
            "--id",
            moduleId,
            "--type",
            "Module",
            "--directory",
            sourceDirectory
        ], {
            env: { ...process.env, APPDATA: configDirectory },
            stdio: "inherit"
        });
        if (result.error) throw result.error;
        if (result.status !== 0) {
            throw new Error(`Foundry CLI failed to build ${definition.pack} (exit code ${result.status}).`);
        }

        await rm(path.join(temporaryPackPath, "LOCK"), { force: true });
        await rm(packPath, { recursive: true, force: true });
        await mkdir(path.dirname(packPath), { recursive: true });
        await cp(path.join(temporaryModuleDirectory, "packs", definition.pack), packPath, { recursive: true });
        console.log(
            `Built ${definition.pack}: ${items.length} ${definition.documentType} documents and ${definition.folders.length} folders.`
        );
    }
} finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
}
