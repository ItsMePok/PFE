import {
  GetDisplayNameByIdentifier,
  GetImageLink,
  GetItemFile,
  GetWikiPagePath,
} from "../common.ts";
import { type IndexItem } from "../types.ts";
export {
  MakeStackSize,
  MakeRarity,
  MakeAttackDamage,
  MakeArmor,
  MakeDurability,
  MakeCompostingChance,
};

function MakeCompostingChance(file: string, item: IndexItem) {
  //## <img src="https://minecraft.wiki/images/thumb/Composter_(level_8)_BE2.png/150px-Composter_(level_8)_BE2.png?7ecec" alt="Composter" data-size="line"> [Composting Chance](https://minecraft.wiki/w/Composter#Composting): <mark style="color:yellow;">${CHANCE}</mark><a href="#composting-chance" id="composting-chance"></a>
  if (!item.components.item_file_path) return file;
  const ITEM_FILE = GetItemFile(item);
  const COMPOSTING_COMPONENT =
    ITEM_FILE["minecraft:item"].components["minecraft:compostable"];
  if (COMPOSTING_COMPONENT) {
    file = `${file}\n## <img src="https://minecraft.wiki/images/thumb/Composter_(level_8)_BE2.png/150px-Composter_(level_8)_BE2.png?7ecec" alt="Composter" data-size="line"> [Composting Chance](https://minecraft.wiki/w/Composter#Composting): <mark style="color:yellow;">${COMPOSTING_COMPONENT.composting_chance}%</mark><a href="#composting-chance" id="composting-chance"></a>\n`;
  }
  return file;
}

function MakeDurability(file: string, item: IndexItem) {
  if (!item.components.item_file_path) return file;
  const ITEM_FILE = GetItemFile(item);
  const DURABILITY_COMPONENT =
    ITEM_FILE["minecraft:item"].components["minecraft:durability"];
  const REPAIRABLE_COMPONENT =
    ITEM_FILE["minecraft:item"].components["minecraft:repairable"];

  if (DURABILITY_COMPONENT) {
    file = `${file}\n## <img src="https://minecraft.wiki/images/thumb/Anvil_(N)_JE3.png/150px-Anvil_(N)_JE3.png?d438e" alt="Anvil." data-size="line"> Durability: <mark style="color:yellow;">${DURABILITY_COMPONENT.max_durability}</mark> <a href="#durability" id="durability"></a>\n`;

    if (DURABILITY_COMPONENT.damage_chance) {
      file = `${file}\n* Damage Chance:\n  * Min: <mark style="color:yellow;">${DURABILITY_COMPONENT.damage_chance.min}%</mark>\n  * Max <mark style="color:yellow;">${DURABILITY_COMPONENT.damage_chance.max}%</mark>\n`;
    }

    if (REPAIRABLE_COMPONENT) {
      file = `${file}\n* Repairs with:`;
      for (const ITEMS of REPAIRABLE_COMPONENT.repair_items) {
        for (const ITEM of ITEMS.items) {
          if (typeof ITEM == "object") {
            console.warn("ITEM TAG PARSING NOT SETUP");
            continue;
          }
          if (
            ITEMS.repair_amount == "q.max_durability" ||
            ITEMS.repair_amount == "query.max_durability"
          ) {
            ITEMS.repair_amount = DURABILITY_COMPONENT.max_durability;
          }

          file = `${file}\n  * <img src="${GetImageLink(ITEM)}" alt="${GetDisplayNameByIdentifier(ITEM)}." data-size="line"> <a href="${GetWikiPagePath(item.identifier, ITEM)}">${GetDisplayNameByIdentifier(ITEM)}</a> <mark style="color:yellow;">(${
            typeof ITEMS.repair_amount == "number"
              ? ITEMS.repair_amount
              : (
                  Number(
                    ITEMS.repair_amount
                      .replace("q.max_durability", "")
                      .replace(/ /g, "")
                      .replace("query.max_durability", "")
                      .replace("*", ""),
                  ) * DURABILITY_COMPONENT.max_durability
                ).toFixed(0)
          })</mark>`;
        }
      }
      file = `${file}\n`;
    }
  }
  return file;
}

function MakeArmor(file: string, item: IndexItem) {
  //## <img src="https://minecraft.wiki/images/Diamond_Chestplate_(item)_JE2_BE2.png?d2f93" alt="" data-size="line"> Armor: <mark style="color:yellow;">**5**</mark> <a href="#armor" id="armor"></a>

  if (!item.components.item_file_path) return file;

  const ITEM_FILE = GetItemFile(item);

  const ARMOR =
    ITEM_FILE["minecraft:item"].components["minecraft:wearable"]?.protection;

  if (ARMOR !== undefined) {
    file = `${file}\n## <img src="https://minecraft.wiki/images/Diamond_Chestplate_(item)_JE2_BE2.png?d2f93" alt="" data-size="line"> Armor: <mark style="color:yellow;">${ARMOR}</mark> <a href="#armor" id="armor"></a>\n`;
  }

  return file;
}

function MakeAttackDamage(file: string, item: IndexItem) {
  //## <img src="https://minecraft.wiki/images/Strength_JE3_BE2.png?0494e" alt="Strength Effect." data-size="line"> Attack Damage: <mark style="color:yellow;">3</mark> <a href="#attack-damage" id="attack-damage"></a>
  if (!item.components.item_file_path) return file;

  const ITEM_FILE = GetItemFile(item);

  const ATTACK_DAMAGE =
    ITEM_FILE["minecraft:item"].components["minecraft:damage"]?.value;

  if (ATTACK_DAMAGE !== undefined) {
    file = `${file}\n## <img src="https://minecraft.wiki/images/Strength_JE3_BE2.png?0494e" alt="Strength Effect." data-size="line"> Attack Damage: <mark style="color:yellow;">${ATTACK_DAMAGE}</mark> <a href="#attack-damage" id="attack-damage"></a>\n`;
  }

  return file;
}

function MakeStackSize(file: string, item: IndexItem) {
  //## <img src="https://minecraft.wiki/images/Light_Gray_Bundle_JE1_BE1.png?b552e" alt="" data-size="line"> Stack Size: <mark style="color:yellow;">${AMOUNT}</mark> <a href="#stack-size" id="stack-size"></a>
  let amount: number | string = 64;
  if (item.components.item_file_path) {
    const ITEM_FILE = GetItemFile(item);

    amount =
      ITEM_FILE["minecraft:item"].components["minecraft:max_stack_size"] ??
      amount;
  }
  file = `${file}\n## <img src="https://minecraft.wiki/images/Light_Gray_Bundle_JE1_BE1.png?b552e" alt="" data-size="line"> Stack Size: <mark style="color:yellow;">${amount}</mark> <a href="#stack-size" id="stack-size"></a>\n`;
  return file;
}

function MakeRarity(file: string, item: IndexItem) {
  //Default to common if rarity component is non-existent (ex on a block with not block item)
  if (!item.components.item_file_path) {
    file = `${file}\n## <img src="https://github.com/ItsMePok/PFE/blob/wikiAssets/MiscIcons/Rarity.png?raw=true" alt="Rarity." data-size="line"> Rarity: <mark style="color:yellow;">Common</mark> <a href="#rarity" id="rarity"></a>\n`;
  } else {
    const ITEM_FILE = GetItemFile(item);
    let rarity =
      ITEM_FILE["minecraft:item"].components["minecraft:rarity"] ?? "Common";
    rarity = `${rarity.slice(0, 1).toUpperCase()}${rarity.slice(1)}`;
    file = `${file}\n## <img src="https://github.com/ItsMePok/PFE/blob/wikiAssets/MiscIcons/Rarity.png?raw=true" alt="Rarity." data-size="line"> Rarity: <mark style="color:yellow;">${rarity}</mark> <a href="#rarity" id="rarity"></a>\n`;
  }
  return file;
}
