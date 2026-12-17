import { readFileSync, writeFileSync } from "fs";
export { indexFile };
import { VERSION } from "./consts.ts";
import { type IndexItem, type IndexFile } from "./types.ts";
import { GetDisplayNameByIdentifier, GetImageLink } from "./common.ts";
import {
	MakeIdentifierSection,
	MakePFECustomRecipesSection,
	MakeUsedInSection,
} from "./pageMaking/commonComponents.ts";
import {
	MakeArmor,
	MakeAttackDamage,
	MakeCompostingChance,
	MakeDurability,
	MakeRarity,
	MakeStackSize,
} from "./pageMaking/itemComponents.ts";
import {
	MakeDestroySpeed,
	MakeMapColor,
	MakeNoteSound,
	MakeSnowLogging,
	MakeWaterLogging,
} from "./pageMaking/blockComponents.ts";
import { MakeObtainingSection } from "./pageMaking/obtainingFunctions.ts";
import {
	AddBlockLootTableToIndexItem,
	AddBlocksToIndex,
	AddItemsToIndex,
	AddRecipesToIndex,
	AddUsedInRecipesToIndex,
	AddWikiPageToIndex,
} from "./index/indexFunctions.ts";
let indexFile: IndexFile = {
	index: [],
};
// INDEX SHOULD BE REGENERATED EACH UPDATE
let indexStr = readFileSync("./WikiAutomation/index.json", {
	encoding: "utf8",
});
if (indexStr.includes(`index: [`)) {
	indexFile = JSON.parse(indexStr);
}

AddBlocksToIndex(indexFile as IndexFile);
AddItemsToIndex(indexFile as IndexFile);
AddRecipesToIndex(indexFile as IndexFile);
AddWikiPageToIndex(indexFile as IndexFile);
AddBlockLootTableToIndexItem(indexFile as IndexFile);
AddUsedInRecipesToIndex(indexFile as IndexFile);
writeFileSync("WikiAutomation/index.json", JSON.stringify(indexFile));
/*
FILE STRUCTURE:
---
description: Last updated to match vX.XX.XX
---

TITLE

Main IMAGE

COMPONENTS 

*/

for (let item of indexFile.index) {
	if (!item.wiki_page) {
		continue;
	}
	//if (item.run == false) continue;
	const FILE_LOCATION = `${item.wiki_page}`;
	//console.warn(FILE_LOCATION);
	let file = ``;

	//Make Page Description:
	file = `${file}---\ndescription: Last updated to match v${VERSION}\n---\n`;

	//Make Title:
	file = `${file}\n# ${GetDisplayNameByIdentifier(item.identifier)}\n`;

	//Make main image:
	file = `${file}\n<figure><img src="${GetImageLink(item.identifier)}" alt=""><figcaption></figcaption></figure>\n`;

	//Make Identifier:
	file = MakeIdentifierSection(file, item);

	//Make Rarity:
	file = MakeRarity(file, item);

	//Make Stack Size:
	file = MakeStackSize(file, item);

	//Make Attack Damage:
	file = MakeAttackDamage(file, item);

	//Make Armor:
	file = MakeArmor(file, item);

	//Make Waterlog:
	file = MakeWaterLogging(file, item);

	//Make Snowlog:
	file = MakeSnowLogging(file, item);

	//Make Note Sound:
	file = MakeNoteSound(file, item);

	//Make Map Color:
	file = MakeMapColor(file, item);

	//Make Durability & Repairing
	file = MakeDurability(file, item);

	//Make Composting Chance:
	file = MakeCompostingChance(file, item);

	//Make Break Info:
	file = MakeDestroySpeed(file, item);

	//Make Custom Recies Section:
	file = MakePFECustomRecipesSection(file, item);

	//Make Obtaining:
	file = MakeObtainingSection(file, item);

	//Make Used in Section:
	file = MakeUsedInSection(file, item);

	//Add automated disclaimer:
	file = `${file}\nThis page was generated automatically (NOT BY AI). there may be some broken links or improperly formatted information while I continue to develop this tool\n`;
	//Write File:
	writeFileSync(FILE_LOCATION, file, { encoding: "utf8" });
}
