import { world, system, EquipmentSlot } from "@minecraft/server";

// The armour set that activates God Armour Mode.
// Change these typeIds to use a different set (for example diamond).
const GOD_ARMOUR_PIECES = new Map([
  [EquipmentSlot.Head, "minecraft:netherite_helmet"],
  [EquipmentSlot.Chest, "minecraft:netherite_chestplate"],
  [EquipmentSlot.Legs, "minecraft:netherite_leggings"],
  [EquipmentSlot.Feet, "minecraft:netherite_boots"]
]);

// Effects granted while the full set is worn.
// Resistance level 5 blocks almost all damage (void and /kill still hurt).
const GOD_EFFECTS = [
  { id: "resistance", amplifier: 4 },
  { id: "absorption", amplifier: 4 },
  { id: "regeneration", amplifier: 1 },
  { id: "fire_resistance", amplifier: 0 },
  { id: "water_breathing", amplifier: 0 },
  { id: "night_vision", amplifier: 0 }
];

const CHECK_INTERVAL_TICKS = 10;
const EFFECT_DURATION_TICKS = 400; // 20 s, refreshed every check

const godPlayers = new Set();

function hasFullGodSet(player) {
  const equippable = player.getComponent("minecraft:equippable");
  if (!equippable) return false;
  for (const [slot, typeId] of GOD_ARMOUR_PIECES) {
    const item = equippable.getEquipment(slot);
    if (!item || item.typeId !== typeId) return false;
  }
  return true;
}

function applyGodEffects(player) {
  for (const effect of GOD_EFFECTS) {
    player.addEffect(effect.id, EFFECT_DURATION_TICKS, {
      amplifier: effect.amplifier,
      showParticles: false
    });
  }
}

function clearGodEffects(player) {
  for (const effect of GOD_EFFECTS) {
    player.removeEffect(effect.id);
  }
}

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const isGod = hasFullGodSet(player);
    const wasGod = godPlayers.has(player.id);

    if (isGod) {
      applyGodEffects(player);
      if (!wasGod) {
        godPlayers.add(player.id);
        player.sendMessage("§e[God Armour] §aON§r - full netherite set detected.");
      }
    } else if (wasGod) {
      godPlayers.delete(player.id);
      clearGodEffects(player);
      player.sendMessage("§e[God Armour] §coff§r - armour set incomplete.");
    }
  }
}, CHECK_INTERVAL_TICKS);
