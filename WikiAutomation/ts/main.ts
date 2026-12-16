import index from "../index.json" with { type: "json" };

import { writeFileSync } from "fs";

import { VERSION } from "./consts.ts";
import { type IndexItem, type IndexFile } from "./types.ts";
import { GetDisplayNameByIdentifier, GetImageLink } from "./common.ts";
import {
	MakeIdentifierSection,
	MakePFECustomRecipesSection,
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
	AddWikiPageToIndex,
} from "./index/indexFunctions.ts";

AddBlocksToIndex(index as IndexFile);
AddItemsToIndex(index as IndexFile);
AddRecipesToIndex(index as IndexFile);
AddWikiPageToIndex(index as IndexFile);
AddBlockLootTableToIndexItem(index as IndexFile);

/*
FILE STRUCTURE:
---
description: Last updated to match vX.XX.XX
---

TITLE

Main IMAGE

COMPONENTS 

*/

for (let data of index.index) {
	const item = data as unknown as IndexItem;
	if (!item.wiki_page) {
		continue;
	}
	//if (item.run == false) continue;
	const FILE_LOCATION = `${item.wiki_page}`;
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

	//Add automated disclaimer:
	file = `${file}\nThis page was generated automatically (NOT BY AI). there may be some broken links or improperly formatted information while I continue to develop this tool\n`;
	//Write File:
	writeFileSync(FILE_LOCATION, file, { encoding: "utf8" });
}
