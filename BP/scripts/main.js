import {
    world,
    system,
    BlockPermutation
} from "@minecraft/server";

/*
========================================
VOID STAFF
========================================
*/

world.beforeEvents.itemUseOn.subscribe((ev) => {

    const item = ev.itemStack;

    if (!item) return;

    if (item.typeId !== "chaos:void_staff")
        return;

    const block = ev.block;

    if (!block) return;

    const dim = block.dimension;
    const pos = block.location;

    // turn clicked block black
    block.setPermutation(
        BlockPermutation.resolve(
            "minecraft:black_concrete"
        )
    );

    // explosion after 3 sec
    system.runTimeout(() => {

        try {

            dim.createExplosion(
                pos,
                5,
                {
                    breaksBlocks: true,
                    causesFire: false
                }
            );

        } catch (e) {}

    }, 60);
});


/*
========================================
STAFF OF INFINITE OPERATION
========================================
*/

world.afterEvents.itemUse.subscribe((ev) => {

    const item = ev.itemStack;

    if (!item) return;

    if (item.typeId !== "chaos:infinite_staff")
        return;

    const player = ev.source;

    const dim = player.dimension;

    const dir = player.getViewDirection();

    // start position
    let pos = {
        x: player.location.x,
        y: player.location.y + 1.5,
        z: player.location.z
    };

    // 5 blocks/sec
    // 20 ticks/sec
    // = 0.25 blocks/tick

    let ticks = 0;

    const trail = system.runInterval(() => {

        ticks++;

        pos.x += dir.x * 0.25;
        pos.y += dir.y * 0.25;
        pos.z += dir.z * 0.25;

        // particles
        try {

            dim.spawnParticle(
                "minecraft:endrod",
                pos
            );

        } catch {}

        const block = dim.getBlock({
            x: Math.floor(pos.x),
            y: Math.floor(pos.y),
            z: Math.floor(pos.z)
        });

        // hit something
        if (
            block &&
            block.typeId !== "minecraft:air"
        ) {

            corruptBlocks(dim, pos);

            system.clearRun(trail);

            return;
        }

        // max range
        if (ticks > 120) {

            system.clearRun(trail);

        }

    }, 1);

});


/*
========================================
BLOCK CORRUPTION
========================================
*/

function corruptBlocks(dim, loc) {

    const types = [
        "minecraft:command_block",
        "minecraft:repeating_command_block",
        "minecraft:chain_command_block"
    ];

    let changed = [];

    for (let x = -2; x <= 2; x++) {
        for (let y = -2; y <= 2; y++) {
            for (let z = -2; z <= 2; z++) {

                const block = dim.getBlock({
                    x: Math.floor(loc.x + x),
                    y: Math.floor(loc.y + y),
                    z: Math.floor(loc.z + z)
                });

                if (!block) continue;

                if (
                    block.typeId === "minecraft:air"
                ) continue;

                const chosen =
                    types[
                        Math.floor(
                            Math.random() * types.length
                        )
                    ];

                try {

                    block.setPermutation(
                        BlockPermutation.resolve(
                            chosen
                        )
                    );

                    changed.push(block);

                } catch {}

            }
        }
    }

    // explosion
    try {

        dim.createExplosion(
            loc,
            2,
            {
                breaksBlocks: false,
                causesFire: false
            }
        );

    } catch {}

    // remove after 1 sec
    system.runTimeout(() => {

        for (const block of changed) {

            try {

                block.setPermutation(
                    BlockPermutation.resolve(
                        "minecraft:air"
                    )
                );

            } catch {}

        }

    }, 20);
}
