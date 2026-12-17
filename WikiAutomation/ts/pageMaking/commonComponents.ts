export {
	MakeIdentifierSection,
	MakePFECustomRecipesSection,
	MakeUsedInSection,
};
import {
	GetBlockFile,
	GetDisplayNameByIdentifier,
	GetImageLink,
	GetItemFile,
	GetWikiPagePath,
} from "../common.ts";
import { type CustomRecipeComponent, type IndexItem } from "../types.ts";

function MakeIdentifierSection(file: string, item: IndexItem) {
	if (item.components.type == "block") {
		const BLOCK_FILE = GetBlockFile(item);

		file = `${file}\n## <img src="https://minecraft.wiki/images/Name_Tag_JE3_BE2.png?cbdc1&#x26;format=original" alt="" data-size="line"> Identifier: <mark style="color:yellow;">**${BLOCK_FILE["minecraft:block"].description.identifier.replace(/_/g, "\\_")}**</mark> <a href="#identifier" id="identifier"></a>\n`;
	}
	if (item.components.type == "item") {
		const ITEM_FILE = GetItemFile(item);

		file = `${file}\n## <img src="https://minecraft.wiki/images/Name_Tag_JE3_BE2.png?cbdc1&#x26;format=original" alt="" data-size="line"> Identifier: <mark style="color:yellow;">**${ITEM_FILE["minecraft:item"].description.identifier.replace(/_/g, "\\_")}**</mark> <a href="#identifier" id="identifier"></a>\n`;
	}
	return file;
}

function MakePFECustomRecipesSection(file: string, item: IndexItem) {
	// Get Block And/Or item file
	let itemFile, blockFile, type;
	if (item.components.block_file_path) {
		blockFile = GetBlockFile(item);
		type = "block";
	} else if (item.components.item_file_path) {
		itemFile = GetItemFile(item);

		type = type == "block" ? "block/item" : "item";
	} else return file;

	// Check for custom recipe component
	let recipeComponent: CustomRecipeComponent = {
		id: "",
		name: "ERROR",
	};
	if (itemFile)
		recipeComponent = itemFile["minecraft:item"].components[
			"poke_pfe:recipe_item"
		]
			? itemFile["minecraft:item"].components["poke_pfe:recipe_item"]
			: recipeComponent;
	else if (blockFile)
		recipeComponent = blockFile["minecraft:block"].components[
			"poke_pfe:recipe_block"
		]
			? blockFile["minecraft:block"].components["poke_pfe:recipe_block"]
			: recipeComponent;
	else return file;

	if (recipeComponent.id == "") return file;
	// Check that recipes exist on the file
	let customRecipesComponent =
		type == "block"
			? blockFile?.["minecraft:block"].components["poke_pfe:custom_recipes"]
			: type == "item"
				? itemFile?.["minecraft:item"].components["poke_pfe:custom_recipes"]
				: undefined;
	if (!customRecipesComponent || customRecipesComponent.length == 0)
		return file;
	// Add recipe tab

	//TODO: Sort by recipe group
	file = `${file}\n## <img src="https://github.com/ItsMePok/PFE/blob/wikiAssets/wikiMain/upgrade.png?raw=true" alt="" data-size="line"> Recipes:\n\n<details>\n\n<summary>Recipes</summary>\n`;

	// Add elements
	for (const RECIPE of customRecipesComponent) {
		const RECIPE_RESULT = RECIPE.result.at(0)?.split(/:/g);
		if (!RECIPE_RESULT) {
			console.error(
				`RESULTING RECIPE DOES NOT MATCH SYNTAX AMOUNT:NAMESPACE\n- FILE:\n	-	${JSON.stringify(RECIPE)}`,
			);
			continue;
		}
		const RESULT_AMOUNT = Number(RECIPE_RESULT?.at(0));
		const RESULT_IDENTIFIER = `${RECIPE_RESULT?.at(1)}:${RECIPE_RESULT?.at(2)}`;
		const RESULT_IMAGE = GetImageLink(RESULT_IDENTIFIER);
		const RESULT_PATH = GetWikiPagePath(item.identifier, RESULT_IDENTIFIER);
		const RESULT_NAME = GetDisplayNameByIdentifier(RESULT_IDENTIFIER);

		//Start Tab
		file = `${file}\n<h2 align="center">${RESULT_AMOUNT}${RESULT_AMOUNT > 1 ? "x" : ""} <img src="${RESULT_IMAGE}" alt="${RESULT_NAME}" data-size="line"> <a href="${RESULT_PATH}">${RESULT_NAME}</a></h2>\n\n<table data-view="cards"><thead><tr><th>Item</th><th>Amount</th></tr></thead><tbody><tr>`;

		//Add Ingreidents:
		for (const INGREDIENT of RECIPE.items) {
			const ITEM = INGREDIENT.split(/:/g);
			if (!ITEM) {
				console.error(
					`ITEM DOES NOT MATCH SYNTAX AMOUNT:NAMESPACE\nITEM: ${ITEM}\n- FILE:\n	-	${JSON.stringify(RECIPE)}`,
				);
				continue;
			}
			const INGREDIENT_AMOUNT = Number(ITEM?.at(0));
			const INGREDIENT_IDENTIFIER = `${ITEM?.at(1)}:${ITEM?.at(2)}`;
			const INGREDIENT_IMAGE = GetImageLink(INGREDIENT_IDENTIFIER);
			const INGREDIENT_PATH = GetWikiPagePath(
				item.identifier,
				INGREDIENT_IDENTIFIER,
			);
			const INGREDIENT_NAME = GetDisplayNameByIdentifier(INGREDIENT_IDENTIFIER);

			file = `${file} <td><img src="${INGREDIENT_IMAGE}" alt="${INGREDIENT_NAME}" data-size="line"> <a href="${INGREDIENT_PATH}">${INGREDIENT_NAME}</a></td><td>${INGREDIENT_AMOUNT}</td></tr>`;
		}

		//End card
		file = `${file}</tr></tbody></table>\n`;
	}

	// End Tab:
	file = `${file}\n</details>\n`;
	return file;
}

function MakeUsedInSection(file: string, item: IndexItem) {
	if (item.components.used_in) {
		/*
## Used in making:
		<DROPDOWN>
		* IMAGE <Linked Name>
		<END DROPDOWN>
		*/
		file = `${file}\n## <img src="https://github.com/ItsMePok/PFE/blob/wikiAssets/wikiMain/upgrade.png?raw=true" alt="" data-size="line"> Used in recipes for:\n\n<details>\n\n<summary>Items</summary>\n`;
		for (const RESULT of item.components.used_in) {
			file = `${file}\n  * <img src="${GetImageLink(RESULT)}" alt="${GetDisplayNameByIdentifier(RESULT)}." data-size="line"> <a href="${GetWikiPagePath(item.identifier, RESULT)}">${GetDisplayNameByIdentifier(RESULT)}</a>\n`;
		}
		file = `${file}\n</details>\n`;
	}

	return file;
}
