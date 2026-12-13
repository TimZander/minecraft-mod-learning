# UAT kit: add-kubejs-learning-site

Each zip is exactly what the lesson's **Download** button gives with the starter code
(checked byte for byte against the site for lessons 1–6; lesson 7 adds a sample painting).
Built by `node tools/make-uat-kit.mjs`.

Before lesson 1, follow the site's setup guide once (`site/setup.html`, or the preview's
"Set up Minecraft for mods"): a CurseForge profile with Minecraft 1.21.1, NeoForge and KubeJS
2101.7, and a Creative test world with cheats on. Put each zip in place as its section 4 says:
drag the zip's `kubejs` folder onto the profile folder and choose Replace.

| Lesson | Download | Do this in the game | Right looks like |
|---|---|---|---|
| Setup's test mod | [test-mod.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/test-mod.zip) | Join the test world | Chat says "Hello! Your mods are working." |
| 1 Say hello | [lesson1-say-hello.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson1-say-hello.zip) | Join the test world (it replaces the test mod) | The same message: lesson 1 starts from the test mod, and the learner changes the words |
| 2 Your own recipe | [lesson2-your-own-recipe.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson2-your-own-recipe.zip) | `/reload`, then fill a crafting table with 9 dirt | A diamond appears on the right |
| 3 Make an item | [lesson3-make-an-item.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson3-make-an-item.zip) | Restart Minecraft, open the world, `/give @s kubejs:ruby` | A red gem called "Ruby" (not purple-and-black) |
| 4 Magic wand | [lesson4-magic-wand.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson4-magic-wand.zip) | `/reload`, `/give @s minecraft:stick`, right-click at the sky, jump | "Boing!" in chat, a jump icon top right, a very high jump |
| 5 Item rain | [lesson5-item-rain.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson5-item-rain.zip) | `/reload`, `/give @s minecraft:feather`, stand outside, right-click | A row of 10 diamonds falls around you |
| 6 Mob drops | [lesson6-mob-drops.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson6-mob-drops.zip) | `/reload`, `/summon minecraft:zombie ~ ~ ~3` four times, then `/kill @e[type=minecraft:zombie]` | About half the zombies leave a green emerald |
| 7 Repaint Minecraft | [lesson7-repaint-minecraft.zip](https://github.com/TimZander/minecraft-mod-learning/raw/add-kubejs-learning-site/docs/uat/lesson7-repaint-minecraft.zip) | F3+T (or restart), `/reload`, leave and rejoin the world | You get a diamond, and every diamond looks like a yellow smiley |

If something fails, the chat shows a red "KubeJS errors found" message: click it and copy the
first line into the PR.

**Sharing:** once the PR preview is live, open the link in
[share-link.txt](share-link.txt) (one click from the PR description). Right looks like: the page
asks "Load the shared version of this lesson into the editor?"; after OK, the painter shows the
Diamond as a yellow smiley and the code's list has `minecraft:apple` added.
